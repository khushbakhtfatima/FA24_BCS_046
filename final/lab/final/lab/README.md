# Lab Final

Name: YOUR NAME
Roll number: YOUR-REG-046

N = 46, P = 9, Q = 4, T = 4600

## How to run
Required environment variables: `MONGO_URI`, `SESSION_SECRET` (optional: `PORT`, default 3000). MongoDB must be running.

1. Copy `.env.example` to `.env` and set `MONGO_URI` and `SESSION_SECRET`
2. `npm install`
3. `npm run seed`
4. `npm start`

## Routes
- GET / : home page with all products
- GET /products/:id : product page
- GET /cart : cart page with totals
- POST /cart/add/:id : add product to cart
- POST /cart/update/:id : change quantity
- POST /cart/remove/:id : remove one item
- POST /cart/clear : empty the cart

## Files changed
- app.js, seed.js, package.json, package-lock.json
- .gitignore, .env.example, README.md
- models/Product.js
- routes/shop.js, routes/cart.js
- middleware/locals.js, middleware/requestLogger.js
- views/index.ejs, views/product.ejs, views/cart.ejs, views/404.ejs, views/500.ejs
- views/partials/header.ejs, views/partials/footer.ejs
- public/css/style.css (moved), public/images/*.svg
- Removed: index.html, product.html, style.css

## AI tools used
Claude
