// backend/src/routes/auth.ts - Complete auth routes with password recovery
import express, { Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import jwt, { SignOptions } from 'jsonwebtoken';
import crypto from 'crypto';
import { collections } from '../services/firebase';
import admin from 'firebase-admin';
import { authenticateToken, AuthRequest } from '../middleware/auth';
import { sendPasswordResetEmail, sendPasswordResetConfirmation } from '../services/email';

const router = express.Router();

// Define CAPTCHA response interface
interface CaptchaResponse {
  success: boolean;
  score?: number;
  action?: string;
  challenge_ts?: string;
  hostname?: string;
  'error-codes'?: string[];
}

// CAPTCHA verification middleware
const verifyCaptcha = async (req: express.Request, res: express.Response, next: express.NextFunction) => {
  const { captchaToken } = req.body;
  
  // DEVELOPMENT BYPASS - Allow development testing
  if (process.env.NODE_ENV === 'development') {
    console.log('🔓 DEVELOPMENT MODE: CAPTCHA verification bypassed');
    return next();
  }
  
  if (!captchaToken) {
    return res.status(400).json({ 
      error: 'Security verification required',
      code: 'CAPTCHA_MISSING'
    });
  }

  try {
    const verificationUrl = 'https://www.google.com/recaptcha/api/siteverify';
    const params = new URLSearchParams({
      secret: process.env.RECAPTCHA_SECRET_KEY || '',
      response: captchaToken,
      remoteip: req.ip || ''
    });

    const response = await fetch(verificationUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: params
    });

    // Type the JSON response properly
    const captchaResult = await response.json() as CaptchaResponse;

    if (!captchaResult.success) {
      return res.status(400).json({ 
        error: 'Security verification failed',
        code: 'CAPTCHA_INVALID'
      });
    }

    next();
  } catch (error) {
    console.error('CAPTCHA verification error:', error);
    return res.status(500).json({ 
      error: 'Security verification unavailable',
      code: 'CAPTCHA_ERROR'
    });
  }
};

// Login with CAPTCHA verification
router.post('/login', verifyCaptcha, async (req, res) => {
  try {
    const { username, password } = req.body;
    
    // Basic validation
    if (!username || !password) {
      return res.status(400).json({ 
        success: false,
        error: 'Username and password required' 
      });
    }

    // DATABASE: Look up user
    const usersRef = collections.users();
    let userQuery;
    
    // Check if username is email format
    if (username.includes('@')) {
      userQuery = usersRef.where('email', '==', username.toLowerCase());
    } else {
      userQuery = usersRef.where('username', '==', username.toLowerCase());
    }
    
    const userSnapshot = await userQuery.get();
    
    if (userSnapshot.empty) {
      return res.status(401).json({
        success: false,
        error: 'Invalid credentials'
      });
    }
    
    const userDoc = userSnapshot.docs[0];
    const userData = userDoc.data();
    
    // Check password
    const isValidPassword = await bcrypt.compare(password, userData.password);
    if (!isValidPassword) {
      return res.status(401).json({
        success: false,
        error: 'Invalid credentials'
      });
    }
    
    // Generate JWT token - Fixed typing
    const payload = {
      id: userDoc.id,  // Changed from userId to id for consistency with AuthRequest
      userId: userDoc.id, 
      username: userData.username 
    };
    
    const options: SignOptions = {
      expiresIn: '24h'
    };
    
    const token = jwt.sign(payload, process.env.JWT_SECRET || 'fallback-secret', options);

    // Return success with user data
    return res.status(200).json({
      success: true,
      message: 'Login successful',
      token: token,
      user: {
        username: userData.username,
        email: userData.email,
        ageDivision: userData.ageDivision,
        experience: userData.experience,
        waiver: userData.waiver,
        password: '',
        role: userData.role || 'user',
        credits: userData.credits || 0
      }
    });

  } catch (error) {
    console.error('Login error:', error);
    return res.status(500).json({ 
      success: false,
      error: 'Server error during login' 
    });
  }
});

// Register with CAPTCHA verification
router.post('/register', verifyCaptcha, async (req, res) => {
  try {
    const { username, email, password, ageDivision, experience, waiver } = req.body;
    
    // Basic validation
    if (!username || !email || !password) {
      return res.status(400).json({ 
        success: false,
        error: 'Username, email, and password required' 
      });
    }

    // DATABASE: Check if user already exists
    const usersRef = collections.users();
    
    // Check username (case-insensitive)
    const usernameQuery = await usersRef.where('username', '==', username.toLowerCase()).get();
    if (!usernameQuery.empty) {
      return res.status(409).json({
        success: false,
        error: 'Username already exists',
        field: 'username'
      });
    }
    
    // Check email (case-insensitive)
    const emailQuery = await usersRef.where('email', '==', email.toLowerCase()).get();
    if (!emailQuery.empty) {
      return res.status(409).json({
        success: false,
        error: 'Email already registered',
        field: 'email'
      });
    }
    
    // Hash password
    const hashedPassword = await bcrypt.hash(password, 12);
    
    // DATABASE: Create new user with all required fields
    const newUser = {
      // Basic info (store username in lowercase)
      username: username.toLowerCase(),
      email: email.toLowerCase(),
      password: hashedPassword,
      ageDivision: ageDivision || 'commander',
      experience: experience || 'beginner',
      waiver: waiver || false,
      
      // Booking system fields
      credits: 0,  // Start with 0 credits
      role: 'user',  // Default role
      
      // Game stats fields
      rating: 1200,  // Default ELO rating
      wins: 0,
      losses: 0,
      currentStreak: 0,
      peakRating: 1200,
      totalMatches: 0,
      avgMatchDuration: 0,
      
      // Skill levels
      aimSkill: 0,
      strategySkill: 0,
      teamworkSkill: 0,
      communicationSkill: 0,
      leadershipSkill: 0,
      adaptabilitySkill: 0,
      
      // Account metadata
      createdAt: admin.firestore.FieldValue.serverTimestamp(),
      lastLogin: admin.firestore.FieldValue.serverTimestamp(),
      accountStatus: 'active',
      emailVerified: false
    };
    
    const userDocRef = await usersRef.add(newUser);
    
    // Generate JWT token
    const payload = {
      id: userDocRef.id,
      userId: userDocRef.id,
      username: username
    };
    
    const options: SignOptions = {
      expiresIn: '24h'
    };
    
    const token = jwt.sign(payload, process.env.JWT_SECRET || 'fallback-secret', options);
    
    console.log('✅ New user registered:', username);
    
    return res.status(201).json({
      success: true,
      message: 'Registration successful',
      token: token,
      user: {
        username: username,
        email: email,
        ageDivision: ageDivision || 'commander',
        experience: experience || 'beginner',
        waiver: waiver || false,
        password: '',
        role: 'user',
        credits: 0
      }
    });

  } catch (error) {
    console.error('Registration error:', error);
    return res.status(500).json({ 
      success: false,
      error: 'Server error during registration' 
    });
  }
});

// Password reset request route
router.post('/forgot-password', verifyCaptcha, async (req: Request, res: Response) => {
  try {
    const { email } = req.body;
    
    // Basic validation
    if (!email || !/\S+@\S+\.\S+/.test(email)) {
      return res.status(400).json({ 
        success: false,
        error: 'Valid email address required' 
      });
    }

    // DATABASE: Look up user by email
    const usersRef = collections.users();
    const userQuery = usersRef.where('email', '==', email);
    const userSnapshot = await userQuery.get();
    
    // Always return success message for security (don't reveal if email exists)
    const successMessage = 'If an account with this email exists, you will receive a password reset link shortly.';
    
    if (userSnapshot.empty) {
      // Don't reveal that email doesn't exist
      return res.status(200).json({
        success: true,
        message: successMessage
      });
    }
    
    const userDoc = userSnapshot.docs[0];
    const userData = userDoc.data();
    
    // Generate secure reset token
    const resetToken = crypto.randomBytes(32).toString('hex');
    const resetTokenExpiry = new Date(Date.now() + 60 * 60 * 1000); // 1 hour from now
    
    // DATABASE: Store reset token and expiry
    await userDoc.ref.update({
      resetToken: resetToken,
      resetTokenExpiry: resetTokenExpiry,
      resetTokenUsed: false
    });
    
    // Create reset URL
    const resetUrl = `${process.env.FRONTEND_URL || 'https://mplex.io'}/reset-password?token=${resetToken}&email=${encodeURIComponent(email)}`;
    
    // Send password reset email
    await sendPasswordResetEmail({
      email: userData.email,
      username: userData.username,
      resetToken: resetToken,
      resetUrl: resetUrl
    });
    
    console.log(`✅ Password reset email sent for user: ${userData.username}`);
    
    return res.status(200).json({
      success: true,
      message: successMessage
    });
    
  } catch (error) {
    console.error('Password reset request error:', error);
    return res.status(500).json({ 
      success: false,
      error: 'Server error processing password reset request' 
    });
  }
});

// Password reset verification route
router.post('/reset-password', verifyCaptcha, async (req: Request, res: Response) => {
  try {
    const { token, email, newPassword } = req.body;
    
    // Basic validation
    if (!token || !email || !newPassword) {
      return res.status(400).json({ 
        success: false,
        error: 'Token, email, and new password required' 
      });
    }
    
    if (newPassword.length < 8) {
      return res.status(400).json({ 
        success: false,
        error: 'Password must be at least 8 characters long' 
      });
    }

    // DATABASE: Look up user by email and reset token
    const usersRef = collections.users();
    const userQuery = usersRef
      .where('email', '==', email)
      .where('resetToken', '==', token)
      .where('resetTokenUsed', '==', false);
    
    const userSnapshot = await userQuery.get();
    
    if (userSnapshot.empty) {
      return res.status(400).json({
        success: false,
        error: 'Invalid or expired reset token'
      });
    }
    
    const userDoc = userSnapshot.docs[0];
    const userData = userDoc.data();
    
    // Check token expiry
    const now = new Date();
    const tokenExpiry = userData.resetTokenExpiry.toDate();
    
    if (now > tokenExpiry) {
      return res.status(400).json({
        success: false,
        error: 'Reset token has expired. Please request a new password reset.'
      });
    }
    
    // Hash new password
    const hashedPassword = await bcrypt.hash(newPassword, 12);
    
    // DATABASE: Update password and invalidate reset token
    await userDoc.ref.update({
      password: hashedPassword,
      resetToken: admin.firestore.FieldValue.delete(),
      resetTokenExpiry: admin.firestore.FieldValue.delete(),
      resetTokenUsed: true,
      passwordResetAt: new Date()
    });
    
    // Send confirmation email
    await sendPasswordResetConfirmation({
      email: userData.email,
      username: userData.username,
      resetDate: new Date().toLocaleDateString('en-US', {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      })
    });
    
    console.log(`✅ Password reset successful for user: ${userData.username}`);
    
    return res.status(200).json({
      success: true,
      message: 'Password reset successful. You can now log in with your new password.'
    });
    
  } catch (error) {
    console.error('Password reset error:', error);
    return res.status(500).json({ 
      success: false,
      error: 'Server error during password reset' 
    });
  }
});

// Verify reset token route (optional - for checking token validity on frontend)
router.get('/verify-reset-token', async (req: Request, res: Response) => {
  try {
    const { token, email } = req.query;
    
    if (!token || !email) {
      return res.status(400).json({ 
        success: false,
        error: 'Token and email required' 
      });
    }

    // DATABASE: Look up user by email and reset token
    const usersRef = collections.users();
    const userQuery = usersRef
      .where('email', '==', email)
      .where('resetToken', '==', token)
      .where('resetTokenUsed', '==', false);
    
    const userSnapshot = await userQuery.get();
    
    if (userSnapshot.empty) {
      return res.status(400).json({
        success: false,
        error: 'Invalid reset token'
      });
    }
    
    const userData = userSnapshot.docs[0].data();
    
    // Check token expiry
    const now = new Date();
    const tokenExpiry = userData.resetTokenExpiry.toDate();
    
    if (now > tokenExpiry) {
      return res.status(400).json({
        success: false,
        error: 'Reset token has expired'
      });
    }
    
    return res.status(200).json({
      success: true,
      message: 'Reset token is valid',
      username: userData.username
    });
    
  } catch (error) {
    console.error('Token verification error:', error);
    return res.status(500).json({ 
      success: false,
      error: 'Server error verifying reset token' 
    });
  }
});

// Validate token endpoint
router.post('/validate', async (req, res) => {
  try {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];
    
    if (!token) {
      return res.status(401).json({ 
        success: false,
        error: 'No token provided' 
      });
    }
    
    const decoded = jwt.verify(token, process.env.JWT_SECRET!) as any;
    
    // Fetch fresh user data
    const userDoc = await collections.users().doc(decoded.id || decoded.userId).get();
    if (!userDoc.exists) {
      return res.status(404).json({
        success: false,
        error: 'User not found'
      });
    }
    
    const userData = userDoc.data()!;
    
    return res.status(200).json({
      success: true,
      user: {
        id: userDoc.id,
        username: userData.username,
        role: userData.role || 'user',
        credits: userData.credits || 0
      }
    });
    
  } catch (error) {
    console.error('Token validation error:', error);
    return res.status(401).json({ 
      success: false,
      error: 'Invalid or expired token' 
    });
  }
});

// Get current user profile - protected route
router.get('/profile', authenticateToken, async (req: Request, res: Response) => {
  try {
    const userId = (req as AuthRequest).user.id;
    console.log('Fetching auth profile for user:', userId);
    
    const userDoc = await collections.users().doc(userId).get();
    
    if (!userDoc.exists) {
      return res.status(404).json({ 
        success: false,
        error: 'User not found' 
      });
    }
    
    const userData = userDoc.data()!;
    
    // Return user profile without sensitive data
    const profile = {
      id: userDoc.id,
      username: userData.username,
      email: userData.email,
      role: userData.role || 'user',
      credits: userData.credits || 0,
      ageDivision: userData.ageDivision,
      experience: userData.experience,
      rating: userData.rating || 1200,
      wins: userData.wins || 0,
      losses: userData.losses || 0,
      totalMatches: userData.totalMatches || 0,
      accountStatus: userData.accountStatus || 'active',
      emailVerified: userData.emailVerified || false,
      createdAt: userData.createdAt
    };
    
    console.log('✅ Auth profile fetched for:', userData.username);
    res.json({
      success: true,
      user: profile
    });
    
  } catch (error) {
    console.error('❌ Auth profile fetch error:', error);
    res.status(500).json({ 
      success: false,
      error: 'Failed to fetch profile' 
    });
  }
});

// Change password route - protected
router.post('/change-password', authenticateToken, async (req: Request, res: Response) => {
  try {
    const userId = (req as AuthRequest).user.id;
    const { currentPassword, newPassword } = req.body;
    
    // Basic validation
    if (!currentPassword || !newPassword) {
      return res.status(400).json({ 
        success: false,
        error: 'Current password and new password required' 
      });
    }
    
    if (newPassword.length < 8) {
      return res.status(400).json({ 
        success: false,
        error: 'New password must be at least 8 characters long' 
      });
    }

    // Get user document
    const userDoc = await collections.users().doc(userId).get();
    
    if (!userDoc.exists) {
      return res.status(404).json({
        success: false,
        error: 'User not found'
      });
    }
    
    const userData = userDoc.data()!;
    
    // Verify current password
    const isValidPassword = await bcrypt.compare(currentPassword, userData.password);
    if (!isValidPassword) {
      return res.status(401).json({
        success: false,
        error: 'Current password is incorrect'
      });
    }
    
    // Hash new password
    const hashedPassword = await bcrypt.hash(newPassword, 12);
    
    // Update password
    await userDoc.ref.update({
      password: hashedPassword,
      passwordChangedAt: new Date()
    });
    
    console.log(`✅ Password changed for user: ${userData.username}`);
    
    return res.status(200).json({
      success: true,
      message: 'Password changed successfully'
    });
    
  } catch (error) {
    console.error('Change password error:', error);
    return res.status(500).json({ 
      success: false,
      error: 'Server error during password change' 
    });
  }
});

// Logout route (optional - mainly for token cleanup on client side)
router.post('/logout', authenticateToken, async (req: Request, res: Response) => {
  try {
    const userId = (req as AuthRequest).user.id;
    
    // Update last logout time
    await collections.users().doc(userId).update({
      lastLogout: new Date()
    });
    
    console.log(`✅ User logged out: ${(req as AuthRequest).user.username}`);
    
    return res.status(200).json({
      success: true,
      message: 'Logged out successfully'
    });
    
  } catch (error) {
    console.error('Logout error:', error);
    return res.status(500).json({ 
      success: false,
      error: 'Server error during logout' 
    });
  }
});

export default router;