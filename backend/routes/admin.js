const express = require('express');
const { body, validationResult } = require('express-validator');
const csv = require('csv-parser');
const multer = require('multer');
const fs = require('fs');
const Lead = require('../models/Lead');
const Case = require('../models/Case');
const User = require('../models/User');
const Document = require('../models/Document');
const { authMiddleware, adminMiddleware } = require('../middleware/auth');
const twilioService = require('../services/twilioService');
const pdfService = require('../services/pdfService');

const router = express.Router();

router.use(authMiddleware);
router.use(adminMiddleware);

const upload = multer({ 
  dest: 'uploads/',
  fileFilter: (req, file, cb) => {
    if (file.mimetype === 'text/csv' || file.originalname.endsWith('.csv')) {
      cb(null, true);
    } else {
      cb(new Error('Only CSV files are allowed'));
    }
  }
});

// Get all leads with filtering
router.get('/leads', async (req, res) => {
  try {
    const { state, county, status, search, page = 1, limit = 50 } = req.query;
    
    let query = {};
    
    if (state) query.state = state.toUpperCase();
    if (county) query.county = new RegExp(county, 'i');
    if (status) query.status = status;
    if (search) {
      query.$or = [
        { name: new RegExp(search, 'i') },
        { email: new RegExp(search, 'i') },
        { phone: new RegExp(search, 'i') }
      ];
    }

    const leads = await Lead.find(query)
      .populate('assignedTo', 'name email')
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await Lead.countDocuments(query);

    res.json({
      leads,
      totalPages: Math.ceil(total / limit),
      currentPage: page,
      total
    });
  } catch (error) {
    console.error('Get leads error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Import leads from CSV
router.post('/leads/import', upload.single('csvFile'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: 'No CSV file provided' });
    }

    const results = await new Promise((resolve, reject) => {
      const data = [];
      fs.createReadStream(req.file.path)
        .pipe(csv())
        .on('data', (row) => {
          const lead = {
            name: row.name || row.Name || '',
            email: (row.email || row.Email || '').toLowerCase().trim(),
            phone: (row.phone || row.Phone || '').trim(),
            state: (row.state || row.State || '').toUpperCase().trim(),
            county: (row.county || row.County || '').trim()
          };
          
          if (lead.name && lead.email && lead.phone && lead.state) {
            data.push(lead);
          }
        })
        .on('end', () => resolve(data))
        .on('error', reject);
    });

    let imported = 0;
    let skipped = 0;

    for (const leadData of results) {
      try {
        const existingLead = await Lead.findOne({ email: leadData.email });
        if (!existingLead) {
          await Lead.create(leadData);
          imported++;
        } else {
          skipped++;
        }
      } catch (error) {
        console.error('Error importing lead:', leadData, error);
        skipped++;
      }
    }

    fs.unlinkSync(req.file.path);

    res.json({
      message: `Import completed. ${imported} leads imported, ${skipped} skipped.`,
      imported,
      skipped,
      total: results.length
    });

  } catch (error) {
    console.error('CSV import error:', error);
    res.status(500).json({ message: 'Error importing CSV file' });
  }
});

// Add note to lead
router.post('/leads/:id/notes', [
  body('content').notEmpty().trim()
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const lead = await Lead.findById(req.params.id);
    if (!lead) {
      return res.status(404).json({ message: 'Lead not found' });
    }

    lead.notes.push({
      content: req.body.content,
      author: req.user.id
    });

    await lead.save();
    await lead.populate('notes.author', 'name');

    res.json({ message: 'Note added successfully', lead });
  } catch (error) {
    console.error('Add note error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get campaign leads by state/county
router.get('/campaign/leads', async (req, res) => {
  try {
    const { states, counties, status = 'New' } = req.query;
    
    let query = { status };
    
    if (states) {
      const stateList = states.split(',').map(s => s.toUpperCase().trim());
      query.state = { $in: stateList };
    }
    
    if (counties) {
      const countyList = counties.split(',').map(c => c.trim());
      query.county = { $in: countyList };
    }

    const leads = await Lead.find(query)
      .select('name email phone state county')
      .sort({ createdAt: -1 });

    res.json({
      leads,
      count: leads.length,
      filters: { states, counties, status }
    });
  } catch (error) {
    console.error('Campaign leads error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Create voicemail campaign
router.post('/campaign/voicemail', [
  body('leadIds').isArray(),
  body('message').notEmpty(),
  body('agencyName').notEmpty(),
  body('callbackNumber').notEmpty()
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { leadIds, message, agencyName, callbackNumber } = req.body;

    const leads = await Lead.find({ _id: { $in: leadIds } });
    
    let successful = 0;
    let failed = 0;

    for (const lead of leads) {
      try {
        const personalizedMessage = message
          .replace('{{name}}', lead.name)
          .replace('{{agencyName}}', agencyName)
          .replace('{{callbackNumber}}', callbackNumber);

        await twilioService.sendVoicemail(lead.phone, personalizedMessage);
        
        lead.campaignHistory.push({
          campaignType: 'Voicemail',
          result: 'Sent'
        });
        lead.lastContactDate = new Date();
        await lead.save();
        
        successful++;
      } catch (error) {
        console.error(`Voicemail failed for lead ${lead._id}:`, error);
        failed++;
      }
    }

    res.json({
      message: 'Voicemail campaign completed',
      successful,
      failed,
      total: leads.length
    });

  } catch (error) {
    console.error('Voicemail campaign error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Document template management
router.get('/documents', async (req, res) => {
  try {
    const documents = await Document.find({ isActive: true })
      .populate('createdBy', 'name')
      .sort({ createdAt: -1 });
    
    res.json(documents);
  } catch (error) {
    console.error('Get documents error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

router.post('/documents', [
  body('title').notEmpty().trim(),
  body('template').notEmpty(),
  body('category').isIn(['Invoice', 'Notice', 'Report', 'Agreement', 'Other'])
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const document = new Document({
      ...req.body,
      createdBy: req.user.id
    });

    await document.save();
    res.status(201).json(document);
  } catch (error) {
    console.error('Create document error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Generate document from template
router.post('/documents/:id/generate', [
  body('caseId').notEmpty(),
  body('variables').isObject()
], async (req, res) => {
  try {
    const { caseId, variables } = req.body;
    
    const document = await Document.findById(req.params.id);
    const caseDoc = await Case.findById(caseId).populate('clientId');
    
    if (!document || !caseDoc) {
      return res.status(404).json({ message: 'Document template or case not found' });
    }

    const pdfBuffer = await pdfService.generatePDF(document.template, {
      ...variables,
      clientName: caseDoc.clientId.name,
      caseNumber: caseDoc.caseNumber,
      generatedDate: new Date().toLocaleDateString()
    });

    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="${document.title}-${caseDoc.caseNumber}.pdf"`);
    res.send(pdfBuffer);

  } catch (error) {
    console.error('Generate document error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Analytics dashboard
router.get('/analytics', async (req, res) => {
  try {
    const totalUsers = await User.countDocuments({ role: 'client' });
    const totalCases = await Case.countDocuments();
    const totalLeads = await Lead.countDocuments();
    
    const casesByStatus = await Case.aggregate([
      { $group: { _id: '$status', count: { $sum: 1 } } }
    ]);
    
    const leadsByStatus = await Lead.aggregate([
      { $group: { _id: '$status', count: { $sum: 1 } } }
    ]);

    const recentActivity = await Case.find()
      .populate('clientId', 'name')
      .sort({ updatedAt: -1 })
      .limit(10);

    res.json({
      summary: {
        totalUsers,
        totalCases,
        totalLeads
      },
      casesByStatus,
      leadsByStatus,
      recentActivity
    });
  } catch (error) {
    console.error('Analytics error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;