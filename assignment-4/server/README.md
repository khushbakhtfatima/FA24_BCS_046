# How to run the server

Needs Node.js 20.6 or newer and MongoDB (local Community Server or Atlas).

1. Start MongoDB.
2. Copy `.env.example` to `.env`, then set `MONGODB_URI` (the default works for a local install) and a long random `JWT_SECRET`.
3. In this folder run `npm install`, then `npm start`.
4. Open http://localhost:3000 (do not double-click the HTML files).

Database `mystore` has the collections `products`, `users` and `orders`. The 8 products are added automatically from `seed.json`.

## API
| Method | Route | Success | Errors |
|---|---|---|---|
| GET | /api/products | 200 | |
| GET | /api/products/:id | 200 | 400, 404 |
| POST | /api/auth/register | 201 | 400, 409 |
| POST | /api/auth/login | 200 | 400, 401 |
| POST | /api/orders (Bearer token) | 201 | 400, 401 |

Passwords are hashed with bcrypt. Login returns a JWT that lasts 2 hours.
