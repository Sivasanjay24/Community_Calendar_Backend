const crypto = require('crypto');
const jwt = require('jsonwebtoken');
const rateLimit = require('express-rate-limit');

const hash = (value) => crypto.createHash('sha256').update(String(value)).digest();

const loginLimit = rateLimit({ windowMs: 15 * 60 * 1000, limit: 10, message: { message: 'Too many attempts. Try again in 15 minutes.' } });

function login(req, res) {
  const password = req.body?.password ?? '';
  if (!crypto.timingSafeEqual(hash(password), hash(process.env.ADMIN_PASSWORD))) {
    return res.status(401).json({ message: 'Wrong password' });
  }
  res.json({ token: jwt.sign({ role: 'admin' }, process.env.JWT_SECRET, { expiresIn: '2h' }) });
}

function requireAdmin(req, res, next) {
  const token = (req.headers.authorization || '').replace(/^Bearer /, '');
  try {
    const { role } = jwt.verify(token, process.env.JWT_SECRET, { algorithms: ['HS256'] });
    if (role !== 'admin') throw new Error('Not admin');
    next();
  } catch {
    res.status(401).json({ message: 'Admin login required' });
  }
}

module.exports = { login, loginLimit, requireAdmin };
