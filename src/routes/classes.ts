// backend/src/routes/classes.ts - Complete class management routes with database integration
import express, { Request, Response } from 'express';
import { collections } from '../services/firebase';
import { AuthRequest, authenticateToken } from '../middleware/auth';
import admin from 'firebase-admin';

const router = express.Router();

// Define interfaces
interface ClassSession {
  id?: string;
  classType: 'foundations' | 'advanced' | 'engineering';
  title: string;
  startDate: string;
  endDate: string;
  dayOfWeek: 'monday' | 'tuesday' | 'Wednesday' | 'thursday' | 'friday' | 'saturday' | 'sunday';
  timeStart: string; // 24-hour format (e.g., "16:00")
  timeEnd: string;   // 24-hour format (e.g., "18:00")
  timeSlot?: string; // Formatted display (for backward compatibility)
  maxStudents: number;
  currentEnrollments: number;
  price: number; // in cents (backend always uses cents)
  status: 'open' | 'full' | 'completed' | 'cancelled';
  instructorId?: string;
  description?: string;
  createdAt?: any;
  updatedAt?: any;
}

interface ClassEnrollment {
  id?: string;
  userId: string;
  sessionId: string;
  
  // Student Information
  studentFirstName: string;
  studentLastName: string;
  studentName: string; // Auto-generated full name
  studentDateOfBirth?: string;
  studentGender?: 'male' | 'female' | 'other' | 'prefer-not-to-say';
  schoolName?: string;
  gradeLevel?: string;
  
  // Parent/Guardian Information
  parentFirstName?: string;
  parentLastName?: string;
  parentRelationship?: 'mother' | 'father' | 'guardian' | 'other';
  parentPhone: string;
  parentEmail: string;
  parentAddress?: string;
  parentCity?: string;
  parentState?: string;
  parentZipCode?: string;
  
  // Emergency Contact
  emergencyContactName: string;
  emergencyContactRelationship?: string;
  emergencyContactPhone: string;
  emergencyContactPhone2?: string;
  emergencyContact: string; // Auto-generated summary
  emergencyPhone: string;   // Primary emergency phone
  
  // Medical Information
  medicalConditions?: string;
  medications?: string;
  allergies?: string;
  dietaryRestrictions?: string;
  accessibilityNeeds?: string;
  medicalNotes?: string; // Combined medical summary
  
  // Permissions & Authorizations
  photoRelease?: boolean;
  pickupAuthorization?: string[];
  walkAlonePermission?: boolean;
  fieldTripConsent?: boolean;
  photographyConsent?: boolean;
  emailCommunicationConsent?: boolean;
  
  // Legal Waivers (ALL REQUIRED)
  liabilityWaiver?: boolean;
  medicalTreatmentConsent?: boolean;
  privacyPolicyConsent?: boolean;
  codeOfConductAgreement?: boolean;
  
  // COPPA Compliance (Under 13)
  parentalConsent?: boolean;
  dataCollectionConsent?: boolean;
  
  // Financial
  scholarshipRequest?: boolean;
  financialAidReason?: string;
  
  // Status Tracking
  enrollmentDate?: any;
  paymentStatus: 'pending' | 'paid' | 'refunded';
  status: 'pending' | 'enrolled' | 'withdrawn' | 'completed';
  
  // Audit Trail
  createdAt?: any;
  updatedAt?: any;
}

// Helper functions
const formatTimeForDisplay = (time24: string): string => {
  if (!time24) return '';
  const [hours, minutes] = time24.split(':');
  const hour = parseInt(hours);
  const ampm = hour >= 12 ? 'PM' : 'AM';
  const hour12 = hour % 12 || 12;
  return `${hour12}:${minutes} ${ampm}`;
};

const createTimeSlot = (timeStart: string, timeEnd: string): string => {
  return `${formatTimeForDisplay(timeStart)} - ${formatTimeForDisplay(timeEnd)}`;
};

// Validation helpers
const validateEmail = (email: string): boolean => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

const validatePhone = (phone: string): boolean => {
  const phoneRegex = /^[\+]?[1-9][\d]{0,15}$/;
  return phoneRegex.test(phone.replace(/[\s\-\(\)]/g, ''));
};

const formatStudentName = (firstName: string, lastName: string): string => {
  return `${firstName.trim()} ${lastName.trim()}`;
};

const formatEmergencyContact = (name: string, phone: string, relationship?: string): string => {
  const rel = relationship ? ` (${relationship})` : '';
  return `${name.trim()}${rel} - ${phone}`;
};

// ============================================================================
// PUBLIC ROUTES (No authentication required)
// ============================================================================

// Get available class sessions
router.get('/sessions', async (req: Request, res: Response) => {
  try {
    const { classType, available, dayOfWeek } = req.query;
    
    console.log('📚 Fetching class sessions:', { classType, available, dayOfWeek });
    
    let query: admin.firestore.Query = collections.classSessions();
    
    // Filter by class type if specified
if (classType && ['foundations', 'advanced', 'engineering'].includes(classType as string)) {
  query = query.where('classType', '==', classType);
}
    
    // Filter by availability if specified
    if (available === 'true') {
      query = query.where('status', '==', 'open');
    }
    
    // Filter by day of week if specified
    const validDays = ['monday', 'tuesday', 'Wednesday', 'thursday', 'friday', 'saturday', 'sunday'];
    if (dayOfWeek && validDays.includes(dayOfWeek as string)) {
      query = query.where('dayOfWeek', '==', dayOfWeek);
    }
    
    const snapshot = await query
      .orderBy('startDate', 'asc')
      .orderBy('dayOfWeek')
      .get();
    
    if (snapshot.empty) {
      console.log('📚 No sessions found in database');
      return res.json([]);
    }
    
    const sessions = snapshot.docs.map(doc => {
      const data = doc.data() as ClassSession;
      const session = {
        id: doc.id,
        ...data,
        // Ensure timeSlot exists for backward compatibility
        timeSlot: data.timeSlot || (data.timeStart && data.timeEnd ? createTimeSlot(data.timeStart, data.timeEnd) : 'Time TBD'),
        // Calculate availability status
        availabilityStatus: data.currentEnrollments >= data.maxStudents ? 'full' :
                           data.currentEnrollments >= data.maxStudents * 0.8 ? 'almostFull' : 'available',
        spotsRemaining: data.maxStudents - data.currentEnrollments
      };
      return session;
    });
    
    console.log(`📚 Found ${sessions.length} sessions`);
    res.json(sessions);
  } catch (error) {
    console.error('❌ Get sessions error:', error);
    res.status(500).json({ error: 'Failed to fetch sessions' });
  }
});

// Get specific session details
router.get('/sessions/:sessionId', async (req: Request, res: Response) => {
  try {
    const { sessionId } = req.params;
    
    console.log('📚 Fetching session details:', sessionId);
    
    const sessionDoc = await collections.classSessions().doc(sessionId).get();
    
    if (!sessionDoc.exists) {
      return res.status(404).json({ error: 'Session not found' });
    }
    
    const sessionData = sessionDoc.data() as ClassSession;
    
    // Add availability status and ensure timeSlot exists
    const sessionWithAvailability = {
      id: sessionDoc.id,
      ...sessionData,
      timeSlot: sessionData.timeSlot || (sessionData.timeStart && sessionData.timeEnd ? createTimeSlot(sessionData.timeStart, sessionData.timeEnd) : 'Time TBD'),
      availabilityStatus: sessionData.currentEnrollments >= sessionData.maxStudents ? 'full' :
                         sessionData.currentEnrollments >= sessionData.maxStudents * 0.8 ? 'almostFull' : 'available',
      spotsRemaining: sessionData.maxStudents - sessionData.currentEnrollments
    };
    
    console.log('📚 Session details retrieved:', sessionData.title);
    res.json(sessionWithAvailability);
  } catch (error) {
    console.error('❌ Get session error:', error);
    res.status(500).json({ error: 'Failed to fetch session' });
  }
});

// ============================================================================
// AUTHENTICATED ROUTES (Require user login)
// ============================================================================


// Check enrollment status for a specific session
router.get('/sessions/:sessionId/enrollment-status', authenticateToken, async (req: Request, res: Response) => {
  try {
    const userId = (req as AuthRequest).user.id;
    const { sessionId } = req.params;
    
    console.log('📚 Checking enrollment status:', { userId, sessionId });
    
    const enrollmentSnapshot = await collections.classEnrollments()
      .where('userId', '==', userId)
      .where('sessionId', '==', sessionId)
      .limit(1)
      .get();
    
    if (enrollmentSnapshot.empty) {
      return res.json({ 
        enrolled: false,
        status: null,
        enrollmentId: null
      });
    }
    
    const enrollment = enrollmentSnapshot.docs[0];
    const enrollmentData = enrollment.data() as ClassEnrollment;
    
    res.json({
      enrolled: true,
      status: enrollmentData.status,
      paymentStatus: enrollmentData.paymentStatus,
      enrollmentId: enrollment.id,
      enrollmentDate: enrollmentData.enrollmentDate
    });
  } catch (error) {
    console.error('❌ Check enrollment status error:', error);
    res.status(500).json({ error: 'Failed to check enrollment status' });
  }
});

// Enroll in a class
router.post('/enroll', authenticateToken, async (req: Request, res: Response) => {
  try {
    const userId = (req as AuthRequest).user.id;
    const { sessionId, studentInfo } = req.body;
    
    console.log('📚 Processing enrollment:', { userId, sessionId });
    
    // Validate input
    if (!sessionId || !studentInfo) {
      return res.status(400).json({ error: 'Session ID and student info required' });
    }
    
    // Extract and validate required fields
    const {
      studentFirstName,
      studentLastName,
      parentEmail,
      parentPhone,
      emergencyContactName,
      emergencyContactPhone,
      // Optional fields
      studentDateOfBirth,
      studentGender,
      schoolName,
      gradeLevel,
      parentFirstName,
      parentLastName,
      parentRelationship,
      parentAddress,
      parentCity,
      parentState,
      parentZipCode,
      emergencyContactRelationship,
      emergencyContactPhone2,
      medicalConditions,
      medications,
      allergies,
      dietaryRestrictions,
      accessibilityNeeds,
      photoRelease,
      pickupAuthorization,
      walkAlonePermission,
      fieldTripConsent,
      photographyConsent,
      emailCommunicationConsent,
      liabilityWaiver,
      medicalTreatmentConsent,
      privacyPolicyConsent,
      codeOfConductAgreement,
      parentalConsent,
      dataCollectionConsent,
      scholarshipRequest,
      financialAidReason
    } = studentInfo;
    
    // Validate required fields
    if (!studentFirstName || !studentLastName || !parentEmail || !parentPhone || !emergencyContactName || !emergencyContactPhone) {
      return res.status(400).json({ 
        error: 'Required fields missing: student name, parent email/phone, emergency contact name/phone' 
      });
    }
    
    // Validate email format
    if (!validateEmail(parentEmail)) {
      return res.status(400).json({ error: 'Invalid email format' });
    }
    
    // Validate phone numbers
    if (!validatePhone(parentPhone)) {
      return res.status(400).json({ error: 'Invalid parent phone number format' });
    }
    
    if (!validatePhone(emergencyContactPhone)) {
      return res.status(400).json({ error: 'Invalid emergency contact phone number format' });
    }
    
    // Check if session exists and has availability
    const sessionRef = collections.classSessions().doc(sessionId);
    const sessionDoc = await sessionRef.get();
    
    if (!sessionDoc.exists) {
      return res.status(404).json({ error: 'Class session not found' });
    }
    
    const sessionData = sessionDoc.data() as ClassSession;
    
    if (sessionData.status !== 'open') {
      return res.status(400).json({ error: 'Class session is not available for enrollment' });
    }
    
    if (sessionData.currentEnrollments >= sessionData.maxStudents) {
      return res.status(400).json({ error: 'Class session is full' });
    }
    
    // Check if user is already enrolled
    const existingEnrollment = await collections.classEnrollments()
      .where('userId', '==', userId)
      .where('sessionId', '==', sessionId)
      .where('status', 'in', ['pending', 'enrolled'])
      .get();
    
    if (!existingEnrollment.empty) {
      return res.status(400).json({ error: 'Already enrolled in this session' });
    }
    
    // Prepare enrollment data
    const studentName = formatStudentName(studentFirstName, studentLastName);
    const emergencyContact = formatEmergencyContact(emergencyContactName, emergencyContactPhone, emergencyContactRelationship);
    const emergencyPhone = emergencyContactPhone;
    
    // Create medical notes summary
    const medicalNotesArray = [];
    if (medicalConditions) medicalNotesArray.push(`Conditions: ${medicalConditions}`);
    if (medications) medicalNotesArray.push(`Medications: ${medications}`);
    if (allergies) medicalNotesArray.push(`Allergies: ${allergies}`);
    if (dietaryRestrictions) medicalNotesArray.push(`Diet: ${dietaryRestrictions}`);
    if (accessibilityNeeds) medicalNotesArray.push(`Accessibility: ${accessibilityNeeds}`);
    const medicalNotes = medicalNotesArray.join(' | ') || 'None reported';
    
    // Create enrollment and update session in transaction
    const result = await admin.firestore().runTransaction(async (transaction) => {
      // Double-check session availability in transaction
      const sessionSnapshot = await transaction.get(sessionRef);
      if (!sessionSnapshot.exists) {
        throw new Error('Session not found');
      }
      
      const currentSessionData = sessionSnapshot.data() as ClassSession;
      if (currentSessionData.currentEnrollments >= currentSessionData.maxStudents) {
        throw new Error('Session is now full');
      }
      
      // Create enrollment record
      const enrollmentRef = collections.classEnrollments().doc();
      const enrollmentData: ClassEnrollment = {
        userId,
        sessionId,
        
        // Student Information
        studentFirstName,
        studentLastName,
        studentName,
        studentDateOfBirth: studentDateOfBirth || '',
        studentGender: studentGender || 'prefer-not-to-say',
        schoolName: schoolName || '',
        gradeLevel: gradeLevel || '',
        
        // Parent/Guardian Information
        parentFirstName: parentFirstName || '',
        parentLastName: parentLastName || '',
        parentRelationship: parentRelationship || 'parent',
        parentPhone,
        parentEmail,
        parentAddress: parentAddress || '',
        parentCity: parentCity || '',
        parentState: parentState || '',
        parentZipCode: parentZipCode || '',
        
        // Emergency Contact
        emergencyContactName,
        emergencyContactRelationship: emergencyContactRelationship || '',
        emergencyContactPhone,
        emergencyContactPhone2: emergencyContactPhone2 || '',
        emergencyContact,
        emergencyPhone,
        
        // Medical Information
        medicalConditions: medicalConditions || '',
        medications: medications || '',
        allergies: allergies || '',
        dietaryRestrictions: dietaryRestrictions || '',
        accessibilityNeeds: accessibilityNeeds || '',
        medicalNotes,
        
        // Permissions & Authorizations
        photoRelease: photoRelease || false,
        pickupAuthorization: pickupAuthorization || [],
        walkAlonePermission: walkAlonePermission || false,
        fieldTripConsent: fieldTripConsent || false,
        photographyConsent: photographyConsent || false,
        emailCommunicationConsent: emailCommunicationConsent || false,
        
        // Legal Waivers
        liabilityWaiver: liabilityWaiver || false,
        medicalTreatmentConsent: medicalTreatmentConsent || false,
        privacyPolicyConsent: privacyPolicyConsent || false,
        codeOfConductAgreement: codeOfConductAgreement || false,
        
        // COPPA Compliance
        parentalConsent: parentalConsent || false,
        dataCollectionConsent: dataCollectionConsent || false,
        
        // Financial
        scholarshipRequest: scholarshipRequest || false,
        financialAidReason: financialAidReason || '',
        
        // Status
        enrollmentDate: admin.firestore.FieldValue.serverTimestamp(),
        paymentStatus: 'pending',
        status: 'pending', // Will be updated to 'enrolled' after payment
        
        // Audit Trail
        createdAt: admin.firestore.FieldValue.serverTimestamp(),
        updatedAt: admin.firestore.FieldValue.serverTimestamp()
      };
      
      transaction.set(enrollmentRef, enrollmentData);
      
      // Update session enrollment count
      transaction.update(sessionRef, {
        currentEnrollments: admin.firestore.FieldValue.increment(1),
        updatedAt: admin.firestore.FieldValue.serverTimestamp()
      });
      
      // If session is now full, update status
      if (currentSessionData.currentEnrollments + 1 >= currentSessionData.maxStudents) {
        transaction.update(sessionRef, {
          status: 'full'
        });
      }
      
      return enrollmentRef.id;
    });
    
    console.log('✅ Enrollment created successfully:', result);
    
    res.status(201).json({
      success: true,
      message: 'Enrollment created successfully',
      enrollmentId: result,
      nextStep: 'payment',
      studentName,
      sessionTitle: sessionData.title
    });
  } catch (error) {
    console.error('❌ Enrollment error:', error);
    
    if (error instanceof Error) {
      if (error.message === 'Session is now full') {
        return res.status(400).json({ error: 'Sorry, this session just became full. Please choose another session.' });
      }
      if (error.message === 'Session not found') {
        return res.status(404).json({ error: 'Session no longer exists' });
      }
    }
    
    res.status(500).json({ error: 'Failed to process enrollment' });
  }
});

// Cancel enrollment (withdraw)
router.post('/enrollments/:enrollmentId/withdraw', authenticateToken, async (req: Request, res: Response) => {
  try {
    const userId = (req as AuthRequest).user.id;
    const { enrollmentId } = req.params;
    const { reason } = req.body;
    
    console.log('📚 Processing withdrawal:', { userId, enrollmentId });
    
    const enrollmentRef = collections.classEnrollments().doc(enrollmentId);
    const enrollmentDoc = await enrollmentRef.get();
    
    if (!enrollmentDoc.exists) {
      return res.status(404).json({ error: 'Enrollment not found' });
    }
    
    const enrollmentData = enrollmentDoc.data() as ClassEnrollment;
    
    // Verify the enrollment belongs to the authenticated user
    if (enrollmentData.userId !== userId) {
      return res.status(403).json({ error: 'Unauthorized access to enrollment' });
    }
    
    // Check if enrollment can be withdrawn
    if (enrollmentData.status === 'withdrawn') {
      return res.status(400).json({ error: 'Enrollment is already withdrawn' });
    }
    
    if (enrollmentData.status === 'completed') {
      return res.status(400).json({ error: 'Cannot withdraw from completed class' });
    }
    
    // Update enrollment and session in transaction
    await admin.firestore().runTransaction(async (transaction) => {
      // Update enrollment status
      transaction.update(enrollmentRef, {
        status: 'withdrawn',
        withdrawalReason: reason || 'No reason provided',
        withdrawalDate: admin.firestore.FieldValue.serverTimestamp(),
        updatedAt: admin.firestore.FieldValue.serverTimestamp()
      });
      
      // Update session enrollment count
      const sessionRef = collections.classSessions().doc(enrollmentData.sessionId);
      transaction.update(sessionRef, {
        currentEnrollments: admin.firestore.FieldValue.increment(-1),
        status: 'open', // Reopen if it was full
        updatedAt: admin.firestore.FieldValue.serverTimestamp()
      });
    });
    
    console.log('✅ Enrollment withdrawn successfully');
    
    res.json({
      success: true,
      message: 'Enrollment withdrawn successfully'
    });
  } catch (error) {
    console.error('❌ Withdrawal error:', error);
    res.status(500).json({ error: 'Failed to process withdrawal' });
  }
});

// Get enrollment details
router.get('/enrollments/:enrollmentId', authenticateToken, async (req: Request, res: Response) => {
  try {
    const userId = (req as AuthRequest).user.id;
    const { enrollmentId } = req.params;
    
    console.log('📚 Fetching enrollment details:', { userId, enrollmentId });
    
    const enrollmentDoc = await collections.classEnrollments().doc(enrollmentId).get();
    
    if (!enrollmentDoc.exists) {
      return res.status(404).json({ error: 'Enrollment not found' });
    }
    
    const enrollmentData = enrollmentDoc.data() as ClassEnrollment;
    
    // Verify the enrollment belongs to the authenticated user
    if (enrollmentData.userId !== userId) {
      return res.status(403).json({ error: 'Unauthorized access to enrollment' });
    }
    
    // Get session details
    const sessionDoc = await collections.classSessions().doc(enrollmentData.sessionId).get();
    let sessionData = null;
    
    if (sessionDoc.exists) {
      const rawSessionData = sessionDoc.data() as ClassSession;
      sessionData = {
        ...rawSessionData,
        timeSlot: rawSessionData.timeSlot || (rawSessionData.timeStart && rawSessionData.timeEnd ? 
          createTimeSlot(rawSessionData.timeStart, rawSessionData.timeEnd) : 'Time TBD')
      };
    }
    
    const enrollmentWithSession = {
      id: enrollmentDoc.id,
      ...enrollmentData,
      session: sessionData
    };
    
    console.log('📚 Enrollment details retrieved');
    res.json(enrollmentWithSession);
  } catch (error) {
    console.error('❌ Get enrollment details error:', error);
    res.status(500).json({ error: 'Failed to fetch enrollment details' });
  }
});

// ============================================================================
// HEALTH CHECK AND UTILITY ROUTES
// ============================================================================

// Health check endpoint
router.get('/health', async (req: Request, res: Response) => {
  try {
    // Test database connection
    const testDoc = await collections.classSessions().limit(1).get();
    
    res.json({
      status: 'healthy',
      timestamp: new Date().toISOString(),
      database: 'connected',
      collections: {
        classSessions: 'accessible',
        classEnrollments: 'accessible'
      }
    });
  } catch (error) {
    console.error('❌ Health check failed:', error);
    res.status(500).json({
      status: 'unhealthy',
      timestamp: new Date().toISOString(),
      error: 'Database connection failed'
    });
  }
});

// Get user's enrollments
// Add this endpoint to your backend/src/routes/classes.ts file

// Get user's enrollments with session details
// Replace your existing /my-enrollments endpoint in backend/src/routes/classes.ts with this enhanced version:

// Fixed my-enrollments endpoint in classes.ts
router.get('/my-enrollments', authenticateToken, async (req: Request, res: Response) => {
  try {
    const userId = (req as AuthRequest).user.id;
    console.log('📚 Fetching enrollments for user:', userId);
    
    const enrollmentsSnapshot = await collections.classEnrollments()
      .where('userId', '==', userId)
      .orderBy('enrollmentDate', 'desc')
      .get();
    
    console.log(`📚 Found ${enrollmentsSnapshot.docs.length} enrollments`);
    
    if (enrollmentsSnapshot.empty) {
      return res.json({ enrollments: [] });
    }
    
    // Get enrollment data with session details
    const enrollments = await Promise.all(
      enrollmentsSnapshot.docs.map(async (enrollmentDoc) => {
        const enrollmentData = enrollmentDoc.data();
        
        // FIXED: Include the document ID
        console.log('📚 Processing enrollment:', {
          id: enrollmentDoc.id, // This was missing!
          sessionId: enrollmentData.sessionId,
          studentName: enrollmentData.studentName,
          paymentStatus: enrollmentData.paymentStatus,
          status: enrollmentData.status
        });
        
        // Get session details
        const sessionDoc = await collections.classSessions().doc(enrollmentData.sessionId).get();
        let sessionDetails = null;
        
        if (sessionDoc.exists) {
          const sessionData = sessionDoc.data() as ClassSession;
          sessionDetails = {
            title: sessionData.title,
            classType: sessionData.classType,
            dayOfWeek: sessionData.dayOfWeek,
            timeStart: sessionData.timeStart,
            timeEnd: sessionData.timeEnd,
            startDate: sessionData.startDate,
            endDate: sessionData.endDate,
            price: sessionData.price
          };
          
          console.log('📚 Found session data:', {
            title: sessionData.title,
            classType: sessionData.classType,
            price: sessionData.price,
            dayOfWeek: sessionData.dayOfWeek
          });
        }
        
        const formattedEnrollment = {
          id: enrollmentDoc.id, // FIXED: Include enrollment ID
          ...enrollmentData,
          sessionDetails
        };
        
        console.log('📚 Formatted enrollment:', {
          hasSessionDetails: !!sessionDetails,
          sessionTitle: sessionDetails?.title,
          enrollmentDate: enrollmentData.enrollmentDate
        });
        
        return formattedEnrollment;
      })
    );
    
    console.log('📚 Returning enrollments with session details');
    console.log('📚 Sample enrollment being returned:', JSON.stringify(enrollments[0], null, 2));
    
    res.json({ enrollments });
  } catch (error) {
    console.error('❌ Get my enrollments error:', error);
    res.status(500).json({ error: 'Failed to fetch enrollments' });
  }
});

export default router;