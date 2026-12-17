import { loadProducts, addToCart } from './script.js';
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
                    <a href="product.html"><img class="w-100" src="${image}" alt="${name}"></a>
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