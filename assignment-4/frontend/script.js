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
// Calls the backend and returns the JSON, or throws the server's error message
export async function api(path, body) {
    const token = localStorage.getItem('mystore-token');
    const response = await fetch(`/api${path}`, {
        method: body ? 'POST' : 'GET',
        headers: {
            ...(body && { 'Content-Type': 'application/json' }),
            ...(token && { Authorization: `Bearer ${token}` })
        },
        body: body && JSON.stringify(body)
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) {
        throw Object.assign(new Error(data.error || `HTTP ${response.status}`), { status: response.status });
    }
    return data;
}
export const loadProducts = () => api('/products');
export const isLoggedIn = () => Boolean(localStorage.getItem('mystore-token'));
export const saveToken = token => localStorage.setItem('mystore-token', token);
export const logout = () => localStorage.removeItem('mystore-token');
function showAuthLink() {
    const link = document.querySelector('#auth-link');
    if (!isLoggedIn()) return;
    link.textContent = 'Logout';
    link.addEventListener('click', event => {
        event.preventDefault();
        logout();
        location.href = 'index.html';
    });
}
showAuthLink();
updateCount();
window.addEventListener('pageshow', event => {
    if (event.persisted) location.reload();
});