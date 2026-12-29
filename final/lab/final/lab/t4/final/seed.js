require('dotenv').config();
const mongoose = require('mongoose');
const Product = require('./models/Product');

const img = (text) => `/images/${text.toLowerCase().replace('+', '-')}.svg`;

const products = [
    { name: 'Classic T-Shirt', price: 1800, category: 'Clothing', image: img('Shirt'), description: 'A comfortable cotton T-shirt for everyday use.' },
    { name: 'Everyday Shoes', price: 4500, category: 'Clothing', image: img('Shoes'), description: 'Lightweight shoes for daily walking.' },
    { name: 'Canvas Bag', price: 2500, category: 'Accessories', image: img('Bag'), description: 'A roomy bag for books and essentials.' },
    { name: 'Minimal Watch', price: 3000, category: 'Accessories', image: img('Watch'), description: 'A simple watch with a clean dial.' },
    { name: 'Cotton Cap', price: 800, category: 'Clothing', image: img('Cap'), description: 'A soft cap with an adjustable strap.' },
    { name: 'Leather Wallet', price: 1200, category: 'Accessories', image: img('Wallet'), description: 'A slim wallet with card slots.', stock: 2 },
    { name: 'Sun Glasses', price: 1500, category: 'Accessories', image: img('Glasses'), description: 'Stylish glasses for sunny days.', stock: 0 },
    { name: 'Headphones', price: 3500, category: 'Electronics', image: img('Headphones'), description: 'Over-ear headphones with clear sound.' },
    { name: 'Power Bank', price: 2800, category: 'Electronics', image: img('Power+Bank'), description: 'A compact charger for your phone.' }
];

async function seed() {
    try {
        await mongoose.connect(process.env.MONGO_URI);
        await Product.deleteMany({});
        await Product.insertMany(products);
        console.log(`Seeded ${products.length} products`);
    } catch (err) {
        console.error('Seeding failed:', err.message);
        process.exitCode = 1;
    } finally {
        await mongoose.disconnect();
    }
}

seed();
