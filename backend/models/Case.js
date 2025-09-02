const mongoose = require('mongoose');

const caseSchema = new mongoose.Schema({
  caseNumber: {
    type: String,
    required: true,
    unique: true,
    uppercase: true
  },
  clientId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  status: {
    type: String,
    enum: ['Open', 'In Progress', 'Under Review', 'Closed', 'Pending'],
    default: 'Open'
  },
  caseType: {
    type: String,
    required: true,
    enum: ['Legal', 'Administrative', 'Consultation', 'Document Review']
  },
  balance: {
    type: Number,
    default: 0
  },
  description: {
    type: String,
    required: true
  },
  documents: [{
    title: String,
    filename: String,
    uploadDate: { type: Date, default: Date.now },
    fileId: mongoose.Schema.Types.ObjectId,
    isPublic: { type: Boolean, default: false }
  }],
  notes: [{
    content: String,
    author: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    timestamp: { type: Date, default: Date.now },
    isPrivate: { type: Boolean, default: true }
  }],
  priority: {
    type: String,
    enum: ['Low', 'Medium', 'High', 'Urgent'],
    default: 'Medium'
  },
  dueDate: Date,
  assignedTo: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('Case', caseSchema);