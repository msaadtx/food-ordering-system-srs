let vendorProducts = [];
let editingProductId = null;
const byId = id => document.getElementById(id);

// Switch between the Orders and Products sections without scrolling the page.
function switchVendorSection(section) {
    const showOrders = section === 'orders';
    byId('vendorOrdersSection').hidden = !showOrders;
    byId('vendorProductsSection').hidden = showOrders;

    byId('ordersTab').setAttribute('aria-selected', String(showOrders));
    byId('productsTab').setAttribute('aria-selected', String(!showOrders));

    byId('ordersTab').className = showOrders
        ? 'px-5 py-3 rounded-xl font-semibold text-sm bg-navy text-white'
        : 'px-5 py-3 rounded-xl font-semibold text-sm bg-gray-100 text-navy hover:bg-gray-200';
    byId('productsTab').className = !showOrders
        ? 'px-5 py-3 rounded-xl font-semibold text-sm bg-navy text-white'
        : 'px-5 py-3 rounded-xl font-semibold text-sm bg-gray-100 text-navy hover:bg-gray-200';
}

async function vendorRequest(url, options = {}) {
    const response = await fetch(url, {
        ...options,
        credentials: 'include',
        headers: { ...(options.headers || {}), ...(options.body ? { 'Content-Type': 'application/json' } : {}) }
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data.message || 'Request failed');
    return data;
}

async function initVendorDashboard() {
    try {
        const data = await vendorRequest('/api/vendor/me');
        byId('hutName').textContent = data.hut.name;
        byId('vendorWelcome').textContent = `Welcome, ${data.user.name} · ${data.hut.location}`;
        byId('vendorNav').textContent = data.hut.name + ' Vendor';
        await Promise.all([loadVendorProducts(), loadVendorOrders()]);
    } catch (error) {
        if (error.message.includes('log in') || error.message.includes('Vendor access')) {
            location.href = 'login.html?returnTo=vendor.html';
            return;
        }
        byId('vendorProducts').innerHTML = `<p class="text-red-600">${escapeVendorText(error.message)}</p>`;
    }
}

function escapeVendorText(value) {
    return String(value).replace(/[&<>"']/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
}

async function loadVendorProducts() {
    const data = await vendorRequest('/api/vendor/products');
    vendorProducts = data.products || [];
    byId('productCount').textContent = `${vendorProducts.length} product${vendorProducts.length === 1 ? '' : 's'}`;
    renderVendorProducts();
}

function renderVendorProducts() {
    const target = byId('vendorProducts');
    if (!vendorProducts.length) {
        target.innerHTML = '<div class="bg-white rounded-xl p-8 text-center text-gray-500 shadow">You have not added any products yet.</div>';
        return;
    }
    target.innerHTML = vendorProducts.map(product => `
      <article class="bg-white rounded-xl shadow p-4 flex flex-col sm:flex-row gap-4">
        <img src="${escapeVendorText(product.image)}" alt="" class="w-full sm:w-28 h-28 object-cover rounded-lg" onerror="this.style.display='none'">
        <div class="flex-1 min-w-0">
          <div class="flex flex-wrap items-start justify-between gap-2"><h3 class="font-bold text-navy">${escapeVendorText(product.name)}</h3><strong class="text-green">PKR ${product.price}</strong></div>
          <p class="text-xs text-gray-400 mt-1">${escapeVendorText(product.category)} · ID ${product.productId}</p>
          <p class="text-sm text-gray-600 mt-2">${escapeVendorText(product.description || '')}</p>
          <p class="text-xs mt-2 ${product.isAvailable ? 'text-green-700' : 'text-red-600'}">${product.isAvailable ? 'Available' : 'Unavailable'}</p>
          <div class="flex flex-wrap gap-2 mt-3">
            <button class="btn btn-o text-xs" onclick="editVendorProduct('${product._id}')">Edit</button>
            <button class="btn btn-o text-xs" onclick="toggleVendorAvailability('${product._id}', ${!product.isAvailable})">${product.isAvailable ? 'Mark unavailable' : 'Mark available'}</button>
            <button class="text-xs text-red-600 font-semibold px-3" onclick="removeVendorProduct('${product._id}')">Delete</button>
          </div>
        </div>
      </article>`).join('');
}

function resetProductForm() {
    editingProductId = null;
    byId('productForm').reset();
    byId('formTitle').textContent = 'Add a Product';
    byId('saveProduct').textContent = 'Add Product';
    byId('cancelEdit').classList.add('hidden');
}

function editVendorProduct(id) {
    const product = vendorProducts.find(item => item._id === id);
    if (!product) return;
    editingProductId = id;
    byId('productName').value = product.name;
    byId('productCategory').value = product.category;
    byId('productPrice').value = product.price;
    byId('productImage').value = product.image;
    byId('productDescription').value = product.description || '';
    byId('formTitle').textContent = 'Edit Product';
    byId('saveProduct').textContent = 'Save Changes';
    byId('cancelEdit').classList.remove('hidden');
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

async function toggleVendorAvailability(id, isAvailable) {
    try {
        await vendorRequest(`/api/vendor/products/${id}/availability`, {
            method: 'PATCH', body: JSON.stringify({ isAvailable })
        });
        await loadVendorProducts();
    } catch (error) { alert(error.message); }
}

async function removeVendorProduct(id) {
    if (!confirm('Delete this product? This cannot be undone.')) return;
    try {
        await vendorRequest(`/api/vendor/products/${id}`, { method: 'DELETE' });
        await loadVendorProducts();
        if (editingProductId === id) resetProductForm();
    } catch (error) { alert(error.message); }
}

byId('productForm').addEventListener('submit', async event => {
    event.preventDefault();
    const product = {
        name: byId('productName').value.trim(),
        category: byId('productCategory').value,
        price: Number(byId('productPrice').value),
        image: byId('productImage').value.trim(),
        description: byId('productDescription').value.trim()
    };
    try {
        const wasEditing = Boolean(editingProductId);
        if (editingProductId) {
            await vendorRequest(`/api/vendor/products/${editingProductId}`, { method: 'PUT', body: JSON.stringify(product) });
        } else {
            await vendorRequest('/api/vendor/products', { method: 'POST', body: JSON.stringify(product) });
        }
        resetProductForm();
        await loadVendorProducts();
        alert(wasEditing ? 'Product updated' : 'Product added');
    } catch (error) { alert(error.message); }
});

byId('cancelEdit').addEventListener('click', resetProductForm);
initVendorDashboard();

/* ---- Vendor order management ---- */
let vendorOrders = [];

async function loadVendorOrders() {
    const target = byId('vendorOrders');
    if (!target) return;
    target.innerHTML = '<p class="text-gray-500">Loading orders...</p>';
    try {
        const data = await vendorRequest('/api/vendor/orders');
        vendorOrders = data.orders || [];
        renderVendorOrders();
    } catch (error) {
        target.innerHTML = `<p class="text-red-600">${escapeVendorText(error.message)}</p>`;
    }
}

function nextVendorActions(status) {
    const actions = {
        'Pending': [
            { status: 'Accepted', label: 'Accept Order', style: 'btn btn-p text-xs' },
            { status: 'Rejected', label: 'Reject', style: 'text-red-600 border border-red-200 rounded-lg px-3 py-2 text-xs font-semibold' }
        ],
        'Accepted': [{ status: 'Preparing', label: 'Start Preparing', style: 'btn btn-p text-xs' }],
        'Preparing': [{ status: 'Ready for Pickup', label: 'Mark Ready for Pickup', style: 'btn btn-p text-xs' }],
        'Ready for Pickup': [{ status: 'Completed', label: 'Mark Completed', style: 'btn btn-p text-xs' }]
    };
    return actions[status] || [];
}

function renderVendorOrders() {
    const target = byId('vendorOrders');
    if (!target) return;
    if (!vendorOrders.length) {
        target.innerHTML = '<div class="bg-white rounded-xl p-8 text-center text-gray-500 shadow">No orders received yet.</div>';
        return;
    }
    target.innerHTML = vendorOrders.map(order => {
        const buttons = nextVendorActions(order.status).map(action =>
            `<button type="button" class="${action.style}" onclick="updateVendorOrder('${order._id}', '${action.status}')">${action.label}</button>`
        ).join('');
        return `<article class="bg-white rounded-xl shadow p-5">
          <div class="flex flex-wrap justify-between gap-2">
            <div><h3 class="font-bold text-navy">${escapeVendorText(order.orderNumber)}</h3><p class="text-xs text-gray-400">${new Date(order.createdAt).toLocaleString()}</p></div>
            <span class="text-xs font-semibold rounded-full px-3 py-1 bg-gray-100">${escapeVendorText(order.status)}</span>
          </div>
          <div class="grid sm:grid-cols-2 gap-2 text-sm mt-4">
            <p><strong>Student:</strong> ${escapeVendorText(order.studentName)} (${escapeVendorText(order.studentId)})</p>
            <p><strong>Contact:</strong> ${escapeVendorText(order.contact)}</p>
            <p><strong>Department:</strong> ${escapeVendorText(order.department)}</p>
            <p><strong>Pickup:</strong> ${escapeVendorText(order.pickupLocation)}</p>
          </div>
          <div class="border-t mt-3 pt-3 text-sm">${order.items.map(item => `<div class="flex justify-between py-1"><span>${escapeVendorText(item.name)} × ${item.quantity}</span><span>PKR ${item.price * item.quantity}</span></div>`).join('')}</div>
          ${order.notes ? `<p class="text-xs text-gray-500 mt-2"><strong>Note:</strong> ${escapeVendorText(order.notes)}</p>` : ''}
          <div class="flex flex-wrap justify-between items-center gap-3 border-t mt-3 pt-3"><strong class="text-green">Total: PKR ${order.subtotal}</strong><div class="flex gap-2">${buttons}</div></div>
        </article>`;
    }).join('');
}

async function updateVendorOrder(id, status) {
    const confirmation = status === 'Rejected' ? 'Reject this order?' : `Change order status to ${status}?`;
    if (!confirm(confirmation)) return;
    try {
        await vendorRequest(`/api/vendor/orders/${id}/status`, {
            method: 'PATCH',
            body: JSON.stringify({ status })
        });
        await loadVendorOrders();
    } catch (error) { alert(error.message); }
}
