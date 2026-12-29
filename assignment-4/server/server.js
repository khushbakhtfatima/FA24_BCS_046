import express from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { ObjectId } from 'mongodb';
import { fileURLToPath } from 'node:url';
import { db, initDb } from './db.js';
import { logger, requireAuth } from './middleware.js';

if (!process.env.JWT_SECRET) throw new Error('JWT_SECRET is missing in .env');

const app = express();
app.use(logger);
app.use(express.json());
app.use(express.static(fileURLToPath(new URL('../frontend', import.meta.url))));

const EMAIL = /^[^\s@]+@[^\s@]+\.[A-Za-z]{2,}$/;
const text = value => (typeof value === 'string' ? value.trim() : '');
const session = user => ({
    token: jwt.sign({ id: String(user._id) }, process.env.JWT_SECRET, { expiresIn: '2h' }),
    user: { id: String(user._id), name: user.name, email: user.email }
});

app.get('/api/products', async (req, res) => {
    res.json(await db.collection('products').find({}, { projection: { _id: 0 } }).sort({ id: 1 }).toArray());
});

app.get('/api/products/:id', async (req, res) => {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id < 1) {
        return res.status(400).json({ error: 'Invalid product id.' });
    }
    const product = await db.collection('products').findOne({ id }, { projection: { _id: 0 } });
    if (!product) return res.status(404).json({ error: 'Product not found.' });
    res.json(product);
});

app.post('/api/auth/register', async (req, res) => {
    const name = text(req.body?.name);
    const email = text(req.body?.email).toLowerCase();
    const password = req.body?.password;
    if (!name || !EMAIL.test(email) || typeof password !== 'string' || password.length < 8) {
        return res.status(400).json({ error: 'Name, valid email and password (8+ characters) are required.' });
    }
    const hash = await bcrypt.hash(password, 10);
    const user = { name, email, passwordHash: hash };
    try {
        await db.collection('users').insertOne(user); // adds user._id
    } catch (error) {
        if (error.code === 11000) return res.status(409).json({ error: 'Email is already registered.' });
        throw error;
    }
    res.status(201).json(session(user));
});

app.post('/api/auth/login', async (req, res) => {
    const email = text(req.body?.email).toLowerCase();
    const password = req.body?.password;
    if (!email || typeof password !== 'string' || !password) {
        return res.status(400).json({ error: 'Email and password are required.' });
    }
    const user = await db.collection('users').findOne({ email });
    const ok = user && await bcrypt.compare(password, user.passwordHash);
    if (!ok) return res.status(401).json({ error: 'Wrong email or password.' });
    res.json(session(user));
});

app.post('/api/orders', requireAuth, async (req, res) => {
    const { items } = req.body ?? {};
    const [name, email, phone, address] = ['name', 'email', 'phone', 'address'].map(k => text(req.body?.[k]));
    const validItems = Array.isArray(items) && items.length > 0 &&
        items.every(i => Number.isInteger(i?.id) && Number.isInteger(i?.qty) && i.qty > 0 && i.qty <= 100) &&
        new Set(items.map(i => i.id)).size === items.length;
    if (!validItems || !name || !EMAIL.test(email) || !phone || address.length < 10) {
        return res.status(400).json({ error: 'Invalid cart or checkout details.' });
    }

    // Prices come from the database, never from the browser
    const found = await db.collection('products').find({ id: { $in: items.map(i => i.id) } }).toArray();
    if (found.length !== items.length) {
        return res.status(400).json({ error: 'Cart contains an unknown product.' });
    }
    const prices = new Map(found.map(p => [p.id, p.price]));
    const orderItems = items.map(i => ({ productId: i.id, qty: i.qty, price: prices.get(i.id) }));
    const total = orderItems.reduce((sum, i) => sum + i.price * i.qty, 0);

    // One document holds the order and its items, tied to the logged-in user
    const createdAt = new Date();
    const { insertedId } = await db.collection('orders').insertOne({
        userId: new ObjectId(req.user.id), items: orderItems, total, name, email, phone, address, createdAt
    });
    res.status(201).json({ id: String(insertedId), total, created_at: createdAt });
});

app.use('/api', (req, res) => res.status(404).json({ error: 'Not found.' }));

app.use((error, req, res, next) => {
    const status = error.status || 500;
    if (status === 500) console.error(error);
    res.status(status).json({ error: status === 500 ? 'Server error.' : 'Bad request.' });
});

await initDb();
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`MyStore running at http://localhost:${PORT}`));
