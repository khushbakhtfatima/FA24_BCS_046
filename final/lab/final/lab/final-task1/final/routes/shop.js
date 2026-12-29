const express = require('express');
const router = express.Router();

// Home page
router.get('/', (req, res) => {
    res.render('index', { title: 'My Store' });
});

// Product page (database se data Task 3 mein aayega)
router.get('/products/:id', (req, res) => {
    res.render('product', { title: 'Product Details' });
});

module.exports = router;
