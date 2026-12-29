// Carrinho guardado pela página de encomendas
const cart = JSON.parse(localStorage.getItem('cart')) || [{
    id: 'spiced-mint',
    name: 'Spiced Mint Candleaf®',
    price: 9.99,
    quantity: 1,
    waxColor: '#88D997'
}];

const provinces = {
    IT: ['Bologna', 'Firenze', 'Genova', 'Milano', 'Napoli', 'Palermo', 'Roma', 'Torino', 'Venezia'],
    PT: ['Aveiro', 'Beja', 'Braga', 'Bragança', 'Castelo Branco', 'Coimbra', 'Évora', 'Faro', 'Guarda',
        'Leiria', 'Lisboa', 'Portalegre', 'Porto', 'Santarém', 'Setúbal', 'Viana do Castelo',
        'Vila Real', 'Viseu', 'Açores', 'Madeira'
    ]
};

const form = document.getElementById('detailsForm');
const countryEl = document.getElementById('country');
const provinceEl = document.getElementById('province');
const couponForm = document.getElementById('couponForm');
const couponInput = document.getElementById('couponInput');
const couponBtn = document.getElementById('couponBtn');
const toastEl = document.getElementById('toast');
const toastMessageEl = document.getElementById('toastMessage');
let toastTimer = null;

function formatCurrency(value) {
    return `$ ${value.toFixed(2)}`;
}

// Mesma ilustração da vela usada no carrinho
function createCandleSVG(waxColor) {
    return `
    <svg width="78" height="92" viewBox="0 0 80 96" fill="none" aria-hidden="true">
      <ellipse cx="40" cy="84" rx="26" ry="5" fill="#74371C" fill-opacity="0.12"/>
      <rect x="20" y="24" width="40" height="58" rx="4" fill="#FFFFFF" stroke="#769B33" stroke-width="1.2"/>
      <rect x="22" y="34" width="36" height="45" rx="2" fill="${waxColor}" fill-opacity="0.72"/>
      <ellipse cx="40" cy="34" rx="18" ry="3.5" fill="#A9EFE4" fill-opacity="0.85"/>
      <path d="M40 24V33" stroke="#74371C" stroke-width="1.8" stroke-linecap="round"/>
      <rect x="26" y="47" width="28" height="22" rx="2" fill="#FFFFFF" fill-opacity="0.92"/>
      <circle cx="34" cy="54" r="3" fill="#769B33"/>
      <rect x="39" y="52.5" width="11" height="2.5" rx="1" fill="#74371C"/>
      <rect x="30" y="59" width="20" height="2" rx="1" fill="#816000" fill-opacity="0.7"/>
    </svg>`;
}

function renderSummary() {
    document.getElementById('summaryItems').innerHTML = cart.length ?
        cart.map((item) => `
        <li class="summary-item">
            <div class="summary-thumb">
                ${createCandleSVG(item.waxColor)}
                <span class="summary-qty">${item.quantity}</span>
            </div>
            <div>
                <h3>${item.name}</h3>
                <p class="summary-price">${formatCurrency(item.price)}</p>
            </div>
        </li>`).join('') :
        '<li>O teu carrinho está vazio.</li>';

    const subtotal = cart.reduce((acc, item) => acc + item.price * item.quantity, 0);
    document.getElementById('subtotal').textContent = formatCurrency(subtotal);
    document.getElementById('total').textContent = formatCurrency(subtotal);
    document.getElementById('shippingBtn').disabled = cart.length === 0;
}

function fillProvinces() {
    provinceEl.innerHTML = '<option value="">Province</option>' +
        provinces[countryEl.value].map((p) => `<option>${p}</option>`).join('');
}

function showToast(message) {
    toastMessageEl.textContent = message;
    toastEl.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove('show'), 4000);
}

// Preenche o formulário com os dados guardados
function restoreInfo() {
    const saved = JSON.parse(localStorage.getItem('checkoutInfo'));
    if (!saved) return;
    countryEl.value = saved.country;
    fillProvinces();
    Object.entries(saved).forEach(([name, value]) => {
        const field = form.elements[name];
        if (!field) return;
        if (field.type === 'checkbox') field.checked = value === 'on';
        else field.value = value;
    });
}

countryEl.addEventListener('change', fillProvinces);

couponInput.addEventListener('input', () => {
    couponBtn.disabled = couponInput.value.trim() === '';
});

couponForm.addEventListener('submit', (event) => {
    event.preventDefault();
    showToast('Esse código não é válido.');
});

form.addEventListener('submit', (event) => {
    event.preventDefault();

    const contact = form.elements.contact;
    const value = contact.value.trim();
    const isEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
    const isPhone = /^\+?[\d\s]{9,15}$/.test(value);
    if (!isEmail && !isPhone) {
        contact.setCustomValidity('Escreve um email ou um número de telemóvel válido.');
        contact.reportValidity();
        return;
    }

    if (form.elements.saveInfo.checked) {
        localStorage.setItem('checkoutInfo', JSON.stringify(Object.fromEntries(new FormData(form))));
    } else {
        localStorage.removeItem('checkoutInfo');
    }
    showToast('Dados confirmados. A página de envio ainda não existe.');
});

form.elements.contact.addEventListener('input', (event) => event.target.setCustomValidity(''));

fillProvinces();
restoreInfo();
renderSummary();