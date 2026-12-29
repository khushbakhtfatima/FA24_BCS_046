// Har view ko cart count aur flash messages dena
module.exports = (req, res, next) => {
    const cart = req.session.cart || [];
    res.locals.cartCount = cart.reduce((sum, i) => sum + i.qty, 0);
    res.locals.flash = { success: req.flash('success'), error: req.flash('error') };
    next();
};
