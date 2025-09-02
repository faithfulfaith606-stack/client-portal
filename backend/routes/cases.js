const express = require('express');
const { body, validationResult } = require('express-validator');
const Case = require('../models/Case');
const User = require('../models/User');
const { authMiddleware } = require('../middleware/auth');

const router = express.Router();

// Case lookup (public endpoint with verification)
router.post('/lookup', [
  body('caseNumber').notEmpty().trim(),
  body('verificationData').isObject()
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ 
        message: 'Validation failed', 
        errors: errors.array() 
      });
    }

    const { caseNumber, verificationData } = req.body;
    const { email, dateOfBirth, phoneLastFour } = verificationData;

    const caseDoc = await Case.findOne({ 
      caseNumber: caseNumber.toUpperCase() 
    }).populate('clientId', 'email dateOfBirth phone name');

    if (!caseDoc) {
      return res.status(404).json({ message: 'Case not found' });
    }

    const client = caseDoc.clientId;
    let verified = false;

    if (email && client.email === email.toLowerCase()) {
      verified = true;
    } else if (dateOfBirth && client.dateOfBirth) {
      const clientDOB = new Date(client.dateOfBirth).toISOString().split('T')[0];
      const providedDOB = new Date(dateOfBirth).toISOString().split('T')[0];
      if (clientDOB === providedDOB) verified = true;
    } else if (phoneLastFour && client.phone) {
      const lastFour = client.phone.slice(-4);
      if (lastFour === phoneLastFour) verified = true;
    }

    if (!verified) {
      return res.status(403).json({ message: 'Verification failed. Please check your details.' });
    }

    res.json({
      caseNumber: caseDoc.caseNumber,
      status: caseDoc.status,
      caseType: caseDoc.caseType,
      balance: caseDoc.balance,
      description: caseDoc.description,
      documents: caseDoc.documents.filter(doc => doc.isPublic),
      createdAt: caseDoc.createdAt,
      dueDate: caseDoc.dueDate,
      clientName: client.name
    });

  } catch (error) {
    console.error('Case lookup error:', error);
    res.status(500).json({ message: 'Server error during case lookup' });
  }
});

// Get user's cases (authenticated)
router.get('/my-cases', authMiddleware, async (req, res) => {
  try {
    const cases = await Case.find({ clientId: req.user.id })
      .select('-notes')
      .sort({ createdAt: -1 });

    res.json(cases);
  } catch (error) {
    console.error('Get cases error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get specific case details (authenticated)
router.get('/:caseNumber', authMiddleware, async (req, res) => {
  try {
    const caseDoc = await Case.findOne({ 
      caseNumber: req.params.caseNumber.toUpperCase(),
      clientId: req.user.id 
    });

    if (!caseDoc) {
      return res.status(404).json({ message: 'Case not found' });
    }

    res.json(caseDoc);
  } catch (error) {
    console.error('Get case error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;