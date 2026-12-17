import { loadProducts, getCart, setQuantity, removeFromCart, clearCart } from './script.js';
const list = document.querySelector('#cart-items');
const total = document.querySelector('#cart-total');
const form = document.querySelector('#checkout-form');
const message = document.querySelector('#message');
let products = [];
const cartLines = () => getCart()
    .map(item => ({ ...products.find(p => p.id === item.id), qty: item.qty }))
    .filter(line => line.name);
function render() {
    const lines = cartLines();
    list.innerHTML = lines.length
        ? lines.map(({ id, name, price, qty }) => `
            <div class="d-flex flex-wrap align-items-center gap-3 border-bottom py-2">
                <strong class="me-auto">${name}</strong>
                <span>Rs. ${price}</span>
                <input type="number" min="1" value="${qty}" data-id="${id}" class="form-control w-auto">
                <span>Rs. ${price * qty}</span>
                <button class="btn btn-outline-danger btn-sm" data-remove="${id}">Remove</button>
            </div>`).join('')
        : '<p>Your cart is empty.</p>';
    total.textContent = `Rs. ${lines.reduce((sum, { price, qty }) => sum + price * qty, 0)}`;
}
list.addEventListener('change', ({ target }) => {
    if (!target.dataset.id) return;
    const qty = Math.max(1, Math.floor(Number(target.value)) || 1);
    setQuantity(Number(target.dataset.id), qty);
    render();
});
list.addEventListener('click', ({ target }) => {
    if (!target.dataset.remove) return;
    removeFromCart(Number(target.dataset.remove));
    render();
});
const rules = {
    name: [/^[A-Za-z][A-Za-z .'-]{1,49}$/, 'Enter your name.'],
    email: [/^[^\s@]+@[^\s@]+\.[A-Za-z]{2,}$/, 'Enter a valid email.'],
    phone: [/^(\+92|0)3\d{2}[- ]?\d{7}$/, 'Enter a valid number, like 03001234567.'],
    address: [/^[\s\S]{10,200}$/, 'Enter your full address (at least 10 characters).']
};
function validate(id) {
    const input = document.querySelector(`#${id}`);
    const [pattern, error] = rules[id];
    const valid = pattern.test(input.value.trim());
    input.classList.toggle('is-invalid', !valid);
    input.nextElementSibling.textContent = valid ? '' : error;
    return valid;
}
form.addEventListener('submit', event => {
    event.preventDefault();
    message.classList.add('d-none');
    const allValid = Object.keys(rules).map(validate).every(Boolean);
    if (!allValid) return;
    if (cartLines().length === 0) {
        alert('Your cart is empty.');
        return;
    }
    message.textContent = `Order placed! Total: ${total.textContent}`;
    message.classList.remove('d-none');
    clearCart();
    form.reset();
    render();
});
try {
    products = await loadProducts();
    render();
} catch (error) {
    list.textContent = 'Could not load your cart.';
    console.warn(error);
}