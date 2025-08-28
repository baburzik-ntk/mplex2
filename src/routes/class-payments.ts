// backend/src/routes/class-payments.ts - Updated with email notifications
import express, { Request, Response } from 'express';
import Stripe from 'stripe';
import { authenticateToken, AuthRequest } from '../middleware/auth';
import { collections } from '../services/firebase';
import * as admin from 'firebase-admin';
import { 
  sendRegistrationConfirmation, 
  sendPaymentConfirmation, 
  testEmailConnection 
} from '../services/email';

const router = express.Router();

// Helper function to get Stripe instance
const getStripe = (): Stripe => {
  const secretKey = process.env.STRIPE_SECRET_KEY;
  if (!secretKey) {
    throw new Error('STRIPE_SECRET_KEY environment variable is not set');
  }
  
  return new Stripe(secretKey, {
    apiVersion: '2023-10-16'
  });
};

// Create payment intent for class enrollment - Updated with registration email
router.post('/create-payment-intent', authenticateToken, async (req: Request, res: Response) => {
  try {
    console.log('🔍 Creating payment intent...');
    console.log('🔑 Stripe key available:', !!process.env.STRIPE_SECRET_KEY);
    
    const stripe = getStripe();
    const userId = (req as AuthRequest).user.id;
    const { enrollmentId } = req.body;

    if (!enrollmentId) {
      return res.status(400).json({ error: 'Enrollment ID is required' });
    }

    console.log('📋 Processing payment for enrollment:', enrollmentId);

    // Get enrollment details
    const enrollmentRef = collections.classEnrollments().doc(enrollmentId);
    const enrollmentDoc = await enrollmentRef.get();
    
    if (!enrollmentDoc.exists) {
      return res.status(404).json({ error: 'Enrollment not found' });
    }

    const enrollmentData = enrollmentDoc.data()!;
    
    // Verify the enrollment belongs to the authenticated user
    if (enrollmentData.userId !== userId) {
      return res.status(403).json({ error: 'Unauthorized access to enrollment' });
    }

    // Check if payment already exists
    if (enrollmentData.paymentStatus === 'paid') {
      return res.status(400).json({ error: 'Enrollment already paid' });
    }

    // Get session details for pricing
    const sessionRef = collections.classSessions().doc(enrollmentData.sessionId);
    const sessionDoc = await sessionRef.get();
    
    if (!sessionDoc.exists) {
      return res.status(404).json({ error: 'Class session not found' });
    }

    const sessionData = sessionDoc.data()!;

    console.log('💰 Creating payment intent for amount:', sessionData.price);

    // Create payment intent
    const paymentIntent = await stripe.paymentIntents.create({
      amount: sessionData.price, // Amount in cents
      currency: 'usd',
      metadata: {
        enrollmentId: enrollmentId,
        userId: userId,
        sessionId: enrollmentData.sessionId,
        studentName: enrollmentData.studentName
      },
      description: `${sessionData.title} - ${enrollmentData.studentName}`,
      automatic_payment_methods: {
        enabled: true,
      },
    });

    console.log('✅ Payment intent created:', paymentIntent.id);

    // Store payment record
    const paymentRef = collections.classPayments().doc();
    await paymentRef.set({
      id: paymentRef.id,
      enrollmentId: enrollmentId,
      userId: userId,
      sessionId: enrollmentData.sessionId,
      studentName: enrollmentData.studentName,
      amount: sessionData.price,
      currency: 'usd',
      stripePaymentIntentId: paymentIntent.id,
      status: 'pending',
      createdAt: admin.firestore.FieldValue.serverTimestamp(),
      updatedAt: admin.firestore.FieldValue.serverTimestamp()
    });

    // 📧 Send registration confirmation email (after payment intent creation)
    try {
      await sendRegistrationConfirmation({
        studentName: enrollmentData.studentName,
        parentEmail: enrollmentData.parentEmail,
        className: sessionData.title,
        classType: sessionData.classType,
        dayOfWeek: sessionData.dayOfWeek,
        timeStart: sessionData.timeStart,
        timeEnd: sessionData.timeEnd,
        startDate: sessionData.startDate,
        endDate: sessionData.endDate,
        price: sessionData.price,
        enrollmentId: enrollmentId
      });
      console.log('✅ Registration confirmation email sent successfully');
    } catch (emailError) {
      console.error('⚠️ Failed to send registration email (payment intent still created):', emailError);
      // Don't fail the payment intent creation if email fails
    }

    res.json({
      clientSecret: paymentIntent.client_secret,
      amount: sessionData.price
    });

  } catch (error) {
    console.error('Create payment intent error:', error);
    res.status(500).json({ error: 'Failed to create payment intent' });
  }
});

// Get payment status for an enrollment
router.get('/status/:enrollmentId', authenticateToken, async (req: Request, res: Response) => {
  try {
    const userId = (req as AuthRequest).user.id;
    const { enrollmentId } = req.params;

    // Get enrollment data
    const enrollmentRef = collections.classEnrollments().doc(enrollmentId);
    const enrollmentDoc = await enrollmentRef.get();
    
    if (!enrollmentDoc.exists) {
      return res.status(404).json({ error: 'Enrollment not found' });
    }

    const enrollmentData = enrollmentDoc.data()!;
    
    if (enrollmentData.userId !== userId) {
      return res.status(403).json({ error: 'Unauthorized access' });
    }

    // Get payment record
    const paymentsSnapshot = await collections.classPayments()
      .where('enrollmentId', '==', enrollmentId)
      .limit(1)
      .get();

    let paymentData = null;
    if (!paymentsSnapshot.empty) {
      paymentData = paymentsSnapshot.docs[0].data();
    }

    res.json({
      enrollmentStatus: enrollmentData.status,
      paymentStatus: enrollmentData.paymentStatus,
      payment: paymentData
    });

  } catch (error) {
    console.error('Get payment status error:', error);
    res.status(500).json({ error: 'Failed to get payment status' });
  }
});

// Stripe webhook - Updated with payment confirmation email
router.post('/stripe-webhook', express.raw({ type: 'application/json' }), async (req: Request, res: Response) => {
  console.log('🔔 Received Stripe webhook');
  
  const sig = req.headers['stripe-signature'] as string;
  let event;
  
  try {
    const stripe = getStripe();
    const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;
    
    if (!webhookSecret) {
      console.error('❌ STRIPE_WEBHOOK_SECRET not configured');
      return res.status(400).send('Webhook secret not configured');
    }
    
    console.log('🔐 Webhook secret available:', !!webhookSecret);
    console.log('🔐 Signature header:', !!sig);
    
    event = stripe.webhooks.constructEvent(req.body, sig, webhookSecret);
    console.log('✅ Webhook signature verified successfully');
  } catch (err: any) {
    console.error('❌ Webhook signature verification failed:', err.message);
    return res.status(400).send(`Webhook Error: ${err.message}`);
  }
  
  console.log('🎯 Processing webhook event:', event.type);
  
  // Handle successful payment
  if (event.type === 'payment_intent.succeeded') {
    const paymentIntent = event.data.object as Stripe.PaymentIntent;
    
    console.log('📋 Payment Intent ID:', paymentIntent.id);
    console.log('📋 Payment Intent metadata:', paymentIntent.metadata);
    
    try {
      // Safe metadata extraction with validation
      const metadata = paymentIntent.metadata || {};
      const enrollmentId = metadata.enrollmentId;
      const userId = metadata.userId;
      const sessionId = metadata.sessionId;
      const studentName = metadata.studentName || 'Unknown Student';
      
      console.log('📊 Extracted metadata:', {
        enrollmentId,
        userId,
        sessionId,
        studentName,
        hasMetadata: Object.keys(metadata).length > 0
      });
      
      // Validate required metadata
      if (!enrollmentId) {
        console.error('❌ Missing enrollmentId in payment metadata');
        console.error('❌ Available metadata keys:', Object.keys(metadata));
        return res.status(400).json({ error: 'Missing enrollmentId in payment metadata' });
      }
      
      if (!userId) {
        console.error('❌ Missing userId in payment metadata');
        return res.status(400).json({ error: 'Missing userId in payment metadata' });
      }
      
      if (!sessionId) {
        console.error('❌ Missing sessionId in payment metadata');
        return res.status(400).json({ error: 'Missing sessionId in payment metadata' });
      }
      
      console.log('✅ Payment succeeded for enrollment:', enrollmentId);
      console.log('👤 User ID:', userId);
      console.log('📚 Session ID:', sessionId);
      console.log('🎓 Student:', studentName);
      
      // Get enrollment and session data for email
      const enrollmentRef = collections.classEnrollments().doc(enrollmentId);
      const sessionRef = collections.classSessions().doc(sessionId);
      
      const [enrollmentDoc, sessionDoc] = await Promise.all([
        enrollmentRef.get(),
        sessionRef.get()
      ]);
      
      if (!enrollmentDoc.exists || !sessionDoc.exists) {
        throw new Error('Enrollment or session document not found for email notification');
      }
      
      const enrollmentData = enrollmentDoc.data()!;
      const sessionData = sessionDoc.data()!;
      
      // Update payment and enrollment records in a transaction
      await admin.firestore().runTransaction(async (transaction) => {
        console.log('🔄 Starting transaction to update payment status...');
        
        // Read enrollment document first
        const enrollmentDoc = await transaction.get(enrollmentRef);
        
        if (!enrollmentDoc.exists) {
          throw new Error(`Enrollment ${enrollmentId} not found`);
        }
        
        const currentEnrollmentData = enrollmentDoc.data()!;
        console.log('📋 Current enrollment status:', currentEnrollmentData.status);
        console.log('📋 Current payment status:', currentEnrollmentData.paymentStatus);
        
        // Update enrollment record
        transaction.update(enrollmentRef, {
          paymentStatus: 'paid',
          status: 'enrolled',
          paymentDate: admin.firestore.FieldValue.serverTimestamp(),
          stripePaymentIntentId: paymentIntent.id,
          updatedAt: admin.firestore.FieldValue.serverTimestamp()
        });
        console.log('🎓 Updated enrollment status to paid/enrolled');

        // Update session enrollment count (only if coming from pending)
        const shouldIncrement = currentEnrollmentData.status === 'pending' && currentEnrollmentData.paymentStatus === 'pending';
        
        if (shouldIncrement) {
          const currentEnrollments = sessionData.currentEnrollments || 0;
          const newCount = currentEnrollments + 1;
          
          transaction.update(sessionRef, {
            currentEnrollments: newCount,
            status: newCount >= sessionData.maxStudents ? 'full' : 'open',
            updatedAt: admin.firestore.FieldValue.serverTimestamp()
          });
          console.log('📊 Updated session enrollment count to:', newCount);
        } else {
          console.log('📊 Enrollment count not incremented (already counted or not from pending state)');
        }

        // Update payment record if it exists
        const paymentsSnapshot = await collections.classPayments()
          .where('enrollmentId', '==', enrollmentId)
          .limit(1)
          .get();
          
        if (!paymentsSnapshot.empty) {
          const paymentDoc = paymentsSnapshot.docs[0];
          transaction.update(paymentDoc.ref, {
            status: 'completed',
            completedAt: admin.firestore.FieldValue.serverTimestamp(),
            updatedAt: admin.firestore.FieldValue.serverTimestamp()
          });
          console.log('💳 Updated payment record status to completed');
        }
      });
      
      // 📧 Send payment confirmation email
      try {
        await sendPaymentConfirmation({
          studentName: enrollmentData.studentName,
          parentEmail: enrollmentData.parentEmail,
          className: sessionData.title,
          classType: sessionData.classType,
          dayOfWeek: sessionData.dayOfWeek,
          timeStart: sessionData.timeStart,
          timeEnd: sessionData.timeEnd,
          startDate: sessionData.startDate,
          endDate: sessionData.endDate,
          price: sessionData.price,
          paymentDate: new Date().toISOString(),
          enrollmentId: enrollmentId,
          paymentIntentId: paymentIntent.id
        });
        console.log('✅ Payment confirmation email sent successfully');
      } catch (emailError) {
        console.error('⚠️ Failed to send payment confirmation email (transaction still completed):', emailError);
        // Don't fail the webhook if email fails
      }
      
      console.log(`🎉 Class payment processed successfully: ${studentName} enrolled in session ${sessionId}`);
      
    } catch (error: any) {
      console.error('❌ Error processing class payment webhook:', error);
      console.error('💭 Error details:', {
        enrollmentId: paymentIntent.metadata?.enrollmentId,
        paymentIntentId: paymentIntent.id,
        errorMessage: error.message,
        errorStack: error.stack
      });
      
      // Don't return error to Stripe - this would cause retries
      // Instead, log the error and mark as received
    }
  }
  
  // Handle failed payment
  if (event.type === 'payment_intent.payment_failed') {
    const paymentIntent = event.data.object as Stripe.PaymentIntent;
    
    console.log('❌ Payment failed for payment intent:', paymentIntent.id);
    console.log('❌ Failure reason:', paymentIntent.last_payment_error?.message);
    
    // Update payment record status
    try {
      const enrollmentId = paymentIntent.metadata?.enrollmentId;
      
      if (enrollmentId) {
        const paymentsSnapshot = await collections.classPayments()
          .where('enrollmentId', '==', enrollmentId)
          .limit(1)
          .get();
          
        if (!paymentsSnapshot.empty) {
          const paymentDoc = paymentsSnapshot.docs[0];
          await paymentDoc.ref.update({
            status: 'failed',
            failureReason: paymentIntent.last_payment_error?.message || 'Payment failed',
            updatedAt: admin.firestore.FieldValue.serverTimestamp()
          });
          console.log('💳 Updated payment record status to failed');
        }
      }
    } catch (error) {
      console.error('❌ Error updating failed payment status:', error);
    }
  }
  
  // Acknowledge receipt of the event
  res.json({ received: true });
});

// Test email endpoint (for development/testing)
router.post('/test-email', authenticateToken, async (req: Request, res: Response) => {
  try {
    const { type, enrollmentId } = req.body;
    
    if (!enrollmentId) {
      return res.status(400).json({ error: 'Enrollment ID is required' });
    }
    
    // Get test data
    const enrollmentDoc = await collections.classEnrollments().doc(enrollmentId).get();
    if (!enrollmentDoc.exists) {
      return res.status(404).json({ error: 'Enrollment not found' });
    }
    
    const enrollmentData = enrollmentDoc.data()!;
    const sessionDoc = await collections.classSessions().doc(enrollmentData.sessionId).get();
    if (!sessionDoc.exists) {
      return res.status(404).json({ error: 'Session not found' });
    }
    
    const sessionData = sessionDoc.data()!;
    
    if (type === 'registration') {
      await sendRegistrationConfirmation({
        studentName: enrollmentData.studentName,
        parentEmail: enrollmentData.parentEmail,
        className: sessionData.title,
        classType: sessionData.classType,
        dayOfWeek: sessionData.dayOfWeek,
        timeStart: sessionData.timeStart,
        timeEnd: sessionData.timeEnd,
        startDate: sessionData.startDate,
        endDate: sessionData.endDate,
        price: sessionData.price,
        enrollmentId: enrollmentId
      });
      res.json({ message: 'Registration confirmation email sent' });
    } else if (type === 'payment') {
      await sendPaymentConfirmation({
        studentName: enrollmentData.studentName,
        parentEmail: enrollmentData.parentEmail,
        className: sessionData.title,
        classType: sessionData.classType,
        dayOfWeek: sessionData.dayOfWeek,
        timeStart: sessionData.timeStart,
        timeEnd: sessionData.timeEnd,
        startDate: sessionData.startDate,
        endDate: sessionData.endDate,
        price: sessionData.price,
        paymentDate: new Date().toISOString(),
        enrollmentId: enrollmentId,
        paymentIntentId: 'test_payment_intent'
      });
      res.json({ message: 'Payment confirmation email sent' });
    } else {
      res.status(400).json({ error: 'Invalid email type. Use "registration" or "payment"' });
    }
    
  } catch (error) {
    console.error('Test email error:', error);
    res.status(500).json({ error: 'Failed to send test email' });
  }
});

// Email connection test endpoint
router.get('/test-email-connection', authenticateToken, async (req: Request, res: Response) => {
  try {
    const isConnected = await testEmailConnection();
    res.json({ 
      connected: isConnected,
      message: isConnected ? 'Email service is working' : 'Email service connection failed'
    });
  } catch (error) {
    console.error('Email connection test error:', error);
    res.status(500).json({ error: 'Failed to test email connection' });
  }
});

export default router;