import jwt from 'jsonwebtoken';

// Custom middleware 1: log method, URL, status and time of every request
export function logger(req, res, next) {
    const start = Date.now();
    res.on('finish', () => {
        console.log(`${req.method} ${req.originalUrl} ${res.statusCode} ${Date.now() - start}ms`);
    });
    next();
}

// Custom middleware 2: only allow requests with a valid token
export function requireAuth(req, res, next) {
    const [type, token] = (req.headers.authorization || '').split(' ');
    if (type !== 'Bearer' || !token) return res.status(401).json({ error: 'Please log in.' });
    try {
        req.user = jwt.verify(token, process.env.JWT_SECRET);
        next();
    } catch {
        res.status(401).json({ error: 'Session expired. Please log in again.' });
    }
}
