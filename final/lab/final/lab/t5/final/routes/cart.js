const express = require('express');
const mongoose = require('mongoose');
const Product = require('../models/Product');
const router = express.Router();

// Roll number 046: Q = (46 % 5) + 3 = 4
const Q = 4;

router.post('/add/:id', async (req, res) => {
    let product = null;
    if (mongoose.isValidObjectId(req.params.id)) {
        product = await Product.findById(req.params.id);
    }
    if (!product) {
        return res.status(404).render('404', { title: 'Product not found', message: 'Product not found' });
    }

    const back = req.get('Referrer') || '/';
    // Card se quantity nahi aati, is liye 1
    const qty = Number(req.body?.quantity ?? 1);

    if (product.stock < 1) {
        req.flash('error', `${product.name} is out of stock`);
        return res.redirect(back);
    }
    if (!Number.isInteger(qty) || qty < 1) {
        req.flash('error', 'Quantity must be a whole number, 1 or more');
        return res.redirect(back);
    }

    const cart = req.session.cart || [];
    const item = cart.find(i => i.productId === product.id);
    const max = Math.min(Q, product.stock);
    const total = (item ? item.qty : 0) + qty;

    if (total > max) {
        req.flash('error', `You can have at most ${max} of ${product.name} in your cart`);
        return res.redirect(back);
    }

    if (item) {
        item.qty = total;
    } else {
        cart.push({ productId: product.id, qty });
    }
    req.session.cart = cart;
    req.flash('success', `${product.name} added to cart`);
    res.redirect(back);
});

// Roll number 046: T = 46 x 100
const T = 4600;

router.get('/', async (req, res) => {
    const cart = req.session.cart || [];
    const ids = cart.map(i => i.productId);
    const products = await Product.find({ _id: { $in: ids } });

    const items = cart
        .map(i => ({ product: products.find(p => p.id === i.productId), qty: i.qty }))
        .filter(i => i.product)
        .map(i => ({ ...i, lineTotal: i.product.price * i.qty }));

    const subtotal = items.reduce((sum, i) => sum + i.lineTotal, 0);
    const shipping = subtotal >= T ? 0 : 200;

    res.render('cart', {
        title: 'Your Cart',
        items,
        subtotal,
        shipping,
        total: subtotal + shipping,
        remaining: T - subtotal
    });
});

module.exports = router;
