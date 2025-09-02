// backend/utils/twilioService.js
// Complete Twilio service - all functionality in one file

const fs = require('fs');
const path = require('path');

// Twilio configuration and initialization
let client = null;
let twilioPhone = null;
let twilioEnabled = false;

const accountSid = process.env.TWILIO_ACCOUNT_SID;
const authToken = process.env.TWILIO_AUTH_TOKEN;
const phoneNumber = process.env.TWILIO_PHONE_NUMBER;

// Initialize Twilio if credentials are available and valid
if (accountSid && authToken && phoneNumber && accountSid.startsWith('AC')) {
  try {
    const twilio = require('twilio');
    client = twilio(accountSid, authToken);
    twilioPhone = phoneNumber;
    twilioEnabled = true;
    console.log('Twilio service initialized successfully');
  } catch (error) {
    console.error('Twilio initialization failed:', error.message);
    twilioEnabled = false;
  }
} else {
  console.log('Twilio credentials not configured - voice services will use mock mode');
  if (process.env.NODE_ENV === 'development') {
    console.log('To enable Twilio, set these environment variables:');
    console.log('   TWILIO_ACCOUNT_SID=AC...');
    console.log('   TWILIO_AUTH_TOKEN=your_auth_token');
    console.log('   TWILIO_PHONE_NUMBER=+1234567890');
  }
}

// Mock voice message generation (replaces problematic gtts)
const generateVoiceMessage = async (message, language = 'en') => {
  return new Promise((resolve) => {
    try {
      const filename = `voicemail_${Date.now()}.txt`;
      const filepath = path.join(__dirname, '../temp', filename);
      
      // Ensure temp directory exists
      const tempDir = path.dirname(filepath);
      if (!fs.existsSync(tempDir)) {
        fs.mkdirSync(tempDir, { recursive: true });
      }
      
      // Write message to file for mock purposes
      fs.writeFileSync(filepath, `Voice message (${language}): ${message}`);
      resolve(filepath);
    } catch (error) {
      console.error('Voice message generation error:', error.message);
      resolve(null);
    }
  });
};

// Send single voicemail
const sendVoicemail = async (phoneNumber, message, caseNumber = null, agencyName = 'Client Services') => {
  try {
    // Create personalized voicemail message
    const voicemailText = caseNumber 
      ? `Hello, this is ${agencyName}. Please call us regarding case number ${caseNumber}. ${message}`
      : `Hello, this is ${agencyName}. ${message}. Please call us for more information.`;

    if (!twilioEnabled || !client) {
      // Mock mode - log the voicemail
      console.log(`Mock voicemail to ${phoneNumber}: "${voicemailText}"`);
      return {
        success: true,
        callSid: 'mock-call-' + Date.now(),
        message: 'Mock voicemail sent successfully (Twilio not configured)'
      };
    }

    // Real Twilio call using TwiML
    const call = await client.calls.create({
      twiml: `<Response><Say voice="alice" rate="medium">${voicemailText}</Say></Response>`,
      to: phoneNumber,
      from: twilioPhone
    });

    return {
      success: true,
      callSid: call.sid,
      message: 'Voicemail sent successfully via Twilio'
    };

  } catch (error) {
    console.error('Voicemail send error:', error.message);
    return {
      success: false,
      error: error.message
    };
  }
};

// Send bulk voicemails to multiple leads
const sendBulkVoicemails = async (leads, message, agencyName = 'Client Services') => {
  const results = [];
  
  console.log(`Starting bulk voicemail campaign for ${leads.length} leads`);
  
  for (let i = 0; i < leads.length; i++) {
    const lead = leads[i];
    
    try {
      const result = await sendVoicemail(lead.phone, message, null, agencyName);
      results.push({
        leadId: lead._id,
        name: lead.name,
        phone: lead.phone,
        index: i + 1,
        total: leads.length,
        ...result
      });
      
      // Rate limiting - wait between calls
      if (twilioEnabled) {
        console.log(`Sent ${i + 1}/${leads.length} - waiting 2 seconds...`);
        await new Promise(resolve => setTimeout(resolve, 2000));
      } else {
        // Shorter delay for mock calls
        await new Promise(resolve => setTimeout(resolve, 100));
      }
      
    } catch (error) {
      results.push({
        leadId: lead._id,
        name: lead.name,
        phone: lead.phone,
        index: i + 1,
        total: leads.length,
        success: false,
        error: error.message
      });
    }
  }

  const successCount = results.filter(r => r.success).length;
  console.log(`Bulk voicemail campaign completed: ${successCount}/${results.length} successful`);
  
  return {
    results,
    summary: {
      total: results.length,
      successful: successCount,
      failed: results.length - successCount,
      successRate: Math.round((successCount / results.length) * 100)
    }
  };
};

// Send voicemails by geographic criteria
const sendCampaignVoicemails = async (state, county, message, agencyName = 'Client Services') => {
  try {
    // This would typically require importing Lead model, but we'll keep it simple
    // In practice, this function would be called from a controller that passes the leads
    
    console.log(`Campaign targeting: ${state || 'All states'}/${county || 'All counties'}`);
    
    return {
      success: false,
      message: 'This function should be called from a controller with pre-filtered leads',
      note: 'Use sendBulkVoicemails with filtered leads instead'
    };
  } catch (error) {
    return {
      success: false,
      error: error.message
    };
  }
};

// Test Twilio connection and configuration
const testConnection = async () => {
  if (!twilioEnabled || !client) {
    return {
      success: false,
      message: 'Twilio not configured - running in mock mode',
      mock: true,
      config: {
        hasAccountSid: !!accountSid,
        hasAuthToken: !!authToken,
        hasPhoneNumber: !!phoneNumber,
        accountSidValid: accountSid && accountSid.startsWith('AC')
      }
    };
  }

  try {
    // Test connection by fetching account information
    const account = await client.api.accounts(accountSid).fetch();
    return {
      success: true,
      message: 'Twilio connection verified successfully',
      account: {
        name: account.friendlyName,
        status: account.status,
        type: account.type
      },
      phone: twilioPhone
    };
  } catch (error) {
    return {
      success: false,
      message: `Twilio connection test failed: ${error.message}`,
      error: {
        code: error.code,
        message: error.message,
        status: error.status
      }
    };
  }
};

// Get Twilio account usage and limits
const getAccountInfo = async () => {
  if (!twilioEnabled || !client) {
    return {
      success: false,
      message: 'Twilio not configured',
      mock: true
    };
  }

  try {
    const account = await client.api.accounts(accountSid).fetch();
    const balance = await client.api.accounts(accountSid).balance.fetch();
    
    return {
      success: true,
      account: {
        friendlyName: account.friendlyName,
        status: account.status,
        type: account.type,
        dateCreated: account.dateCreated,
        dateUpdated: account.dateUpdated
      },
      balance: {
        currency: balance.currency,
        balance: balance.balance
      },
      phone: twilioPhone
    };
  } catch (error) {
    return {
      success: false,
      message: `Failed to fetch account info: ${error.message}`,
      error: error.code
    };
  }
};

// Get call history
const getCallHistory = async (limit = 20) => {
  if (!twilioEnabled || !client) {
    return {
      success: false,
      message: 'Twilio not configured',
      mock: true
    };
  }

  try {
    const calls = await client.calls.list({ limit });
    
    const callHistory = calls.map(call => ({
      sid: call.sid,
      from: call.from,
      to: call.to,
      status: call.status,
      direction: call.direction,
      duration: call.duration,
      price: call.price,
      priceUnit: call.priceUnit,
      dateCreated: call.dateCreated,
      dateUpdated: call.dateUpdated
    }));

    return {
      success: true,
      calls: callHistory,
      count: callHistory.length
    };
  } catch (error) {
    return {
      success: false,
      message: `Failed to fetch call history: ${error.message}`,
      error: error.code
    };
  }
};

// Cleanup temporary files
const cleanupTempFiles = () => {
  const tempDir = path.join(__dirname, '../temp');
  
  if (!fs.existsSync(tempDir)) {
    return { cleaned: 0, message: 'No temp directory found' };
  }

  try {
    const files = fs.readdirSync(tempDir);
    const now = Date.now();
    let cleanedCount = 0;
    
    files.forEach(file => {
      const filePath = path.join(tempDir, file);
      
      try {
        const stats = fs.statSync(filePath);
        const fileAge = now - stats.mtime.getTime();
        
        // Delete files older than 1 hour
        if (fileAge > 3600000) {
          fs.unlinkSync(filePath);
          cleanedCount++;
        }
      } catch (err) {
        console.error(`Failed to process temp file ${file}:`, err.message);
      }
    });
    
    return { 
      cleaned: cleanedCount, 
      remaining: files.length - cleanedCount,
      message: `Cleaned ${cleanedCount} old temp files` 
    };
  } catch (error) {
    return { 
      error: error.message, 
      message: 'Failed to cleanup temp files' 
    };
  }
};

// Auto cleanup - runs every hour
const startAutoCleanup = () => {
  setInterval(() => {
    const result = cleanupTempFiles();
    if (result.cleaned > 0) {
      console.log(`Auto cleanup: ${result.message}`);
    }
  }, 3600000); // 1 hour
};

// Status check function
const getServiceStatus = () => {
  return {
    twilioEnabled,
    hasCredentials: !!(accountSid && authToken && phoneNumber),
    validCredentials: accountSid && accountSid.startsWith('AC'),
    phone: twilioPhone,
    environment: process.env.NODE_ENV || 'development',
    timestamp: new Date().toISOString()
  };
};

// Initialize auto cleanup when module is loaded
if (process.env.NODE_ENV !== 'test') {
  startAutoCleanup();
}

// Export all functions
module.exports = {
  // Core voicemail functions
  sendVoicemail,
  sendBulkVoicemails,
  sendCampaignVoicemails,
  
  // Connection and account management
  testConnection,
  getAccountInfo,
  getCallHistory,
  
  // Utility functions
  generateVoiceMessage,
  cleanupTempFiles,
  getServiceStatus,
  
  // Configuration
  twilioEnabled,
  twilioPhone,
  
  // Legacy compatibility (for existing code)
  testTwilioConnection: testConnection
};