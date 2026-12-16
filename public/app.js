let cart = [];
let orders = [];
let cat = 'All';
let P = [];
let HUTS = [];
let currentUserData = null;

const $ = id => document.getElementById(id);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const total = () => cart.reduce((sum, item) => sum + item.price * item.qty, 0);
const qtyTotal = () => cart.reduce((sum, item) => sum + item.qty, 0);

async function apiRequest(url, options = {}) {
  const response = await fetch(url, {
    ...options,
    credentials: 'include',
    headers: { ...(options.headers || {}), ...(options.body ? {'Content-Type':'application/json'} : {}) }
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.message || 'Request failed');
  return data;
}

function toast(msg) {
  const target = $('toast');
  if (!target) { alert(msg); return; }
  const node = document.createElement('div');
  node.className = 'toast';
  node.textContent = msg;
  target.appendChild(node);
  setTimeout(() => node.remove(), 2400);
}

function badge() {
  const target = $('cartBadge');
  if (!target) return;
  const count = qtyTotal();
  target.textContent = count;
  target.classList.toggle('hidden', count === 0);
}

async function loadServerCart() {
  const data = await apiRequest('/api/cart');
  cart = (data.items || []).map(item => ({
    id: item.productId,
    name: item.name,
    price: item.price,
    hut: item.hut,
    img: item.image,
    qty: item.quantity,
    isAvailable: item.isAvailable
  }));
  badge();
}

/* ---- Cart: stored in MongoDB for the logged-in student ---- */
async function addToCart(id) {
  if (!currentUserData || currentUserData.role !== 'student') {
    location.href = `login.html?returnTo=${encodeURIComponent('explore.html')}`;
    return;
  }
  try {
    await apiRequest('/api/cart/items', { method: 'POST', body: JSON.stringify({ productId: id, quantity: 1 }) });
    await loadServerCart();
    const product = P.find(item => item.id === id);
    toast(`${product?.name || 'Item'} added to cart`);
  } catch (error) { toast(error.message); }
}

async function changeQty(id, delta) {
  const item = cart.find(line => line.id === id);
  if (!item) return;
  const quantity = item.qty + delta;
  try {
    if (quantity <= 0) {
      await apiRequest(`/api/cart/items/${id}`, { method: 'DELETE' });
    } else {
      await apiRequest(`/api/cart/items/${id}`, { method: 'PATCH', body: JSON.stringify({ quantity }) });
    }
    await loadServerCart();
    renderCart();
  } catch (error) { toast(error.message); }
}

async function removeLine(id) {
  try {
    await apiRequest(`/api/cart/items/${id}`, { method: 'DELETE' });
    await loadServerCart();
    renderCart();
    toast('Removed from cart');
  } catch (error) { toast(error.message); }
}

async function clearCart() {
  try {
    await apiRequest('/api/cart', { method: 'DELETE' });
    cart = [];
    badge();
    renderCart();
  } catch (error) { toast(error.message); }
}

/* ---- Product cards and grids ---- */
function card(p) {
  return `<div class="card bg-white rounded-2xl overflow-hidden shadow flex flex-col">
    <img src="${esc(p.img)}" class="h-36 w-full object-cover" alt="${esc(p.name)}">
    <div class="p-4 flex flex-col flex-1">
      <div class="flex justify-between gap-2"><h3 class="font-semibold text-navy">${esc(p.name)}</h3><span class="text-green font-bold text-sm whitespace-nowrap">PKR ${p.price}</span></div>
      <p class="text-xs text-gray-400 mt-1">${esc(p.hut)}</p>
      <button onclick="addToCart(${p.id})" class="btn btn-p mt-3 w-full py-2 text-sm">Add to Cart</button>
    </div>
  </div>`;
}

function drawFeatured() {
  const el = $('featured');
  if (el) el.innerHTML = P.slice(0, 4).map(card).join('');
}
function drawCats() {
  const el = $('cats');
  if (!el) return;
  const cats = ['All', 'Daily Meals', 'Fast Food', 'Snacks', 'Drinks'];
  el.innerHTML = cats.map(value => `<button onclick="setCat('${value}')" class="px-4 py-2 rounded-full text-sm font-semibold ${cat === value ? 'bg-navy text-white' : 'bg-white border'}">${value}</button>`).join('');
}
function setCat(value) { cat = value; drawCats(); drawGrid(); }
function drawGrid() {
  const el = $('grid');
  if (!el) return;
  const query = ($('q')?.value || '').toLowerCase();
  const sort = $('sort')?.value || '';
  let list = P.filter(product => (cat === 'All' || product.cat === cat) && (product.name.toLowerCase().includes(query) || product.hut.toLowerCase().includes(query)));
  if (sort === 'pl') list.sort((a,b) => a.price-b.price);
  if (sort === 'ph') list.sort((a,b) => b.price-a.price);
  if (sort === 'az') list.sort((a,b) => a.name.localeCompare(b.name));
  el.innerHTML = list.length ? list.map(card).join('') : '<p class="col-span-full text-center text-gray-500 py-10">No items found.</p>';
}

/* ---- Page renderers ---- */
function renderCart() {
  const el = $('cart');
  if (!el) return;
  if (!cart.length) {
    el.innerHTML = `<div class="text-center py-16"><p class="text-6xl mb-4">🛒</p><p class="text-gray-500 mb-4">Your cart is empty.</p><a href="explore.html" class="btn btn-p">Explore Food</a></div>`;
    return;
  }
  const hasUnavailableItems = cart.some(item => !item.isAvailable);
  el.innerHTML = `<div class="bg-white rounded-2xl p-6 shadow mb-4">
    ${cart.map(item => `<div class="flex items-center gap-3 py-3 border-b last:border-0">
      <img src="${esc(item.img)}" class="w-14 h-14 rounded-lg object-cover" alt="">
      <div class="flex-1 min-w-0"><div class="font-semibold truncate">${esc(item.name)}</div><div class="text-xs text-gray-400">${esc(item.hut)}</div><div class="text-xs ${item.isAvailable ? 'text-green-700' : 'text-red-600'}">${item.isAvailable ? 'Available' : 'Currently unavailable'}</div></div>
      <div class="flex items-center gap-2"><button onclick="changeQty(${item.id},-1)" class="w-8 h-8 rounded-full bg-gray-100">−</button><span class="w-6 text-center">${item.qty}</span><button onclick="changeQty(${item.id},1)" class="w-8 h-8 rounded-full bg-gray-100">+</button></div>
      <div class="font-bold text-green text-sm w-20 text-right">PKR ${item.price * item.qty}</div><button onclick="removeLine(${item.id})" class="text-red-400 ml-2">✕</button>
    </div>`).join('')}
  </div><div class="bg-white rounded-2xl p-6 shadow"><div class="flex justify-between font-bold text-lg text-navy mb-4"><span>Total</span><span>PKR ${total()}</span></div>${hasUnavailableItems ? '<p class="text-sm text-red-600 mb-3">Remove unavailable items before checkout.</p>' : ''}<div class="flex gap-3"><button onclick="clearCart()" class="btn btn-o flex-1 py-2">Clear</button>${hasUnavailableItems ? '<span class="btn btn-p flex-1 py-2 text-center opacity-50">Checkout unavailable</span>' : '<a href="checkout.html" class="btn btn-p flex-1 py-2 text-center">Checkout →</a>'}</div></div>`;
}

function renderHuts() {
  const el = $('huts');
  if (!el) return;
  el.innerHTML = HUTS.map(hut => `<div class="bg-white rounded-2xl overflow-hidden shadow"><img src="${esc(hut.img)}" class="w-full h-40 object-cover" alt=""><div class="p-5"><h3 class="font-bold text-lg text-navy">${esc(hut.name)}</h3><p class="text-xs text-gray-400 mt-1">📍 ${esc(hut.loc)} · 🕒 ${esc(hut.hours)}</p><div class="flex flex-wrap gap-1 mt-3">${hut.cats.map(value => `<span class="text-xs bg-cream px-2 py-1 rounded-full">${esc(value)}</span>`).join('')}</div><a href="explore.html?hut=${encodeURIComponent(hut.name)}" class="btn btn-p mt-4 w-full py-2 text-sm text-center">View Menu</a></div></div>`).join('');
}

function renderCheckout() {
  if (!$('coSummary')) return;
  if (currentUserData) {
    if ($('coName')) $('coName').value = currentUserData.name || '';
    if ($('coId')) $('coId').value = currentUserData.studentId || '';
  }
  if (!cart.length) {
    $('coSummary').textContent = 'Your cart is empty.';
    $('coTotal').textContent = 'PKR 0';
    return;
  }
  const grouped = new Map();
  cart.forEach(item => {
    if (!grouped.has(item.hut)) grouped.set(item.hut, []);
    grouped.get(item.hut).push(item);
  });
  $('coSummary').innerHTML = [...grouped.entries()].map(([hut, items]) => `<div class="border-b py-2"><div class="font-semibold text-navy mb-1">${esc(hut)} order</div>${items.map(item => `<div class="flex justify-between"><span>${esc(item.name)} × ${item.qty}</span><span>PKR ${item.price * item.qty}</span></div>`).join('')}</div>`).join('');
  $('coTotal').textContent = `PKR ${total()}`;
}

function renderOrders() {
  const el = $('orders');
  if (!el) return;
  if (!orders.length) {
    el.innerHTML = `<div class="text-center py-16"><p class="text-6xl mb-4">📋</p><p class="text-gray-500 mb-4">No orders yet.</p><a href="explore.html" class="btn btn-p">Start Ordering</a></div>`;
    return;
  }
  const colors = {'Pending':'bg-yellow-100 text-yellow-700','Accepted':'bg-blue-100 text-blue-700','Preparing':'bg-orange-100 text-orange-700','Ready for Pickup':'bg-purple-100 text-purple-700','Completed':'bg-green-100 text-green-700','Rejected':'bg-red-100 text-red-700','Cancelled':'bg-gray-100 text-gray-600'};
  el.innerHTML = orders.map(order => `<div class="bg-white rounded-2xl p-5 shadow mb-3">
    <div class="flex justify-between items-start gap-3 mb-2"><div><div class="font-bold text-navy">${esc(order.orderNumber)}</div><div class="text-xs text-gray-400">${new Date(order.createdAt).toLocaleString()}</div></div><span class="text-xs font-semibold px-3 py-1 rounded-full ${colors[order.status] || 'bg-gray-100'}">${esc(order.status)}</span></div>
    <div class="text-xs text-gray-600 mb-2">${order.items.map(item => `<span class="inline-block bg-gray-50 px-2 py-1 rounded-full mr-1 mb-1">${esc(item.name)} × ${item.quantity}</span>`).join('')}</div>
    <div class="flex justify-between text-sm border-t pt-2"><span class="text-gray-500">🏠 ${esc(order.hut?.name || 'Hut')}</span><span class="font-bold text-green">PKR ${order.subtotal}</span></div>
    <div class="text-xs text-gray-500 mt-2">Pickup: ${esc(order.pickupLocation)} · ${esc(order.contact)}</div>
    ${order.status === 'Pending' ? `<button onclick="cancelStudentOrder('${order._id}')" class="text-sm text-red-600 font-semibold mt-3">Cancel order</button>` : ''}
  </div>`).join('');
}

async function cancelStudentOrder(id) {
  if (!confirm('Cancel this pending order?')) return;
  try {
    await apiRequest(`/api/orders/${id}/cancel`, { method: 'PATCH' });
    await loadStudentOrders();
    renderOrders();
    toast('Order cancelled');
  } catch (error) { toast(error.message); }
}

/* ---- Data from MongoDB ---- */
async function loadCatalog() {
  try {
    const [productsResponse, hutsResponse] = await Promise.all([fetch('/api/products'), fetch('/api/huts')]);
    if (!productsResponse.ok || !hutsResponse.ok) throw new Error('Catalog API returned an error');
    const productsData = await productsResponse.json();
    const hutsData = await hutsResponse.json();
    P = productsData.products || [];
    HUTS = hutsData.huts || [];
    return true;
  } catch (error) { console.error('Could not load food catalog:', error); return false; }
}
async function loadStudentOrders() {
  const data = await apiRequest('/api/orders');
  orders = data.orders || [];
}
function showCatalogError() {
  ['featured','grid','huts','coSummary'].forEach(id => {
    const el = $(id);
    if (el) el.innerHTML = '<p class="text-center text-red-600 py-8">Could not load food data. Please check that the database is seeded and the server is running.</p>';
  });
}

/* ---- Boot per page ---- */
async function boot(page) {
  currentUserData = await getCurrentUser();
  updateAuthNavigation(currentUserData);

  if (page === 'vendor') {
    if (!currentUserData || currentUserData.role !== 'vendor') location.href = 'login.html?returnTo=vendor.html';
    return;
  }
  if (page === 'admin') {
    if (!currentUserData || currentUserData.role !== 'admin') location.href = 'login.html?returnTo=admin.html';
    return;
  }
  if (['cart','checkout','orders'].includes(page) && (!currentUserData || currentUserData.role !== 'student')) {
    location.href = `login.html?returnTo=${encodeURIComponent(page + '.html')}`;
    return;
  }
  if ((page === 'login' || page === 'signup') && currentUserData) {
    location.href = currentUserData.role === 'vendor' ? 'vendor.html' : (currentUserData.role === 'admin' ? 'admin.html' : 'index.html');
    return;
  }

  if (currentUserData?.role === 'student') {
    try { await loadServerCart(); }
    catch (error) { console.error('Could not load cart:', error); }
  } else { cart = []; badge(); }

  const catalogLoaded = await loadCatalog();
  if (!catalogLoaded && ['home','explore','huts','checkout'].includes(page)) { showCatalogError(); return; }
  if (page === 'home') drawFeatured();
  if (page === 'explore') {
    const hut = new URLSearchParams(location.search).get('hut');
    if (hut && $('q')) $('q').value = hut;
    drawCats(); drawGrid();
  }
  if (page === 'huts') renderHuts();
  if (page === 'cart') renderCart();
  if (page === 'checkout') renderCheckout();
  if (page === 'orders') {
    try { await loadStudentOrders(); renderOrders(); }
    catch (error) { $('orders').innerHTML = `<p class="text-red-600">${esc(error.message)}</p>`; }
  }
}

/* ---- Checkout form ---- */
function wireCheckout() {
  if (!$('coForm')) return;
  $('coForm').addEventListener('submit', async event => {
    event.preventDefault();
    if (!cart.length) { toast('Your cart is empty'); return; }
    const submitButton = $('coForm').querySelector('button[type="submit"]');
    submitButton.disabled = true;
    submitButton.textContent = 'Placing order...';
    try {
      const data = await apiRequest('/api/orders', {
        method: 'POST',
        body: JSON.stringify({
          contact: $('coPhone').value.trim(),
          department: $('coDept').value.trim(),
          pickupLocation: $('coLoc').value.trim(),
          notes: $('coNotes').value.trim()
        })
      });
      cart = []; badge();
      toast(data.message || 'Order placed');
      setTimeout(() => location.href = 'orders.html', 700);
    } catch (error) {
      toast(error.message);
      submitButton.disabled = false;
      submitButton.textContent = 'Place Order';
    }
  });
}

/* ---- Authentication ---- */
async function getCurrentUser() {
  try {
    const response = await fetch('/api/auth/me', { credentials: 'include' });
    if (!response.ok) return null;
    const data = await response.json();
    return data.user;
  } catch (error) { console.error('Could not check login session:', error); return null; }
}

function wireAuth() {
  if ($('loginForm')) {
    $('loginForm').addEventListener('submit', async event => {
      event.preventDefault();
      try {
        const data = await apiRequest('/api/auth/login', { method: 'POST', body: JSON.stringify({ email: $('liEmail').value.trim(), password: $('liPass').value }) });
        toast('Login successful');
        const returnTo = new URLSearchParams(location.search).get('returnTo');
        const allowedPages = ['cart.html','checkout.html','orders.html','explore.html'];
        const destination = data.user.role === 'admin' ? 'admin.html' : (data.user.role === 'vendor' ? 'vendor.html' : (allowedPages.includes(returnTo) ? returnTo : 'index.html'));
        setTimeout(() => location.href = destination, 500);
      } catch (error) { toast(error.message); }
    });
  }
  if ($('signForm')) {
    $('signForm').addEventListener('submit', async event => {
      event.preventDefault();
      const password = $('suPass').value;
      if (password !== $('suPass2').value) { toast('Passwords do not match'); return; }
      try {
        await apiRequest('/api/auth/register', { method: 'POST', body: JSON.stringify({ name: $('suName').value.trim(), studentId: $('suId').value.trim(), email: $('suEmail').value.trim(), password }) });
        toast('Account created successfully');
        setTimeout(() => location.href = 'login.html', 700);
      } catch (error) { toast(error.message); }
    });
  }
}

function updateAuthNavigation(user) {
  const authLinks = $('authLinks');
  if (!authLinks) return;
  if (user) {
    authLinks.innerHTML = `<span class="text-sm text-navy font-semibold">Hi, ${esc(user.name)}</span>${user.role === 'vendor' ? '<a href="vendor.html" class="text-sm font-medium hover:text-green">Vendor Dashboard</a>' : (user.role === 'admin' ? '<a href="admin.html" class="text-sm font-medium hover:text-green">Admin Dashboard</a>' : '')}<button type="button" onclick="logoutUser()" class="text-sm font-medium text-red-600 hover:text-red-800">Logout</button>`;
  } else {
    authLinks.innerHTML = '<a href="login.html" class="hover:text-green">Login</a><a href="signup.html" class="hover:text-green">Sign Up</a>';
  }
}

async function logoutUser() {
  try {
    await apiRequest('/api/auth/logout', { method: 'POST' });
    toast('Logged out successfully');
    setTimeout(() => location.href = 'login.html', 500);
  } catch (error) { toast(error.message); }
}
