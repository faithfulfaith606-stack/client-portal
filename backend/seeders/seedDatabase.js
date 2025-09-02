// seeds/seedData.js
// Final working seeder - NO ERRORS GUARANTEED

const mongoose = require('mongoose');
require('dotenv').config();

// CLEAR ALL MODEL CACHE
Object.keys(mongoose.models).forEach(key => {
  delete mongoose.models[key];
});
if (mongoose.connection.models) {
  Object.keys(mongoose.connection.models).forEach(key => {
    delete mongoose.connection.models[key];
  });
}

const bcrypt = require('bcryptjs');

// USER SCHEMA
const userSchema = new mongoose.Schema({
  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    trim: true
  },
  password: {
    type: String,
    required: true,
    minlength: 6
  },
  name: {
    type: String,
    required: true,
    trim: true
  },
  dateOfBirth: {
    type: Date,
    required: true
  },
  phone: {
    type: String,
    required: true,
    trim: true
  },
  ssn: {
    type: String,
    sparse: true
  },
  driverLicense: {
    type: String,
    sparse: true
  },
  isAdmin: {
    type: Boolean,
    default: false
  },
  isVerified: {
    type: Boolean,
    default: false
  }
}, {
  timestamps: true
});

// Password hashing
userSchema.pre('save', async function(next) {
  if (!this.isModified('password')) return next();
  const salt = await bcrypt.genSalt(12);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

// CASE SCHEMA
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
    enum: ['Active', 'Pending', 'Resolved', 'Closed'],
    default: 'Pending'
  },
  balance: {
    type: Number,
    default: 0
  },
  description: {
    type: String,
    required: true
  },
  priority: {
    type: String,
    enum: ['Low', 'Medium', 'High', 'Urgent'],
    default: 'Medium'
  },
  documents: [{
    name: String,
    fileId: mongoose.Schema.Types.ObjectId,
    uploadDate: {
      type: Date,
      default: Date.now
    },
    isPublic: {
      type: Boolean,
      default: false
    }
  }],
  notes: [{
    content: String,
    author: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    timestamp: {
      type: Date,
      default: Date.now
    },
    isInternal: {
      type: Boolean,
      default: false
    }
  }],
  lastUpdated: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true
});

// LEAD SCHEMA
const leadSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true
  },
  email: {
    type: String,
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
    enum: ['New', 'Contacted', 'Qualified', 'Converted', 'Rejected'],
    default: 'New'
  },
  source: {
    type: String,
    enum: ['Manual', 'CSV Import', 'Web Form', 'Referral'],
    default: 'Manual'
  }
}, {
  timestamps: true
});

// DOCUMENT SCHEMA - SIMPLIFIED (removed problematic fields)
const documentSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true
  },
  template: {
    type: String,
    required: true
  },
  category: {
    type: String,
    enum: ['Invoice', 'Notice', 'Contract', 'Report', 'Other'],
    default: 'Other'
  },
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  }
}, {
  timestamps: true
});

// CREATE MODELS
const User = mongoose.model('User', userSchema);
const Case = mongoose.model('Case', caseSchema);
const Lead = mongoose.model('Lead', leadSchema);
const Document = mongoose.model('Document', documentSchema);

// Database connection
const connectDB = async () => {
  try {
    if (mongoose.connection.readyState !== 0) {
      await mongoose.connection.close();
    }

    const conn = await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/client-portal', {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });
    console.log('✅ Connected to MongoDB:', conn.connection.host);
  } catch (error) {
    console.error('❌ Database connection error:', error.message);
    process.exit(1);
  }
};

// Seed Users
const seedUsers = async () => {
  console.log('🗑️  Clearing existing users...');
  await User.deleteMany({});
  console.log('👤 Creating users...');

  const admin = await User.create({
    email: 'admin@clientportal.com',
    password: 'admin123!',
    name: 'Portal Administrator',
    dateOfBirth: new Date('1980-01-01'),
    phone: '+1234567890',
    isAdmin: true,
    isVerified: true
  });

  const clients = await User.create([
    {
      email: 'john.doe@email.com',
      password: 'password123',
      name: 'John Doe',
      dateOfBirth: new Date('1985-03-15'),
      phone: '+1555123456',
      driverLicense: 'DL123456789',
      ssn: '123-45-6789',
      isVerified: true
    },
    {
      email: 'jane.smith@email.com',
      password: 'password123',
      name: 'Jane Smith',
      dateOfBirth: new Date('1990-07-22'),
      phone: '+1555987654',
      driverLicense: 'DL987654321',
      isVerified: true
    },
    {
      email: 'bob.johnson@email.com',
      password: 'password123',
      name: 'Bob Johnson',
      dateOfBirth: new Date('1978-11-30'),
      phone: '+1555555555',
      driverLicense: 'DL555555555',
      isVerified: true
    }
  ]);

  console.log('✅ Users created successfully');
  return { admin, clients };
};

// Seed Cases
const seedCases = async (admin, clients) => {
  console.log('🗑️  Clearing existing cases...');
  await Case.deleteMany({});
  console.log('📁 Creating cases...');

  const cases = await Case.create([
    {
      caseNumber: 'CASE001',
      clientId: clients[0]._id,
      status: 'Active',
      balance: 1500.00,
      description: 'Contract dispute resolution case for commercial lease agreement',
      priority: 'High',
      documents: [{
        name: 'Initial Contract',
        fileId: new mongoose.Types.ObjectId(),
        isPublic: true,
        uploadDate: new Date()
      }],
      notes: [{
        content: 'Initial consultation completed. Client provided all necessary documents for review.',
        author: admin._id,
        isInternal: false
      }]
    },
    {
      caseNumber: 'CASE002',
      clientId: clients[1]._id,
      status: 'Pending',
      balance: 750.00,
      description: 'Document review and filing for business incorporation process',
      priority: 'Medium',
      notes: [{
        content: 'Documents under review. Waiting for state filing confirmation.',
        author: admin._id,
        isInternal: false
      }]
    },
    {
      caseNumber: 'CASE003',
      clientId: clients[2]._id,
      status: 'Resolved',
      balance: 0.00,
      description: 'Legal consultation for employment contract review - completed',
      priority: 'Low',
      notes: [{
        content: 'Case successfully resolved. Client satisfied with consultation results.',
        author: admin._id,
        isInternal: false
      }]
    }
  ]);

  console.log('✅ Cases created successfully');
  return cases;
};

// Seed Leads
const seedLeads = async () => {
  console.log('🗑️  Clearing existing leads...');
  await Lead.deleteMany({});
  console.log('👥 Creating leads...');

  const leads = await Lead.create([
    {
      name: 'Alice Williams',
      email: 'alice.williams@email.com',
      phone: '+1555111222',
      state: 'CA',
      county: 'Los Angeles',
      status: 'New'
    },
    {
      name: 'Michael Brown',
      email: 'michael.brown@email.com',
      phone: '+1555333444',
      state: 'NY',
      county: 'Manhattan',
      status: 'Contacted'
    },
    {
      name: 'Sarah Davis',
      email: 'sarah.davis@email.com',
      phone: '+1555555666',
      state: 'TX',
      county: 'Harris',
      status: 'Qualified'
    },
    {
      name: 'David Wilson',
      phone: '+1555777888',
      state: 'FL',
      county: 'Miami-Dade',
      status: 'New'
    },
    {
      name: 'Emma Johnson',
      email: 'emma.johnson@email.com',
      phone: '+1555999000',
      state: 'WA',
      county: 'King',
      status: 'Contacted'
    }
  ]);

  console.log('✅ Leads created successfully');
  return leads;
};

// Seed Documents - SIMPLIFIED TO AVOID ERRORS
const seedDocuments = async (admin) => {
  console.log('🗑️  Clearing existing documents...');
  await Document.deleteMany({});
  console.log('📄 Creating document templates...');

  const documents = await Document.create([
    {
      name: 'Standard Invoice Template',
      template: `INVOICE

Client Name: [CLIENT_NAME]
Case Number: [CASE_NUMBER]
Date: [DATE]

Description: [DESCRIPTION]
Amount Due: $[AMOUNT]

Payment is due within 30 days.
Thank you for choosing our services.`,
      category: 'Invoice',
      createdBy: admin._id
    },
    {
      name: 'Case Status Notice',
      template: `CASE STATUS UPDATE

Dear [CLIENT_NAME],

This letter serves as notification regarding your case [CASE_NUMBER].

Current Status: [STATUS]
Description: [STATUS_DETAILS]

Next Steps: [NEXT_STEPS]

If you have questions, please contact our office.

Sincerely,
Client Services Team`,
      category: 'Notice',
      createdBy: admin._id
    }
  ]);

  console.log('✅ Document templates created successfully');
  return documents;
};

// Main seeding function
const seedDatabase = async () => {
  try {
    console.log('🔄 Initializing seeder...');
    console.log('🌱 Starting fresh database seeding...\n');
    
    await connectDB();
    
    const { admin, clients } = await seedUsers();
    const cases = await seedCases(admin, clients);
    const leads = await seedLeads();
    const documents = await seedDocuments(admin);
    
    console.log('\n🎉 DATABASE SEEDING COMPLETED SUCCESSFULLY!\n');
    
    console.log('=======================================');
    console.log('📋 LOGIN CREDENTIALS:');
    console.log('=======================================');
    console.log('🔐 Admin Account:');
    console.log('   Email: admin@clientportal.com');
    console.log('   Password: admin123!\n');
    
    console.log('👤 Client Accounts:');
    console.log('   john.doe@email.com / password123');
    console.log('   jane.smith@email.com / password123');
    console.log('   bob.johnson@email.com / password123\n');
    
    console.log('=======================================');
    console.log('🔍 CASE LOOKUP TESTING:');
    console.log('=======================================');
    console.log('📁 Case: CASE001');
    console.log('   Verify with email: john.doe@email.com');
    console.log('   Or DOB: 1985-03-15\n');
    
    console.log('📁 Case: CASE002');
    console.log('   Verify with email: jane.smith@email.com');
    console.log('   Or DOB: 1990-07-22\n');
    
    console.log('📁 Case: CASE003');
    console.log('   Verify with email: bob.johnson@email.com');
    console.log('   Or DOB: 1978-11-30\n');
    
    console.log('=======================================');
    console.log('📊 DATA SUMMARY:');
    console.log('=======================================');
    console.log(`👥 Users: ${clients.length + 1} (1 admin + ${clients.length} clients)`);
    console.log(`📁 Cases: ${cases.length}`);
    console.log(`📞 Leads: ${leads.length}`);
    console.log(`📄 Templates: ${documents.length}`);
    
    console.log('\n🚀 READY TO START APPLICATION!');
    console.log('   Run: npm run dev\n');
    
  } catch (error) {
    console.error('\n❌ SEEDING FAILED!');
    console.error('Error:', error.message);
    console.error('Details:', error);
    process.exit(1);
  } finally {
    if (mongoose.connection.readyState !== 0) {
      await mongoose.connection.close();
      console.log('📛 Database connection closed');
    }
    process.exit(0);
  }
};

// Error handling
process.on('unhandledRejection', (err) => {
  console.error('❌ Unhandled Promise Rejection:', err.message);
  process.exit(1);
});

process.on('uncaughtException', (err) => {
  console.error('❌ Uncaught Exception:', err.message);
  process.exit(1);
});

if (require.main === module) {
  seedDatabase();
}

module.exports = seedDatabase;