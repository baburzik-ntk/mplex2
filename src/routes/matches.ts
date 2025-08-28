// backend/src/routes/matches.ts
import express from 'express';
import { collections } from '../services/firebase';
import { trackUserAction } from '../middleware/metrics';
import { authenticateToken } from '../middleware/auth';

const router = express.Router();

// Get leaderboard with optional division filtering
router.get('/leaderboard', async (req, res) => {
    try {
        console.log('🔍 Fetching leaderboard...');
        
        // Get division from query params
        const { division } = req.query;
        
        let snapshot;
        
        // Filter by division if specified
        if (division && ['recruit', 'cadet', 'acolyte', 'commander'].includes(division as string)) {
            console.log(`📊 Filtering by division: ${division}`);
            snapshot = await collections.users()
                .where('ageDivision', '==', division)
                .get();
        } else {
            snapshot = await collections.users().get();
        }
        
        console.log(`📊 Found ${snapshot.docs.length} users${division ? ` in ${division} division` : ''}`);
        
        const allUsers = snapshot.docs.map(doc => {
            const data = doc.data();
            const totalMatches = data.totalMatches || 0;
            const wins = data.wins || 0;
            const losses = data.losses || 0;
            const winRate = totalMatches > 0 ? Math.round((wins / totalMatches) * 100) : 0;
            
            return {
                id: doc.id,
                username: data.username || 'Unknown',
                rating: data.rating || 1200,
                wins: wins,
                losses: losses,
                current_streak: data.currentStreak || 0,
                total_matches: totalMatches,
                avg_match_duration: data.avgMatchDuration || 0,
                win_rate: winRate,
                last_active: data.updatedAt?.toDate()?.toISOString() || data.createdAt?.toDate()?.toISOString(),
                ageDivision: data.ageDivision || 'commander'
            };
        });
        
        const rankedUsers = allUsers
            .filter(user => user.total_matches > 0)
            .sort((a, b) => b.rating - a.rating)
            .slice(0, 50);
        
        console.log(`🏆 Returning ${rankedUsers.length} ranked users${division ? ` for ${division} division` : ''}`);
        
        if (rankedUsers.length === 0) {
            const topUsers = allUsers
                .sort((a, b) => b.rating - a.rating)
                .slice(0, 10);
            console.log(`📋 No matches found, returning ${topUsers.length} users by rating`);
            return res.json(topUsers);
        }
        
        res.json(rankedUsers);
    } catch (error) {
        console.error('❌ Leaderboard error:', error);
        res.status(500).json({
            error: 'Failed to fetch leaderboard',
            details: error instanceof Error ? error.message : 'Unknown error'
        });
    }
});

// Get match history for a user
router.get('/history/:userId?', authenticateToken, async (req, res) => {
    try {
        const requestedUserId = req.params.userId;
        const currentUserId = req.user!.id;
        const targetUserId = requestedUserId || currentUserId;
        
        console.log(`📖 Fetching match history for user: ${targetUserId}`);
        
        const matchesQuery = await collections.matches()
            .where('participants', 'array-contains', targetUserId)
            .orderBy('createdAt', 'desc')
            .limit(50)
            .get();
        
        if (matchesQuery.empty) {
            console.log('📭 No matches found');
            return res.json([]);
        }
        
        const matches = await Promise.all(matchesQuery.docs.map(async (matchDoc) => {
            const matchData = matchDoc.data();
            
            const participantDetails = await Promise.all(matchData.participants.map(async (participantId: string) => {
                const userDoc = await collections.users().doc(participantId).get();
                const userData = userDoc.exists ? userDoc.data() : null;
                
                return {
                    id: participantId,
                    username: userData?.username || 'Unknown',
                    rating: userData?.rating || 1200
                };
            }));
            
            return {
                id: matchDoc.id,
                participants: participantDetails,
                winner: matchData.winner,
                duration: matchData.duration,
                type: matchData.type || 'casual',
                ratingChanges: matchData.ratingChanges || {},
                createdAt: matchData.createdAt?.toDate()?.toISOString(),
                endedAt: matchData.endedAt?.toDate()?.toISOString()
            };
        }));
        
        console.log(`📖 Returning ${matches.length} matches`);
        res.json(matches);
    } catch (error) {
        console.error('❌ Match history error:', error);
        res.status(500).json({ error: 'Failed to fetch match history' });
    }
});

// Record a new match
router.post('/record', authenticateToken, async (req, res) => {
    try {
        const userId = req.user!.id;
        const { opponentId, result, duration, type = 'casual' } = req.body;
        
        if (!opponentId || !result || !duration) {
            return res.status(400).json({ error: 'Missing required fields' });
        }
        
        if (!['win', 'loss'].includes(result)) {
            return res.status(400).json({ error: 'Result must be win or loss' });
        }
        
        const opponentDoc = await collections.users().doc(opponentId).get();
        if (!opponentDoc.exists) {
            return res.status(404).json({ error: 'Opponent not found' });
        }
        
        const winnerId = result === 'win' ? userId : opponentId;
        const loserId = result === 'win' ? opponentId : userId;
        
        const matchData = {
            participants: [userId, opponentId],
            winner: winnerId,
            loser: loserId,
            duration: parseInt(duration),
            type,
            ratingChanges: {},
            createdAt: new Date(),
            endedAt: new Date()
        };
        
        const matchRef = await collections.matches().add(matchData);
        
        trackUserAction('match_recorded', userId, {
            matchId: matchRef.id,
            result,
            opponentId,
            duration: parseInt(duration)
        });
        
        res.json({
            message: 'Match recorded successfully',
            matchId: matchRef.id
        });
    } catch (error) {
        console.error('❌ Record match error:', error);
        res.status(500).json({ error: 'Failed to record match' });
    }
});

export default router;