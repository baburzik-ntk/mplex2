// frontend/src/pages/MyEnrollmentsPage/MyEnrollmentsPage.tsx - Tabular Design
import React, { useState, useEffect } from 'react';
import { PageType } from '../../types';
import styles from './MyEnrollmentsPage.module.css';

interface Enrollment {
  id: string;
  sessionId: string;
  studentName: string;
  studentDateOfBirth: string;
  studentGender: string;
  schoolName: string;
  gradeLevel: string;
  parentEmail: string;
  parentPhone: string;
  emergencyContact: string;
  paymentStatus: 'pending' | 'paid' | 'refunded';
  status: 'pending' | 'enrolled' | 'withdrawn' | 'completed';
  enrollmentDate: string;
  sessionDetails?: {
    title: string;
    classType: string;
    dayOfWeek: string;
    timeStart: string;
    timeEnd: string;
    startDate: string;
    endDate: string;
    price: number;
  };
}

interface MyEnrollmentsPageProps {
  setCurrentPage: (page: PageType) => void;
}

const MyEnrollmentsPage: React.FC<MyEnrollmentsPageProps> = ({ setCurrentPage }) => {
  const [enrollments, setEnrollments] = useState<Enrollment[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filter, setFilter] = useState<'all' | 'active' | 'completed' | 'pending'>('all');
  const [payingNow, setPayingNow] = useState<string | null>(null);

  useEffect(() => {
    fetchMyEnrollments();
    
    // Listen for payment completion (when returning from payment page)
    const handleStorageChange = () => {
      // If we detect payment completion, refresh enrollments
      const paymentCompleted = localStorage.getItem('paymentCompleted');
      if (paymentCompleted) {
        localStorage.removeItem('paymentCompleted');
        setTimeout(() => {
          fetchMyEnrollments();
        }, 2000); // Wait 2 seconds for webhook to process
      }
    };

    window.addEventListener('storage', handleStorageChange);
    return () => window.removeEventListener('storage', handleStorageChange);
  }, []);

  // Enhanced status display helper
  const getStatusDisplay = (enrollment: Enrollment) => {
    if (enrollment.paymentStatus === 'paid') {
      return {
        text: 'Paid',
        className: 'statusPaid',
        bgColor: '#eff6ff',
        textColor: '#3b82f6',
        icon: '✅'
      };
    } else if (enrollment.paymentStatus === 'pending') {
      return {
        text: 'Payment Pending',
        className: 'statusPending',
        bgColor: '#fff3cd',
        textColor: '#856404',
        icon: '⏳'
      };
    } else if (enrollment.paymentStatus === 'refunded') {
      return {
        text: 'Refunded',
        className: 'statusRefunded',
        bgColor: '#f8d7da',
        textColor: '#721c24',
        icon: '🔄'
      };
    } else {
      return {
        text: 'Unknown Status',
        className: 'statusUnknown',
        bgColor: '#e2e3e5',
        textColor: '#383d41',
        icon: '❓'
      };
    }
  };

  // Fixed fetchMyEnrollments function
  const fetchMyEnrollments = async () => {
    setLoading(true);
    setError('');

    try {
      const token = localStorage.getItem('authToken');
      console.log('🔍 Frontend: Auth token exists:', !!token);
      
      if (!token) {
        setError('Please log in to view your enrollments');
        return;
      }

      const url = `${process.env.REACT_APP_API_URL}/classes/my-enrollments`;
      console.log('📡 Frontend: Making request to:', url);

      const response = await fetch(url, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      console.log('📡 Frontend: Response status:', response.status);

      if (response.ok) {
        const data = await response.json();
        console.log('📚 Frontend: Received data:', data);
        
        // FIXED: Handle both array and object responses
        let enrollmentsArray;
        if (Array.isArray(data)) {
          // Backend returns array directly
          enrollmentsArray = data;
        } else if (data.enrollments && Array.isArray(data.enrollments)) {
          // Backend returns { enrollments: [...] }
          enrollmentsArray = data.enrollments;
        } else {
          console.error('❌ Frontend: Unexpected data structure:', data);
          setError('Unexpected data format received');
          return;
        }
        
        console.log('📚 Frontend: Number of enrollments:', enrollmentsArray.length);
        
        // Check each enrollment for session details
        enrollmentsArray.forEach((enrollment: any, index: number) => {
          console.log(`📚 Frontend: Enrollment ${index + 1}:`, {
            id: enrollment.id,
            studentName: enrollment.studentName,
            paymentStatus: enrollment.paymentStatus,
            status: enrollment.status,
            hasSessionDetails: !!enrollment.sessionDetails,
            sessionTitle: enrollment.sessionDetails?.title,
            sessionPrice: enrollment.sessionDetails?.price,
            enrollmentDate: enrollment.enrollmentDate
          });
        });
        
        setEnrollments(enrollmentsArray);
      } else {
        const errorText = await response.text();
        console.error('📡 Frontend: Error response:', errorText);
        setError('Failed to load enrollments');
      }
    } catch (err) {
      console.error('❌ Frontend: Error fetching enrollments:', err);
      setError('Failed to load enrollments');
    } finally {
      setLoading(false);
    }
  };

  const handlePayNow = async (enrollmentId: string) => {
    try {
      setPayingNow(enrollmentId);
      
      const token = localStorage.getItem('authToken');
      if (!token) {
        setError('Please log in to make a payment');
        return;
      }

      // Find the enrollment in our current data
      const enrollment = enrollments.find(e => e.id === enrollmentId);
      if (!enrollment || !enrollment.sessionDetails) {
        setError('Enrollment data not found');
        return;
      }

      console.log('💳 Preparing payment for enrollment:', enrollmentId);

      // Store enrollment data for ClassPaymentPage (matching expected format)
      const enrollmentDataForPayment = {
        enrollmentId: enrollment.id,
        sessionId: enrollment.sessionId,
        sessionTitle: enrollment.sessionDetails.title,
        sessionPrice: enrollment.sessionDetails.price,
        
        // Student information
        studentFirstName: enrollment.studentName.split(' ')[0] || '',
        studentLastName: enrollment.studentName.split(' ').slice(1).join(' ') || '',
        studentName: enrollment.studentName,
        studentDateOfBirth: enrollment.studentDateOfBirth,
        studentGender: enrollment.studentGender,
        schoolName: enrollment.schoolName,
        gradeLevel: enrollment.gradeLevel,
        
        // Parent information (we may not have all details, so provide what we can)
        parentFirstName: '',
        parentLastName: '',
        parentEmail: enrollment.parentEmail,
        parentPhone: enrollment.parentPhone,
        
        // Emergency contact
        emergencyContact: enrollment.emergencyContact,
        emergencyPhone: enrollment.parentPhone, // Fallback
        
        // Additional fields that might be needed for payment
        parentAddress: '',
        parentCity: '',
        parentState: '',
        parentZipCode: ''
      };

      // Store session data for ClassPaymentPage
      const sessionDataForPayment = {
        id: enrollment.sessionId,
        title: enrollment.sessionDetails.title,
        classType: enrollment.sessionDetails.classType,
        dayOfWeek: enrollment.sessionDetails.dayOfWeek,
        timeStart: enrollment.sessionDetails.timeStart,
        timeEnd: enrollment.sessionDetails.timeEnd,
        startDate: enrollment.sessionDetails.startDate,
        endDate: enrollment.sessionDetails.endDate,
        price: enrollment.sessionDetails.price
      };

      // Store data in localStorage for ClassPaymentPage
      localStorage.setItem('enrollmentData', JSON.stringify(enrollmentDataForPayment));
      localStorage.setItem('enrollmentSession', JSON.stringify(sessionDataForPayment));
      
      console.log('✅ Payment data stored, navigating to payment page');
      
      // Navigate to payment page
      setCurrentPage('class-payment');

    } catch (error) {
      console.error('❌ Error preparing payment:', error);
      setError('Failed to prepare payment. Please try again.');
    } finally {
      setPayingNow(null);
    }
  };

  // Helper functions for formatting
  const formatTime = (time: string): string => {
    if (!time) return '';
    const [hours, minutes] = time.split(':');
    const hour = parseInt(hours);
    const ampm = hour >= 12 ? 'PM' : 'AM';
    const hour12 = hour % 12 || 12;
    return `${hour12}:${minutes} ${ampm}`;
  };

  const formatDay = (day: string): string => {
    return day.charAt(0).toUpperCase() + day.slice(1);
  };

  const formatDate = (dateString: string): string => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });
  };

  const formatPrice = (priceInCents: number): string => {
    return (priceInCents / 100).toFixed(2);
  };

  // Filter enrollments
  const filteredEnrollments = enrollments.filter(enrollment => {
    if (filter === 'all') return true;
    if (filter === 'active') return enrollment.status === 'enrolled' && enrollment.paymentStatus === 'paid';
    if (filter === 'completed') return enrollment.status === 'completed';
    if (filter === 'pending') return enrollment.paymentStatus === 'pending';
    return true;
  });

  // Loading state
  if (loading) {
    return (
      <div className={styles.page}>
        <div className={styles.container}>
          <div className={styles.loadingContainer}>
            <div className={styles.spinner}></div>
            <p>Loading your enrollments...</p>
          </div>
        </div>
      </div>
    );
  }

  // Error state
  if (error) {
    return (
      <div className={styles.page}>
        <div className={styles.container}>
          <div className={styles.errorContainer}>
            <div className={styles.errorIcon}>⚠️</div>
            <h2>Unable to Load Enrollments</h2>
            <p>{error}</p>
            <div className={styles.errorActions}>
              <button 
                onClick={fetchMyEnrollments}
                className={styles.primaryButton}
              >
                Try Again
              </button>
              <button 
                onClick={() => setCurrentPage('class-selection')}
                className={styles.secondaryButton}
              >
                Browse Classes
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={styles.page}>
      <div className={styles.container}>
        {/* Header */}
        <div className={styles.header}>
          <div className={styles.headerContent}>
            <h1 className={styles.pageTitle}>My Class Enrollments</h1>
            <p className={styles.pageSubtitle}>
              Manage your enrolled classes and payments
            </p>
          </div>
          <div className={styles.headerActions}>
            <button 
              onClick={fetchMyEnrollments}
              className={styles.refreshButton}
              disabled={loading}
            >
              {loading ? '🔄' : '↻'} Refresh
            </button>
            <button 
              onClick={() => setCurrentPage('class-selection')}
              className={styles.enrollMoreButton}
            >
              + Enroll in More Classes
            </button>
          </div>
        </div>

        {/* Filter Tabs */}
        <div className={styles.filterTabs}>
          <button 
            onClick={() => setFilter('all')}
            className={`${styles.filterTab} ${filter === 'all' ? styles.active : ''}`}
          >
            All ({enrollments.length})
          </button>
          <button 
            onClick={() => setFilter('active')}
            className={`${styles.filterTab} ${filter === 'active' ? styles.active : ''}`}
          >
            Active ({enrollments.filter(e => e.status === 'enrolled' && e.paymentStatus === 'paid').length})
          </button>
          <button 
            onClick={() => setFilter('pending')}
            className={`${styles.filterTab} ${filter === 'pending' ? styles.active : ''}`}
          >
            Pending Payment ({enrollments.filter(e => e.paymentStatus === 'pending').length})
          </button>
          <button 
            onClick={() => setFilter('completed')}
            className={`${styles.filterTab} ${filter === 'completed' ? styles.active : ''}`}
          >
            Completed ({enrollments.filter(e => e.status === 'completed').length})
          </button>
        </div>

        {/* Enrollments Table */}
        {filteredEnrollments.length === 0 ? (
          <div className={styles.emptyState}>
            <div className={styles.emptyIcon}>🎓</div>
            <h3>No Enrollments Found</h3>
            <p>
              {filter === 'all' 
                ? "You haven't enrolled in any classes yet." 
                : `No ${filter} enrollments found.`
              }
            </p>
            <button 
              onClick={() => setCurrentPage('class-selection')}
              className={styles.primaryButton}
            >
              Browse Available Classes
            </button>
          </div>
        ) : (
          <div className={styles.tableContainer}>
            <table className={styles.enrollmentsTable}>
              <thead>
                <tr>
                  <th>Class</th>
                  <th>Student</th>
                  <th>Schedule</th>
                  <th>Price</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {filteredEnrollments.map((enrollment) => {
                  const statusInfo = getStatusDisplay(enrollment);
                  
                  return (
                    <tr key={enrollment.id}>
                      <td>
                        <div className={styles.classInfo}>
                          <div className={styles.className}>
                            {enrollment.sessionDetails?.title || 'Class Title Not Found'}
                          </div>
                          <div className={styles.classType}>
                            {enrollment.sessionDetails?.classType === 'foundations' ? 'Foundations' : 
                             enrollment.sessionDetails?.classType === 'advanced' ? 'Advanced' : 
                             enrollment.sessionDetails?.classType || 'Unknown'}
                          </div>
                        </div>
                      </td>
                      
                      <td>
                        <div className={styles.studentInfo}>
                          <div className={styles.studentName}>
                            {enrollment.studentName}
                          </div>
                          <div className={styles.studentDetails}>
                            {enrollment.schoolName} • Grade {enrollment.gradeLevel}
                          </div>
                        </div>
                      </td>
                      
                      <td>
                        {enrollment.sessionDetails && (
                          <div className={styles.scheduleInfo}>
                            <div className={styles.dayTime}>
                              {formatDay(enrollment.sessionDetails.dayOfWeek)}s
                            </div>
                            <div className={styles.timeRange}>
                              {formatTime(enrollment.sessionDetails.timeStart)} - {formatTime(enrollment.sessionDetails.timeEnd)}
                            </div>
                            <div className={styles.dateRange}>
                              {formatDate(enrollment.sessionDetails.startDate)} - {formatDate(enrollment.sessionDetails.endDate)}
                            </div>
                          </div>
                        )}
                      </td>
                      
                      <td>
                        {enrollment.sessionDetails && (
                          <div className={styles.priceInfo}>
                            ${formatPrice(enrollment.sessionDetails.price)}
                          </div>
                        )}
                      </td>
                      
                      <td>
                        <div 
                          className={styles.statusBadge}
                          style={{
                            backgroundColor: statusInfo.bgColor,
                            color: statusInfo.textColor
                          }}
                        >
                          <span>{statusInfo.icon}</span>
                          <span>{statusInfo.text}</span>
                        </div>
                      </td>
                      
                      <td>
                        <div className={styles.actionCell}>
                          {enrollment.paymentStatus === 'pending' && (
                            <button 
                              onClick={() => handlePayNow(enrollment.id)}
                              className={styles.payNowButton}
                              disabled={payingNow === enrollment.id}
                            >
                              {payingNow === enrollment.id ? (
                                <>
                                  <span className={styles.spinner}></span>
                                  Loading...
                                </>
                              ) : (
                                '💳 Pay Now'
                              )}
                            </button>
                          )}

                          {enrollment.paymentStatus === 'paid' && (
                            <div className={styles.enrollmentComplete}>
                              <div className={styles.successMessage}>
                                ✅ Enrolled
                              </div>
                              <div className={styles.successSubtext}>
                                Check email for details
                              </div>
                            </div>
                          )}

                          {enrollment.paymentStatus === 'refunded' && (
                            <div className={styles.refundedInfo}>
                              <div className={styles.refundMessage}>
                                💰 Refunded
                              </div>
                            </div>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {/* Help Section */}
        <div className={styles.helpSection}>
          <h3>Need Help?</h3>
          <p>
            If you have questions about your enrollments or need to make changes, please contact us:
          </p>
          <div className={styles.contactInfo}>
            <p>📧 Email: <a href="mailto:academy@mplex.io">academy@mplex.io</a></p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default MyEnrollmentsPage;