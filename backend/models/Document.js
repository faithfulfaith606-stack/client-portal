const mongoose = require('mongoose');

const documentSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true
  },
  template: {
    type: String,
    required: true
  },
  category: {
    type: String,
    enum: ['Invoice', 'Notice', 'Report', 'Agreement', 'Other'],
    default: 'Other'
  },
  variables: [{
    name: String,
    type: { type: String, enum: ['text', 'number', 'date', 'boolean'] },
    required: { type: Boolean, default: false },
    defaultValue: String
  }],
  isActive: {
    type: Boolean,
    default: true
  },
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('Document', documentSchema);