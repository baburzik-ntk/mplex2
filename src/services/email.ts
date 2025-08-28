// backend/src/services/email.ts - Complete Google Workspace Email Service with Password Recovery
import nodemailer from 'nodemailer';

// Email configuration interface
interface EmailConfig {
  from: string;
  to: string;
  subject: string;
  html: string;
  text?: string;
}

// Registration confirmation email data
interface RegistrationEmailData {
  studentName: string;
  parentEmail: string;
  className: string;
  classType: 'foundations' | 'advanced' | 'engineering';
  dayOfWeek: string;
  timeStart: string;
  timeEnd: string;
  startDate: string;
  endDate: string;
  price: number;
  enrollmentId: string;
}

// Payment confirmation email data
interface PaymentEmailData {
  studentName: string;
  parentEmail: string;
  className: string;
  classType: 'foundations' | 'advanced' | 'engineering';
  dayOfWeek: string;
  timeStart: string;
  timeEnd: string;
  startDate: string;
  endDate: string;
  price: number;
  paymentDate: string;
  enrollmentId: string;
  paymentIntentId: string;
}

// Password reset email data interface
interface PasswordResetEmailData {
  email: string;
  username: string;
  resetToken: string;
  resetUrl: string;
}

// Password reset confirmation email data interface
interface PasswordResetConfirmationData {
  email: string;
  username: string;
  resetDate: string;
}

// Create transporter for Google Workspace
const createTransporter = () => {
  // Validate environment variables
  if (!process.env.GOOGLE_WORKSPACE_EMAIL || !process.env.GOOGLE_WORKSPACE_APP_PASSWORD) {
    throw new Error('Google Workspace email credentials not configured');
  }

  return nodemailer.createTransport({
    service: 'gmail',
    auth: {
      user: process.env.GOOGLE_WORKSPACE_EMAIL, // academy@mplex.io
      pass: process.env.GOOGLE_WORKSPACE_APP_PASSWORD // App-specific password
    }
  });
};

// Format time for display
const formatTime = (time24: string): string => {
  if (!time24) return 'TBD';
  const [hours, minutes] = time24.split(':');
  const hour = parseInt(hours);
  const ampm = hour >= 12 ? 'PM' : 'AM';
  const hour12 = hour % 12 || 12;
  return `${hour12}:${minutes} ${ampm}`;
};

// Format date for display
const formatDate = (dateString: string): string => {
  const date = new Date(dateString);
  return date.toLocaleDateString('en-US', { 
    weekday: 'long', 
    year: 'numeric', 
    month: 'long', 
    day: 'numeric' 
  });
};

// Format class type for display
const formatClassType = (classType: string): string => {
  switch (classType) {
    case 'foundations': return 'Foundations';
    case 'advanced': return 'Advanced';
    case 'engineering': return 'Engineering';
    default: return classType.charAt(0).toUpperCase() + classType.slice(1);
  }
};

// Email templates
const createRegistrationEmailHtml = (data: RegistrationEmailData): string => {
  const timeSlot = `${formatTime(data.timeStart)} - ${formatTime(data.timeEnd)}`;
  const classTypeFormatted = formatClassType(data.classType);
  const startDateFormatted = formatDate(data.startDate);
  const endDateFormatted = formatDate(data.endDate);
  const priceFormatted = (data.price / 100).toFixed(2);

  return `
    <!DOCTYPE html>
    <html>
    <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Registration Confirmation - MACHINE.COMPLEX</title>
        <link href="https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@100;200;300;400;500;600;700;800;900&display=swap" rel="stylesheet">
        <style>
            body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; line-height: 1.6; color: #333; margin: 0; padding: 0; background-color: #f5f5f5; }
            .container { max-width: 600px; margin: 0 auto; background: white; }
            .header { background: linear-gradient(135deg, #fe7a2f 0%, #ff6b35 100%); color: white; padding: 40px 30px; text-align: center; }
            .brand-title { font-family: 'JetBrains Mono', monospace; font-weight: 800; font-size: 32px; margin: 0 0 15px 0; letter-spacing: 0.05em; }
            .header h1 { margin: 0; font-size: 28px; font-weight: 700; }
            .header p { margin: 10px 0 0 0; opacity: 0.9; font-size: 16px; }
            .content { padding: 40px 30px; }
            .highlight-box { background: #f8f9fa; border-left: 4px solid #fe7a2f; padding: 20px; margin: 25px 0; border-radius: 0 8px 8px 0; }
            .detail-row { display: flex; justify-content: space-between; padding: 12px 0; border-bottom: 1px solid #eee; }
            .detail-row:last-child { border-bottom: none; }
            .detail-label { font-weight: 600; color: #555; }
            .detail-value { color: #333; }
            .important-notice { background: #fff3cd; border: 1px solid #ffeeba; border-radius: 8px; padding: 20px; margin: 25px 0; }
            .important-notice h3 { margin: 0 0 10px 0; color: #856404; font-size: 18px; }
            .next-steps { background: #d1ecf1; border-left: 4px solid #bee5eb; padding: 20px; margin: 25px 0; border-radius: 0 8px 8px 0; }
            .next-steps h3 { margin: 0 0 15px 0; color: #0c5460; }
            .next-steps ul { margin: 0; padding-left: 20px; }
            .next-steps li { margin-bottom: 8px; }
            .button { display: inline-block; background: #fe7a2f; color: white; padding: 15px 30px; text-decoration: none; border-radius: 8px; font-weight: 600; margin: 20px 0; }
            .footer { background: #2d3748; color: white; padding: 30px; text-align: center; }
            .footer p { margin: 5px 0; }
            .footer a { color: #fe7a2f; text-decoration: none; }
        </style>
    </head>
    <body>
        <div class="container">
            <div class="header">
                <div class="brand-title">MACHINE.COMPLEX</div>
                <h1>🎉 Registration Confirmed!</h1>
                <p>We're excited to have ${data.studentName} join our academy</p>
            </div>
            
            <div class="content">
                <p>Hello,</p>
                
                <p>Great news! ${data.studentName} has been successfully registered for our ${classTypeFormatted} class. We're thrilled to welcome them to the Machine Complex Academy family!</p>
                
                <div class="highlight-box">
                    <h3 style="margin: 0 0 15px 0; color: #fe7a2f;">📚 Class Details</h3>
                    <div class="detail-row">
                        <span class="detail-label">Student:</span>
                        <span class="detail-value"><strong>${data.studentName}</strong></span>
                    </div>
                    <div class="detail-row">
                        <span class="detail-label">Class:</span>
                        <span class="detail-value">${data.className}</span>
                    </div>
                    <div class="detail-row">
                        <span class="detail-label">Type:</span>
                        <span class="detail-value">${classTypeFormatted}</span>
                    </div>
                    <div class="detail-row">
                        <span class="detail-label">Schedule:</span>
                        <span class="detail-value">${data.dayOfWeek}s, ${timeSlot}</span>
                    </div>
                    <div class="detail-row">
                        <span class="detail-label">Start Date:</span>
                        <span class="detail-value">${startDateFormatted}</span>
                    </div>
                    <div class="detail-row">
                        <span class="detail-label">End Date:</span>
                        <span class="detail-value">${endDateFormatted}</span>
                    </div>
                    <div class="detail-row">
                        <span class="detail-label">Total Cost:</span>
                        <span class="detail-value"><strong>${priceFormatted}</strong></span>
                    </div>
                </div>
                
                <div class="important-notice">
                    <h3>⚠️ Important: Payment Required</h3>
                    <p>This registration is currently <strong>pending payment</strong>. To secure ${data.studentName}'s spot in the class, please complete your payment within the next 24 hours.</p>
                    
                    <div style="background: white; border: 2px solid #fe7a2f; border-radius: 8px; padding: 20px; margin: 15px 0;">
                        <h4 style="margin: 0 0 15px 0; color: #fe7a2f;">💻 How to Pay Online:</h4>
                        <ol style="margin: 0; padding-left: 20px; color: #333;">
                            <li style="margin-bottom: 8px;"><strong>Visit:</strong> <a href="https://mplex.io" style="color: #fe7a2f; text-decoration: none;">mplex.io</a></li>
                            <li style="margin-bottom: 8px;"><strong>Log in</strong> to your account</li>
                            <li style="margin-bottom: 8px;"><strong>Click</strong> the "My Classes" tab</li>
                            <li style="margin-bottom: 8px;"><strong>Find</strong> ${data.studentName}'s enrollment</li>
                            <li><strong>Click</strong> the "💳 Pay Now" button</li>
                        </ol>
                        <p style="margin: 15px 0 0 0; font-size: 14px; color: #666;">
                            <strong>💡 Tip:</strong> Payment is secure and takes less than 2 minutes to complete.
                        </p>
                    </div>
                </div>
                
                <div class="next-steps">
                    <h3>📋 Next Steps:</h3>
                    <ul>
                        <li><strong>Complete Payment Online:</strong> Visit mplex.io → Log in → My Classes → Pay Now</li>
                        <li><strong>Secure Your Spot:</strong> Payment must be completed within 24 hours</li>
                        <li><strong>Check Email:</strong> You'll receive a payment confirmation once completed</li>
                        <li><strong>Class Details:</strong> Full location and material details will be sent after payment</li>
                        <li><strong>Questions?</strong> Contact us anytime at academy@mplex.io</li>
                    </ul>
                </div>
                
                <p>We're looking forward to an amazing learning experience with ${data.studentName}! Our instructors are excited to guide them through this journey.</p>
                
                <p>Best regards,<br>
                <strong>The MACHINE.COMPLEX Academy Team</strong></p>
            </div>
            
            <div class="footer">
                <p><strong>MACHINE.COMPLEX Academy</strong></p>
                <p>📍 Located at Dulles Town Center</p>
                <p>📧 <a href="mailto:academy@mplex.io">academy@mplex.io</a></p>
                <p>🌐 <a href="https://mplex.io">mplex.io</a></p>
                <p style="margin-top: 20px; font-size: 12px; opacity: 0.7;">
                    Registration ID: ${data.enrollmentId}
                </p>
            </div>
        </div>
    </body>
    </html>
  `;
};

const createPaymentEmailHtml = (data: PaymentEmailData): string => {
  const timeSlot = `${formatTime(data.timeStart)} - ${formatTime(data.timeEnd)}`;
  const classTypeFormatted = formatClassType(data.classType);
  const startDateFormatted = formatDate(data.startDate);
  const endDateFormatted = formatDate(data.endDate);
  const priceFormatted = (data.price / 100).toFixed(2);
  const paymentDateFormatted = formatDate(data.paymentDate);

  return `
    <!DOCTYPE html>
    <html>
    <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Payment Confirmed - MACHINE.COMPLEX</title>
        <link href="https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@100;200;300;400;500;600;700;800;900&display=swap" rel="stylesheet">
        <style>
            body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; line-height: 1.6; color: #333; margin: 0; padding: 0; background-color: #f5f5f5; }
            .container { max-width: 600px; margin: 0 auto; background: white; }
            .header { background: linear-gradient(135deg, #10b981 0%, #059669 100%); color: white; padding: 40px 30px; text-align: center; }
            .brand-title { font-family: 'JetBrains Mono', monospace; font-weight: 800; font-size: 32px; margin: 0 0 15px 0; letter-spacing: 0.05em; }
            .header h1 { margin: 0; font-size: 28px; font-weight: 700; }
            .header p { margin: 10px 0 0 0; opacity: 0.9; font-size: 16px; }
            .content { padding: 40px 30px; }
            .success-badge { background: #d1fae5; border: 1px solid #a7f3d0; color: #065f46; padding: 15px; border-radius: 8px; text-align: center; margin: 25px 0; font-weight: 600; }
            .highlight-box { background: #f8f9fa; border-left: 4px solid #10b981; padding: 20px; margin: 25px 0; border-radius: 0 8px 8px 0; }
            .detail-row { display: flex; justify-content: space-between; padding: 12px 0; border-bottom: 1px solid #eee; }
            .detail-row:last-child { border-bottom: none; }
            .detail-label { font-weight: 600; color: #555; }
            .detail-value { color: #333; }
            .payment-details { background: #ecfdf5; border: 1px solid #a7f3d0; border-radius: 8px; padding: 20px; margin: 25px 0; }
            .payment-details h3 { margin: 0 0 15px 0; color: #065f46; }
            .class-info { background: #fef3c7; border-left: 4px solid #f59e0b; padding: 20px; margin: 25px 0; border-radius: 0 8px 8px 0; }
            .class-info h3 { margin: 0 0 15px 0; color: #92400e; }
            .next-steps { background: #dbeafe; border-left: 4px solid #3b82f6; padding: 20px; margin: 25px 0; border-radius: 0 8px 8px 0; }
            .next-steps h3 { margin: 0 0 15px 0; color: #1e40af; }
            .next-steps ul { margin: 0; padding-left: 20px; }
            .next-steps li { margin-bottom: 8px; }
            .footer { background: #2d3748; color: white; padding: 30px; text-align: center; }
            .footer p { margin: 5px 0; }
            .footer a { color: #10b981; text-decoration: none; }
        </style>
    </head>
    <body>
        <div class="container">
            <div class="header">
                <div class="brand-title">MACHINE.COMPLEX</div>
                <h1>✅ Payment Confirmed!</h1>
                <p>${data.studentName} is officially enrolled</p>
            </div>
            
            <div class="content">
                <div class="success-badge">
                    🎉 Enrollment Complete - Welcome to Machine Complex Academy!
                </div>
                
                <p>Hello,</p>
                
                <p>Fantastic news! We've successfully processed your payment and ${data.studentName} is now officially enrolled in our ${classTypeFormatted} program. We can't wait to begin this exciting learning journey together!</p>
                
                <div class="payment-details">
                    <h3>💳 Payment Confirmation</h3>
                    <div class="detail-row">
                        <span class="detail-label">Payment Date:</span>
                        <span class="detail-value">${paymentDateFormatted}</span>
                    </div>
                    <div class="detail-row">
                        <span class="detail-label">Amount Paid:</span>
                        <span class="detail-value"><strong>${priceFormatted}</strong></span>
                    </div>
                    <div class="detail-row">
                        <span class="detail-label">Payment ID:</span>
                        <span class="detail-value">${data.paymentIntentId.substring(0, 20)}...</span>
                    </div>
                </div>
                
                <div class="class-info">
                    <h3>📚 Your Class Information</h3>
                    <div class="detail-row">
                        <span class="detail-label">Student:</span>
                        <span class="detail-value"><strong>${data.studentName}</strong></span>
                    </div>
                    <div class="detail-row">
                        <span class="detail-label">Program:</span>
                        <span class="detail-value">${data.className}</span>
                    </div>
                    <div class="detail-row">
                        <span class="detail-label">Level:</span>
                        <span class="detail-value">${classTypeFormatted}</span>
                    </div>
                    <div class="detail-row">
                        <span class="detail-label">Schedule:</span>
                        <span class="detail-value">Every ${data.dayOfWeek}, ${timeSlot}</span>
                    </div>
                    <div class="detail-row">
                        <span class="detail-label">First Class:</span>
                        <span class="detail-value">${startDateFormatted}</span>
                    </div>
                    <div class="detail-row">
                        <span class="detail-label">Last Class:</span>
                        <span class="detail-value">${endDateFormatted}</span>
                    </div>
                </div>
                
                <div class="next-steps">
                    <h3>📋 What Happens Next:</h3>
                    <ul>
                        <li><strong>Class Location:</strong> Detailed location and parking information will be emailed 48 hours before the first class</li>
                        <li><strong>Materials List:</strong> We'll send a list of any required materials or supplies one week before start date</li>
                        <li><strong>Instructor Contact:</strong> Your instructor's contact information will be provided before the first class</li>
                        <li><strong>Program Updates:</strong> Stay tuned for any important announcements or schedule changes</li>
                        <li><strong>Emergency Contact:</strong> Save our contact information - academy@mplex.io</li>
                    </ul>
                </div>
                
                <p><strong>Important Reminders:</strong></p>
                <ul>
                    <li>Please arrive 10 minutes early to the first class for check-in</li>
                    <li>Bring a notebook and writing materials</li>
                    <li>All safety guidelines will be covered in the first session</li>
                    <li>Makeup classes are available for excused absences</li>
                </ul>
                
                <p>We're absolutely thrilled to welcome ${data.studentName} to our academy! Our experienced instructors are prepared to provide an engaging, educational, and inspiring experience.</p>
                
                <p>If you have any questions before the program begins, please don't hesitate to reach out to us.</p>
                
                <p>Best regards,<br>
                <strong>The MACHINE.COMPLEX Academy Team</strong></p>
            </div>
            
            <div class="footer">
                <p><strong>MACHINE.COMPLEX Academy</strong></p>
                <p>📍 Located at Dulles Town Center</p>
                <p>📧 <a href="mailto:academy@mplex.io">academy@mplex.io</a></p>
                <p>🌐 <a href="https://mplex.io">mplex.io</a></p>
                <p style="margin-top: 20px; font-size: 12px; opacity: 0.7;">
                    Enrollment ID: ${data.enrollmentId} | Payment ID: ${data.paymentIntentId}
                </p>
            </div>
        </div>
    </body>
    </html>
  `;
};

// Create password reset email HTML template
const createPasswordResetEmailHtml = (data: PasswordResetEmailData): string => {
  return `
    <!DOCTYPE html>
    <html>
    <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Password Reset - MACHINE.COMPLEX</title>
        <link href="https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@100;200;300;400;500;600;700;800;900&display=swap" rel="stylesheet">
        <style>
            body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; line-height: 1.6; color: #333; margin: 0; padding: 0; background-color: #f5f5f5; }
            .container { max-width: 600px; margin: 0 auto; background: white; }
            .header { background: linear-gradient(135deg, #3b82f6 0%, #1e40af 100%); color: white; padding: 40px 30px; text-align: center; }
            .brand-title { font-family: 'JetBrains Mono', monospace; font-weight: 800; font-size: 32px; margin: 0 0 15px 0; letter-spacing: 0.05em; }
            .header h1 { margin: 0; font-size: 28px; font-weight: 700; }
            .header p { margin: 10px 0 0 0; opacity: 0.9; font-size: 16px; }
            .content { padding: 40px 30px; }
            .security-notice { background: #fef3c7; border: 1px solid #fbbf24; border-radius: 8px; padding: 20px; margin: 25px 0; }
            .security-notice h3 { margin: 0 0 10px 0; color: #92400e; font-size: 18px; }
            .reset-button { display: inline-block; background: #3b82f6; color: white; padding: 15px 30px; text-decoration: none; border-radius: 8px; font-weight: 600; margin: 20px 0; text-align: center; }
            .reset-button:hover { background: #1e40af; }
            .footer { background: #2d3748; color: white; padding: 30px; text-align: center; }
            .footer p { margin: 5px 0; }
            .footer a { color: #3b82f6; text-decoration: none; }
            .expiry-notice { background: #fecaca; border: 1px solid #f87171; border-radius: 8px; padding: 15px; margin: 20px 0; color: #991b1b; }
        </style>
    </head>
    <body>
        <div class="container">
            <div class="header">
                <div class="brand-title">MACHINE.COMPLEX</div>
                <h1>🔐 Password Reset Request</h1>
                <p>Secure password recovery for ${data.username}</p>
            </div>
            
            <div class="content">
                <p>Hello ${data.username},</p>
                
                <p>We received a request to reset the password for your Machine Complex Academy account. If you made this request, click the button below to create a new password:</p>
                
                <div style="text-align: center; margin: 30px 0;">
                    <a href="${data.resetUrl}" class="reset-button">
                        🔑 Reset My Password
                    </a>
                </div>
                
                <div class="expiry-notice">
                    <strong>⏰ Important:</strong> This password reset link will expire in 1 hour for security reasons.
                </div>
                
                <div class="security-notice">
                    <h3>🛡️ Security Information</h3>
                    <p><strong>If you didn't request this reset:</strong></p>
                    <ul>
                        <li>Your account is still secure - no changes have been made</li>
                        <li>You can safely ignore this email</li>
                        <li>Consider changing your password if you're concerned</li>
                        <li>Contact us at academy@mplex.io if you have questions</li>
                    </ul>
                </div>
                
                <p><strong>Reset Instructions:</strong></p>
                <ol>
                    <li>Click the "Reset My Password" button above</li>
                    <li>Enter your new password (minimum 8 characters)</li>
                    <li>Confirm your new password</li>
                    <li>Log in with your new password</li>
                </ol>
                
                <p>If the button doesn't work, you can copy and paste this link into your browser:</p>
                <p style="word-break: break-all; background: #f3f4f6; padding: 10px; border-radius: 4px; font-family: monospace;">
                    ${data.resetUrl}
                </p>
                
                <p>For security reasons, we recommend using a strong, unique password that you haven't used elsewhere.</p>
                
                <p>Best regards,<br>
                <strong>The MACHINE.COMPLEX Academy Team</strong></p>
            </div>
            
            <div class="footer">
                <p><strong>MACHINE.COMPLEX Academy</strong></p>
                <p>📍 Located at Dulles Town Center</p>
                <p>📧 <a href="mailto:academy@mplex.io">academy@mplex.io</a></p>
                <p>🌐 <a href="https://mplex.io">mplex.io</a></p>
                <p style="margin-top: 20px; font-size: 12px; opacity: 0.7;">
                    This password reset request was made from IP: ${process.env.NODE_ENV === 'development' ? 'Development' : 'Production Environment'}
                </p>
            </div>
        </div>
    </body>
    </html>
  `;
};

// Create password reset confirmation email HTML template
const createPasswordResetConfirmationEmailHtml = (data: PasswordResetConfirmationData): string => {
  return `
    <!DOCTYPE html>
    <html>
    <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Password Reset Successful - MACHINE.COMPLEX</title>
        <link href="https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@100;200;300;400;500;600;700;800;900&display=swap" rel="stylesheet">
        <style>
            body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; line-height: 1.6; color: #333; margin: 0; padding: 0; background-color: #f5f5f5; }
            .container { max-width: 600px; margin: 0 auto; background: white; }
            .header { background: linear-gradient(135deg, #10b981 0%, #059669 100%); color: white; padding: 40px 30px; text-align: center; }
            .brand-title { font-family: 'JetBrains Mono', monospace; font-weight: 800; font-size: 32px; margin: 0 0 15px 0; letter-spacing: 0.05em; }
            .header h1 { margin: 0; font-size: 28px; font-weight: 700; }
            .header p { margin: 10px 0 0 0; opacity: 0.9; font-size: 16px; }
            .content { padding: 40px 30px; }
            .success-badge { background: #d1fae5; border: 1px solid #a7f3d0; color: #065f46; padding: 15px; border-radius: 8px; text-align: center; margin: 25px 0; font-weight: 600; }
            .security-tips { background: #dbeafe; border-left: 4px solid #3b82f6; padding: 20px; margin: 25px 0; border-radius: 0 8px 8px 0; }
            .security-tips h3 { margin: 0 0 15px 0; color: #1e40af; }
            .footer { background: #2d3748; color: white; padding: 30px; text-align: center; }
            .footer p { margin: 5px 0; }
            .footer a { color: #10b981; text-decoration: none; }
        </style>
    </head>
    <body>
        <div class="container">
            <div class="header">
                <div class="brand-title">MACHINE.COMPLEX</div>
                <h1>✅ Password Updated!</h1>
                <p>Your account security has been enhanced</p>
            </div>
            
            <div class="content">
                <div class="success-badge">
                    🎉 Password Reset Successful - Your Account is Secure!
                </div>
                
                <p>Hello ${data.username},</p>
                
                <p>This email confirms that your Machine Complex Academy account password was successfully reset on ${data.resetDate}.</p>
                
                <p>You can now log in to your account using your new password at <a href="https://mplex.io">mplex.io</a>.</p>
                
                <div class="security-tips">
                    <h3>🛡️ Security Best Practices</h3>
                    <ul>
                        <li><strong>Keep it secret:</strong> Never share your password with anyone</li>
                        <li><strong>Use unique passwords:</strong> Don't reuse this password on other sites</li>
                        <li><strong>Stay alert:</strong> We'll never ask for your password via email</li>
                        <li><strong>Regular updates:</strong> Consider changing your password every few months</li>
                        <li><strong>Report suspicious activity:</strong> Contact us immediately if you notice anything unusual</li>
                    </ul>
                </div>
                
                <p><strong>⚠️ Didn't reset your password?</strong></p>
                <p>If you did not request this password reset, please contact our support team immediately at academy@mplex.io. Your account security is our top priority.</p>
                
                <p>Thank you for keeping your account secure!</p>
                
                <p>Best regards,<br>
                <strong>The MACHINE.COMPLEX Academy Team</strong></p>
            </div>
            
            <div class="footer">
                <p><strong>MACHINE.COMPLEX Academy</strong></p>
                <p>📍 Located at Dulles Town Center</p>
                <p>📧 <a href="mailto:academy@mplex.io">academy@mplex.io</a></p>
                <p>🌐 <a href="https://mplex.io">mplex.io</a></p>
                <p style="margin-top: 20px; font-size: 12px; opacity: 0.7;">
                    Password reset completed on ${data.resetDate}
                </p>
            </div>
        </div>
    </body>
    </html>
  `;
};

// Send registration confirmation email
export const sendRegistrationConfirmation = async (data: RegistrationEmailData): Promise<void> => {
  try {
    console.log(`📧 Sending registration confirmation to ${data.parentEmail} for ${data.studentName}`);
    
    const transporter = createTransporter();
    
    const emailConfig: EmailConfig = {
      from: `"MACHINE.COMPLEX Academy" <${process.env.GOOGLE_WORKSPACE_EMAIL}>`,
      to: data.parentEmail,
      subject: `Registration Confirmed - ${data.studentName} | MACHINE.COMPLEX Academy`,
      html: createRegistrationEmailHtml(data),
      text: `Registration Confirmation for ${data.studentName}

Your child has been successfully registered for ${data.className} (${formatClassType(data.classType)}).

Class Schedule: ${data.dayOfWeek}s, ${formatTime(data.timeStart)} - ${formatTime(data.timeEnd)}
Start Date: ${formatDate(data.startDate)}
End Date: ${formatDate(data.endDate)}
Cost: ${(data.price / 100).toFixed(2)}

IMPORTANT: This registration is pending payment. Please complete your payment within 24 hours to secure the spot.

Contact us: academy@mplex.io

Registration ID: ${data.enrollmentId}`
    };

    await transporter.sendMail(emailConfig);
    console.log(`✅ Registration confirmation email sent successfully to ${data.parentEmail}`);
    
  } catch (error) {
    console.error(`❌ Failed to send registration confirmation email to ${data.parentEmail}:`, error);
    throw error;
  }
};

// Send payment confirmation email
export const sendPaymentConfirmation = async (data: PaymentEmailData): Promise<void> => {
  try {
    console.log(`📧 Sending payment confirmation to ${data.parentEmail} for ${data.studentName}`);
    
    const transporter = createTransporter();
    
    const emailConfig: EmailConfig = {
      from: `"MACHINE.COMPLEX Academy" <${process.env.GOOGLE_WORKSPACE_EMAIL}>`,
      to: data.parentEmail,
      subject: `Payment Confirmed - ${data.studentName} is Enrolled! | MACHINE.COMPLEX Academy`,
      html: createPaymentEmailHtml(data),
      text: `Payment Confirmation for ${data.studentName}

Great news! Payment has been successfully processed and ${data.studentName} is now enrolled.

Payment Details:
- Amount: ${(data.price / 100).toFixed(2)}
- Date: ${formatDate(data.paymentDate)}
- Payment ID: ${data.paymentIntentId}

Class Information:
- Program: ${data.className} (${formatClassType(data.classType)})
- Schedule: ${data.dayOfWeek}s, ${formatTime(data.timeStart)} - ${formatTime(data.timeEnd)}
- Start: ${formatDate(data.startDate)}
- End: ${formatDate(data.endDate)}

What's Next:
- Class location details will be sent 48 hours before first class
- Materials list will be provided one week before start date
- Arrive 10 minutes early to first class for check-in

Questions? Contact us: academy@mplex.io

Enrollment ID: ${data.enrollmentId}
Payment ID: ${data.paymentIntentId}`
    };

    await transporter.sendMail(emailConfig);
    console.log(`✅ Payment confirmation email sent successfully to ${data.parentEmail}`);
    
  } catch (error) {
    console.error(`❌ Failed to send payment confirmation email to ${data.parentEmail}:`, error);
    throw error;
  }
};

// Send password reset email
export const sendPasswordResetEmail = async (data: PasswordResetEmailData): Promise<void> => {
  try {
    console.log(`📧 Sending password reset email to ${data.email} for ${data.username}`);
    
    const transporter = createTransporter();
    
    const emailConfig: EmailConfig = {
      from: `"MACHINE.COMPLEX Academy" <${process.env.GOOGLE_WORKSPACE_EMAIL}>`,
      to: data.email,
      subject: `Password Reset Request - ${data.username} | MACHINE.COMPLEX Academy`,
      html: createPasswordResetEmailHtml(data),
      text: `Password Reset Request for ${data.username}

Hello ${data.username},

We received a request to reset your password for your Machine Complex Academy account.

If you made this request, click the link below to reset your password:
${data.resetUrl}

This link will expire in 1 hour for security reasons.

If you didn't request this reset, you can safely ignore this email.

Best regards,
The MACHINE.COMPLEX Academy Team

Contact us: academy@mplex.io
Website: mplex.io`
    };

    await transporter.sendMail(emailConfig);
    console.log(`✅ Password reset email sent successfully to ${data.email}`);
    
  } catch (error) {
    console.error(`❌ Failed to send password reset email to ${data.email}:`, error);
    throw error;
  }
};

// Send password reset confirmation email
export const sendPasswordResetConfirmation = async (data: PasswordResetConfirmationData): Promise<void> => {
  try {
    console.log(`📧 Sending password reset confirmation to ${data.email} for ${data.username}`);
    
    const transporter = createTransporter();
    
    const emailConfig: EmailConfig = {
      from: `"MACHINE.COMPLEX Academy" <${process.env.GOOGLE_WORKSPACE_EMAIL}>`,
      to: data.email,
      subject: `Password Reset Successful - ${data.username} | MACHINE.COMPLEX Academy`,
      html: createPasswordResetConfirmationEmailHtml(data),
      text: `Password Reset Confirmation for ${data.username}

Hello ${data.username},

This email confirms that your Machine Complex Academy account password was successfully reset on ${data.resetDate}.

You can now log in to your account using your new password at mplex.io.

If you did not request this password reset, please contact our support team immediately at academy@mplex.io.

Best regards,
The MACHINE.COMPLEX Academy Team

Contact us: academy@mplex.io
Website: mplex.io`
    };

    await transporter.sendMail(emailConfig);
    console.log(`✅ Password reset confirmation email sent successfully to ${data.email}`);
    
  } catch (error) {
    console.error(`❌ Failed to send password reset confirmation email to ${data.email}:`, error);
    throw error;
  }
};

// Test email connection
export const testEmailConnection = async (): Promise<boolean> => {
  try {
    console.log('🔍 Testing email connection...');
    const transporter = createTransporter();
    await transporter.verify();
    console.log('✅ Email connection test successful');
    return true;
  } catch (error) {
    console.error('❌ Email connection test failed:', error);
    return false;
  }
};