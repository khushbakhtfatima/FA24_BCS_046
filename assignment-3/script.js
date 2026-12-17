const KEY = 'mystore-cart';
// In-memory cart, saved so it survives page changes
let cart = [];
try {
    const saved = JSON.parse(localStorage.getItem(KEY));
    if (Array.isArray(saved)) cart = saved;
} catch {
    cart = [];
}
export const getCart = () => cart;
function updateCount() {
    document.querySelector('#cart-count').textContent =
        cart.reduce((sum, item) => sum + item.qty, 0);
}
function save(nextCart) {
    cart = nextCart;
    localStorage.setItem(KEY, JSON.stringify(cart));
    updateCount();
}
export function addToCart(id) {
    const exists = cart.some(item => item.id === id);
    save(exists
        ? cart.map(item => item.id === id ? { ...item, qty: item.qty + 1 } : item)
        : [...cart, { id, qty: 1 }]);
}
export function setQuantity(id, qty) {
    save(cart.map(item => item.id === id ? { ...item, qty } : item));
}
export const removeFromCart = id => save(cart.filter(item => item.id !== id));
export const clearCart = () => save([]);
export async function loadProducts() {
    const response = await fetch('products.json');
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    return response.json();
}
updateCount();
window.addEventListener('pageshow', event => {
    if (event.persisted) location.reload();
});