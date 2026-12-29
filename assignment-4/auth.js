import { api, saveToken } from './script.js';
const form = document.querySelector('#auth-form');
const errorBox = document.querySelector('#error');
form.addEventListener('submit', async event => {
    event.preventDefault();
    errorBox.classList.add('d-none');
    const body = Object.fromEntries([...form.querySelectorAll('input')].map(i => [i.id, i.value]));
    try {
        const { token } = await api(`/auth/${form.dataset.mode}`, body);
        saveToken(token);
        const next = new URLSearchParams(location.search).get('next');
        location.href = next === 'cart.html' ? 'cart.html' : 'index.html';
    } catch (error) {
        errorBox.textContent = error.message;
        errorBox.classList.remove('d-none');
    }
});
