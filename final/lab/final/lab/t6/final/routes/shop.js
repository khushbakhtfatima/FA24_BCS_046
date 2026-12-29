const express = require('express');
const mongoose = require('mongoose');
const Product = require('../models/Product');
const router = express.Router();

// Home page: sare products database se
router.get('/', async (req, res) => {
    const products = await Product.find();
    res.render('index', { title: 'My Store', products });
});

// Ek product ki page
router.get('/products/:id', async (req, res) => {
    let product = null;
    if (mongoose.isValidObjectId(req.params.id)) {
        product = await Product.findById(req.params.id);
    }
    if (!product) {
        return res.status(404).render('404', { title: 'Product not found', message: 'Product not found' });
    }
    res.render('product', { title: product.name, product });
});

module.exports = router;
