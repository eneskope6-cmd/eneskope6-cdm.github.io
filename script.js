/* Lezzet House — Fixed Version */
const WHATSAPP_NUMBER = '902125553421';

const MENU_ITEMS = [
  { id: 's1', cat: 'starters', name: 'Humus Tabağı', price: 180, desc: 'Nohut, tahin, limon ve zeytinyağı; sıcak lavaş eşliğinde.', img: 'https://images.unsplash.com/photo-1593560708920-61dd98c46a4e?auto=format&fit=crop&w=500&q=80', tags: ['Vejetaryen'] },
  { id: 's2', cat: 'starters', name: 'İçli Köfte', price: 220, desc: 'Bulgurlu hamurun içinde cevizli harç.', img: 'https://images.unsplash.com/photo-1625944525533-473f1b3d9684?auto=format&fit=crop&w=500&q=80', tags: ['Şef Özel'] },
];

const STATE = {
  cart: JSON.parse(localStorage.getItem('lezzet_cart') || '[]'),
  activeTab: 'all'
};

const fmt = (n) => '₺' + n.toLocaleString('tr-TR');

/* MENU */
const menuGrid = document.getElementById('menuGrid');

function renderMenu() {
  const items = STATE.activeTab === 'all'
    ? MENU_ITEMS
    : MENU_ITEMS.filter(i => i.cat === STATE.activeTab);

  menuGrid.innerHTML = items.map(item => {
    const inCart = STATE.cart.some(c => c.id === item.id);

    return `
      <article class="menu-card">
        <img src="${item.img}" alt="${item.name}"/>
        <h3>${item.name}</h3>
        <p>${item.desc}</p>
        <strong>${fmt(item.price)}</strong>
        <button data-add="${item.id}">
          ${inCart ? 'Eklendi' : 'Ekle'}
        </button>
      </article>
    `;
  }).join('');
}

renderMenu();

/* CART */
const cartBody = document.getElementById('cartBody');
const cartTotal = document.getElementById('cartTotal');

function saveCart() {
  localStorage.setItem('lezzet_cart', JSON.stringify(STATE.cart));
}

function addToCart(id) {
  const item = MENU_ITEMS.find(i => i.id === id);
  if (!item) return;

  const existing = STATE.cart.find(c => c.id === id);

  if (existing) {
    existing.qty++;
  } else {
    STATE.cart.push({
      id: item.id,
      name: item.name,
      price: item.price,
      qty: 1
    });
  }

  saveCart();
  renderCart();
  renderMenu();
}

function renderCart() {
  if (STATE.cart.length === 0) {
    cartBody.innerHTML = 'Sepet boş';
    cartTotal.textContent = '₺0';
    return;
  }

  cartBody.innerHTML = STATE.cart.map(c => `
    <div>
      ${c.name} x ${c.qty} = ${fmt(c.price * c.qty)}
    </div>
  `).join('');

  const total = STATE.cart.reduce((s, c) => s + c.price * c.qty, 0);
  cartTotal.textContent = fmt(total);

  /* WhatsApp FIX */
  let msg = `Merhaba Lezzet House,\n\nSipariş:\n`;

  STATE.cart.forEach(c => {
    msg += `${c.name} x ${c.qty} = ${fmt(c.price * c.qty)}\n`;
  });

  msg += `\nToplam: ${fmt(total)}`;

  const encoded = encodeURIComponent(msg);

  document.getElementById('cartWa').href =
    `https://wa.me/${WHATSAPP_NUMBER}?text=${encoded}`;
}

renderCart();

/* EVENTS */
document.addEventListener('click', (e) => {
  const btn = e.target.closest('[data-add]');
  if (btn) addToCart(btn.dataset.add);
});