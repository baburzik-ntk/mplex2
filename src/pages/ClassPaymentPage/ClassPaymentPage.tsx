// frontend/src/pages/ClassPaymentPage/ClassPaymentPage.tsx - Complete Enhanced Version
import React, { useState, useEffect } from 'react';
import { loadStripe } from '@stripe/stripe-js';
import { Elements, CardElement, useStripe, useElements } from '@stripe/react-stripe-js';
import { PageType, ClassSession, RegistrationFormData } from '../../types';
import styles from './ClassPaymentPage.module.css';

// Initialize Stripe
const stripePromise = loadStripe(process.env.REACT_APP_STRIPE_PUBLISHABLE_KEY!);

interface ClassPaymentPageProps {
  setCurrentPage: (page: PageType) => void;
}

interface EnrollmentData extends RegistrationFormData {
  enrollmentId: string;
  sessionId: string;
  sessionTitle: string;
  sessionPrice: number;
}

// Payment Summary Component
const PaymentSummary: React.FC<{
  enrollmentData: EnrollmentData;
  sessionData: ClassSession;
}> = ({ enrollmentData, sessionData }) => {
  const formatPrice = (priceInCents: number) => {
    return (priceInCents / 100).toFixed(2);
  };

  const formatSessionTime = (session: ClassSession): string => {
    if (session.timeStart && session.timeEnd) {
      const formatTime = (time: string) => {
        const [hours, minutes] = time.split(':');
        const hour = parseInt(hours);
        const ampm = hour >= 12 ? 'PM' : 'AM';
        const displayHour = hour > 12 ? hour - 12 : hour === 0 ? 12 : hour;
        return `${displayHour}:${minutes} ${ampm}`;
      };
      return `${formatTime(session.timeStart)} - ${formatTime(session.timeEnd)}`;
    }
    return 'Time TBD';
  };

  return (
    <div className={styles.paymentSummary}>
      <h3>Class Registration Summary</h3>
      
      {/* Trust Signals */}
      <div className={styles.trustSignals}>
        <div className={styles.trustItem}>
          <span>🔒</span>
          <span>Secure Payment</span>
        </div>
        <div className={styles.trustItem}>
          <span>📄</span>
          <span>30-Day Refund</span>
        </div>
        <div className={styles.trustItem}>
          <span>🎓</span>
          <span>Trusted Academy</span>
        </div>
      </div>

      {/* Class Information */}
      <div className={styles.classInfo}>
        <div className={styles.infoRow}>
          <span className={styles.label}>Student:</span>
          <span className={styles.value}>{enrollmentData.studentName}</span>
        </div>
        <div className={styles.infoRow}>
          <span className={styles.label}>Class:</span>
          <span className={styles.value}>{sessionData.title}</span>
        </div>
        <div className={styles.infoRow}>
          <span className={styles.label}>Type:</span>
          <span className={styles.value}>
            {sessionData.classType === 'foundations' ? 'Foundations' : 
             sessionData.classType === 'advanced' ? 'Advanced' : 
             sessionData.classType}
          </span>
        </div>
        <div className={styles.infoRow}>
          <span className={styles.label}>Schedule:</span>
          <span className={styles.value}>
            {sessionData.dayOfWeek}s {formatSessionTime(sessionData)}
          </span>
        </div>
        {sessionData.startDate && (
          <div className={styles.infoRow}>
            <span className={styles.label}>Start Date:</span>
            <span className={styles.value}>
              {new Date(sessionData.startDate).toLocaleDateString()}
            </span>
          </div>
        )}
      </div>

      {/* Pricing Section */}
      <div className={styles.pricingSection}>
        <div className={styles.priceRow}>
          <span>Class Tuition:</span>
          <span>${formatPrice(sessionData.price)}</span>
        </div>
        <div className={styles.priceRow}>
          <span>Materials & Supplies:</span>
          <span>Included</span>
        </div>
        <div className={styles.priceRow}>
          <span>Registration Fee:</span>
          <span>$0.00</span>
        </div>
        <div className={styles.totalRow}>
          <span><strong>Total Due Today:</strong></span>
          <span className={styles.totalPrice}>
            <strong>${formatPrice(sessionData.price)}</strong>
          </span>
        </div>
      </div>
    </div>
  );
};

// Payment Form Component
const PaymentForm: React.FC<{
  enrollmentData: EnrollmentData;
  sessionData: ClassSession;
  setCurrentPage: (page: PageType) => void;
}> = ({ enrollmentData, sessionData, setCurrentPage }) => {
  const stripe = useStripe();
  const elements = useElements();
  
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [clientSecret, setClientSecret] = useState<string>('');
  const [paymentSucceeded, setPaymentSucceeded] = useState(false);
  
  // Editable billing information state
  const [billingInfo, setBillingInfo] = useState({
    firstName: enrollmentData.parentFirstName || '',
    lastName: enrollmentData.parentLastName || '',
    email: enrollmentData.parentEmail || '',
    phone: enrollmentData.parentPhone || '',
    address: enrollmentData.parentAddress || '',
    city: enrollmentData.parentCity || '',
    state: enrollmentData.parentState || '',
    zipCode: enrollmentData.parentZipCode || ''
  });

  // Create payment intent when component mounts
  useEffect(() => {
    createPaymentIntent();
  }, []);

  const createPaymentIntent = async () => {
    try {
      const token = localStorage.getItem('authToken');
      if (!token) {
        setError('Authentication required. Please log in again.');
        return;
      }

      console.log('🔍 Creating payment intent for enrollment:', enrollmentData.enrollmentId);

      const response = await fetch(`${process.env.REACT_APP_API_URL}/class-payments/create-payment-intent`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          enrollmentId: enrollmentData.enrollmentId
        })
      });

      const data = await response.json();
      console.log('💳 Payment intent response:', data);

      if (response.ok && data.clientSecret) {
        setClientSecret(data.clientSecret);
        setError(null);
        console.log('✅ Payment intent created successfully');
      } else {
        console.error('❌ Payment intent creation failed:', data);
        setError(data.error || 'Failed to initialize payment');
      }
    } catch (error) {
      console.error('❌ Error creating payment intent:', error);
      setError('Network error while initializing payment');
    }
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();

    if (!stripe || !elements || !clientSecret) {
      setError('Payment system not ready. Please wait...');
      return;
    }

    setProcessing(true);
    setError(null);

    const card = elements.getElement(CardElement);
    if (!card) {
      setError('Card element not found');
      setProcessing(false);
      return;
    }

    try {
      console.log('💳 Confirming payment...');
      
      // Confirm payment with Stripe
      const { error: paymentError, paymentIntent } = await stripe.confirmCardPayment(clientSecret, {
        payment_method: {
          card: card,
          billing_details: {
            name: `${billingInfo.firstName} ${billingInfo.lastName}`,
            email: billingInfo.email,
            phone: billingInfo.phone,
            address: {
              line1: billingInfo.address || '',
              city: billingInfo.city || '',
              state: billingInfo.state || '',
              postal_code: billingInfo.zipCode || '',
              country: 'US'
            }
          }
        }
      });

      if (paymentError) {
        console.error('❌ Payment error:', paymentError);
        setError(paymentError.message || 'Payment failed');
      } else if (paymentIntent && paymentIntent.status === 'succeeded') {
        console.log('✅ Payment succeeded!', paymentIntent);
        setPaymentSucceeded(true);
        
        // Clear stored data after successful payment
        localStorage.removeItem('enrollmentData');
        localStorage.removeItem('enrollmentSession');
        localStorage.removeItem('selectedSession');
        localStorage.removeItem('pendingPaymentEnrollment');
        
        // Don't auto-redirect - let user click to continue
      }
    } catch (error) {
      console.error('❌ Payment processing error:', error);
      setError('An unexpected error occurred during payment');
    } finally {
      setProcessing(false);
    }
  };

  // Success state
  if (paymentSucceeded) {
    return (
      <div className={styles.successContainer}>
        <div className={styles.successIcon}>🎉</div>
        <h2>Payment Successful!</h2>
        <div className={styles.successDetails}>
          <p><strong>Thank you for your payment!</strong></p>
          <p>{enrollmentData.studentName} is now enrolled in <strong>{sessionData.title}</strong></p>
          
          <div className={styles.enrollmentSummary}>
            <h4>Enrollment Details:</h4>
            <div className={styles.summaryRow}>
              <span>Student:</span>
              <span>{enrollmentData.studentName}</span>
            </div>
            <div className={styles.summaryRow}>
              <span>Class:</span>
              <span>{sessionData.title}</span>
            </div>
            <div className={styles.summaryRow}>
              <span>Schedule:</span>
              <span>{sessionData.dayOfWeek}s {sessionData.timeStart}-{sessionData.timeEnd}</span>
            </div>
            <div className={styles.summaryRow}>
              <span>Amount Paid:</span>
              <span><strong>${(sessionData.price / 100).toFixed(2)}</strong></span>
            </div>
          </div>
          
          <div className={styles.nextSteps}>
            <h4>What's Next:</h4>
            <ul>
              <li data-icon="📧">You'll receive a confirmation email within 5 minutes</li>
              <li data-icon="📅">Class details and location will be in the email</li>
              <li data-icon="📱">Add the class schedule to your calendar</li>
              <li data-icon="❓">Contact us if you have any questions</li>
            </ul>
          </div>
        </div>
        
        <div className={styles.successActions}>
          <button 
            onClick={() => {
              localStorage.setItem('paymentCompleted', 'true');
              setCurrentPage('my-enrollments');
            }}
            className={styles.primaryButton}
          >
            View My Enrollments
          </button>
          <button 
            onClick={() => setCurrentPage('class-selection')}
            className={styles.secondaryButton}
          >
            Enroll in Another Class
          </button>
        </div>
      </div>
    );
  }

  const cardElementOptions = {
    style: {
      base: {
        fontSize: '16px',
        color: '#374151',
        fontFamily: '"Inter", sans-serif',
        '::placeholder': {
          color: '#9ca3af',
        },
        lineHeight: '24px',
        padding: '12px 0',
      },
      invalid: {
        color: '#dc2626',
        iconColor: '#dc2626',
      },
      complete: {
        color: '#059669',
        iconColor: '#059669',
      },
    },
    hidePostalCode: true,
  };

  return (
    <div className={styles.paymentFormContainer}>
      <h3>Payment Information</h3>
      
      {error && (
        <div className={styles.errorMessage}>
          <span className={styles.errorIcon}>⚠️</span>
          <span>{error}</span>
          {error.includes('network') && (
            <button onClick={createPaymentIntent} className={styles.retryButton}>
              Try Again
            </button>
          )}
        </div>
      )}

      <form onSubmit={handleSubmit} className={styles.paymentForm}>
        {/* Editable Billing Information */}
        <div className={styles.billingSection}>
          <h4>Billing Information</h4>
          <div className={styles.billingForm}>
            <div className={styles.formRow}>
              <div className={styles.formGroup}>
                <label htmlFor="firstName">First Name *</label>
                <input
                  type="text"
                  id="firstName"
                  value={billingInfo.firstName}
                  onChange={(e) => setBillingInfo(prev => ({ ...prev, firstName: e.target.value }))}
                  required
                  className={styles.formInput}
                />
              </div>
              <div className={styles.formGroup}>
                <label htmlFor="lastName">Last Name *</label>
                <input
                  type="text"
                  id="lastName"
                  value={billingInfo.lastName}
                  onChange={(e) => setBillingInfo(prev => ({ ...prev, lastName: e.target.value }))}
                  required
                  className={styles.formInput}
                />
              </div>
            </div>
            
            <div className={styles.formGroup}>
              <label htmlFor="email">Email *</label>
              <input
                type="email"
                id="email"
                value={billingInfo.email}
                onChange={(e) => setBillingInfo(prev => ({ ...prev, email: e.target.value }))}
                required
                className={styles.formInput}
              />
            </div>
            
            <div className={styles.formGroup}>
              <label htmlFor="phone">Phone *</label>
              <input
                type="tel"
                id="phone"
                value={billingInfo.phone}
                onChange={(e) => setBillingInfo(prev => ({ ...prev, phone: e.target.value }))}
                required
                className={styles.formInput}
              />
            </div>
            
            <div className={styles.formGroup}>
              <label htmlFor="address">Address</label>
              <input
                type="text"
                id="address"
                value={billingInfo.address}
                onChange={(e) => setBillingInfo(prev => ({ ...prev, address: e.target.value }))}
                placeholder="Street address"
                className={styles.formInput}
              />
            </div>
            
            <div className={styles.formRow}>
              <div className={styles.formGroup}>
                <label htmlFor="city">City</label>
                <input
                  type="text"
                  id="city"
                  value={billingInfo.city}
                  onChange={(e) => setBillingInfo(prev => ({ ...prev, city: e.target.value }))}
                  className={styles.formInput}
                  placeholder="Enter city"
                />
              </div>
              <div className={styles.formGroup}>
                <label htmlFor="state">State</label>
                <input
                  type="text"
                  id="state"
                  value={billingInfo.state}
                  onChange={(e) => setBillingInfo(prev => ({ ...prev, state: e.target.value }))}
                  placeholder="NJ"
                  maxLength={2}
                  className={styles.formInput}
                />
              </div>
              <div className={styles.formGroup}>
                <label htmlFor="zipCode">ZIP Code</label>
                <input
                  type="text"
                  id="zipCode"
                  value={billingInfo.zipCode}
                  onChange={(e) => setBillingInfo(prev => ({ ...prev, zipCode: e.target.value }))}
                  placeholder="07030"
                  maxLength={10}
                  className={styles.formInput}
                />
              </div>
            </div>
          </div>
        </div>

        {/* Card Information */}
        <div className={styles.cardSection}>
          <h4>Card Information</h4>
          <div className={styles.cardContainer}>
            <CardElement options={cardElementOptions} />
          </div>
          <div className={styles.cardHelp}>
            <small>Enter your card number, expiration date, and CVC</small>
          </div>
        </div>

        {/* Security Information */}
        <div className={styles.securityInfo}>
          <div className={styles.securityIcon}>🔒</div>
          <div>
            <p><strong>Your payment is secure</strong></p>
            <p>We use Stripe to process payments securely. Your card information is encrypted and never stored on our servers.</p>
          </div>
        </div>

        {/* Submit Button */}
        <button 
          type="submit" 
          disabled={!stripe || processing || !clientSecret}
          className={`${styles.payButton} ${(!stripe || processing || !clientSecret) ? styles.disabled : ''}`}
        >
          {processing ? (
            <>
              <span className={styles.spinner}></span>
              Processing...
            </>
          ) : (
            `Complete Payment - $${(sessionData.price / 100).toFixed(2)}`
          )}
        </button>
      </form>
    </div>
  );
};

// Main ClassPaymentPage Component
const ClassPaymentPage: React.FC<ClassPaymentPageProps> = ({ setCurrentPage }) => {
  const [enrollmentData, setEnrollmentData] = useState<EnrollmentData | null>(null);
  const [sessionData, setSessionData] = useState<ClassSession | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadPaymentData();
    testBackendConnection(); // For debugging
  }, [setCurrentPage]);

  const loadPaymentData = () => {
    try {
      const storedEnrollmentData = localStorage.getItem('enrollmentData');
      const storedSessionData = localStorage.getItem('enrollmentSession');
      const pendingEnrollmentId = localStorage.getItem('pendingPaymentEnrollment');

      console.log('🔍 Loading payment data:', { 
        hasEnrollmentData: !!storedEnrollmentData, 
        hasSessionData: !!storedSessionData,
        pendingEnrollmentId 
      });

      if (storedEnrollmentData && storedSessionData) {
        const enrollment = JSON.parse(storedEnrollmentData) as EnrollmentData;
        const session = JSON.parse(storedSessionData) as ClassSession;
        
        // If we have a pending enrollment ID, use that
        if (pendingEnrollmentId) {
          enrollment.enrollmentId = pendingEnrollmentId;
        }
        
        // Validate required data
        if (!enrollment.enrollmentId) {
          console.error('❌ Missing enrollment ID');
          setError('Missing enrollment information. Please start registration again.');
          return;
        }
        
        if (!session.id || !session.price) {
          console.error('❌ Missing session data:', session);
          setError('Missing class information. Please start registration again.');
          return;
        }
        
        console.log('✅ Payment data loaded successfully:', {
          enrollmentId: enrollment.enrollmentId,
          sessionId: session.id,
          sessionTitle: session.title,
          price: session.price
        });
        
        setEnrollmentData(enrollment);
        setSessionData(session);
        setError(null);
      } else {
        console.error('❌ No enrollment or session data found');
        setError('No enrollment data found. Please start the registration process again.');
      }
    } catch (error) {
      console.error('❌ Error loading payment data:', error);
      setError('Error loading payment information. Please start the registration process again.');
    } finally {
      setLoading(false);
    }
  };

  const testBackendConnection = async () => {
    try {
      const token = localStorage.getItem('authToken');
      console.log('🔍 Testing backend connection...');
      
      const response = await fetch(`${process.env.REACT_APP_API_URL}/classes/health`, {
        headers: token ? { 'Authorization': `Bearer ${token}` } : {}
      });
      
      if (response.ok) {
        const data = await response.json();
        console.log('✅ Backend connection successful:', data);
      } else {
        console.error('❌ Backend connection failed:', response.status);
      }
    } catch (error) {
      console.error('❌ Backend connection error:', error);
    }
  };

  // Loading state
  if (loading) {
    return (
      <div className={styles.paymentPage}>
        <div className={styles.container}>
          <div className={styles.loadingContainer}>
            <div className={styles.spinner}></div>
            <p>Loading payment information...</p>
          </div>
        </div>
      </div>
    );
  }

  // Error state
  if (error || !enrollmentData || !sessionData) {
    return (
      <div className={styles.paymentPage}>
        <div className={styles.container}>
          <div className={styles.errorContainer}>
            <div className={styles.errorIcon}>⚠️</div>
            <h2>Payment Setup Error</h2>
            <p>{error || 'Payment information could not be loaded.'}</p>
            <div className={styles.errorActions}>
              <button 
                onClick={() => setCurrentPage('class-selection')}
                className={styles.primaryButton}
              >
                Start Over
              </button>
              <button 
                onClick={loadPaymentData}
                className={styles.secondaryButton}
              >
                Try Again
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={styles.paymentPage}>
      <div className={styles.container}>
        {/* Header */}
        <div className={styles.header}>
          <button 
            className={styles.backButton}
            onClick={() => setCurrentPage('my-enrollments')}
          >
            ← Back to My Enrollments
          </button>
          <h1 className={styles.pageTitle}>Complete Your Enrollment</h1>
          <p className={styles.pageSubtitle}>
            Final step: Secure payment to confirm {enrollmentData.studentName}'s spot
          </p>
        </div>

        <div className={styles.mainContent}>
          {/* Payment Summary */}
          <div className={styles.summaryColumn}>
            <PaymentSummary 
              enrollmentData={enrollmentData} 
              sessionData={sessionData} 
            />
          </div>

          {/* Payment Form */}
          <div className={styles.formColumn}>
            <Elements stripe={stripePromise}>
              <PaymentForm
                enrollmentData={enrollmentData}
                sessionData={sessionData}
                setCurrentPage={setCurrentPage}
              />
            </Elements>
          </div>
        </div>

        {/* Support Information */}
        <div className={styles.supportSection}>
          <h4>Need Help?</h4>
          <p>If you encounter any issues with payment, please contact us:</p>
          <div className={styles.contactInfo}>
            <p>📧 Email: <a href="mailto:academy@mplex.io">academy@mplex.io</a></p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ClassPaymentPage;