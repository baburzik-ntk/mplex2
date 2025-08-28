// backend/src/routes/admin.ts - Complete admin routes with enrollment management
import express, { Request, Response } from 'express';
import { collections } from '../services/firebase';
import { AuthRequest, authenticateToken } from '../middleware/auth';
import admin from 'firebase-admin';

const router = express.Router();

// Define interfaces
interface UserDocument {
  username: string;
  email: string;
  password?: string;
  role: string;
  credits: number;
  rating: number;
  wins: number;
  losses: number;
  currentStreak: number;
  peakRating: number;
  totalMatches: number;
  skillLevel?: string;
  experience?: string;
  ageDivision?: string;
  waiver?: boolean;
  createdAt?: any;
  updatedAt?: any;
}

interface ClassSession {
  id?: string;
  classType: 'foundations' | 'advanced' | 'engineering';
  title: string;
  startDate: string;
  endDate: string;
  dayOfWeek: 'monday' | 'tuesday' | 'Wednesday' | 'thursday' | 'friday' | 'saturday' | 'sunday';
  timeStart: string;
  timeEnd: string;
  timeSlot?: string;
  maxStudents: number;
  currentEnrollments: number;
  price: number;
  status: 'open' | 'full' | 'completed' | 'cancelled';
  instructorId?: string;
  description?: string;
  createdAt?: any;
  updatedAt?: any;
}

// Helper function to format time for display
const formatTimeForDisplay = (time24: string): string => {
  if (!time24) return '';
  const [hours, minutes] = time24.split(':');
  const hour = parseInt(hours);
  const ampm = hour >= 12 ? 'PM' : 'AM';
  const hour12 = hour % 12 || 12;
  return `${hour12}:${minutes} ${ampm}`;
};

// Helper function to create time slot string
const createTimeSlot = (timeStart: string, timeEnd: string): string => {
  return `${formatTimeForDisplay(timeStart)} - ${formatTimeForDisplay(timeEnd)}`;
};

// Admin role middleware
const requireAdmin = async (req: Request, res: Response, next: express.NextFunction) => {
  try {
    const userId = (req as AuthRequest).user.id;
    console.log('🔑 Admin check for user ID:', userId);
    
    const userDoc = await collections.users().doc(userId).get();
    
    if (!userDoc.exists) {
      console.log('❌ User document not found for ID:', userId);
      return res.status(404).json({ error: 'User not found' });
    }
    
    const userData = userDoc.data() as UserDocument;
    console.log('👤 User data:', { username: userData.username, role: userData.role });
    
    if (userData.role !== 'admin') {
      console.log('❌ User is not admin. Role:', userData.role);
      return res.status(403).json({ error: 'Admin access required' });
    }
    
    console.log('✅ Admin access granted for:', userData.username);
    next();
  } catch (error) {
    console.error('❌ Admin check error:', error);
    res.status(500).json({ error: 'Authorization check failed' });
  }
};

// Apply authentication and admin check to all routes
router.use(authenticateToken);
router.use(requireAdmin);

// ============================================================================
// USER MANAGEMENT ROUTES
// ============================================================================

// Get all users with optional search
router.get('/users', async (req: Request, res: Response) => {
  try {
    const { search, limit = '50' } = req.query;
    
    console.log('👑 Admin fetching users, search:', search);
    
    let query: admin.firestore.Query = collections.users();
    
    // Apply search filter if provided
    if (search && typeof search === 'string') {
      // Note: Firestore doesn't support case-insensitive search out of the box
      // This is a simple implementation. For production, consider using Algolia or similar
      query = query.where('username', '>=', search)
                   .where('username', '<=', search + '\uf8ff');
    }
    
    const usersSnapshot = await query
      .limit(parseInt(limit as string))
      .get();
    
    const users = usersSnapshot.docs.map(doc => {
      const data = doc.data() as UserDocument;
      return {
        id: doc.id,
        username: data.username,
        email: data.email,
        role: data.role,
        credits: data.credits || 0,
        rating: data.rating || 1200,
        wins: data.wins || 0,
        losses: data.losses || 0
      };
    });
    
    console.log(`👑 Found ${users.length} users`);
    res.json({ users });
  } catch (error) {
    console.error('❌ Get users error:', error);
    res.status(500).json({ error: 'Failed to fetch users' });
  }
});

// Update user role or credits
router.put('/users/:userId', async (req: Request, res: Response) => {
  try {
    const { userId } = req.params;
    const { role, credits } = req.body;
    
    console.log('👑 Admin updating user:', userId);
    
    const userRef = collections.users().doc(userId);
    const userDoc = await userRef.get();
    
    if (!userDoc.exists) {
      return res.status(404).json({ error: 'User not found' });
    }
    
    const updateData: any = {
      updatedAt: admin.firestore.FieldValue.serverTimestamp()
    };
    
    if (role !== undefined) updateData.role = role;
    if (credits !== undefined) updateData.credits = credits;
    
    await userRef.update(updateData);
    
    console.log('✅ User updated successfully');
    res.json({ success: true, message: 'User updated successfully' });
  } catch (error) {
    console.error('❌ Update user error:', error);
    res.status(500).json({ error: 'Failed to update user' });
  }
});

// ============================================================================
// CLASS MANAGEMENT ROUTES
// ============================================================================

// Get all class sessions (Admin view)
router.get('/classes', async (req: Request, res: Response) => {
  try {
    console.log('📚 Admin fetching all class sessions');
    
    const sessionsSnapshot = await collections.classSessions()
      .orderBy('startDate', 'desc')
      .get();
    
    const sessions = sessionsSnapshot.docs.map(doc => {
      const data = doc.data() as ClassSession;
      return {
        id: doc.id,
        ...data,
        // Ensure timeSlot exists for backward compatibility
        timeSlot: data.timeSlot || (data.timeStart && data.timeEnd ? 
          createTimeSlot(data.timeStart, data.timeEnd) : 'Time TBD')
      };
    });
    
    console.log(`📚 Found ${sessions.length} class sessions`);
    res.json({ sessions });
  } catch (error) {
    console.error('❌ Get class sessions error:', error);
    res.status(500).json({ error: 'Failed to fetch class sessions' });
  }
});

// Create new class session
router.post('/classes', async (req: Request, res: Response) => {
  try {
    const sessionData = req.body as ClassSession;
    
    console.log('👑 Admin creating new class session:', sessionData.title);
    
    // Validate required fields
    if (!sessionData.title || !sessionData.classType || !sessionData.dayOfWeek) {
      return res.status(400).json({ error: 'Missing required fields' });
    }
    
    // Ensure price is in cents
    if (typeof sessionData.price === 'number' && sessionData.price < 100) {
      // If price looks like dollars, convert to cents
      sessionData.price = Math.round(sessionData.price * 100);
    }
    
    const newSession: ClassSession = {
      ...sessionData,
      currentEnrollments: 0,
      status: 'open',
      timeSlot: createTimeSlot(sessionData.timeStart, sessionData.timeEnd),
      createdAt: admin.firestore.FieldValue.serverTimestamp(),
      updatedAt: admin.firestore.FieldValue.serverTimestamp()
    };
    
    const sessionRef = await collections.classSessions().add(newSession);
    
    console.log('✅ Class session created with ID:', sessionRef.id);
    res.status(201).json({ 
      success: true, 
      sessionId: sessionRef.id,
      message: 'Class session created successfully' 
    });
  } catch (error) {
    console.error('❌ Create class session error:', error);
    res.status(500).json({ error: 'Failed to create class session' });
  }
});

// Update class session
router.put('/classes/:sessionId', async (req: Request, res: Response) => {
  try {
    const { sessionId } = req.params;
    const updateData = req.body;
    
    console.log('👑 Admin updating class session:', sessionId);
    
    const sessionRef = collections.classSessions().doc(sessionId);
    const sessionDoc = await sessionRef.get();
    
    if (!sessionDoc.exists) {
      return res.status(404).json({ error: 'Class session not found' });
    }
    
    // Ensure price is in cents
    if (updateData.price && typeof updateData.price === 'number' && updateData.price < 100) {
      updateData.price = Math.round(updateData.price * 100);
    }
    
    // Update timeSlot if time fields changed
    if (updateData.timeStart || updateData.timeEnd) {
      const currentData = sessionDoc.data() as ClassSession;
      const timeStart = updateData.timeStart || currentData.timeStart;
      const timeEnd = updateData.timeEnd || currentData.timeEnd;
      updateData.timeSlot = createTimeSlot(timeStart, timeEnd);
    }
    
    const updatedSession = {
      ...updateData,
      updatedAt: admin.firestore.FieldValue.serverTimestamp()
    };
    
    await sessionRef.update(updatedSession);
    
    console.log('✅ Class session updated successfully');
    res.json({ success: true, message: 'Class session updated successfully' });
  } catch (error) {
    console.error('❌ Update class session error:', error);
    res.status(500).json({ error: 'Failed to update class session' });
  }
});

// Delete class session
// Fixed delete enrollment function in admin.ts
router.delete('/enrollments/:enrollmentId', async (req: Request, res: Response) => {
  try {
    const { enrollmentId } = req.params;
    
    console.log('👑 Admin deleting enrollment:', enrollmentId);

    // Get enrollment to verify it exists and get session info
    const enrollmentDoc = await collections.classEnrollments().doc(enrollmentId).get();
    if (!enrollmentDoc.exists) {
      return res.status(404).json({ error: 'Enrollment not found' });
    }

    const enrollmentData = enrollmentDoc.data()!;
    const { sessionId } = enrollmentData;

    // Delete the enrollment and update session count in a transaction
    await admin.firestore().runTransaction(async (transaction) => {
      // FIXED: Do ALL reads before ANY writes
      // First, read the session data
      const sessionRef = collections.classSessions().doc(sessionId);
      const sessionDoc = await transaction.get(sessionRef);
      
      // Now do all the writes
      // 1. Delete the enrollment
      transaction.delete(enrollmentDoc.ref);
      
      // 2. Update session enrollment count (only if session exists)
      if (sessionDoc.exists) {
        const sessionData = sessionDoc.data()!;
        const newCount = Math.max((sessionData.currentEnrollments || 0) - 1, 0);
        
        transaction.update(sessionRef, {
          currentEnrollments: newCount,
          status: newCount < sessionData.maxStudents ? 'open' : sessionData.status,
          updatedAt: admin.firestore.FieldValue.serverTimestamp()
        });
        
        console.log('📊 Updated session enrollment count:', newCount);
      }
      
      // 3. Log admin action
      const adminActionRef = collections.adminActions().doc();
      transaction.set(adminActionRef, {
        adminId: (req as AuthRequest).user.id,
        action: 'delete_enrollment',
        enrollmentId,
        studentName: enrollmentData.studentName || 'Unknown',
        sessionId: sessionId,
        reason: 'Admin deletion',
        timestamp: admin.firestore.FieldValue.serverTimestamp()
      });
    });

    console.log('✅ Enrollment deleted successfully');
    
    res.json({ 
      success: true,
      message: 'Enrollment deleted successfully',
      enrollmentId 
    });

  } catch (error) {
    console.error('❌ Error deleting enrollment:', error);
    res.status(500).json({ error: 'Failed to delete enrollment' });
  }
});

// ============================================================================
// ENROLLMENT MANAGEMENT ROUTES
// ============================================================================

// Get all enrollments (admin only)
router.get('/enrollments', async (req: Request, res: Response) => {
  try {
    console.log('👑 Admin fetching all enrollments');

    // Get all enrollments
    const enrollmentsSnapshot = await collections.classEnrollments()
      .orderBy('enrollmentDate', 'desc')
      .get();

    console.log(`📚 Found ${enrollmentsSnapshot.docs.length} total enrollments`);

    // Get session details for each enrollment
    const enrollments = await Promise.all(
      enrollmentsSnapshot.docs.map(async (enrollmentDoc) => {
        const enrollmentData = enrollmentDoc.data();
        
        // Get session details
        const sessionDoc = await collections.classSessions().doc(enrollmentData.sessionId).get();
        let sessionDetails = null;
        
        if (sessionDoc.exists) {
          const sessionData = sessionDoc.data()!;
          sessionDetails = {
            title: sessionData.title,
            classType: sessionData.classType,
            dayOfWeek: sessionData.dayOfWeek,
            timeStart: sessionData.timeStart,
            timeEnd: sessionData.timeEnd,
            price: sessionData.price
          };
        }

        // Format enrollment date
        let formattedEnrollmentDate;
        try {
          if (enrollmentData.enrollmentDate?.toDate) {
            formattedEnrollmentDate = enrollmentData.enrollmentDate.toDate().toISOString();
          } else if (enrollmentData.enrollmentDate) {
            formattedEnrollmentDate = new Date(enrollmentData.enrollmentDate).toISOString();
          } else {
            formattedEnrollmentDate = new Date().toISOString();
          }
        } catch (error) {
          formattedEnrollmentDate = new Date().toISOString();
        }

        return {
          id: enrollmentDoc.id,
          sessionId: enrollmentData.sessionId,
          userId: enrollmentData.userId,
          studentName: enrollmentData.studentName || 'Unknown Student',
          studentDateOfBirth: enrollmentData.studentDateOfBirth || '',
          studentGender: enrollmentData.studentGender || '',
          schoolName: enrollmentData.schoolName || '',
          gradeLevel: enrollmentData.gradeLevel || '',
          parentEmail: enrollmentData.parentEmail || '',
          parentPhone: enrollmentData.parentPhone || '',
          emergencyContact: enrollmentData.emergencyContact || '',
          paymentStatus: enrollmentData.paymentStatus || 'pending',
          status: enrollmentData.status || 'pending',
          enrollmentDate: formattedEnrollmentDate,
          sessionDetails
        };
      })
    );

    console.log(`✅ Returning ${enrollments.length} enrollments with session details`);
    
    res.json({ 
      success: true,
      enrollments,
      total: enrollments.length
    });

  } catch (error) {
    console.error('❌ Error fetching admin enrollments:', error);
    res.status(500).json({ error: 'Failed to fetch enrollments' });
  }
});

// Update enrollment (admin only)
router.put('/enrollments/:enrollmentId', async (req: Request, res: Response) => {
  try {
    const { enrollmentId } = req.params;
    const updateData = req.body;
    
    console.log('👑 Admin updating enrollment:', enrollmentId);

    // Get enrollment to verify it exists
    const enrollmentDoc = await collections.classEnrollments().doc(enrollmentId).get();
    if (!enrollmentDoc.exists) {
      return res.status(404).json({ error: 'Enrollment not found' });
    }

    // Prepare update data (only include allowed fields)
    const allowedFields = [
      'studentName',
      'studentDateOfBirth', 
      'studentGender',
      'schoolName',
      'gradeLevel',
      'parentEmail',
      'parentPhone',
      'emergencyContact',
      'paymentStatus',
      'status'
    ];

    const filteredUpdateData: any = {
      updatedAt: admin.firestore.FieldValue.serverTimestamp()
    };

    allowedFields.forEach(field => {
      if (updateData[field] !== undefined) {
        filteredUpdateData[field] = updateData[field];
      }
    });

    // Update the enrollment
    await enrollmentDoc.ref.update(filteredUpdateData);

    console.log('✅ Enrollment updated successfully');
    
    res.json({ 
      success: true,
      message: 'Enrollment updated successfully',
      enrollmentId 
    });

  } catch (error) {
    console.error('❌ Error updating enrollment:', error);
    res.status(500).json({ error: 'Failed to update enrollment' });
  }
});

// Delete enrollment (admin only)
router.delete('/enrollments/:enrollmentId', async (req: Request, res: Response) => {
  try {
    const { enrollmentId } = req.params;
    
    console.log('👑 Admin deleting enrollment:', enrollmentId);

    // Get enrollment to verify it exists and get session info
    const enrollmentDoc = await collections.classEnrollments().doc(enrollmentId).get();
    if (!enrollmentDoc.exists) {
      return res.status(404).json({ error: 'Enrollment not found' });
    }

    const enrollmentData = enrollmentDoc.data()!;
    const { sessionId } = enrollmentData;

    // Delete the enrollment and update session count in a transaction
    await admin.firestore().runTransaction(async (transaction) => {
      // Delete the enrollment
      transaction.delete(enrollmentDoc.ref);
      
      // Update session enrollment count
      const sessionRef = collections.classSessions().doc(sessionId);
      const sessionDoc = await transaction.get(sessionRef);
      
      if (sessionDoc.exists) {
        const sessionData = sessionDoc.data()!;
        const newCount = Math.max((sessionData.currentEnrollments || 0) - 1, 0);
        
        transaction.update(sessionRef, {
          currentEnrollments: newCount,
          status: newCount < sessionData.maxStudents ? 'open' : sessionData.status,
          updatedAt: admin.firestore.FieldValue.serverTimestamp()
        });
        
        console.log('📊 Updated session enrollment count:', newCount);
      }
    });

    console.log('✅ Enrollment deleted successfully');
    
    res.json({ 
      success: true,
      message: 'Enrollment deleted successfully',
      enrollmentId 
    });

  } catch (error) {
    console.error('❌ Error deleting enrollment:', error);
    res.status(500).json({ error: 'Failed to delete enrollment' });
  }
});

// Get enrollment statistics (admin only)
router.get('/enrollments/stats', async (req: Request, res: Response) => {
  try {
    console.log('👑 Admin fetching enrollment statistics');

    // Get all enrollments
    const enrollmentsSnapshot = await collections.classEnrollments().get();
    const enrollments = enrollmentsSnapshot.docs.map(doc => doc.data());

    // Calculate statistics
    const stats = {
      total: enrollments.length,
      pending: enrollments.filter(e => e.paymentStatus === 'pending').length,
      paid: enrollments.filter(e => e.paymentStatus === 'paid').length,
      refunded: enrollments.filter(e => e.paymentStatus === 'refunded').length,
      enrolled: enrollments.filter(e => e.status === 'enrolled').length,
      completed: enrollments.filter(e => e.status === 'completed').length,
      withdrawn: enrollments.filter(e => e.status === 'withdrawn').length,
      totalRevenue: enrollments
        .filter(e => e.paymentStatus === 'paid')
        .reduce((sum, e) => {
          // Get price from session or use default
          return sum + (e.sessionPrice || 19900); // Default to $199
        }, 0)
    };

    console.log('📊 Enrollment statistics:', stats);
    
    res.json({ 
      success: true,
      stats
    });

  } catch (error) {
    console.error('❌ Error fetching enrollment statistics:', error);
    res.status(500).json({ error: 'Failed to fetch enrollment statistics' });
  }
});

// ============================================================================
// BOOKING MANAGEMENT ROUTES
// ============================================================================

// Get all bookings (Admin view)
router.get('/bookings', async (req: Request, res: Response) => {
  try {
    const { status, date, limit = '50' } = req.query;
    
    console.log('👑 Admin fetching bookings:', { status, date, limit });
    
    let query: admin.firestore.Query = collections.bookings();
    
    // Apply filters
    if (status && typeof status === 'string') {
      query = query.where('status', '==', status);
    }
    
    if (date && typeof date === 'string') {
      query = query.where('date', '==', date);
    }
    
    const bookingsSnapshot = await query
      .orderBy('createdAt', 'desc')
      .limit(parseInt(limit as string))
      .get();
    
    const bookings = bookingsSnapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    }));
    
    console.log(`👑 Found ${bookings.length} bookings`);
    res.json({ bookings });
  } catch (error) {
    console.error('❌ Get bookings error:', error);
    res.status(500).json({ error: 'Failed to fetch bookings' });
  }
});

// Cancel booking (Admin action)
router.put('/bookings/:bookingId/cancel', async (req: Request, res: Response) => {
  try {
    const { bookingId } = req.params;
    const { reason } = req.body;
    
    console.log('👑 Admin cancelling booking:', bookingId);
    
    const bookingRef = collections.bookings().doc(bookingId);
    const bookingDoc = await bookingRef.get();
    
    if (!bookingDoc.exists) {
      return res.status(404).json({ error: 'Booking not found' });
    }
    
    await bookingRef.update({
      status: 'cancelled',
      cancelledAt: admin.firestore.FieldValue.serverTimestamp(),
      cancellationReason: reason || 'Cancelled by admin',
      updatedAt: admin.firestore.FieldValue.serverTimestamp()
    });
    
    console.log('✅ Booking cancelled successfully');
    res.json({ success: true, message: 'Booking cancelled successfully' });
  } catch (error) {
    console.error('❌ Cancel booking error:', error);
    res.status(500).json({ error: 'Failed to cancel booking' });
  }
});

// ============================================================================
// ADMIN STATISTICS AND ANALYTICS
// ============================================================================

// Get admin dashboard statistics
router.get('/stats', async (req: Request, res: Response) => {
  try {
    console.log('👑 Admin fetching dashboard statistics');
    
    // Get user count
    const usersSnapshot = await collections.users().get();
    const userCount = usersSnapshot.size;
    
    // Get active class sessions
    const sessionsSnapshot = await collections.classSessions()
      .where('status', '==', 'open')
      .get();
    const activeSessionsCount = sessionsSnapshot.size;
    
    // Get total enrollments
    const enrollmentsSnapshot = await collections.classEnrollments().get();
    const totalEnrollments = enrollmentsSnapshot.size;
    
    // Get recent bookings (last 30 days)
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
    const recentBookingsSnapshot = await collections.bookings()
      .where('createdAt', '>=', thirtyDaysAgo)
      .get();
    const recentBookingsCount = recentBookingsSnapshot.size;
    
    const stats = {
      userCount,
      activeSessionsCount,
      totalEnrollments,
      recentBookingsCount,
      lastUpdated: new Date().toISOString()
    };
    
    console.log('📊 Admin stats:', stats);
    res.json(stats);
  } catch (error) {
    console.error('❌ Get admin stats error:', error);
    res.status(500).json({ error: 'Failed to fetch admin stats' });
  }
});

// Get admin action logs
router.get('/logs', async (req: Request, res: Response) => {
  try {
    const { limit = '50' } = req.query;
    
    const logsSnapshot = await collections.adminActions()
      .orderBy('timestamp', 'desc')
      .limit(parseInt(limit as string))
      .get();
    
    const logs = logsSnapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    }));
    
    console.log(`📋 Found ${logs.length} admin action logs`);
    res.json({ logs });
  } catch (error) {
    console.error('❌ Get admin logs error:', error);
    res.status(500).json({ error: 'Failed to fetch admin logs' });
  }
});

export default router;