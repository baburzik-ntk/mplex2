// backend/src/routes/bookings.ts - Updated for Player 1 vs Player 2 matchmaking
import express, { Request, Response } from 'express';
import { collections } from '../services/firebase';
import { AuthRequest, authenticateToken } from '../middleware/auth';
import admin from 'firebase-admin';

const router = express.Router();

// Define booking interface for type safety
interface BookingDocument {
  date: string;
  timeSlot: string;
  player1Id: string;
  player1Username: string;
  player1SkillLevel: string;
  player2Id?: string;
  player2Username?: string;
  player2SkillLevel?: string;
  openTo: string;
  status: 'waiting' | 'ready' | 'completed' | 'cancelled';
  createdAt?: any;
  updatedAt?: any;
  player2JoinedAt?: any;
  cancelledAt?: any;
}

// Helper function to check skill compatibility
function checkSkillMatch(userSkill: string, player1Skill: string, openTo: string): boolean {
  if (openTo === 'all') return true;
  
  const skillLevels = ['beginner', 'intermediate', 'advanced', 'expert'];
  const userLevel = skillLevels.indexOf(userSkill);
  const player1Level = skillLevels.indexOf(player1Skill);
  
  switch (openTo) {
    case 'beginner':
      return userSkill === 'beginner';
    case 'intermediate':
      return userSkill === 'intermediate';
    case 'advanced':
      return userSkill === 'advanced';
    case 'expert':
      return userSkill === 'expert';
    case 'similar':
      return Math.abs(userLevel - player1Level) <= 1;
    default:
      return true;
  }
}

// Get available time slots for a specific date
router.get('/slots/:date', authenticateToken, async (req: Request, res: Response, next: express.NextFunction) => {
  try {
    const { date } = req.params;
    const userId = (req as AuthRequest).user.id;
    
    // Validate date
    const targetDate = new Date(date);
    if (isNaN(targetDate.getTime())) {
      return res.status(400).json({ error: 'Invalid date format' });
    }
    
    // Format date as YYYY-MM-DD string
    const dateString = targetDate.toISOString().split('T')[0];
    
    console.log('Fetching slots for date:', dateString, 'User:', userId);
    
    // Get user's skill level
    const userDoc = await collections.users().doc(userId).get();
    if (!userDoc.exists) {
      return res.status(404).json({ error: 'User not found' });
    }
    const userData = userDoc.data()!;
    const userSkill = userData.skillLevel || userData.experience || 'intermediate';
    
    // Get all bookings for the date
    const bookingsSnapshot = await collections.bookings()
      .where('date', '==', dateString)
      .where('status', 'in', ['waiting', 'ready'])
      .get();
    
    console.log('Found bookings:', bookingsSnapshot.size);
    
    // Create booked slots map
    const bookedSlots = new Map<string, BookingDocument & { id: string }>();
    bookingsSnapshot.docs.forEach(doc => {
      const booking = doc.data() as BookingDocument;
      bookedSlots.set(booking.timeSlot, {
        id: doc.id,
        ...booking
      });
    });
    
    // Generate time slots (9 AM to 9 PM)
    const slots = [];
    
    for (let hour = 9; hour < 21; hour++) {
      const timeSlot = `${hour.toString().padStart(2, '0')}:00`;
      const booking = bookedSlots.get(timeSlot);
      
      let slotInfo;
      
      if (!booking) {
        // No booking exists - fully available
        slotInfo = {
          timeSlot,
          status: 'available',
          canBook: true,
          message: 'Start a new match'
        };
      } else if (booking.player1Id === userId) {
        // User is Player 1
        slotInfo = {
          timeSlot,
          status: booking.player2Id ? 'ready' : 'waiting',
          canBook: true, // Can view/manage their booking
          isMyBooking: true,
          role: 'player1',
          booking: {
            id: booking.id,
            opponent: booking.player2Username || null,
            openTo: booking.openTo
          },
          message: booking.player2Id ? 
            `Match ready vs ${booking.player2Username}` : 
            'Waiting for opponent...'
        };
      } else if (booking.player2Id === userId) {
        // User is Player 2
        slotInfo = {
          timeSlot,
          status: 'ready',
          canBook: true, // Can view/manage their booking
          isMyBooking: true,
          role: 'player2',
          booking: {
            id: booking.id,
            opponent: booking.player1Username,
            openTo: booking.openTo
          },
          message: `Match ready vs ${booking.player1Username}`
        };
      } else if (!booking.player2Id) {
        // Slot has Player 1, waiting for Player 2
        const canJoin = checkSkillMatch(userSkill, booking.player1SkillLevel, booking.openTo);
        
        slotInfo = {
          timeSlot,
          status: 'joinable',
          canBook: canJoin,
          booking: {
            id: booking.id,
            player1Username: booking.player1Username,
            player1SkillLevel: booking.player1SkillLevel,
            openTo: booking.openTo
          },
          message: canJoin ? 
            `Join ${booking.player1Username} (${booking.player1SkillLevel})` :
            `Skill mismatch - requires ${booking.openTo}`
        };
      } else {
        // Both slots filled by other players
        slotInfo = {
          timeSlot,
          status: 'full',
          canBook: false,
          message: `${booking.player1Username} vs ${booking.player2Username}`
        };
      }
      
      slots.push(slotInfo);
    }
    
    res.json({ 
      slots,
      date: dateString,
      userId,
      userSkill
    });
  } catch (error) {
    console.error('Get slots error:', error);
    res.status(500).json({ 
      error: 'Failed to fetch available slots',
      details: error instanceof Error ? error.message : 'Unknown error'
    });
  }
});

// Create or join a booking
router.post('/', authenticateToken, async (req: Request, res: Response, next: express.NextFunction) => {
  try {
    const userId = (req as AuthRequest).user.id;
    const username = (req as AuthRequest).user.username;
    const { date, timeSlot, skillLevel, openTo, joinBookingId } = req.body;
    
    // Validate input
    if (!date || !timeSlot) {
      return res.status(400).json({ error: 'Date and time slot required' });
    }
    
    // Parse the date string (YYYY-MM-DD format)
    const bookingDate = new Date(date + 'T00:00:00');
    if (isNaN(bookingDate.getTime())) {
      return res.status(400).json({ error: 'Invalid date format' });
    }
    
    // Check if date is not in the past
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    if (bookingDate < today) {
      return res.status(400).json({ error: 'Cannot book past dates' });
    }
    
    // Check user credits
    const userDoc = await collections.users().doc(userId).get();
    if (!userDoc.exists) {
      return res.status(404).json({ error: 'User not found' });
    }
    
    const userData = userDoc.data()!;
    if ((userData.credits || 0) < 1) {
      return res.status(400).json({ error: 'Insufficient credits' });
    }
    
    // If joining existing booking
    if (joinBookingId) {
      await joinExistingBooking(req, res, joinBookingId, userId, username, userData);
      return;
    }
    
    // Creating new booking as Player 1
    const existingBooking = await collections.bookings()
      .where('date', '==', date)
      .where('timeSlot', '==', timeSlot)
      .where('status', 'in', ['waiting', 'ready'])
      .get();
    
    if (!existingBooking.empty) {
      return res.status(409).json({ 
        error: 'Time slot already has a match. You can join if there\'s space.' 
      });
    }
    
    // Create booking and deduct credit in transaction
    const result = await admin.firestore().runTransaction(async (transaction) => {
      // Deduct credit
      transaction.update(collections.users().doc(userId), {
        credits: admin.firestore.FieldValue.increment(-1),
        updatedAt: admin.firestore.FieldValue.serverTimestamp()
      });
      
      // Create booking as Player 1
      const bookingRef = collections.bookings().doc();
      const bookingData = {
        date,
        timeSlot,
        player1Id: userId,
        player1Username: username,
        player1SkillLevel: skillLevel || userData.skillLevel || userData.experience || 'intermediate',
        openTo: openTo || 'all',
        status: 'waiting',
        createdAt: admin.firestore.FieldValue.serverTimestamp(),
        updatedAt: admin.firestore.FieldValue.serverTimestamp()
      };
      
      transaction.set(bookingRef, bookingData);
      
      // Log credit transaction
      const creditTransactionRef = collections.creditTransactions().doc();
      transaction.set(creditTransactionRef, {
        userId,
        amount: -1,
        type: 'booking',
        description: `Match booking for ${date} at ${timeSlot} (Player 1)`,
        referenceId: bookingRef.id,
        createdAt: admin.firestore.FieldValue.serverTimestamp()
      });
      
      return { bookingId: bookingRef.id, ...bookingData };
    });
    
    res.status(201).json({ 
      success: true,
      message: 'Match created! Waiting for opponent...',
      booking: result,
      role: 'player1'
    });
  } catch (error) {
    console.error('Create booking error:', error);
    res.status(500).json({ error: 'Failed to create booking' });
  }
});

// Helper function to join existing booking as Player 2
async function joinExistingBooking(
  req: Request, 
  res: Response, 
  bookingId: string, 
  userId: string, 
  username: string,
  userData: any
): Promise<void> {
  try {
    const bookingRef = collections.bookings().doc(bookingId);
    const bookingDoc = await bookingRef.get();
    
    if (!bookingDoc.exists) {
      res.status(404).json({ error: 'Match not found' });
      return;
    }
    
    const booking = bookingDoc.data() as BookingDocument;
    
    // Validate booking can be joined
    if (booking.player2Id) {
      res.status(400).json({ error: 'Match already has two players' });
      return;
    }
    
    if (booking.player1Id === userId) {
      res.status(400).json({ error: 'You cannot join your own match' });
      return;
    }
    
    if (booking.status !== 'waiting') {
      res.status(400).json({ error: 'Match is not available to join' });
      return;
    }
    
    // Check skill compatibility
    const userSkill = userData.skillLevel || userData.experience || 'intermediate';
    if (!checkSkillMatch(userSkill, booking.player1SkillLevel, booking.openTo)) {
      res.status(400).json({ 
        error: `Skill requirement not met. This match requires: ${booking.openTo}` 
      });
      return;
    }
    
    // Join match and deduct credit in transaction
    await admin.firestore().runTransaction(async (transaction) => {
      // Deduct credit
      transaction.update(collections.users().doc(userId), {
        credits: admin.firestore.FieldValue.increment(-1),
        updatedAt: admin.firestore.FieldValue.serverTimestamp()
      });
      
      // Update booking with Player 2
      transaction.update(bookingRef, {
        player2Id: userId,
        player2Username: username,
        player2SkillLevel: userSkill,
        status: 'ready',
        player2JoinedAt: admin.firestore.FieldValue.serverTimestamp(),
        updatedAt: admin.firestore.FieldValue.serverTimestamp()
      });
      
      // Log credit transaction
      const creditTransactionRef = collections.creditTransactions().doc();
      transaction.set(creditTransactionRef, {
        userId,
        amount: -1,
        type: 'booking',
        description: `Joined match for ${booking.date} at ${booking.timeSlot} (Player 2)`,
        referenceId: bookingId,
        createdAt: admin.firestore.FieldValue.serverTimestamp()
      });
    });
    
    res.json({ 
      success: true,
      message: `Match ready! You vs ${booking.player1Username}`,
      booking: {
        ...booking,
        player2Id: userId,
        player2Username: username,
        player2SkillLevel: userSkill,
        status: 'ready'
      },
      role: 'player2'
    });
  } catch (error) {
    console.error('Join booking error:', error);
    res.status(500).json({ error: 'Failed to join match' });
  }
}

// Get user's bookings
router.get('/my-bookings', authenticateToken, async (req: Request, res: Response, next: express.NextFunction) => {
  try {
    const userId = (req as AuthRequest).user.id;
    const { status, upcoming } = req.query;
    
    console.log('Fetching bookings for user:', userId);
    
    // Query for bookings where user is either Player 1 or Player 2
    const [player1Bookings, player2Bookings] = await Promise.all([
      collections.bookings().where('player1Id', '==', userId).get(),
      collections.bookings().where('player2Id', '==', userId).get()
    ]);
    
    // Combine and process bookings
    const allBookings: Array<BookingDocument & { id: string; role: 'player1' | 'player2' }> = [
      ...player1Bookings.docs.map(doc => ({ 
        id: doc.id, 
        ...(doc.data() as BookingDocument), 
        role: 'player1' as const 
      })),
      ...player2Bookings.docs.map(doc => ({ 
        id: doc.id, 
        ...(doc.data() as BookingDocument), 
        role: 'player2' as const 
      }))
    ];
    
    // Filter by status if provided
    let filteredBookings = allBookings;
    if (status) {
      filteredBookings = filteredBookings.filter(b => b.status === status);
    }
    
    // Filter by upcoming if requested
    if (upcoming === 'true') {
      const today = new Date().toISOString().split('T')[0];
      filteredBookings = filteredBookings.filter(b => b.date >= today);
    }
    
    // Sort by date and time
    filteredBookings.sort((a, b) => {
      const dateCompare = a.date.localeCompare(b.date);
      if (dateCompare !== 0) return dateCompare;
      return a.timeSlot.localeCompare(b.timeSlot);
    });
    
    // Format bookings for response
    const bookings = filteredBookings.map(booking => ({
      id: booking.id,
      date: booking.date,
      timeSlot: booking.timeSlot,
      status: booking.status,
      role: booking.role,
      opponent: booking.role === 'player1' ? 
        booking.player2Username || null : 
        booking.player1Username,
      skillLevel: booking.role === 'player1' ? 
        booking.player1SkillLevel : 
        booking.player2SkillLevel,
      openTo: booking.openTo,
      createdAt: booking.createdAt?.toDate ? 
        booking.createdAt.toDate().toISOString() : 
        booking.createdAt,
      updatedAt: booking.updatedAt?.toDate ? 
        booking.updatedAt.toDate().toISOString() : 
        booking.updatedAt
    }));
    
    console.log('Found bookings:', bookings.length);
    
    res.json({ bookings });
  } catch (error) {
    console.error('Get bookings error:', error);
    res.status(500).json({ 
      error: 'Failed to fetch bookings',
      details: error instanceof Error ? error.message : 'Unknown error'
    });
  }
});

// Update booking (only for changing skill requirements when you're Player 1)
router.put('/:bookingId', authenticateToken, async (req: Request, res: Response, next: express.NextFunction) => {
  try {
    const userId = (req as AuthRequest).user.id;
    const { bookingId } = req.params;
    const { openTo } = req.body;
    
    const bookingRef = collections.bookings().doc(bookingId);
    const bookingDoc = await bookingRef.get();
    
    if (!bookingDoc.exists) {
      return res.status(404).json({ error: 'Booking not found' });
    }
    
    const booking = bookingDoc.data() as BookingDocument;
    
    // Only Player 1 can update match settings
    if (booking.player1Id !== userId) {
      return res.status(403).json({ error: 'Only match creator can update settings' });
    }
    
    // Can only update if no Player 2 has joined yet
    if (booking.player2Id) {
      return res.status(400).json({ error: 'Cannot change settings after opponent has joined' });
    }
    
    // Check if booking is in the past
    const bookingDate = new Date(booking.date + 'T00:00:00');
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    if (bookingDate < today) {
      return res.status(400).json({ error: 'Cannot update past bookings' });
    }
    
    // Update booking
    const updateData: any = {
      updatedAt: admin.firestore.FieldValue.serverTimestamp()
    };
    
    if (openTo !== undefined) updateData.openTo = openTo;
    
    await bookingRef.update(updateData);
    
    res.json({ 
      success: true,
      message: 'Match settings updated successfully' 
    });
  } catch (error) {
    console.error('Update booking error:', error);
    res.status(500).json({ error: 'Failed to update booking' });
  }
});

// Cancel/Leave booking
router.delete('/:bookingId', authenticateToken, async (req: Request, res: Response, next: express.NextFunction) => {
  try {
    const userId = (req as AuthRequest).user.id;
    const { bookingId } = req.params;
    
    const bookingRef = collections.bookings().doc(bookingId);
    const bookingDoc = await bookingRef.get();
    
    if (!bookingDoc.exists) {
      return res.status(404).json({ error: 'Booking not found' });
    }
    
    const booking = bookingDoc.data() as BookingDocument;
    
    // Check if user is part of this booking
    const isPlayer1 = booking.player1Id === userId;
    const isPlayer2 = booking.player2Id === userId;
    
    if (!isPlayer1 && !isPlayer2) {
      return res.status(403).json({ error: 'Not authorized to cancel this booking' });
    }
    
    // Check if booking is already cancelled
    if (booking.status === 'cancelled') {
      return res.status(400).json({ error: 'Booking is already cancelled' });
    }
    
    // Check cancellation window (24 hours before booking)
    const bookingDateTime = new Date(booking.date + 'T' + booking.timeSlot);
    const now = new Date();
    const hoursUntilMatch = (bookingDateTime.getTime() - now.getTime()) / (1000 * 60 * 60);
    
    if (hoursUntilMatch < 24) {
      return res.status(400).json({ 
        error: 'Cannot cancel matches less than 24 hours in advance' 
      });
    }
    
    await admin.firestore().runTransaction(async (transaction) => {
      if (booking.player2Id) {
        // Match has both players - handle based on who's cancelling
        if (isPlayer1) {
          // Player 1 leaves - Player 2 becomes Player 1
          transaction.update(bookingRef, {
            player1Id: booking.player2Id,
            player1Username: booking.player2Username,
            player1SkillLevel: booking.player2SkillLevel,
            player2Id: null,
            player2Username: null,
            player2SkillLevel: null,
            player2JoinedAt: null,
            status: 'waiting',
            openTo: 'all', // Reset to allow anyone to join
            updatedAt: admin.firestore.FieldValue.serverTimestamp()
          });
          
          // Refund Player 1
          transaction.update(collections.users().doc(userId), {
            credits: admin.firestore.FieldValue.increment(1),
            updatedAt: admin.firestore.FieldValue.serverTimestamp()
          });
          
          // Log refund
          const refundRef = collections.creditTransactions().doc();
          transaction.set(refundRef, {
            userId,
            amount: 1,
            type: 'refund',
            description: `Refund for leaving match on ${booking.date} at ${booking.timeSlot}`,
            referenceId: bookingId,
            createdAt: admin.firestore.FieldValue.serverTimestamp()
          });
        } else {
          // Player 2 leaves - just remove them
          transaction.update(bookingRef, {
            player2Id: null,
            player2Username: null,
            player2SkillLevel: null,
            player2JoinedAt: null,
            status: 'waiting',
            updatedAt: admin.firestore.FieldValue.serverTimestamp()
          });
          
          // Refund Player 2
          transaction.update(collections.users().doc(userId), {
            credits: admin.firestore.FieldValue.increment(1),
            updatedAt: admin.firestore.FieldValue.serverTimestamp()
          });
          
          // Log refund
          const refundRef = collections.creditTransactions().doc();
          transaction.set(refundRef, {
            userId,
            amount: 1,
            type: 'refund',
            description: `Refund for leaving match on ${booking.date} at ${booking.timeSlot}`,
            referenceId: bookingId,
            createdAt: admin.firestore.FieldValue.serverTimestamp()
          });
        }
      } else {
        // Only Player 1 in match - cancel entirely
        transaction.update(bookingRef, {
          status: 'cancelled',
          cancelledAt: admin.firestore.FieldValue.serverTimestamp(),
          updatedAt: admin.firestore.FieldValue.serverTimestamp()
        });
        
        // Refund Player 1
        transaction.update(collections.users().doc(userId), {
          credits: admin.firestore.FieldValue.increment(1),
          updatedAt: admin.firestore.FieldValue.serverTimestamp()
        });
        
        // Log refund
        const refundRef = collections.creditTransactions().doc();
        transaction.set(refundRef, {
          userId,
          amount: 1,
          type: 'refund',
          description: `Refund for cancelled match on ${booking.date} at ${booking.timeSlot}`,
          referenceId: bookingId,
          createdAt: admin.firestore.FieldValue.serverTimestamp()
        });
      }
    });
    
    res.json({ 
      success: true,
      message: 'Successfully left the match. Credit refunded.',
      refunded: true
    });
  } catch (error) {
    console.error('Cancel booking error:', error);
    res.status(500).json({ error: 'Failed to cancel booking' });
  }
});

export default router;