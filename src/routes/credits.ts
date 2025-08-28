// backend/src/routes/credits.ts
import express, { Request, Response } from 'express';
import { collections } from '../services/firebase';
import { AuthRequest, authenticateToken } from '../middleware/auth';
import admin from 'firebase-admin';
import Stripe from 'stripe';

const router = express.Router();
const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, { apiVersion: '2023-10-16' });

// Get user's credit balance
router.get('/balance', authenticateToken, async (req: Request, res: Response) => {
  try {
    const userId = (req as AuthRequest).user.id;
    
    const userDoc = await collections.users().doc(userId).get();
    if (!userDoc.exists) {
      return res.status(404).json({ error: 'User not found' });
    }
    
    const userData = userDoc.data()!;
    
    res.json({ 
      credits: userData.credits || 0,
      username: userData.username
    });
  } catch (error) {
    console.error('Get credit balance error:', error);
    res.status(500).json({ error: 'Failed to fetch credit balance' });
  }
});

// Get available credit packages
router.get('/packages', async (req: Request, res: Response) => {
  try {
    const packages = [
      {
        id: 'starter',
        name: 'Starter Package',
        credits: 2,
        price: 1000, // $10.00 in cents
        description: '2 games for $10',
        popular: false
      },
      {
        id: 'value',
        name: 'Value Package',
        credits: 4,
        price: 1500, // $15.00 in cents
        description: '4 games for $15',
        popular: true
      }
    ];
    
    res.json({ packages });
  } catch (error) {
    console.error('Get packages error:', error);
    res.status(500).json({ error: 'Failed to fetch packages' });
  }
});

// Create Stripe payment intent
router.post('/purchase-intent', authenticateToken, async (req: Request, res: Response) => {
  try {
    const userId = (req as AuthRequest).user.id;
    const { packageId } = req.body;
    
    // Get user data
    const userDoc = await collections.users().doc(userId).get();
    if (!userDoc.exists) {
      return res.status(404).json({ error: 'User not found' });
    }
    
    const userData = userDoc.data()!;
    
    // Define packages
    const packages: Record<string, any> = {
      starter: { credits: 2, price: 1000, name: 'Starter Package' },
      value: { credits: 4, price: 1500, name: 'Value Package' }
    };
    
    const selectedPackage = packages[packageId];
    if (!selectedPackage) {
      return res.status(400).json({ error: 'Invalid package selected' });
    }
    
    // Create Stripe payment intent
    const paymentIntent = await stripe.paymentIntents.create({
      amount: selectedPackage.price,
      currency: 'usd',
      metadata: {
        userId,
        username: userData.username,
        packageId,
        credits: selectedPackage.credits.toString()
      },
      description: `${selectedPackage.name} - ${selectedPackage.credits} credits for ${userData.username}`
    });
    
    res.json({
      clientSecret: paymentIntent.client_secret,
      amount: selectedPackage.price,
      credits: selectedPackage.credits
    });
  } catch (error) {
    console.error('Create payment intent error:', error);
    res.status(500).json({ error: 'Failed to create payment intent' });
  }
});

// Stripe webhook to handle successful payments
router.post('/stripe-webhook', express.raw({ type: 'application/json' }), async (req: Request, res: Response) => {
  const sig = req.headers['stripe-signature'] as string;
  let event;
  
  try {
    event = stripe.webhooks.constructEvent(req.body, sig, process.env.STRIPE_WEBHOOK_SECRET!);
  } catch (err: any) {
    console.error('Webhook signature verification failed:', err.message);
    return res.status(400).send(`Webhook Error: ${err.message}`);
  }
  
  // Handle payment success
  if (event.type === 'payment_intent.succeeded') {
    const paymentIntent = event.data.object as Stripe.PaymentIntent;
    
    try {
      const { userId, credits, packageId } = paymentIntent.metadata;
      const creditsToAdd = parseInt(credits);
      
      // Add credits to user account and log transaction
      await admin.firestore().runTransaction(async (transaction) => {
        // Get current user data
        const userRef = collections.users().doc(userId);
        const userDoc = await transaction.get(userRef);
        
        if (!userDoc.exists) {
          throw new Error('User not found');
        }
        
        const userData = userDoc.data()!;
        const currentCredits = userData.credits || 0;
        const newCredits = currentCredits + creditsToAdd;
        
        // Update user credits
        transaction.update(userRef, {
          credits: newCredits,
          updatedAt: admin.firestore.FieldValue.serverTimestamp()
        });
        
        // Log transaction
        const transactionRef = collections.transactions().doc();
        transaction.set(transactionRef, {
          userId,
          type: 'purchase',
          amount: creditsToAdd,
          packageId,
          stripePaymentIntentId: paymentIntent.id,
          stripeFee: Math.round(paymentIntent.amount_received * 0.029 + 30), // Estimate
          previousCredits: currentCredits,
          newCredits,
          createdAt: admin.firestore.FieldValue.serverTimestamp()
        });
      });
      
      console.log(`✅ Credits added: ${credits} credits to user ${userId}`);
    } catch (error) {
      console.error('Error processing payment webhook:', error);
      // Don't return error to Stripe - we don't want them to retry
    }
  }
  
  res.json({ received: true });
});

// Get user's transaction history
router.get('/transactions', authenticateToken, async (req: Request, res: Response) => {
  try {
    const userId = (req as AuthRequest).user.id;
    const { limit = 20 } = req.query;
    
    const transactionsSnapshot = await collections.transactions()
      .where('userId', '==', userId)
      .orderBy('createdAt', 'desc')
      .limit(parseInt(limit as string))
      .get();
    
    const transactions = transactionsSnapshot.docs.map(doc => {
      const data = doc.data();
      return {
        id: doc.id,
        type: data.type,
        amount: data.amount,
        packageId: data.packageId,
        reason: data.reason,
        previousCredits: data.previousCredits,
        newCredits: data.newCredits,
        createdAt: data.createdAt?.toDate()?.toISOString()
      };
    });
    
    res.json({ transactions });
  } catch (error) {
    console.error('Get transactions error:', error);
    res.status(500).json({ error: 'Failed to fetch transactions' });
  }
});

// Manual credit adjustment (admin only)
router.post('/adjust', authenticateToken, async (req: Request, res: Response) => {
  try {
    const adminId = (req as AuthRequest).user.id;
    const { userId, amount, reason } = req.body;
    
    // Check if requester is admin
    const adminDoc = await collections.users().doc(adminId).get();
    if (!adminDoc.exists || adminDoc.data()!.role !== 'admin') {
      return res.status(403).json({ error: 'Admin access required' });
    }
    
    if (!userId || typeof amount !== 'number' || !reason) {
      return res.status(400).json({ error: 'User ID, amount, and reason are required' });
    }
    
    // Get target user
    const userDoc = await collections.users().doc(userId).get();
    if (!userDoc.exists) {
      return res.status(404).json({ error: 'User not found' });
    }
    
    const userData = userDoc.data()!;
    const currentCredits = userData.credits || 0;
    const newCredits = Math.max(0, currentCredits + amount);
    
    // Update credits and log transaction
    await admin.firestore().runTransaction(async (transaction) => {
      transaction.update(collections.users().doc(userId), {
        credits: newCredits,
        updatedAt: admin.firestore.FieldValue.serverTimestamp()
      });
      
      // Log admin transaction
      const transactionRef = collections.transactions().doc();
      transaction.set(transactionRef, {
        userId,
        adminId,
        type: 'admin_adjustment',
        amount,
        reason,
        previousCredits: currentCredits,
        newCredits,
        createdAt: admin.firestore.FieldValue.serverTimestamp()
      });
    });
    
    res.json({
      message: 'Credits adjusted successfully',
      previousCredits: currentCredits,
      newCredits,
      adjustment: amount
    });
  } catch (error) {
    console.error('Adjust credits error:', error);
    res.status(500).json({ error: 'Failed to adjust credits' });
  }
});

export default router;