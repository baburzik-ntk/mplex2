// backend/src/socket/handlers.ts - Fixed imports and types
import { Server, Socket } from 'socket.io';
import { redis } from '../services/redis';
import jwt from 'jsonwebtoken';
import { collections } from '../services/firebase';
import admin from 'firebase-admin'; // Added missing import

interface MatchmakingPlayer {
  userId: string;
  username: string;
  rating: number;
  socketId: string;
  searchStartTime: number;
}

interface ActiveMatch {
  id: string;
  players: MatchmakingPlayer[];
  startTime: number;
  status: 'starting' | 'active' | 'completed';
}

// Extend Socket interface for custom properties
interface AuthenticatedSocket extends Socket {
  userId?: string;
  username?: string;
}

// In-memory storage for matchmaking and active matches
const waitingPlayers: MatchmakingPlayer[] = [];
const activeMatches = new Map<string, ActiveMatch>();
const userSockets = new Map<string, string>(); // userId -> socketId

export function setupSocketHandlers(io: Server) {
  // Middleware to authenticate socket connections
  io.use(async (socket: AuthenticatedSocket, next) => {
    try {
      const token = socket.handshake.auth.token;
      if (!token) {
        return next(new Error('Authentication token required'));
      }

      const decoded = jwt.verify(token, process.env.JWT_SECRET!) as any;
      socket.userId = decoded.id;
      socket.username = decoded.username;
      
      next();
    } catch (error) {
      next(new Error('Invalid authentication token'));
    }
  });

  io.on('connection', (socket: AuthenticatedSocket) => {
    console.log(`User connected: ${socket.username} (${socket.userId})`);
    
    // Store user socket mapping
    if (socket.userId) {
      userSockets.set(socket.userId, socket.id);
    }

    // Send connection confirmation
    socket.emit('connected', {
      message: 'Connected to Machine.Complex battle arena',
      userId: socket.userId,
      username: socket.username
    });

    // Join matchmaking queue
    socket.on('join_matchmaking', async (data: { rating?: number }) => {
      try {
        if (!socket.userId || !socket.username) {
          socket.emit('error', { message: 'Authentication required' });
          return;
        }

        // Get user's current rating from database
        const userDoc = await collections.users().doc(socket.userId).get();
        if (!userDoc.exists) {
          socket.emit('error', { message: 'User not found' });
          return;
        }

        const userData = userDoc.data()!;
        
        // Check if user is already in queue
        const existingPlayerIndex = waitingPlayers.findIndex(p => p.userId === socket.userId);
        if (existingPlayerIndex !== -1) {
          socket.emit('error', { message: 'Already in matchmaking queue' });
          return;
        }

        // Add to queue
        const player: MatchmakingPlayer = {
          userId: socket.userId,
          username: socket.username,
          rating: userData.rating,
          socketId: socket.id,
          searchStartTime: Date.now()
        };

        waitingPlayers.push(player);
        socket.emit('matchmaking_joined', { 
          position: waitingPlayers.length,
          estimatedWaitTime: estimateWaitTime(player.rating)
        });

        console.log(`${socket.username} joined matchmaking queue (rating: ${userData.rating})`);

        // Try to find a match
        const opponent = findMatch(player);
        if (opponent) {
          await startMatch(player, opponent, io);
        }
      } catch (error) {
        console.error('Join matchmaking error:', error);
        socket.emit('error', { message: 'Failed to join matchmaking' });
      }
    });

    // Leave matchmaking queue
    socket.on('leave_matchmaking', () => {
      const playerIndex = waitingPlayers.findIndex(p => p.socketId === socket.id);
      if (playerIndex !== -1) {
        const player = waitingPlayers[playerIndex];
        waitingPlayers.splice(playerIndex, 1);
        console.log(`${player.username} left matchmaking queue`);
        socket.emit('matchmaking_left');
      }
    });

    // Handle match moves/actions
    socket.on('match_action', (data: { matchId: string; action: any }) => {
      const match = activeMatches.get(data.matchId);
      if (!match) {
        socket.emit('error', { message: 'Match not found' });
        return;
      }

      // Verify player is in this match
      const player = match.players.find(p => p.socketId === socket.id);
      if (!player) {
        socket.emit('error', { message: 'Not authorized for this match' });
        return;
      }

      // Broadcast action to opponent
      const opponent = match.players.find(p => p.socketId !== socket.id);
      if (opponent) {
        io.to(opponent.socketId).emit('opponent_action', {
          matchId: data.matchId,
          action: data.action,
          timestamp: Date.now()
        });
      }
    });

    // Handle match completion
    socket.on('match_complete', async (data: { 
      matchId: string; 
      winnerId?: string; 
      finalScore: any; 
      matchData: any 
    }) => {
      try {
        const match = activeMatches.get(data.matchId);
        if (!match) {
          socket.emit('error', { message: 'Match not found' });
          return;
        }

        // Verify player is in this match
        const player = match.players.find(p => p.socketId === socket.id);
        if (!player) {
          socket.emit('error', { message: 'Not authorized for this match' });
          return;
        }

        // Record match in database
        await collections.matches().add({
          players: match.players.map(p => p.userId),
          winnerId: data.winnerId || null,
          durationSeconds: Math.round((Date.now() - match.startTime) / 1000),
          finalScore: data.finalScore,
          matchData: data.matchData,
          tournamentId: null,
          status: 'completed',
          createdAt: new Date()
        });

        // Update player stats
        for (const matchPlayer of match.players) {
          const isWinner = matchPlayer.userId === data.winnerId;
          await updatePlayerStats(matchPlayer.userId, isWinner, Math.round((Date.now() - match.startTime) / 1000));
        }

        // Notify both players
        match.players.forEach(matchPlayer => {
          io.to(matchPlayer.socketId).emit('match_result', {
            matchId: data.matchId,
            winnerId: data.winnerId,
            finalScore: data.finalScore,
            duration: Math.round((Date.now() - match.startTime) / 1000)
          });
        });

        // Clean up
        activeMatches.delete(data.matchId);
        console.log(`Match ${data.matchId} completed`);
      } catch (error) {
        console.error('Match completion error:', error);
        socket.emit('error', { message: 'Failed to complete match' });
      }
    });

    // Handle real-time chat (optional)
    socket.on('chat_message', (data: { message: string; matchId?: string }) => {
      if (data.matchId) {
        // Match chat
        const match = activeMatches.get(data.matchId);
        if (match) {
          const opponent = match.players.find(p => p.socketId !== socket.id);
          if (opponent) {
            io.to(opponent.socketId).emit('chat_message', {
              username: socket.username,
              message: data.message,
              timestamp: Date.now()
            });
          }
        }
      }
    });

    // Handle disconnection
    socket.on('disconnect', (reason) => {
      console.log(`User disconnected: ${socket.username} (${reason})`);

      // Remove from user socket mapping
      if (socket.userId) {
        userSockets.delete(socket.userId);
      }

      // Remove from matchmaking queue
      const mmIndex = waitingPlayers.findIndex(p => p.socketId === socket.id);
      if (mmIndex !== -1) {
        const player = waitingPlayers[mmIndex];
        waitingPlayers.splice(mmIndex, 1);
        console.log(`Removed ${player.username} from matchmaking queue due to disconnect`);
      }

      // Handle active match disconnection
      for (const [matchId, match] of activeMatches) {
        const disconnectedPlayer = match.players.find(p => p.socketId === socket.id);
        if (disconnectedPlayer) {
          const opponent = match.players.find(p => p.socketId !== socket.id);
          if (opponent) {
            io.to(opponent.socketId).emit('opponent_disconnected', {
              matchId,
              disconnectedPlayer: disconnectedPlayer.username
            });
          }
          // Don't automatically end the match - give time for reconnection
          break;
        }
      }
    });

    // Handle reconnection to active match
    socket.on('reconnect_to_match', (data: { matchId: string }) => {
      const match = activeMatches.get(data.matchId);
      if (match && socket.userId) {
        const player = match.players.find(p => p.userId === socket.userId);
        if (player) {
          // Update socket ID
          player.socketId = socket.id;
          socket.emit('match_reconnected', {
            matchId: data.matchId,
            match: {
              id: match.id,
              players: match.players.map(p => ({
                userId: p.userId,
                username: p.username,
                rating: p.rating
              })),
              startTime: match.startTime
            }
          });
        }
      }
    });
  });

  // Periodic cleanup of stale matches and connections
  setInterval(() => {
    cleanupStaleMatches();
    cleanupStaleMatchmaking();
  }, 60000); // Every minute
}

function findMatch(player: MatchmakingPlayer): MatchmakingPlayer | null {
  const now = Date.now();
  const searchDuration = now - player.searchStartTime;
  
  // Expand rating range based on search duration
  const baseRange = 200;
  const expandedRange = baseRange + Math.floor(searchDuration / 30000) * 100; // +100 every 30 seconds
  const maxRange = 800;
  const ratingRange = Math.min(expandedRange, maxRange);

  for (let i = waitingPlayers.length - 1; i >= 0; i--) {
    const candidate = waitingPlayers[i];
    
    if (candidate.socketId !== player.socketId &&
        Math.abs(candidate.rating - player.rating) <= ratingRange) {
      // Remove candidate from queue
      waitingPlayers.splice(i, 1);
      return candidate;
    }
  }

  return null;
}

async function startMatch(player1: MatchmakingPlayer, player2: MatchmakingPlayer, io: Server) {
  const matchId = `match_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  
  // Remove both players from waiting list
  const p1Index = waitingPlayers.findIndex(p => p.socketId === player1.socketId);
  const p2Index = waitingPlayers.findIndex(p => p.socketId === player2.socketId);
  
  if (p1Index !== -1) waitingPlayers.splice(p1Index, 1);
  if (p2Index !== -1) waitingPlayers.splice(p2Index, 1);

  // Create match
  const match: ActiveMatch = {
    id: matchId,
    players: [player1, player2],
    startTime: Date.now(),
    status: 'starting'
  };

  activeMatches.set(matchId, match);

  // Notify both players
  const matchData = {
    matchId,
    players: [
      { userId: player1.userId, username: player1.username, rating: player1.rating },
      { userId: player2.userId, username: player2.username, rating: player2.rating }
    ],
    startTime: match.startTime
  };

  io.to(player1.socketId).emit('match_found', matchData);
  io.to(player2.socketId).emit('match_found', matchData);

  console.log(`Match started: ${player1.username} (${player1.rating}) vs ${player2.username} (${player2.rating})`);

  // Update match status after delay
  setTimeout(() => {
    const activeMatch = activeMatches.get(matchId);
    if (activeMatch) {
      activeMatch.status = 'active';
      io.to(player1.socketId).emit('match_started', { matchId });
      io.to(player2.socketId).emit('match_started', { matchId });
    }
  }, 3000); // 3 second countdown
}

function estimateWaitTime(rating: number): number {
  // Simple wait time estimation based on queue length and rating
  const queueLength = waitingPlayers.length;
  const playersInRatingRange = waitingPlayers.filter(p => 
    Math.abs(p.rating - rating) <= 300
  ).length;

  if (playersInRatingRange === 0) {
    return Math.max(30, queueLength * 10); // Base wait time
  }

  return Math.max(10, (queueLength - playersInRatingRange) * 5);
}

// Fixed: Added proper typing for transaction parameter
async function updatePlayerStats(userId: string, won: boolean, duration: number) {
  try {
    const userRef = collections.users().doc(userId);
    
    // Fixed: Properly typed transaction parameter
    await admin.firestore().runTransaction(async (transaction: admin.firestore.Transaction) => {
      const userDoc = await transaction.get(userRef);
      
      if (!userDoc.exists) {
        throw new Error('User not found');
      }
      
      const userData = userDoc.data()!;
      const newWins = userData.wins + (won ? 1 : 0);
      const newLosses = userData.losses + (won ? 0 : 1);
      const newTotalMatches = userData.totalMatches + 1;
      
      // Calculate new rating (simplified ELO system)
      const ratingChange = won ? 25 : -20;
      const newRating = Math.max(800, userData.rating + ratingChange);
      const newPeakRating = Math.max(userData.peakRating, newRating);
      
      // Calculate new streak
      let newStreak;
      if (won) {
        newStreak = userData.currentStreak >= 0 ? userData.currentStreak + 1 : 1;
      } else {
        newStreak = userData.currentStreak <= 0 ? userData.currentStreak - 1 : -1;
      }
      
      // Calculate new average duration
      const totalDuration = (userData.avgMatchDuration * userData.totalMatches) + duration;
      const newAvgDuration = Math.round(totalDuration / newTotalMatches);
      
      transaction.update(userRef, {
        rating: newRating,
        wins: newWins,
        losses: newLosses,
        currentStreak: newStreak,
        totalMatches: newTotalMatches,
        avgMatchDuration: newAvgDuration,
        peakRating: newPeakRating,
        updatedAt: new Date()
      });
    });
  } catch (error) {
    console.error('Update player stats error:', error);
  }
}

function cleanupStaleMatches() {
  const now = Date.now();
  const maxMatchDuration = 30 * 60 * 1000; // 30 minutes

  for (const [matchId, match] of activeMatches) {
    if (now - match.startTime > maxMatchDuration) {
      console.log(`Cleaning up stale match: ${matchId}`);
      activeMatches.delete(matchId);
    }
  }
}

function cleanupStaleMatchmaking() {
  const now = Date.now();
  const maxWaitTime = 10 * 60 * 1000; // 10 minutes

  for (let i = waitingPlayers.length - 1; i >= 0; i--) {
    const player = waitingPlayers[i];
    if (now - player.searchStartTime > maxWaitTime) {
      console.log(`Removing stale player from queue: ${player.username}`);
      waitingPlayers.splice(i, 1);
    }
  }
}

// Export functions for external use
export { waitingPlayers, activeMatches, userSockets };