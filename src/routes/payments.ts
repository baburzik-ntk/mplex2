// backend/src/routes/payments.ts - Fixed version
import express, { Request, Response } from 'express';
import { authenticateToken, AuthRequest } from '../middleware/auth';

const router = express.Router();

// Tournament entry payment
router.post('/tournament-entry', authenticateToken, async (req: Request, res: Response) => {
  try {
    const userId = (req as AuthRequest).user.id;
    const { tournamentId, amount } = req.body;
    
    if (!tournamentId || !amount) {
      return res.status(400).json({ error: 'Tournament ID and amount are required' });
    }
    
    // Your payment logic here
    console.log(`Processing payment for user ${userId}, tournament ${tournamentId}, amount ${amount}`);
    
    res.json({ 
      message: 'Payment processed successfully',
      userId,
      tournamentId,
      amount
    });
  } catch (error) {
    console.error('Payment error:', error);
    res.status(500).json({ error: 'Payment processing failed' });
  }
});

export default router;