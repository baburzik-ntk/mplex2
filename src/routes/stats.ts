// backend/src/routes/stats.ts
import express from 'express';
import { collections } from '../services/firebase';

const router = express.Router();

// Get overall platform statistics
router.get('/overview', async (req, res) => {
    try {
        console.log('📊 Fetching platform statistics...');
        
        // Get total matches count
        const matchesSnapshot = await collections.matches().get();
        const totalMatches = matchesSnapshot.size;
        console.log(`📊 Total matches in database: ${totalMatches}`);
        
        // Get all users first to debug
        const allUsersSnapshot = await collections.users().get();
        console.log(`👥 Total users in database: ${allUsersSnapshot.size}`);
        
        // Count active pilots (different approaches)
        let activePilots = 0;
        
        // Method 1: Count users with totalMatches > 0
        const activeByMatchCount = allUsersSnapshot.docs.filter(doc => {
            const data = doc.data();
            return (data.totalMatches && data.totalMatches > 0) || 
                   (data.wins && data.wins > 0) || 
                   (data.losses && data.losses > 0);
        }).length;
        
        console.log(`📊 Active pilots (by match count): ${activeByMatchCount}`);
        
        // Method 2: If totalMatches field doesn't exist, count users with wins or losses
        if (activeByMatchCount === 0) {
            // Count all users who have any game statistics
            activePilots = allUsersSnapshot.docs.filter(doc => {
                const data = doc.data();
                return data.wins > 0 || data.losses > 0 || data.rating !== 1200;
            }).length;
            
            console.log(`📊 Active pilots (by wins/losses): ${activePilots}`);
        } else {
            activePilots = activeByMatchCount;
        }
        
        // If still 0, just count all users as "registered pilots"
        if (activePilots === 0) {
            activePilots = allUsersSnapshot.size;
            console.log(`📊 No active pilots found, showing total registered: ${activePilots}`);
        }
        
        // Log sample user data for debugging
        if (allUsersSnapshot.docs.length > 0) {
            const sampleUser = allUsersSnapshot.docs[0].data();
            console.log('📊 Sample user data:', {
                username: sampleUser.username,
                totalMatches: sampleUser.totalMatches,
                wins: sampleUser.wins,
                losses: sampleUser.losses,
                rating: sampleUser.rating
            });
        }
        
        const stats = {
            totalMatches,
            activePilots,
            totalUsers: allUsersSnapshot.size,
            lastUpdated: new Date().toISOString()
        };
        
        console.log('✅ Platform stats:', stats);
        res.json(stats);
        
    } catch (error) {
        console.error('❌ Get platform stats error:', error);
        res.status(500).json({ error: 'Failed to fetch platform statistics' });
    }
});

// Get player stats by userId
router.get('/player/:userId', async (req, res) => {
    try {
        const { userId } = req.params;
        console.log(`📊 Fetching stats for player: ${userId}`);
        
        // Fetch user data
        const userDoc = await collections.users().doc(userId).get();
        
        if (!userDoc.exists) {
            return res.status(404).json({ error: 'Player not found' });
        }
        
        const userData = userDoc.data()!;
        
        // Fetch recent matches
        const matchesQuery = await collections.matches()
            .where('participants', 'array-contains', userId)
            .orderBy('createdAt', 'desc')
            .limit(10)
            .get();
        
        // Process match history
        const matchHistory = await Promise.all(matchesQuery.docs.map(async (matchDoc) => {
            const matchData = matchDoc.data();
            const isWinner = matchData.winner === userId;
            
            // Get opponent info
            const opponentId = matchData.participants.find((id: string) => id !== userId);
            let opponentData = null;
            
            if (opponentId) {
                const opponentDoc = await collections.users().doc(opponentId).get();
                opponentData = opponentDoc.exists ? opponentDoc.data() : null;
            }
            
            return {
                id: matchDoc.id,
                opponent: opponentData?.username || 'Unknown',
                opponentRating: opponentData?.rating || 1200,
                result: isWinner ? 'win' : 'loss',
                score: `${isWinner ? '2' : '0'}-${isWinner ? '0' : '2'}`, // Default score
                date: matchData.createdAt?.toDate()?.toISOString(),
                duration: formatDuration(matchData.duration || 0),
                ratingChange: matchData.ratingChanges?.[userId] || 0
            };
        }));
        
        // Calculate current streak
        let currentStreak = 0;
        let streakType = '';
        
        for (const match of matchHistory) {
            if (currentStreak === 0) {
                currentStreak = 1;
                streakType = match.result;
            } else if (match.result === streakType) {
                currentStreak++;
            } else {
                break;
            }
        }
        
        const streakDisplay = currentStreak > 0 ? 
            `${streakType === 'win' ? '+' : '-'}${currentStreak}` : '0';
        
        // Get user's rank
        const higherRatedUsers = await collections.users()
            .where('rating', '>', userData.rating)
            .get();
        const rank = higherRatedUsers.size + 1;
        
        // Calculate badges
        const badges: string[] = [];
        if (userData.totalMatches >= 100) badges.push('Veteran');
        if (userData.wins >= 50) badges.push('Champion');
        if (userData.rating >= 1800) badges.push('Master');
        if (userData.currentStreak >= 10) badges.push('Unstoppable');
        if (userData.totalMatches > 0 && (userData.wins / userData.totalMatches) >= 0.7) badges.push('Elite');
        
        // Format response
        const playerStats = {
            id: userId,
            name: userData.username,
            avatar: userData.username.substring(0, 2).toUpperCase(),
            rating: userData.rating || 1200,
            wins: userData.wins || 0,
            losses: userData.losses || 0,
            winRate: userData.totalMatches > 0 ? 
                Math.round((userData.wins / userData.totalMatches) * 100) : 0,
            streak: streakDisplay,
            avgTime: formatDuration(userData.avgMatchDuration || 0),
            peakRating: userData.peakRating || userData.rating || 1200,
            rank: rank,
            badges: badges,
            matchHistory: matchHistory,
            lastActive: userData.updatedAt?.toDate()?.toISOString(),
            totalMatches: userData.totalMatches || 0,
            memberSince: userData.createdAt?.toDate()?.toISOString()
        };
        
        console.log(`✅ Stats compiled for ${userData.username}`);
        res.json(playerStats);
        
    } catch (error) {
        console.error('❌ Get player stats error:', error);
        res.status(500).json({ error: 'Failed to fetch player stats' });
    }
});

// Helper function to format duration
function formatDuration(seconds: number): string {
    if (!seconds || seconds === 0) return '0:00';
    
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`;
}

// Test endpoint to create sample match data (REMOVE IN PRODUCTION)
router.post('/test-match', async (req, res) => {
    try {
        console.log('🎮 Creating test match...');
        
        // Get two random users
        const usersSnapshot = await collections.users().limit(2).get();
        
        if (usersSnapshot.docs.length < 2) {
            return res.status(400).json({ error: 'Need at least 2 users to create a match' });
        }
        
        const user1 = usersSnapshot.docs[0];
        const user2 = usersSnapshot.docs[1];
        
        // Create a test match
        const matchData = {
            participants: [user1.id, user2.id],
            winner: user1.id,
            loser: user2.id,
            duration: 900, // 15 minutes
            type: 'casual',
            ratingChanges: {
                [user1.id]: 25,
                [user2.id]: -20
            },
            createdAt: new Date(),
            endedAt: new Date()
        };
        
        const matchRef = await collections.matches().add(matchData);
        
        // Update user stats
        await collections.users().doc(user1.id).update({
            totalMatches: (user1.data()?.totalMatches || 0) + 1,
            wins: (user1.data()?.wins || 0) + 1,
            rating: (user1.data()?.rating || 1200) + 25
        });
        
        await collections.users().doc(user2.id).update({
            totalMatches: (user2.data()?.totalMatches || 0) + 1,
            losses: (user2.data()?.losses || 0) + 1,
            rating: Math.max(800, (user2.data()?.rating || 1200) - 20)
        });
        
        console.log('✅ Test match created:', matchRef.id);
        res.json({ 
            message: 'Test match created', 
            matchId: matchRef.id,
            players: [user1.data()?.username, user2.data()?.username]
        });
        
    } catch (error) {
        console.error('❌ Create test match error:', error);
        res.status(500).json({ error: 'Failed to create test match' });
    }
});

export default router;