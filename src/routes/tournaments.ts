// backend/src/routes/tournaments.ts - Fixed TypeScript errors
import express, { Request, Response } from 'express';
import { collections } from '../services/firebase';
import { AuthRequest } from '../middleware/auth';
import { trackUserAction } from '../middleware/metrics';
import admin from 'firebase-admin';

const router = express.Router();

// Get all tournaments
router.get('/', async (req: Request, res: Response) => {
  try {
    const tournamentsQuery = await collections.tournaments()
      .orderBy('createdAt', 'desc')
      .limit(20)
      .get();
    
    const tournaments = tournamentsQuery.docs.map(doc => {
      const data = doc.data();
      return {
        id: doc.id,
        name: data.name,
        description: data.description,
        entryFee: data.entryFee,
        maxParticipants: data.maxParticipants,
        currentParticipants: data.currentParticipants,
        prizePool: data.prizePool,
        status: data.status,
        startTime: data.startTime?.toDate()?.toISOString(),
        endTime: data.endTime?.toDate()?.toISOString(),
        createdAt: data.createdAt?.toDate()?.toISOString()
      };
    });
    
    res.json(tournaments);
  } catch (error) {
    console.error('Get tournaments error:', error);
    res.status(500).json({ error: 'Failed to fetch tournaments' });
  }
});

// Get tournament by ID
router.get('/:tournamentId', async (req: Request, res: Response) => {
  try {
    const { tournamentId } = req.params;
    
    const tournamentDoc = await collections.tournaments().doc(tournamentId).get();
    if (!tournamentDoc.exists) {
      return res.status(404).json({ error: 'Tournament not found' });
    }
    
    const tournamentData = tournamentDoc.data()!;
    
    // Get participants
    const participantsQuery = await collections.tournamentParticipants()
      .where('tournamentId', '==', tournamentId)
      .get();
    
    const participants = await Promise.all(
      participantsQuery.docs.map(async (participantDoc) => {
        const participantData = participantDoc.data();
        const userDoc = await collections.users().doc(participantData.userId).get();
        const userData = userDoc.exists ? userDoc.data() : null;
        
        return {
          id: participantDoc.id,
          userId: participantData.userId,
          username: userData?.username || 'Unknown',
          rating: userData?.rating || 0,
          placement: participantData.placement,
          eliminatedAt: participantData.eliminatedAt?.toDate()?.toISOString(),
          registeredAt: participantData.createdAt?.toDate()?.toISOString()
        };
      })
    );
    
    const tournament = {
      id: tournamentDoc.id,
      name: tournamentData.name,
      description: tournamentData.description,
      entryFee: tournamentData.entryFee,
      maxParticipants: tournamentData.maxParticipants,
      currentParticipants: tournamentData.currentParticipants,
      prizePool: tournamentData.prizePool,
      status: tournamentData.status,
      startTime: tournamentData.startTime?.toDate()?.toISOString(),
      endTime: tournamentData.endTime?.toDate()?.toISOString(),
      createdAt: tournamentData.createdAt?.toDate()?.toISOString(),
      participants
    };
    
    res.json(tournament);
  } catch (error) {
    console.error('Get tournament error:', error);
    res.status(500).json({ error: 'Failed to fetch tournament' });
  }
});

// Create tournament (admin only for now)
router.post('/', async (req: Request, res: Response) => {
  try {
    const userId = (req as AuthRequest).user.id; // Cast to get user info
    const {
      name,
      description,
      entryFee,
      maxParticipants = 32,
      startTime,
      endTime
    } = req.body;
    
    // Validation
    if (!name || !description || entryFee === undefined || !startTime) {
      return res.status(400).json({ error: 'Missing required fields' });
    }
    
    if (entryFee < 0) {
      return res.status(400).json({ error: 'Entry fee cannot be negative' });
    }
    
    if (maxParticipants < 2 || maxParticipants > 256) {
      return res.status(400).json({ error: 'Max participants must be between 2 and 256' });
    }
    
    const startDate = new Date(startTime);
    const endDate = endTime ? new Date(endTime) : null;
    
    if (startDate <= new Date()) {
      return res.status(400).json({ error: 'Start time must be in the future' });
    }
    
    if (endDate && endDate <= startDate) {
      return res.status(400).json({ error: 'End time must be after start time' });
    }
    
    // Create tournament
    const tournamentDoc = await collections.tournaments().add({
      name,
      description,
      entryFee: Math.round(entryFee * 100), // Convert to cents
      maxParticipants,
      currentParticipants: 0,
      prizePool: 0,
      status: 'upcoming',
      startTime: admin.firestore.Timestamp.fromDate(startDate),
      endTime: endDate ? admin.firestore.Timestamp.fromDate(endDate) : null,
      createdBy: userId,
      createdAt: admin.firestore.FieldValue.serverTimestamp()
    });
    
    trackUserAction('tournament_created', userId, { tournamentId: tournamentDoc.id, name });
    
    res.status(201).json({
      message: 'Tournament created successfully',
      tournamentId: tournamentDoc.id
    });
  } catch (error) {
    console.error('Create tournament error:', error);
    res.status(500).json({ error: 'Failed to create tournament' });
  }
});

// Get user's tournament participation
router.get('/my/participation', async (req: Request, res: Response) => {
  try {
    const userId = (req as AuthRequest).user.id; // Cast to get user info
    
    const participationsQuery = await collections.tournamentParticipants()
      .where('userId', '==', userId)
      .orderBy('createdAt', 'desc')
      .get();
    
    const participations = await Promise.all(
      participationsQuery.docs.map(async (participationDoc) => {
        const participationData = participationDoc.data();
        const tournamentDoc = await collections.tournaments().doc(participationData.tournamentId).get();
        const tournamentData = tournamentDoc.exists ? tournamentDoc.data() : null;
        
        return {
          id: participationDoc.id,
          tournamentId: participationData.tournamentId,
          tournamentName: tournamentData?.name || 'Unknown Tournament',
          tournamentStatus: tournamentData?.status || 'unknown',
          placement: participationData.placement,
          eliminatedAt: participationData.eliminatedAt?.toDate()?.toISOString(),
          registeredAt: participationData.createdAt?.toDate()?.toISOString(),
          entryFee: tournamentData?.entryFee || 0,
          prizeWon: calculatePrizeWon(participationData.placement, tournamentData?.prizePool || 0)
        };
      })
    );
    
    res.json(participations);
  } catch (error) {
    console.error('Get user tournaments error:', error);
    res.status(500).json({ error: 'Failed to fetch user tournaments' });
  }
});

// Helper function to calculate prize money based on placement
function calculatePrizeWon(placement: number | null, totalPrizePool: number): number {
  if (!placement || !totalPrizePool) return 0;
  
  // Simple prize distribution:
  // 1st place: 50%
  // 2nd place: 30%
  // 3rd place: 20%
  switch (placement) {
    case 1:
      return Math.round(totalPrizePool * 0.5);
    case 2:
      return Math.round(totalPrizePool * 0.3);
    case 3:
      return Math.round(totalPrizePool * 0.2);
    default:
      return 0;
  }
}

// Update tournament status (admin only)
router.put('/:tournamentId/status', async (req: Request, res: Response) => {
  try {
    const userId = (req as AuthRequest).user.id; // Cast to get user info
    const { tournamentId } = req.params;
    const { status } = req.body;
    
    if (!['upcoming', 'active', 'completed', 'cancelled'].includes(status)) {
      return res.status(400).json({ error: 'Invalid status' });
    }
    
    await collections.tournaments().doc(tournamentId).update({
      status,
      updatedAt: admin.firestore.FieldValue.serverTimestamp()
    });
    
    trackUserAction('tournament_status_updated', userId, { tournamentId, status });
    
    res.json({ message: 'Tournament status updated successfully' });
  } catch (error) {
    console.error('Update tournament status error:', error);
    res.status(500).json({ error: 'Failed to update tournament status' });
  }
});

export default router;