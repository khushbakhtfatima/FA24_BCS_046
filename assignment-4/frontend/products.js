import { api, loadProducts, addToCart } from './script.js';
const grid = document.querySelector('#product-grid');
document.addEventListener('click', event => {
    const button = event.target.closest('button[data-id]');
    if (button) addToCart(Number(button.dataset.id));
});
if (grid) {
    try {
        const products = await loadProducts();
        grid.innerHTML = products.map(({ id, name, price, image }) => `
            <div class="col">
                <div class="card p-2">
                    <a href="product.html?id=${id}"><img class="w-100" src="${image}" alt="${name}"></a>
                    <h5>${name}</h5>
                    <p>Rs. ${price}</p>
                    <button class="btn btn-dark" data-id="${id}">Add to Cart</button>
                </div>
            </div>`).join('');
    } catch (error) {
        grid.textContent = 'Could not load products.';
        console.warn(error);
    }
}
const detail = document.querySelector('#product-detail');
if (detail) {
    try {
        const id = new URLSearchParams(location.search).get('id') || 1;
        const { name, price, image, description } = await api(`/products/${encodeURIComponent(id)}`);
        detail.innerHTML = `
            <div class="col-md-6">
                <img class="img-fluid" src="${image.replace('w=400', 'w=800')}" alt="${name}">
            </div>
            <div class="col-md-6">
                <h1>${name}</h1>
                <h3>Rs. ${price}</h3>
                <p>${description}</p>
                <p>Available: In stock</p>
                <button class="btn btn-dark" data-id="${Number(id)}">Add to Cart</button>
            </div>`;
    } catch (error) {
        detail.textContent = error.message;
    }
}
