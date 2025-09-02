// backend/utils/emailService.js
// Fixed email service with correct nodemailer syntax

const nodemailer = require('nodemailer');

// Configure email transporter - FIXED: createTransport (not createTransporter)
const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST || 'smtp.gmail.com',
  port: process.env.SMTP_PORT || 587,
  secure: false, // true for 465, false for other ports
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS
  },
  // Additional options for better compatibility
  tls: {
    rejectUnauthorized: false
  }
});

const sendVerificationEmail = async (email, token) => {
  try {
    const verificationUrl = `${process.env.FRONTEND_URL || 'http://localhost:3000'}/verify-email/${token}`;
    
    const mailOptions = {
      from: process.env.FROM_EMAIL || 'noreply@clientportal.com',
      to: email,
      subject: 'Verify Your Account - Client Portal',
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
          <div style="text-align: center; margin-bottom: 30px;">
            <h1 style="color: #2563eb; margin: 0;">Client Portal</h1>
            <p style="color: #666; margin: 5px 0;">Account Verification Required</p>
          </div>
          
          <div style="background: #f8fafc; padding: 30px; border-radius: 8px; margin: 20px 0;">
            <h2 style="color: #1e293b; margin-top: 0;">Welcome to Client Portal!</h2>
            <p style="color: #475569; line-height: 1.6;">
              Thank you for creating an account with us. To complete your registration and access your client dashboard, please verify your email address by clicking the button below:
            </p>
            
            <div style="text-align: center; margin: 30px 0;">
              <a href="${verificationUrl}" 
                 style="background-color: #2563eb; color: white; padding: 14px 28px; 
                        text-decoration: none; border-radius: 6px; display: inline-block;
                        font-weight: 600; font-size: 16px;">
                Verify Email Address
              </a>
            </div>
          </div>
          
          <div style="margin: 20px 0; padding: 15px; background: #fef3c7; border-left: 4px solid #f59e0b; border-radius: 4px;">
            <p style="color: #92400e; margin: 0; font-size: 14px;">
              <strong>Alternative Verification:</strong><br>
              If the button doesn't work, copy and paste this link into your browser:<br>
              <a href="${verificationUrl}" style="color: #2563eb; word-break: break-all;">${verificationUrl}</a>
            </p>
          </div>
          
          <div style="border-top: 1px solid #e2e8f0; padding-top: 20px; margin-top: 30px;">
            <p style="color: #64748b; font-size: 12px; margin: 0;">
              This verification link will expire in 24 hours for security reasons.<br>
              If you didn't create this account, please ignore this email.<br><br>
              <strong>Client Portal Support Team</strong><br>
              Do not reply to this automated email.
            </p>
          </div>
        </div>
      `
    };

    const info = await transporter.sendMail(mailOptions);
    console.log('✅ Verification email sent successfully to:', email);
    console.log('📧 Message ID:', info.messageId);
    return { success: true, messageId: info.messageId };
    
  } catch (error) {
    console.error('❌ Email send error:', error.message);
    throw new Error(`Failed to send verification email: ${error.message}`);
  }
};

const sendNotificationEmail = async (email, subject, content) => {
  try {
    const mailOptions = {
      from: process.env.FROM_EMAIL || 'noreply@clientportal.com',
      to: email,
      subject: subject,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
          <div style="text-align: center; margin-bottom: 30px;">
            <h1 style="color: #2563eb; margin: 0;">Client Portal</h1>
          </div>
          
          <div style="background: #f8fafc; padding: 30px; border-radius: 8px;">
            ${content}
          </div>
          
          <div style="border-top: 1px solid #e2e8f0; padding-top: 20px; margin-top: 30px;">
            <p style="color: #64748b; font-size: 12px; text-align: center; margin: 0;">
              <strong>Client Portal Notification System</strong><br>
              This is an automated message. Please do not reply to this email.
            </p>
          </div>
        </div>
      `
    };

    const info = await transporter.sendMail(mailOptions);
    console.log('✅ Notification email sent successfully to:', email);
    return { success: true, messageId: info.messageId };
    
  } catch (error) {
    console.error('❌ Notification email error:', error.message);
    throw new Error(`Failed to send notification email: ${error.message}`);
  }
};

const sendPasswordResetEmail = async (email, resetToken) => {
  try {
    const resetUrl = `${process.env.FRONTEND_URL || 'http://localhost:3000'}/reset-password/${resetToken}`;
    
    const mailOptions = {
      from: process.env.FROM_EMAIL || 'noreply@clientportal.com',
      to: email,
      subject: 'Password Reset Request - Client Portal',
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
          <div style="text-align: center; margin-bottom: 30px;">
            <h1 style="color: #2563eb; margin: 0;">Client Portal</h1>
            <p style="color: #666; margin: 5px 0;">Password Reset Request</p>
          </div>
          
          <div style="background: #f8fafc; padding: 30px; border-radius: 8px; margin: 20px 0;">
            <h2 style="color: #1e293b; margin-top: 0;">Reset Your Password</h2>
            <p style="color: #475569; line-height: 1.6;">
              We received a request to reset your password for your Client Portal account. 
              Click the button below to create a new password:
            </p>
            
            <div style="text-align: center; margin: 30px 0;">
              <a href="${resetUrl}" 
                 style="background-color: #dc2626; color: white; padding: 14px 28px; 
                        text-decoration: none; border-radius: 6px; display: inline-block;
                        font-weight: 600; font-size: 16px;">
                Reset Password
              </a>
            </div>
          </div>
          
          <div style="margin: 20px 0; padding: 15px; background: #fef2f2; border-left: 4px solid #ef4444; border-radius: 4px;">
            <p style="color: #b91c1c; margin: 0; font-size: 14px;">
              <strong>Security Notice:</strong><br>
              • This password reset link expires in 1 hour<br>
              • If you didn't request this reset, please ignore this email<br>
              • Your current password remains active until you create a new one
            </p>
          </div>
          
          <div style="border-top: 1px solid #e2e8f0; padding-top: 20px; margin-top: 30px;">
            <p style="color: #64748b; font-size: 12px; margin: 0;">
              Reset link: <a href="${resetUrl}" style="color: #2563eb; word-break: break-all;">${resetUrl}</a><br><br>
              <strong>Client Portal Security Team</strong><br>
              Do not reply to this automated email.
            </p>
          </div>
        </div>
      `
    };

    const info = await transporter.sendMail(mailOptions);
    console.log('✅ Password reset email sent successfully to:', email);
    return { success: true, messageId: info.messageId };
    
  } catch (error) {
    console.error('❌ Password reset email error:', error.message);
    throw new Error(`Failed to send password reset email: ${error.message}`);
  }
};

// Test email connection
const testEmailConnection = async () => {
  try {
    await transporter.verify();
    console.log('✅ Email server connection verified');
    return true;
  } catch (error) {
    console.error('❌ Email server connection failed:', error.message);
    return false;
  }
};

module.exports = { 
  sendVerificationEmail, 
  sendNotificationEmail, 
  sendPasswordResetEmail,
  testEmailConnection
};