// Estado inicial do carrinho
let cart = [{
    id: 'spiced-mint',
    name: 'Spiced Mint Candleaf®',
    price: 9.99,
    quantity: 1,
    waxColor: '#88D997'
}];

let lastRemovedItem = null;
let toastTimer = null;

// Elementos do DOM
const cartItemsContainer = document.getElementById('cartItemsContainer');
const emptyCartState = document.getElementById('emptyCartState');
const cartFooterBar = document.getElementById('cartFooterBar');
const subtotalAmountEl = document.getElementById('subtotalAmount');
const cartBadgeEl = document.getElementById('cartBadge');
const discoveryBtn = document.getElementById('discoveryBtn');
const discoveryMenu = document.getElementById('discoveryMenu');
const backToShoppingBtn = document.getElementById('backToShoppingBtn');
const restoreSampleBtn = document.getElementById('restoreSampleBtn');
const checkoutBtn = document.getElementById('checkoutBtn');
const toastEl = document.getElementById('toast');
const toastMessageEl = document.getElementById('toastMessage');
const toastUndoBtn = document.getElementById('toastUndoBtn');

// Formata valores em USD ($ 9.99)
function formatCurrency(value) {
    return `$ ${value.toFixed(2)}`;
}

// Gera ilustração SVG da vela com a cor selecionada
function createCandleSVG(waxColor) {
    return `
    <svg width="78" height="92" viewBox="0 0 80 96" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <ellipse cx="40" cy="84" rx="26" ry="5" fill="#74371C" fill-opacity="0.12"/>
      <rect x="20" y="24" width="40" height="58" rx="4" fill="#FFFFFF" fill-opacity="0.88" stroke="#769B33" stroke-width="1.2"/>
      <rect x="22" y="34" width="36" height="45" rx="2" fill="${waxColor}" fill-opacity="0.72"/>
      <ellipse cx="40" cy="34" rx="18" ry="3.5" fill="#A9EFE4" fill-opacity="0.85"/>
      <path d="M40 24V33" stroke="#74371C" stroke-width="1.8" stroke-linecap="round"/>
      <rect x="26" y="47" width="28" height="22" rx="2" fill="#FFFFFF" fill-opacity="0.92"/>
      <circle cx="34" cy="54" r="3" fill="#769B33"/>
      <rect x="39" y="52.5" width="11" height="2.5" rx="1" fill="#74371C"/>
      <rect x="30" y="59" width="20" height="2" rx="1" fill="#816000" fill-opacity="0.7"/>
      <rect x="33" y="63" width="14" height="1.8" rx="0.9" fill="#816000" fill-opacity="0.5"/>
    </svg>
  `;
}

// Renderiza o carrinho e recalcula totais
function renderCart() {
    const totalUnits = cart.reduce((acc, item) => acc + item.quantity, 0);
    cartBadgeEl.textContent = totalUnits;

    if (cart.length === 0) {
        cartItemsContainer.innerHTML = '';
        emptyCartState.classList.remove('hidden');
        cartFooterBar.classList.add('hidden');
        return;
    }

    emptyCartState.classList.add('hidden');
    cartFooterBar.classList.remove('hidden');

    cartItemsContainer.innerHTML = cart
        .map((item) => {
            const lineTotal = item.price * item.quantity;
            return `
        <article class="cart-item-row" data-id="${item.id}">
          <div class="product-cell">
            <div class="product-thumb">
              ${createCandleSVG(item.waxColor)}
            </div>
            <div class="product-details">
              <h2>${item.name}</h2>
              <button type="button" class="remove-btn" data-action="remove" data-id="${item.id}">
                Remove
              </button>
            </div>
          </div>

          <div class="price-cell">${formatCurrency(item.price)}</div>

          <div class="qty-cell">
            <div class="qty-control" role="group" aria-label="Quantidade de ${item.name}">
              <button type="button" class="qty-btn plus" data-action="increase" data-id="${item.id}" aria-label="Aumentar quantidade">+</button>
              <span class="qty-value">${item.quantity}</span>
              <button type="button" class="qty-btn minus" data-action="decrease" data-id="${item.id}" aria-label="Diminuir quantidade">-</button>
            </div>
          </div>

          <div class="total-cell">${formatCurrency(lineTotal)}</div>
        </article>
      `;
        })
        .join('');

    const subtotal = cart.reduce((acc, item) => acc + item.price * item.quantity, 0);
    subtotalAmountEl.textContent = formatCurrency(subtotal);
}

// Exibe notificação Toast
function showToast(message, allowUndo = false) {
    toastMessageEl.textContent = message;
    if (allowUndo && lastRemovedItem) {
        toastUndoBtn.classList.remove('hidden');
    } else {
        toastUndoBtn.classList.add('hidden');
    }

    toastEl.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
        toastEl.classList.remove('show');
    }, 4000);
}

// Eventos de quantidade e remoção
cartItemsContainer.addEventListener('click', (event) => {
    const btn = event.target.closest('button[data-action]');
    if (!btn) return;

    const action = btn.dataset.action;
    const id = btn.dataset.id;
    const itemIndex = cart.findIndex((item) => item.id === id);
    if (itemIndex === -1) return;

    if (action === 'increase') {
        cart[itemIndex].quantity += 1;
        renderCart();
    } else if (action === 'decrease') {
        if (cart[itemIndex].quantity > 1) {
            cart[itemIndex].quantity -= 1;
            renderCart();
        } else {
            lastRemovedItem = {...cart[itemIndex] };
            cart.splice(itemIndex, 1);
            renderCart();
            showToast(`${lastRemovedItem.name} removido.`, true);
        }
    } else if (action === 'remove') {
        lastRemovedItem = {...cart[itemIndex] };
        cart.splice(itemIndex, 1);
        renderCart();
        showToast(`${lastRemovedItem.name} removido.`, true);
    }
});

// Desfazer remoção
toastUndoBtn.addEventListener('click', () => {
    if (!lastRemovedItem) return;
    const existing = cart.find((item) => item.id === lastRemovedItem.id);
    if (existing) {
        existing.quantity += lastRemovedItem.quantity;
    } else {
        cart.push(lastRemovedItem);
    }
    lastRemovedItem = null;
    toastEl.classList.remove('show');
    renderCart();
});

// Dropdown Discovery para adicionar novas velas
discoveryBtn.addEventListener('click', (event) => {
    event.stopPropagation();
    const isOpen = discoveryMenu.classList.toggle('open');
    discoveryBtn.setAttribute('aria-expanded', String(isOpen));
});

backToShoppingBtn.addEventListener('click', (event) => {
    event.preventDefault();
    event.stopPropagation();
    discoveryMenu.classList.add('open');
    discoveryBtn.setAttribute('aria-expanded', 'true');
});

discoveryMenu.addEventListener('click', (event) => {
    const itemBtn = event.target.closest('.dropdown-item');
    if (!itemBtn) return;

    const { id, name, price, color } = itemBtn.dataset;
    const numericPrice = parseFloat(price);
    const existing = cart.find((item) => item.id === id);

    if (existing) {
        existing.quantity += 1;
    } else {
        cart.push({
            id,
            name,
            price: numericPrice,
            quantity: 1,
            waxColor: color
        });
    }

    discoveryMenu.classList.remove('open');
    discoveryBtn.setAttribute('aria-expanded', 'false');
    renderCart();
    showToast(`${name} adicionado ao carrinho.`);
});

document.addEventListener('click', (event) => {
    if (!event.target.closest('#discoveryDropdown')) {
        discoveryMenu.classList.remove('open');
        discoveryBtn.setAttribute('aria-expanded', 'false');
    }
});

// Repor produto inicial quando o carrinho estiver vazio
restoreSampleBtn.addEventListener('click', () => {
    cart = [{
        id: 'spiced-mint',
        name: 'Spiced Mint Candleaf®',
        price: 9.99,
        quantity: 1,
        waxColor: '#88D997'
    }];
    renderCart();
});

// Simulação de Check-out
checkoutBtn.addEventListener('click', () => {
    const subtotal = cart.reduce((acc, item) => acc + item.price * item.quantity, 0);
    showToast(`A avançar para o Check-out (${formatCurrency(subtotal)})...`);
});

// Inicialização
renderCart();