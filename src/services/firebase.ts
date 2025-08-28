// backend/src/services/firebase.ts - Updated with all collections including adminActions
import admin from 'firebase-admin';
import path from 'path';

export let db: admin.firestore.Firestore;

export async function initializeFirebase() {
  try {
    // Use require to load the service account file directly
    const serviceAccountPath = path.join(__dirname, '../../serviceAccount.json');
    const serviceAccount = require(serviceAccountPath);

    console.log('🔄 Initializing Firebase with service account file...');
    console.log('📊 Project ID:', serviceAccount.project_id);
    console.log('📧 Client Email:', serviceAccount.client_email);

    // Initialize Firebase Admin
    if (!admin.apps.length) {
      admin.initializeApp({
        credential: admin.credential.cert(serviceAccount),
        projectId: serviceAccount.project_id
      });
    }

    db = admin.firestore();
    
    // Test connection
    console.log('🔄 Testing Firestore connection...');
    
    const testRef = db.collection('_health_check').doc('test');
    await testRef.set({ 
      message: 'Hello from Machine.Complex!',
      timestamp: admin.firestore.FieldValue.serverTimestamp(),
      status: 'connected',
      environment: process.env.NODE_ENV || 'development'
    });
    
    // Read it back to verify
    const testDoc = await testRef.get();
    if (testDoc.exists) {
      console.log('✅ Firestore read/write test successful');
      console.log('📄 Test data:', testDoc.data());
    }
    
    // Clean up
    await testRef.delete();
    
    console.log('✅ Firebase Admin initialized successfully');
    console.log(`📊 Using project: ${serviceAccount.project_id}`);
    
  } catch (error: any) {
    console.error('❌ Firebase initialization error:', error);
    
    if (error.code === 'MODULE_NOT_FOUND') {
      console.error('💡 Make sure serviceAccount.json exists in backend/ folder');
      console.error('💡 Expected path: backend/serviceAccount.json');
    } else if (error?.code === 'app/invalid-credential') {
      console.error('💡 Check that serviceAccount.json has correct format');
    }
    
    throw error;
  }
}

// Helper functions for Firestore operations
export const collections = {
  // Existing collections
  users: () => db.collection('users'),
  matches: () => db.collection('matches'),
  tournaments: () => db.collection('tournaments'),
  tournamentParticipants: () => db.collection('tournament_participants'),
  payments: () => db.collection('payments'),
  
  // New collections for booking system
  bookings: () => db.collection('bookings'),
  creditTransactions: () => db.collection('credit_transactions'),
  availableDates: () => db.collection('available_dates'),
  
  // Admin collections
  adminLogs: () => db.collection('admin_logs'),
  adminActions: () => db.collection('admin_actions'), // NEW - for tracking admin actions
  systemSettings: () => db.collection('system_settings'),

    // Class management collections
  classSessions: () => db.collection('class_sessions'),
  classEnrollments: () => db.collection('class_enrollments'),
  classPayments: () => db.collection('class_payments'),
  
  // Alias for backward compatibility
  transactions: () => db.collection('credit_transactions')
};