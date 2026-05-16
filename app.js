// Senthil Aandavar Grocery - Application Logic (Fixed & Robust)

const state = {
    currentView: 'dashboard',
    inventory: [
        { id: 'P001', name: 'Basmati Rice (Premium)', category: 'Grains', stock: 45, unit: 'kg', price: 120, purchasePrice: 95 },
        { id: 'P002', name: 'Sunflower Oil', category: 'Oil', stock: 12, unit: 'L', price: 165, purchasePrice: 140 },
        { id: 'P003', name: 'Toor Dal', category: 'Pulses', stock: 8, unit: 'kg', price: 140, purchasePrice: 110 },
        { id: 'P004', name: 'Tata Salt', category: 'Salt/Sugar', stock: 50, unit: 'pkt', price: 25, purchasePrice: 18 },
        { id: 'P005', name: 'Sugar', category: 'Salt/Sugar', stock: 25, unit: 'kg', price: 45, purchasePrice: 38 }
    ],
    sales: [
        { id: 'BILL-001', items: 3, total: 1240, profit: 240, date: '2026-05-16', payment: 'Cash' },
        { id: 'BILL-002', items: 1, total: 250, profit: 45, date: '2026-05-16', payment: 'UPI' }
    ],
    cart: []
};

// --- Templates ---
const templates = {
    dashboard: () => `
        <div class="stats-grid">
            <div class="glass-card stat-card">
                <span class="stat-label">Today's Sales</span>
                <span class="stat-value">₹${state.sales.reduce((acc, s) => acc + s.total, 0).toLocaleString()}</span>
            </div>
            <div class="glass-card stat-card">
                <span class="stat-label">Monthly Profit</span>
                <span class="stat-value" style="color: var(--success);">₹${state.sales.reduce((acc, s) => acc + s.profit, 0).toLocaleString()}</span>
            </div>
            <div class="glass-card stat-card">
                <span class="stat-label">Low Stock</span>
                <span class="stat-value" style="color: var(--danger);">${state.inventory.filter(i => i.stock < 10).length}</span>
            </div>
            <div class="glass-card stat-card">
                <span class="stat-label">Inventory Value</span>
                <span class="stat-value">₹${state.inventory.reduce((acc, i) => acc + (i.stock * i.purchasePrice), 0).toLocaleString()}</span>
            </div>
        </div>
        <div class="dashboard-row">
            <div class="glass-card">
                <h3>Sales Performance</h3>
                <div style="height: 250px; position: relative;">
                    <canvas id="revenueChart"></canvas>
                </div>
            </div>
            <div class="glass-card">
                <h3>Recent Transactions</h3>
                <div class="data-table-container">
                    <table>
                        <thead>
                            <tr><th>ID</th><th>Total</th><th>Action</th></tr>
                        </thead>
                        <tbody>
                            ${state.sales.slice(-5).reverse().map(sale => `
                                <tr>
                                    <td>${sale.id}</td>
                                    <td>₹${sale.total.toLocaleString()}</td>
                                    <td>
                                        <button class="btn" style="padding: 4px; color: var(--danger);" onclick="deleteSale('${sale.id}')">
                                            <i data-lucide="trash-2" style="width:16px;"></i>
                                        </button>
                                    </td>
                                </tr>
                            `).join('')}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    `,
    pos: () => `
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 2rem;">
            <h2>Point of Sale (POS)</h2>
            <button class="btn btn-primary" onclick="showModal('new-product-pos')">
                <i data-lucide="plus-circle"></i> Quick Add Product
            </button>
        </div>
        <div class="dashboard-row" style="grid-template-columns: 1.5fr 1fr; height: calc(100vh - 250px);">
            <div class="glass-card" style="display: flex; flex-direction: column; gap: 1rem; overflow: hidden;">
                <div style="position: relative;">
                    <i data-lucide="search" style="position: absolute; left: 12px; top: 12px; color: var(--text-muted); width: 18px;"></i>
                    <input type="text" placeholder="Search Item..." style="padding-left: 45px;" id="item-search" oninput="handleSearch(this.value)">
                </div>
                <div class="data-table-container" style="flex: 1; overflow-y: auto;">
                    <table>
                        <thead>
                            <tr><th>Item</th><th>Price</th><th>Stock</th><th>Action</th></tr>
                        </thead>
                        <tbody id="inventory-list">
                            ${state.inventory.map(item => `
                                <tr>
                                    <td>${item.name}</td>
                                    <td>₹${item.price}</td>
                                    <td>${item.stock} ${item.unit}</td>
                                    <td><button class="btn btn-primary" onclick="addToCart('${item.id}')">Add</button></td>
                                </tr>
                            `).join('')}
                        </tbody>
                    </table>
                </div>
            </div>
            <div class="glass-card" style="display: flex; flex-direction: column; gap: 1rem; background: hsla(var(--primary-h), 20%, 15%, 0.4); overflow: hidden;">
                <h3>Current Cart</h3>
                <div id="cart-items" style="flex: 1; overflow-y: auto;">
                    ${state.cart.length === 0 ? '<p style="color: var(--text-muted); text-align: center; margin-top: 2rem;">Cart is Empty</p>' : 
                        state.cart.map(item => `
                            <div style="display: flex; justify-content: space-between; align-items: center; padding: 10px 0; border-bottom: 1px solid var(--glass-border);">
                                <div>
                                    <div style="font-weight: 500;">${item.name}</div>
                                    <small>${item.qty} x ₹${item.price}</small>
                                </div>
                                <div style="display: flex; align-items: center; gap: 10px;">
                                    <div style="font-weight: 700;">₹${(item.qty * item.price).toLocaleString()}</div>
                                    <button onclick="removeFromCart('${item.id}')" style="background:none; border:none; color:var(--danger); cursor:pointer;"><i data-lucide="x-circle" style="width:18px;"></i></button>
                                </div>
                            </div>
                        `).join('')
                    }
                </div>
                <div style="border-top: 2px solid var(--glass-border); padding-top: 1rem;">
                    <div style="display: flex; justify-content: space-between; font-size: 1.5rem; font-weight: 800; margin-bottom: 1rem;">
                        <span>Total</span>
                        <span>₹${state.cart.reduce((acc, i) => acc + (i.qty * i.price), 0).toLocaleString()}</span>
                    </div>
                    <div style="display: flex; gap: 0.5rem;">
                        <button class="btn" style="flex: 1; background: var(--danger); font-size: 0.8rem;" onclick="clearCart()" ${state.cart.length === 0 ? 'disabled' : ''}>
                             <i data-lucide="trash-2"></i> Clear
                        </button>
                        <button class="btn" style="flex: 2; background: var(--accent); font-size: 0.8rem;" onclick="showReceipt()" ${state.cart.length === 0 ? 'disabled' : ''}>
                             <i data-lucide="printer"></i> Print Preview
                        </button>
                    </div>
                </div>
                <button class="btn btn-primary" style="width: 100%; padding: 15px; margin-top: 0.5rem;" onclick="completeSale()" ${state.cart.length === 0 ? 'disabled' : ''}>COMPLETE SALE & SAVE</button>
            </div>
        </div>
    `,
    inventory: () => `
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 2rem;">
            <h2>Stock Management</h2>
            <button class="btn btn-primary" onclick="showModal('new-product')"><i data-lucide="plus"></i> New Product</button>
        </div>
        <div class="glass-card">
            <div class="data-table-container">
                <table>
                    <thead>
                        <tr><th>Name</th><th>Purchase</th><th>Sales</th><th>Stock</th><th>Actions</th></tr>
                    </thead>
                    <tbody>
                        ${state.inventory.map(item => `
                            <tr>
                                <td>${item.name}</td>
                                <td>₹${item.purchasePrice}</td>
                                <td>₹${item.price}</td>
                                <td>${item.stock}</td>
                                <td>
                                    <button class="btn" style="padding: 4px; color: var(--accent);" onclick="editProduct('${item.id}')"><i data-lucide="edit-3" style="width:16px;"></i></button>
                                    <button class="btn" style="padding: 4px; color: var(--danger);" onclick="deleteProduct('${item.id}')"><i data-lucide="trash-2" style="width:16px;"></i></button>
                                </td>
                            </tr>
                        `).join('')}
                    </tbody>
                </table>
            </div>
        </div>
    `,
    profits: () => `
        <div style="margin-bottom: 2rem;"><h2>Monthly Profit Analysis</h2></div>
        <div class="glass-card">
            <div class="data-table-container">
                <table>
                    <thead>
                        <tr><th>Date</th><th>Bills</th><th>Total Sales</th><th>Total Profit</th></tr>
                    </thead>
                    <tbody>
                        <tr>
                            <td>May 2026</td>
                            <td>${state.sales.length}</td>
                            <td>₹${state.sales.reduce((acc, s) => acc + s.total, 0).toLocaleString()}</td>
                            <td style="color: var(--success); font-weight: 700;">₹${state.sales.reduce((acc, s) => acc + s.profit, 0).toLocaleString()}</td>
                        </tr>
                    </tbody>
                </table>
            </div>
        </div>
    `,
    stocks: () => `
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 2rem;">
            <h2>Stock Arrival / Purchases</h2>
            <button class="btn btn-primary" onclick="showModal('new-stock')"><i data-lucide="truck"></i> Log New Stock</button>
        </div>
        <div class="glass-card">
            <p style="color: var(--text-muted);">Track items purchased from suppliers.</p>
            <div class="data-table-container" style="margin-top: 1rem;">
                <table>
                    <thead><tr><th>Date</th><th>Item</th><th>Qty Added</th><th>Cost</th></tr></thead>
                    <tbody>
                        <tr><td>2026-05-15</td><td>Basmati Rice</td><td>50 kg</td><td>₹4,750</td></tr>
                        <tr><td>2026-05-14</td><td>Sunflower Oil</td><td>20 L</td><td>₹2,800</td></tr>
                    </tbody>
                </table>
            </div>
        </div>
    `,
    reports: () => `
        <div style="margin-bottom: 2rem;"><h2>Daily Sales Records</h2></div>
        <div class="glass-card">
            <div class="data-table-container">
                <table>
                    <thead><tr><th>Bill ID</th><th>Date</th><th>Items</th><th>Total</th><th>Payment</th><th>Action</th></tr></thead>
                    <tbody>
                        ${state.sales.map(sale => `
                            <tr>
                                <td>${sale.id}</td>
                                <td>${sale.date}</td>
                                <td>${sale.items}</td>
                                <td>₹${sale.total.toLocaleString()}</td>
                                <td>${sale.payment}</td>
                                <td><button class="btn" style="color:var(--danger);" onclick="deleteSale('${sale.id}')"><i data-lucide="trash-2" style="width:16px;"></i></button></td>
                            </tr>
                        `).join('')}
                    </tbody>
                </table>
            </div>
        </div>
    `
};

// --- Core Functions (Global Scope) ---

window.switchView = (view) => {
    state.currentView = view;
    
    // Update active nav
    document.querySelectorAll('.nav-item').forEach(item => {
        item.classList.toggle('active', item.getAttribute('data-view') === view);
    });

    // Update title
    const titleMap = { 
        dashboard: 'Grocery Dashboard', 
        pos: 'Point of Sale (POS)', 
        inventory: 'Stock Management',
        stocks: 'New Stock Arrival',
        profits: 'Monthly Profits',
        reports: 'Daily Sales'
    };
    document.getElementById('view-title').textContent = titleMap[view] || 'Senthil Stores';

    // Inject template
    const content = document.getElementById('view-content');
    if (templates[view]) {
        content.innerHTML = templates[view]();
    } else {
        content.innerHTML = '<p style="color: var(--text-muted);">View coming soon...</p>';
    }
    
    // Refresh icons
    lucide.createIcons();

    // Init charts or specific logic
    if (view === 'dashboard') setTimeout(initChart, 10);
};

window.addToCart = (id) => {
    const product = state.inventory.find(i => i.id === id);
    if (product) {
        if (product.stock <= 0) {
            alert('Out of stock!');
            return;
        }
        const existing = state.cart.find(i => i.id === id);
        if (existing) {
            if (existing.qty < product.stock) existing.qty += 1;
            else alert('Not enough stock!');
        } else {
            state.cart.push({ ...product, qty: 1 });
        }
        switchView('pos');
    }
};

window.removeFromCart = (id) => {
    state.cart = state.cart.filter(i => i.id !== id);
    switchView('pos');
};

window.clearCart = () => {
    if(confirm('Clear all items from the current cart?')) {
        state.cart = [];
        switchView('pos');
    }
};

window.showReceipt = () => {
    const total = state.cart.reduce((acc, i) => acc + (i.qty * i.price), 0);
    const overlay = document.getElementById('modal-container');
    overlay.innerHTML = `
        <div class="modal-content receipt-thermal" style="max-width: 300px; background: white; color: black; font-family: 'Courier New', Courier, monospace; padding: 20px; line-height: 1.2;">
            <div style="text-align: center; border-bottom: 1px dashed black; padding-bottom: 10px; margin-bottom: 10px;">
                <h3 style="margin: 0; font-size: 1.1rem;">SENTHIL STORES</h3>
                <p style="font-size: 0.7rem; margin: 5px 0;">Date: ${new Date().toLocaleDateString()} ${new Date().toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</p>
            </div>
            <div style="font-size: 0.75rem;">
                <div style="display: flex; justify-content: space-between; font-weight: bold; margin-bottom: 5px;">
                    <span>ITEM</span>
                    <span>AMOUNT</span>
                </div>
                ${state.cart.map(item => `
                    <div style="display: flex; justify-content: space-between; margin-bottom: 3px;">
                        <span style="flex: 1;">${item.name.substring(0, 18)} x ${item.qty}</span>
                        <span>₹${(item.qty * item.price).toLocaleString()}</span>
                    </div>
                `).join('')}
            </div>
            <div style="border-top: 1px dashed black; margin-top: 10px; padding-top: 5px; display: flex; justify-content: space-between; font-weight: bold; font-size: 1rem;">
                <span>TOTAL BILL</span>
                <span>₹${total.toLocaleString()}</span>
            </div>
            <div style="text-align: center; margin-top: 15px; font-size: 0.7rem; border-top: 1px dashed black; padding-top: 10px;">
                <p>THANK YOU! VISIT AGAIN</p>
                <div class="no-print" style="margin-top: 15px; display: flex; flex-direction: column; gap: 8px;">
                    <button class="btn btn-primary" onclick="window.print()" style="width: 100%;">PRINT NOW</button>
                    <button class="btn" style="width: 100%; background: #eee; color: #333;" onclick="hideModalAndRefresh()">CLOSE & VIEW HISTORY</button>
                </div>
            </div>
            <style>
                @media print {
                    @page { margin: 0; }
                    html, body { 
                        height: 100%; 
                        margin: 0 !important; 
                        padding: 0 !important; 
                        overflow: hidden;
                    }
                    /* Hide EVERYTHING in the background */
                    .app-container, .sidebar, .main-content, header, aside { 
                        display: none !important; 
                    }
                    /* Force the modal to be the only thing visible */
                    .modal-overlay { 
                        display: block !important; 
                        position: absolute !important; 
                        top: 0 !important; 
                        left: 0 !important; 
                        width: 100% !important;
                        height: auto !important;
                        background: white !important; 
                        padding: 0 !important;
                        margin: 0 !important;
                        backdrop-filter: none !important;
                    }
                    .modal-content.receipt-thermal { 
                        width: 58mm !important; 
                        max-width: 100% !important;
                        box-shadow: none !important;
                        border: none !important;
                        padding: 2mm !important;
                        margin: 0 auto !important;
                        visibility: visible !important;
                    }
                    .no-print { display: none !important; }
                }
            </style>
        </div>
    `;
    overlay.style.display = 'flex';
};

window.hideModalAndRefresh = () => {
    hideModal();
    switchView('reports'); // Automatically take the user to the Daily Sales (History) view
};

window.completeSale = () => {
    if (state.cart.length === 0) return;
    
    // Show receipt FIRST so it captures the current cart state
    showReceipt();
    
    const total = state.cart.reduce((acc, i) => acc + (i.qty * i.price), 0);
    const profit = state.cart.reduce((acc, i) => acc + (i.qty * (i.price - i.purchasePrice)), 0);
    const billId = `BILL-${String(state.sales.length + 1).padStart(3, '0')}`;
    
    // Update stock
    state.cart.forEach(cartItem => {
        const invItem = state.inventory.find(i => i.id === cartItem.id);
        if (invItem) invItem.stock -= cartItem.qty;
    });

    state.sales.push({
        id: billId,
        items: state.cart.length,
        total: total,
        profit: profit,
        date: new Date().toISOString().split('T')[0],
        payment: 'Cash'
    });

    // Clear cart AFTER showing receipt
    state.cart = [];
};

window.deleteSale = (id) => {
    if(confirm('Delete this transaction record?')) {
        state.sales = state.sales.filter(s => s.id !== id);
        switchView(state.currentView);
    }
};

window.deleteProduct = (id) => {
    if(confirm('Permanently delete this product from inventory?')) {
        state.inventory = state.inventory.filter(i => i.id !== id);
        switchView('inventory');
    }
};

window.editProduct = (id) => {
    const product = state.inventory.find(i => i.id === id);
    if (product) {
        const newName = prompt('Enter new name:', product.name);
        const newPrice = prompt('Enter new sales price:', product.price);
        if (newName && newPrice) {
            product.name = newName;
            product.price = parseFloat(newPrice);
            switchView('inventory');
        }
    }
};

window.handleSearch = (term) => {
    const t = term.toLowerCase();
    const filtered = state.inventory.filter(i => i.name.toLowerCase().includes(t));
    const list = document.getElementById('inventory-list');
    if (list) {
        list.innerHTML = filtered.map(item => `
            <tr>
                <td>${item.name}</td>
                <td>₹${item.price}</td>
                <td>${item.stock} ${item.unit}</td>
                <td><button class="btn btn-primary" onclick="addToCart('${item.id}')">Add</button></td>
            </tr>
        `).join('');
    }
};

window.showModal = (type) => {
    const overlay = document.getElementById('modal-container');
    
    if (type === 'new-product-pos' || type === 'new-product') {
        overlay.innerHTML = `
            <div class="modal-content">
                <h2 style="margin-bottom: 1.5rem;">Add New Product</h2>
                <form onsubmit="event.preventDefault(); handleNewProduct(this);">
                    <div class="form-group"><label>Product Name</label><input type="text" name="name" required></div>
                    <div class="form-group"><label>Category</label><input type="text" name="category" placeholder="Grains, Oil, etc."></div>
                    <div style="display: flex; gap: 1rem;">
                        <div class="form-group" style="flex: 1;"><label>Purchase Price (Cost)</label><input type="number" name="purchasePrice" step="0.01" required></div>
                        <div class="form-group" style="flex: 1;"><label>Sales Price</label><input type="number" name="price" step="0.01" required></div>
                    </div>
                    <div style="display: flex; gap: 1rem;">
                        <div class="form-group" style="flex: 1;"><label>Initial Stock</label><input type="number" name="stock" required></div>
                        <div class="form-group" style="flex: 1;"><label>Unit</label><input type="text" name="unit" placeholder="kg, L, pkt" required></div>
                    </div>
                    <div style="display: flex; gap: 1rem; margin-top: 1.5rem;">
                        <button type="button" class="btn" style="flex: 1; background: hsla(0,0%,100%,0.1);" onclick="hideModal()">Cancel</button>
                        <button type="submit" class="btn btn-primary" style="flex: 1;">Save Product</button>
                    </div>
                </form>
            </div>
        `;
    } else {
        overlay.innerHTML = `
            <div class="modal-content">
                <h2 style="margin-bottom: 1.5rem;">${type.replace('-', ' ').toUpperCase()}</h2>
                <form onsubmit="event.preventDefault(); hideModal();">
                    <div class="form-group"><label>Name</label><input type="text"></div>
                    <div class="form-group"><label>Value</label><input type="number"></div>
                    <div style="display: flex; gap: 1rem; margin-top: 2rem;">
                        <button type="button" class="btn" style="flex: 1; background: hsla(0,0%,100%,0.1);" onclick="hideModal()">Cancel</button>
                        <button type="submit" class="btn btn-primary" style="flex: 1;">Save</button>
                    </div>
                </form>
            </div>
        `;
    }
    overlay.style.display = 'flex';
};

window.handleNewProduct = (form) => {
    const formData = new FormData(form);
    const newProduct = {
        id: 'P' + String(state.inventory.length + 1).padStart(3, '0'),
        name: formData.get('name'),
        category: formData.get('category') || 'General',
        purchasePrice: parseFloat(formData.get('purchasePrice')),
        price: parseFloat(formData.get('price')),
        stock: parseInt(formData.get('stock')),
        unit: formData.get('unit')
    };

    state.inventory.push(newProduct);
    hideModal();
    window.switchView(state.currentView);
};

window.showQuickActions = () => {
    const overlay = document.getElementById('modal-container');
    overlay.innerHTML = `
        <div class="modal-content" style="max-width: 500px;">
            <h2 style="margin-bottom: 2rem; text-align: center;">Quick Access Hub</h2>
            <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 1.5rem;">
                <button class="btn glass-card" onclick="hideModal(); switchView('pos');" style="flex-direction: column; height: 120px; gap: 10px;">
                    <i data-lucide="shopping-cart" style="width: 32px; height: 32px; color: var(--primary-light);"></i>
                    <span>New Bill (POS)</span>
                </button>
                <button class="btn glass-card" onclick="hideModal(); showModal('new-product');" style="flex-direction: column; height: 120px; gap: 10px;">
                    <i data-lucide="plus-square" style="width: 32px; height: 32px; color: var(--success);"></i>
                    <span>Add Product</span>
                </button>
                <button class="btn glass-card" onclick="hideModal(); switchView('stocks');" style="flex-direction: column; height: 120px; gap: 10px;">
                    <i data-lucide="truck" style="width: 32px; height: 32px; color: var(--warning);"></i>
                    <span>New Stock</span>
                </button>
                <button class="btn glass-card" onclick="hideModal(); switchView('inventory');" style="flex-direction: column; height: 120px; gap: 10px;">
                    <i data-lucide="package" style="width: 32px; height: 32px; color: var(--accent);"></i>
                    <span>Check Stock</span>
                </button>
            </div>
            <button class="btn" style="width: 100%; margin-top: 2rem; background: hsla(0,0%,100%,0.05);" onclick="hideModal()">Close</button>
        </div>
    `;
    overlay.style.display = 'flex';
    lucide.createIcons();
};

window.hideModal = () => {
    document.getElementById('modal-container').style.display = 'none';
};

function initChart() {
    const ctx = document.getElementById('revenueChart');
    if (!ctx) return;
    
    // Destroy existing chart if it exists to prevent glitches
    if (window.myChart) window.myChart.destroy();

    window.myChart = new Chart(ctx, {
        type: 'line',
        data: {
            labels: ['May 10', 'May 12', 'May 14', 'May 16'],
            datasets: [{
                label: 'Daily Revenue',
                data: [8200, 12400, 9800, 15600],
                borderColor: '#a855f7',
                backgroundColor: 'rgba(168, 85, 247, 0.1)',
                fill: true,
                tension: 0.4
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: { legend: { display: false } },
            scales: {
                y: { grid: { color: 'rgba(255, 255, 255, 0.05)' }, ticks: { color: '#94a3b8' } },
                x: { grid: { display: false }, ticks: { color: '#94a3b8' } }
            }
        }
    });
}

// --- Initialization ---

document.addEventListener('DOMContentLoaded', () => {
    // Initial view
    window.switchView('dashboard');
    
    // Attach nav listeners (if they weren't attached via switchView logic)
    document.querySelectorAll('.nav-item').forEach(item => {
        item.onclick = (e) => {
            e.preventDefault();
            window.switchView(item.getAttribute('data-view'));
        };
    });
});
