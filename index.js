require('dotenv').config();
const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');
const Details = require('./model/details');
const { login, loginLimit, requireAdmin } = require('./auth');

for (const name of ['MONGO_URL', 'ADMIN_PASSWORD', 'JWT_SECRET']) {
  if (!process.env[name]) {
    console.error(`Missing environment variable: ${name}`);
    process.exit(1);
  }
}

const app = express();
app.set('trust proxy', 1); // Render sits behind a proxy; needed for per-visitor rate limits
app.use(cors({ origin: process.env.FRONTEND_URL || '*' }));
app.use(express.json({ limit: '20kb' }));

app.get('/', (req, res) => res.send('<h1>Welcome to Backend</h1>'));
app.post('/admin/login', loginLimit, login);

app.post('/details', async (req, res) => {
  try {
    const { Title, Date, Description, Category } = req.body;
    await Details.create({ Title, Date, Description, Category, status: 'pending' });
    res.status(201).json({ message: 'Details Updated', isStored: true });
  } catch (err) {
    console.error(err.message);
    res.status(400).json({ message: 'Details Update failed', isStored: false });
  }
});

const list = (status) => async (req, res) => {
  try {
    res.json(await Details.find({ status }));
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ message: 'Could not load events' });
  }
};

const review = (status) => async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) return res.status(404).json({ message: 'Event not found' });
  try {
    const event = await Details.findByIdAndUpdate(req.params.id, { status }, { new: true });
    if (!event) return res.status(404).json({ message: 'Event not found' });
    res.json(event);
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ message: 'Could not update the event' });
  }
};

app.get('/details', list('approved'));
app.get('/details/pending', requireAdmin, list('pending'));
app.put('/details/:id/approve', requireAdmin, review('approved'));
app.put('/details/:id/reject', requireAdmin, review('rejected'));

mongoose.connect(process.env.MONGO_URL)
  .then(() => console.log('Connected to MongoDB'))
  .catch((err) => console.error('MongoDB connection failed:', err.message));

const port = process.env.PORT || 3001;
app.listen(port, () => console.log(`Server is running on port: ${port}`));
