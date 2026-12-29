const jwt = require('jsonwebtoken');

function requireAdmin(req, res, next) {
    const token = req.headers.authorization?.split(' ')[1];
    if (!token) return res.sendStatus(401);

    try {
        const user = jwt.verify(token, process.env.JWT_SECRET);
        if (user.role !== 'admin') return res.sendStatus(403);
        req.user = user;
        return next();
    } catch (error) {
        return res.sendStatus(401);
    }
}

module.exports = { requireAdmin };
