// backend/test-email.js - Simple test script for email functionality
require('dotenv').config();

const nodemailer = require('nodemailer');

async function testEmailConnection() {
  console.log('🧪 Testing email connection to Google Workspace...\n');
  
  try {
    // Create transporter
    const transporter = nodemailer.createTransport({
      service: 'gmail',
      auth: {
        user: process.env.GOOGLE_WORKSPACE_EMAIL,
        pass: process.env.GOOGLE_WORKSPACE_APP_PASSWORD
      }
    });

    console.log('📧 Email:', process.env.GOOGLE_WORKSPACE_EMAIL);
    console.log('🔑 Password configured:', !!process.env.GOOGLE_WORKSPACE_APP_PASSWORD);
    
    // Test connection
    console.log('🔍 Verifying connection...');
    await transporter.verify();
    console.log('✅ Email connection successful!\n');
    
    // Send test email
    console.log('📤 Sending test email...');
    const testEmail = {
      from: `"MACHINE.COMPLEX Academy" <${process.env.GOOGLE_WORKSPACE_EMAIL}>`,
      to: process.env.GOOGLE_WORKSPACE_EMAIL, // Send to yourself for testing
      subject: 'Test Email - Email System Working!',
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <div style="background: linear-gradient(135deg, #fe7a2f 0%, #ff6b35 100%); color: white; padding: 30px; text-align: center;">
            <div style="font-family: 'JetBrains Mono', monospace; font-weight: 800; font-size: 32px; margin: 0 0 15px 0; letter-spacing: 0.05em;">MACHINE.COMPLEX</div>
            <h1>🎉 Email System Test</h1>
            <p>Your email confirmation system is working perfectly!</p>
          </div>
          <div style="padding: 30px;">
            <h2>✅ Connection Successful</h2>
            <p>This test email confirms that:</p>
            <ul>
              <li>Google Workspace integration is working</li>
              <li>academy@mplex.io can send emails</li>
              <li>Your app password is configured correctly</li>
              <li>The email service is ready for production</li>
            </ul>
            <p><strong>Time sent:</strong> ${new Date().toLocaleString()}</p>
          </div>
          <div style="background: #2d3748; color: white; padding: 20px; text-align: center;">
            <p><strong>MACHINE.COMPLEX Academy</strong></p>
            <p>📍 Located at Dulles Town Center</p>
            <p>📧 academy@mplex.io</p>
            <p>🌐 mplex.io</p>
          </div>
        </div>
      `,
      text: `Email System Test - Success!
      
Your Google Workspace email integration is working correctly.
Test sent at: ${new Date().toLocaleString()}

MACHINE.COMPLEX Academy
Located at Dulles Town Center
Website: mplex.io
Email: academy@mplex.io`
    };

    await transporter.sendMail(testEmail);
    console.log('✅ Test email sent successfully!');
    console.log('📬 Check the academy@mplex.io inbox for the test email');
    
  } catch (error) {
    console.error('❌ Email test failed:', error);
    
    if (error.message?.includes('Username and Password not accepted')) {
      console.log('\n🔧 Troubleshooting suggestions:');
      console.log('1. Verify 2FA is enabled for academy@mplex.io');
      console.log('2. Double-check the app password is correct');
      console.log('3. Make sure you\'re using the app password, not regular password');
    }
  }
}

// Run the test
testEmailConnection()
  .then(() => {
    console.log('\n🎉 Email system test completed!');
    process.exit(0);
  })
  .catch((error) => {
    console.error('\n💥 Test failed:', error);
    process.exit(1);
  });