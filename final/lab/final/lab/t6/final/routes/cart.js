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

    // Database se delete ho chuke products cart se nikalna
    const valid = cart.filter(i => products.some(p => p.id === i.productId));
    if (valid.length < cart.length) {
        req.session.cart = valid;
        res.locals.flash.error.push('A product is no longer available and was removed from your cart');
    }
    res.locals.cartCount = valid.reduce((sum, i) => sum + i.qty, 0);

    const items = valid
        .map(i => ({ product: products.find(p => p.id === i.productId), qty: i.qty }))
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

router.post('/update/:id', async (req, res) => {
    const cart = req.session.cart || [];
    const item = cart.find(i => i.productId === req.params.id);
    if (!item) return res.redirect('/cart');

    const qty = Number(req.body?.quantity);
    if (!Number.isInteger(qty)) {
        req.flash('error', 'Quantity must be a whole number');
        return res.redirect('/cart');
    }
    if (qty <= 0) {
        req.session.cart = cart.filter(i => i !== item);
        req.flash('success', 'Item removed');
        return res.redirect('/cart');
    }

    const product = await Product.findById(item.productId);
    if (!product) return res.redirect('/cart');

    const max = Math.min(Q, product.stock);
    if (qty > max) {
        req.flash('error', `You can have at most ${max} of ${product.name} in your cart`);
    } else {
        item.qty = qty;
        req.flash('success', 'Cart updated');
    }
    res.redirect('/cart');
});

router.post('/remove/:id', (req, res) => {
    req.session.cart = (req.session.cart || []).filter(i => i.productId !== req.params.id);
    req.flash('success', 'Item removed');
    res.redirect('/cart');
});

router.post('/clear', (req, res) => {
    req.session.cart = [];
    req.flash('success', 'Cart cleared');
    res.redirect('/cart');
});

module.exports = router;
