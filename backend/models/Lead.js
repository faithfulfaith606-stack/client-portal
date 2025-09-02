const mongoose = require('mongoose');

const leadSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true
  },
  email: {
    type: String,
    required: true,
    lowercase: true,
    trim: true
  },
  phone: {
    type: String,
    required: true,
    trim: true
  },
  state: {
    type: String,
    required: true,
    uppercase: true
  },
  county: {
    type: String,
    required: true,
    trim: true
  },
  status: {
    type: String,
    enum: ['New', 'Contacted', 'Interested', 'Not Interested', 'Converted'],
    default: 'New'
  },
  source: {
    type: String,
    enum: ['Website', 'Referral', 'Advertisement', 'Import', 'Cold Call'],
    default: 'Import'
  },
  notes: [{
    content: String,
    author: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    timestamp: { type: Date, default: Date.now }
  }],
  lastContactDate: Date,
  assignedTo: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  campaignHistory: [{
    campaignType: String,
    date: { type: Date, default: Date.now },
    result: String
  }]
}, {
  timestamps: true
});

leadSchema.index({ state: 1, county: 1 });
leadSchema.index({ email: 1 });
leadSchema.index({ name: 'text', email: 'text' });

module.exports = mongoose.model('Lead', leadSchema);