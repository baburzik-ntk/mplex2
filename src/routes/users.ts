// backend/src/routes/users.ts - Updated with all required fields
import express, { Request, Response } from 'express';
import { collections } from '../services/firebase';
import { AuthRequest, authenticateToken } from '../middleware/auth';
import { trackUserAction } from '../middleware/metrics';

const router = express.Router();

// Get current user profile - FIXED: Added authenticateToken middleware
router.get('/profile', authenticateToken, async (req: Request, res: Response) => {
  try {
    const userId = (req as AuthRequest).user.id;
    console.log('Fetching profile for user:', userId); // Debug log
    
    const userDoc = await collections.users().doc(userId).get();
    
    if (!userDoc.exists) {
      return res.status(404).json({ error: 'User not found' });
    }
    
    const userData = userDoc.data()!;
    console.log('User role:', userData.role); // Debug log
    
    res.json({
      id: userDoc.id,
      username: userData.username,
      email: userData.email,
      
      // Booking system fields
      role: userData.role || 'user',
      credits: userData.credits || 0,
      
      // Game stats
      rating: userData.rating || 1200,
      wins: userData.wins || 0,
      losses: userData.losses || 0,
      currentStreak: userData.currentStreak || 0,
      peakRating: userData.peakRating || 1200,
      totalMatches: userData.totalMatches || 0,
      avgMatchDuration: userData.avgMatchDuration || 0,
      
      // Other fields
      ageDivision: userData.ageDivision || 'commander',
      experience: userData.experience || 'beginner',
      premiumUntil: userData.premiumUntil,
      createdAt: userData.createdAt?.toDate()?.toISOString(),
      updatedAt: userData.updatedAt?.toDate()?.toISOString()
    });
  } catch (error) {
    console.error('Get profile error:', error);
    res.status(500).json({ error: 'Failed to fetch profile' });
  }
});

// Update user profile - FIXED: Added authenticateToken middleware
router.put('/profile', authenticateToken, async (req: Request, res: Response) => {
  try {
    const userId = (req as AuthRequest).user.id;
    const { email } = req.body;
    
    // Only allow updating email for now (username changes could break references)
    if (!email) {
      return res.status(400).json({ error: 'Email is required' });
    }
    
    // Check if email is already taken by another user
    const emailQuery = await collections.users()
      .where('email', '==', email)
      .get();
    
    const existingUser = emailQuery.docs.find(doc => doc.id !== userId);
    if (existingUser) {
      return res.status(400).json({ error: 'Email already taken' });
    }
    
    // Update user
    await collections.users().doc(userId).update({
      email,
      updatedAt: new Date()
    });
    
    trackUserAction('profile_updated', userId, { email });
    
    res.json({ message: 'Profile updated successfully' });
  } catch (error) {
    console.error('Update profile error:', error);
    res.status(500).json({ error: 'Failed to update profile' });
  }
});

// Get user statistics - FIXED: Added authenticateToken middleware
router.get('/stats', authenticateToken, async (req: Request, res: Response) => {
  try {
    const userId = (req as AuthRequest).user.id;
    
    // Get user data
    const userDoc = await collections.users().doc(userId).get();
    if (!userDoc.exists) {
      return res.status(404).json({ error: 'User not found' });
    }
    
    const userData = userDoc.data()!;
    
    // Get recent matches
    const recentMatches = await collections.matches()
      .where('participants', 'array-contains', userId)
      .orderBy('createdAt', 'desc')
      .limit(10)
      .get();
    
    // Calculate rank position
    const higherRatedUsers = await collections.users()
      .where('rating', '>', userData.rating || 1200)
      .get();
    
    const rankPosition = higherRatedUsers.size + 1;
    
    // Calculate statistics
    const stats = {
      rating: userData.rating || 1200,
      peakRating: userData.peakRating || 1200,
      wins: userData.wins || 0,
      losses: userData.losses || 0,
      totalMatches: userData.totalMatches || 0,
      winRate: (userData.totalMatches || 0) > 0 ? Math.round(((userData.wins || 0) / userData.totalMatches) * 100) : 0,
      currentStreak: userData.currentStreak || 0,
      avgMatchDuration: userData.avgMatchDuration || 0,
      recentForm: recentMatches.docs.slice(0, 5).map(doc => {
        const matchData = doc.data();
        return matchData.winner === userId ? 'W' : 'L';
      }),
      rankPosition: rankPosition
    };
    
    res.json(stats);
  } catch (error) {
    console.error('Get stats error:', error);
    res.status(500).json({ error: 'Failed to fetch statistics' });
  }
});

// Get user by ID (public profile) - No auth needed for public profiles
router.get('/:userId', async (req: Request, res: Response) => {
  try {
    const { userId } = req.params;
    
    const userDoc = await collections.users().doc(userId).get();
    if (!userDoc.exists) {
      return res.status(404).json({ error: 'User not found' });
    }
    
    const userData = userDoc.data()!;
    
    // Return public profile data only
    res.json({
      id: userDoc.id,
      username: userData.username,
      rating: userData.rating || 1200,
      wins: userData.wins || 0,
      losses: userData.losses || 0,
      currentStreak: userData.currentStreak || 0,
      peakRating: userData.peakRating || 1200,
      totalMatches: userData.totalMatches || 0,
      winRate: (userData.totalMatches || 0) > 0 ? Math.round(((userData.wins || 0) / userData.totalMatches) * 100) : 0,
      createdAt: userData.createdAt?.toDate()?.toISOString()
    });
  } catch (error) {
    console.error('Get user error:', error);
    res.status(500).json({ error: 'Failed to fetch user' });
  }
});

// Search users - No auth needed for searching
router.get('/search/:query', async (req: Request, res: Response) => {
  try {
    const { query } = req.params;
    
    if (query.length < 2) {
      return res.status(400).json({ error: 'Search query must be at least 2 characters' });
    }
    
    // Firestore doesn't have full-text search, so we'll do a simple prefix search
    const usersQuery = await collections.users()
      .where('username', '>=', query)
      .where('username', '<=', query + '\uf8ff')
      .limit(10)
      .get();
    
    const users = usersQuery.docs.map(doc => {
      const userData = doc.data();
      return {
        id: doc.id,
        username: userData.username,
        rating: userData.rating || 1200,
        wins: userData.wins || 0,
        losses: userData.losses || 0
      };
    });
    
    res.json(users);
  } catch (error) {
    console.error('Search users error:', error);
    res.status(500).json({ error: 'Failed to search users' });
  }
});

export default router;