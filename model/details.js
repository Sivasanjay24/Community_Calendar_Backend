const mongoose = require('mongoose');

const text = (maxlength) => ({ type: String, required: true, trim: true, maxlength });

const DetailsSchema = new mongoose.Schema({
  Title: text(120),
  Date: { type: Date, required: true },
  Description: text(2000),
  Category: { type: String, required: true, enum: ['Meeting', 'Music', 'Sports', 'Festival', 'Market'] },
  status: { type: String, default: 'pending', enum: ['pending', 'approved', 'rejected'] },
});

module.exports = mongoose.model('detail', DetailsSchema);
