require('dotenv').config();
const path = require('path');
const express = require('express');
const mongoose = require('mongoose');
const session = require('express-session');
const flash = require('connect-flash');
const shopRoutes = require('./routes/shop');
const cartRoutes = require('./routes/cart');
const setLocals = require('./middleware/locals');
const requestLogger = require('./middleware/requestLogger');

const app = express();
const PORT = process.env.PORT || 3000;

app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

app.use(requestLogger);
app.use(express.static(path.join(__dirname, 'public')));
app.use(express.urlencoded({ extended: false }));

app.use(session({
    secret: process.env.SESSION_SECRET,
    resave: false,
    saveUninitialized: false,
    cookie: { httpOnly: true, sameSite: 'lax', maxAge: 60 * 60 * 1000 }
}));
app.use(flash());

// Flash messages har view ko dena
app.use(setLocals);

app.use('/', shopRoutes);
app.use('/cart', cartRoutes);

// Unknown URL: 404
app.use((req, res) => {
    res.status(404).render('404', { title: 'Page not found', message: 'Page not found' });
});

// Error handler (4 parameters), sab se aakhir mein
app.use((err, req, res, next) => {
    console.error(err);
    res.status(500).render('500', { title: 'Server error' });
});

mongoose.connect(process.env.MONGO_URI)
    .then(() => {
        console.log('Connected to MongoDB');
        app.listen(PORT, () => {
            console.log(`Server running on http://localhost:${PORT}`);
        });
    })
    .catch((err) => {
        console.error('Could not connect to MongoDB:', err.message);
        process.exit(1);
    });
