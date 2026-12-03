const load = k => JSON.parse(localStorage.getItem(k) || '[]');
const save = (k,v) => localStorage.setItem(k, JSON.stringify(v));
let cart = load('qauCart');
let orders = load('qauOrders');
let cat = 'All';

const $ = id => document.getElementById(id);
const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const total = () => cart.reduce((s,i)=>s+i.price*i.qty,0);
const qtyTotal = () => cart.reduce((s,i)=>s+i.qty,0);

function toast(msg){
  const t = document.createElement('div');
  t.className = 'toast'; t.textContent = msg;
  $('toast').appendChild(t);
  setTimeout(()=>t.remove(), 2200);
}
function badge(){
  const b = $('cartBadge'); if (!b) return;
  const n = qtyTotal();
  b.textContent = n; b.classList.toggle('hidden', n===0);
}

/* ---- Cart ---- */
function addToCart(id){
  const p = P.find(x=>x.id===id);
  const line = cart.find(x=>x.id===id);
  if (line) line.qty++;
  else cart.push({id:p.id,name:p.name,price:p.price,hut:p.hut,img:p.img,qty:1});
  save('qauCart', cart); badge(); toast(`${p.name} added`);
}
function changeQty(id, d){
  const line = cart.find(x=>x.id===id);
  if (!line) return;
  line.qty += d;
  if (line.qty <= 0) cart = cart.filter(x=>x.id!==id);
  save('qauCart', cart); badge(); renderCart();
}
function removeLine(id){
  cart = cart.filter(x=>x.id!==id);
  save('qauCart', cart); badge(); renderCart(); toast('Removed');
}
function clearCart(){
  cart = []; save('qauCart', cart); badge(); renderCart();
}

// Product card + grids

function card(p){
  return `<div class="card bg-white rounded-2xl overflow-hidden shadow flex flex-col">
    <img src="${p.img}" class="h-36 w-full object-cover" alt="">
    <div class="p-4 flex flex-col flex-1">
      <div class="flex justify-between gap-2">
        <h3 class="font-semibold text-navy">${esc(p.name)}</h3>
        <span class="text-green font-bold text-sm whitespace-nowrap">PKR ${p.price}</span>
      </div>
      <p class="text-xs text-gray-400 mt-1">${esc(p.hut)}</p>
      <button onclick="addToCart(${p.id})" class="btn btn-p mt-3 w-full py-2 text-sm">Add to Cart</button>
    </div>
  </div>`;
}

function drawFeatured(){
  const el = $('featured'); if (!el) return;
  el.innerHTML = P.slice(0,4).map(card).join('');
}

function drawCats(){
  const el = $('cats'); if (!el) return;
  const cats = ['All','Daily Meals','Fast Food','Snacks','Drinks'];
  el.innerHTML = cats.map(c =>
    `<button onclick="setCat('${c}')" class="px-4 py-2 rounded-full text-sm font-semibold ${cat===c?'bg-navy text-white':'bg-white border'}">${c}</button>`
  ).join('');
}
function setCat(c){ cat = c; drawCats(); drawGrid(); }

function drawGrid(){
  const el = $('grid'); if (!el) return;
  const q = ($('q')?.value || '').toLowerCase();
  const sort = $('sort')?.value || '';
  let list = P.filter(p => (cat==='All' || p.cat===cat) &&
    (p.name.toLowerCase().includes(q) || p.hut.toLowerCase().includes(q)));
  if (sort==='pl') list.sort((a,b)=>a.price-b.price);
  if (sort==='ph') list.sort((a,b)=>b.price-a.price);
  if (sort==='az') list.sort((a,b)=>a.name.localeCompare(b.name));
  el.innerHTML = list.length
    ? list.map(card).join('')
    : `<p class="col-span-full text-center text-gray-500 py-10">No items found.</p>`;
}

// Page renderers
function renderCart(){
  const el = $('cart'); if (!el) return;
  if (!cart.length){
    el.innerHTML = `<div class="text-center py-16"><p class="text-6xl mb-4">🛒</p>
      <p class="text-gray-500 mb-4">Your cart is empty.</p>
      <a href="explore.html" class="btn btn-p">Explore Food</a></div>`;
    return;
  }
  el.innerHTML = `
    <div class="bg-white rounded-2xl p-6 shadow mb-4">
      ${cart.map(i=>`<div class="flex items-center gap-3 py-3 border-b last:border-0">
        <img src="${i.img}" class="w-14 h-14 rounded-lg object-cover" alt="">
        <div class="flex-1 min-w-0">
          <div class="font-semibold truncate">${esc(i.name)}</div>
          <div class="text-xs text-gray-400">${esc(i.hut)}</div>
        </div>
        <div class="flex items-center gap-2">
          <button onclick="changeQty(${i.id},-1)" class="w-8 h-8 rounded-full bg-gray-100">−</button>
          <span class="w-6 text-center">${i.qty}</span>
          <button onclick="changeQty(${i.id},1)" class="w-8 h-8 rounded-full bg-gray-100">+</button>
        </div>
        <div class="font-bold text-green text-sm w-20 text-right">PKR ${i.price*i.qty}</div>
        <button onclick="removeLine(${i.id})" class="text-red-400 ml-2">✕</button>
      </div>`).join('')}
    </div>
    <div class="bg-white rounded-2xl p-6 shadow">
      <div class="flex justify-between font-bold text-lg text-navy mb-4"><span>Total</span><span>PKR ${total()}</span></div>
      <div class="flex gap-3">
        <button onclick="clearCart()" class="btn btn-o flex-1 py-2">Clear</button>
        <a href="checkout.html" class="btn btn-p flex-1 py-2 text-center">Checkout →</a>
      </div>
    </div>`;
}

function renderHuts(){
  const el = $('huts'); if (!el) return;
  el.innerHTML = HUTS.map(h=>`
    <div class="bg-white rounded-2xl overflow-hidden shadow">
      <img src="${h.img}" class="w-full h-40 object-cover" alt="">
      <div class="p-5">
        <h3 class="font-bold text-lg text-navy">${esc(h.name)}</h3>
        <p class="text-xs text-gray-400 mt-1">📍 ${esc(h.loc)} · 🕒 ${esc(h.hours)}</p>
        <div class="flex flex-wrap gap-1 mt-3">${h.cats.map(c=>`<span class="text-xs bg-cream px-2 py-1 rounded-full">${esc(c)}</span>`).join('')}</div>
        <a href="explore.html?hut=${encodeURIComponent(h.name)}" class="btn btn-p mt-4 w-full py-2 text-sm text-center">View Menu</a>
      </div>
    </div>`).join('');
}

function renderCheckout(){
  if (!$('coHut')) return;
  $('coHut').innerHTML = '<option value="">Pickup hut</option>' +
    HUTS.map(h=>`<option>${esc(h.name)}</option>`).join('');
  if (!cart.length){ $('coSummary').textContent = 'Cart is empty.'; $('coTotal').textContent = 'PKR 0'; return; }
  $('coSummary').innerHTML = cart.map(i=>
    `<div class="flex justify-between"><span>${esc(i.name)} × ${i.qty}</span><span>PKR ${i.price*i.qty}</span></div>`
  ).join('');
  $('coTotal').textContent = `PKR ${total()}`;
}

function renderOrders(){
  const el = $('orders'); if (!el) return;
  if (!orders.length){
    el.innerHTML = `<div class="text-center py-16"><p class="text-6xl mb-4">📋</p>
      <p class="text-gray-500 mb-4">No orders yet.</p>
      <a href="explore.html" class="btn btn-p">Start Ordering</a></div>`;
    return;
  }
  const colors = {'Pending':'bg-yellow-100 text-yellow-700','Ready for Pickup':'bg-purple-100 text-purple-700','Completed':'bg-green-100 text-green-700','Cancelled':'bg-red-100 text-red-700'};
  el.innerHTML = orders.map(o=>`
    <div class="bg-white rounded-2xl p-5 shadow mb-3">
      <div class="flex justify-between items-start mb-2">
        <div><div class="font-bold text-navy">${esc(o.id)}</div><div class="text-xs text-gray-400">${esc(o.date)}</div></div>
        <span class="text-xs font-semibold px-3 py-1 rounded-full ${colors[o.status]||'bg-gray-100'}">${esc(o.status)}</span>
      </div>
      <div class="text-xs text-gray-600 mb-2">${o.items.map(i=>`<span class="inline-block bg-gray-50 px-2 py-1 rounded-full mr-1 mb-1">${esc(i.name)} × ${i.qty}</span>`).join('')}</div>
      <div class="flex justify-between text-sm border-t pt-2">
        <span class="text-gray-500">🏠 ${esc(o.hut)}</span>
        <span class="font-bold text-green">PKR ${o.total}</span>
      </div>
    </div>`).join('');
}

/* ---- Boot per page (runs when app.js loads; each page calls it) ---- */
function boot(page){
  badge();
  if (page==='home') drawFeatured();
  if (page==='explore'){
    const hut = new URLSearchParams(location.search).get('hut');
    if (hut && $('q')) $('q').value = hut;
    drawCats(); drawGrid();
  }
  if (page==='huts') renderHuts();
  if (page==='cart') renderCart();
  if (page==='checkout') renderCheckout();
  if (page==='orders') renderOrders();
}

/* ---- Checkout form ---- */
function wireCheckout(){
  if (!$('coForm')) return;
  $('coForm').addEventListener('submit', e => {
    e.preventDefault();
    if (!cart.length){ toast('Cart is empty'); return; }
    const order = {
      id: 'QAU-' + Date.now().toString().slice(-8),
      items: cart.map(i=>({name:i.name,qty:i.qty,price:i.price})),
      total: total(),
      hut: $('coHut').value,
      date: new Date().toLocaleString(),
      status: 'Pending'
    };
    orders.unshift(order); save('qauOrders', orders);
    cart = []; save('qauCart', cart); badge();
    toast(`✅ Order ${order.id} placed`);
    setTimeout(()=>location.href='order.html', 900);
  });
}

/* ---- Auth (demo only) ---- */
function wireAuth(){
  if ($('loginForm')) $('loginForm').addEventListener('submit', e => {
    e.preventDefault(); toast('Login success (demo)');
    location.href='../qau-food-hub/index.html';
  });
  if ($('signForm')) $('signForm').addEventListener('submit', e => {
    e.preventDefault();
    if ($('suPass').value !== $('suPass2').value) return toast('Passwords do not match');
    toast('Account created (demo)');
    location.href='index.html';
  });
}
