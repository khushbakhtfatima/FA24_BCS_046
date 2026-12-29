const express = require('express');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

const products = [
  { id: 1, name: 'Wireless Mouse', price: 1800, inStock: true },
  { id: 2, name: 'Mechanical Keyboard', price: 7500, inStock: true },
  { id: 3, name: 'USB-C Hub', price: 3200, inStock: false },
  { id: 4, name: '27-inch Monitor', price: 48000, inStock: true },
  { id: 5, name: 'Laptop Stand', price: 2500, inStock: true },
];

// Serves the HTML page from the same origin, so no CORS setup is needed
app.use(express.static(path.join(__dirname, 'public')));

app.get('/api/products', (req, res) => {
  res.status(200).json(products);
});

app.listen(PORT, () => console.log(`Server running at http://localhost:${PORT}`));
