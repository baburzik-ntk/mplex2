// frontend/src/pages/ClassRegistrationPage/ClassRegistrationPage.tsx - Enhanced UX/UI
import React, { useState, useEffect } from 'react';
import { ClassSession } from '../../types';
import styles from './ClassRegistrationPage.module.css';

interface ClassEnrollmentData {
  // Student Info
  studentFirstName: string;
  studentLastName: string;
  studentDateOfBirth: string;
  studentGender: string;
  schoolName: string;
  gradeLevel: string;
  
  // Parent Info
  parentFirstName: string;
  parentLastName: string;
  parentRelationship: string;
  parentPhone: string;
  parentEmail: string;
  parentAddress: string;
  parentCity: string;
  parentState: string;
  parentZip: string;
  
  // Emergency Contact
  emergencyContactName: string;
  emergencyContactPhone: string;
  emergencyContactRelationship: string;
  
  // Medical Info
  medicalConditions: string;
  allergies: string;
  medications: string;
  
  // Permissions
  photoVideoConsent: boolean;
  emailUpdates: boolean;
  smsUpdates: boolean;
  pickupAuthorization: string;
  
  // COPPA Compliance
  parentalConsent: boolean;
  dataCollectionConsent: boolean;
}

interface ClassRegistrationPageProps {
  setCurrentPage: (page: any) => void;
}

const ClassRegistrationPage: React.FC<ClassRegistrationPageProps> = ({ setCurrentPage }) => {
  const [session, setSession] = useState<ClassSession | null>(null);
  const [currentStep, setCurrentStep] = useState(1);
  const [formData, setFormData] = useState<ClassEnrollmentData>({
    // Student Info
    studentFirstName: '',
    studentLastName: '',
    studentDateOfBirth: '',
    studentGender: '',
    schoolName: '',
    gradeLevel: '',
    
    // Parent Info
    parentFirstName: '',
    parentLastName: '',
    parentRelationship: '',
    parentPhone: '',
    parentEmail: '',
    parentAddress: '',
    parentCity: '',
    parentState: '',
    parentZip: '',
    
    // Emergency Contact
    emergencyContactName: '',
    emergencyContactPhone: '',
    emergencyContactRelationship: '',
    
    // Medical Info
    medicalConditions: '',
    allergies: '',
    medications: '',
    
    // Permissions
    photoVideoConsent: false,
    emailUpdates: true,
    smsUpdates: false,
    pickupAuthorization: '',
    
    // COPPA Compliance
    parentalConsent: false,
    dataCollectionConsent: false
  });
  
  const [errors, setErrors] = useState<{ [key: string]: string }>({});
  const [loading, setLoading] = useState(false);
  const [completedFields, setCompletedFields] = useState<Set<string>>(new Set());
  const [estimatedTimeRemaining, setEstimatedTimeRemaining] = useState(3);

  const totalSteps = 4;

  // Load selected session
  useEffect(() => {
    const selectedSession = localStorage.getItem('selectedSession');
    if (selectedSession) {
      try {
        const parsedSession = JSON.parse(selectedSession);
        setSession(parsedSession);
      } catch (error) {
        console.error('Error parsing selected session:', error);
        setCurrentPage('class-selection');
      }
    } else {
      setCurrentPage('class-selection');
    }
  }, [setCurrentPage]);

  // Calculate progress and time remaining
  useEffect(() => {
    const totalRequiredFields = 20; // Approximate number of required fields
    const progressPercent = (completedFields.size / totalRequiredFields) * 100;
    const timeRemaining = Math.max(1, 3 - Math.floor(progressPercent / 33));
    setEstimatedTimeRemaining(timeRemaining);
  }, [completedFields]);

  // Update form data and track completion
  const updateFormData = (field: string, value: string | boolean) => {
    setFormData((prev: ClassEnrollmentData) => ({ ...prev, [field]: value }));
    
    // Track field completion
    if (value && value !== '') {
      setCompletedFields(prev => new Set(Array.from(prev).concat([field])));
    } else {
      setCompletedFields(prev => {
        const newSet = new Set(Array.from(prev));
        newSet.delete(field);
        return newSet;
      });
    }
    
    // Clear errors when user starts typing
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: '' }));
    }
  };

  // Auto-format phone number
  const formatPhoneNumber = (value: string) => {
    const cleaned = value.replace(/\D/g, '');
    const match = cleaned.match(/^(\d{3})(\d{3})(\d{4})$/);
    if (match) {
      return `(${match[1]}) ${match[2]}-${match[3]}`;
    }
    return value;
  };

  // Email validation helper
  const isValidEmail = (email: string) => {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  };

  // Phone validation helper
  const isValidPhone = (phone: string) => {
    const cleaned = phone.replace(/\D/g, '');
    return cleaned.length === 10;
  };

  // Calculate age from date of birth
  const calculateAge = (dateOfBirth: string) => {
    const today = new Date();
    const birthDate = new Date(dateOfBirth);
    let age = today.getFullYear() - birthDate.getFullYear();
    const monthDiff = today.getMonth() - birthDate.getMonth();
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
      age--;
    }
    return age;
  };

  // Step validation
  const validateStep = (step: number): boolean => {
    const newErrors: { [key: string]: string } = {};

    switch (step) {
      case 1: // Student Information
        if (!formData.studentFirstName.trim()) newErrors.studentFirstName = 'First name is required';
        if (!formData.studentLastName.trim()) newErrors.studentLastName = 'Last name is required';
        if (!formData.studentDateOfBirth) {
          newErrors.studentDateOfBirth = 'Date of birth is required';
        } else {
          const age = calculateAge(formData.studentDateOfBirth);
          if (age < 5 || age > 18) {
            newErrors.studentDateOfBirth = 'Student must be between 5-18 years old for this program';
          }
        }
        if (!formData.studentGender) newErrors.studentGender = 'Gender selection is required';
        break;

      case 2: // Parent Information
        if (!formData.parentFirstName.trim()) newErrors.parentFirstName = 'Parent/Guardian first name is required';
        if (!formData.parentLastName.trim()) newErrors.parentLastName = 'Parent/Guardian last name is required';
        if (!formData.parentRelationship) newErrors.parentRelationship = 'Relationship to student is required';
        if (!formData.parentPhone.trim()) {
          newErrors.parentPhone = 'Phone number is required';
        } else if (!isValidPhone(formData.parentPhone)) {
          newErrors.parentPhone = 'Please enter a valid 10-digit phone number';
        }
        if (!formData.parentEmail.trim()) {
          newErrors.parentEmail = 'Email address is required';
        } else if (!isValidEmail(formData.parentEmail)) {
          newErrors.parentEmail = 'Please enter a valid email address';
        }
        if (!formData.parentAddress.trim()) newErrors.parentAddress = 'Address is required';
        if (!formData.parentCity.trim()) newErrors.parentCity = 'City is required';
        if (!formData.parentState.trim()) newErrors.parentState = 'State is required';
        if (!formData.parentZip.trim()) newErrors.parentZip = 'ZIP code is required';
        break;

      case 3: // Emergency Contact & Medical
        if (!formData.emergencyContactName.trim()) newErrors.emergencyContactName = 'Emergency contact name is required';
        if (!formData.emergencyContactPhone.trim()) {
          newErrors.emergencyContactPhone = 'Emergency contact phone is required';
        } else if (!isValidPhone(formData.emergencyContactPhone)) {
          newErrors.emergencyContactPhone = 'Please enter a valid 10-digit phone number';
        }
        if (!formData.emergencyContactRelationship.trim()) newErrors.emergencyContactRelationship = 'Emergency contact relationship is required';
        break;

      case 4: // Permissions & Legal
        if (!formData.pickupAuthorization.trim()) newErrors.pickupAuthorization = 'Pickup authorization is required';
        
        // COPPA compliance for under 13
        if (formData.studentDateOfBirth) {
          const age = calculateAge(formData.studentDateOfBirth);
          if (age < 13) {
            if (!formData.parentalConsent) newErrors.parentalConsent = 'Parental consent required for students under 13';
            if (!formData.dataCollectionConsent) newErrors.dataCollectionConsent = 'Data collection consent required for students under 13';
          }
        }
        break;
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleNext = () => {
    if (validateStep(currentStep)) {
      setCurrentStep((prev: number) => Math.min(prev + 1, totalSteps));
    }
  };

  const handlePrevious = () => {
    setCurrentStep((prev: number) => Math.max(prev - 1, 1));
  };

  const handleSubmit = async () => {
    if (!validateStep(currentStep) || !session) {
      return;
    }

    setLoading(true);
    try {
      const token = localStorage.getItem('authToken');
      if (!token) {
        alert('Please log in to continue');
        setCurrentPage('auth');
        return;
      }

      const response = await fetch(`${process.env.REACT_APP_API_URL}/classes/enroll`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          sessionId: session.id,
          studentInfo: formData
        })
      });

      const result = await response.json();

      if (response.ok && result.success) {
        const enrollmentData = {
          ...formData,
          enrollmentId: result.enrollmentId,
          sessionId: session.id,
          sessionTitle: session.title,
          sessionPrice: session.price
        };
        
        localStorage.setItem('enrollmentData', JSON.stringify(enrollmentData));
        localStorage.setItem('enrollmentSession', JSON.stringify(session));
        
        setCurrentPage('class-payment');
      } else {
        const errorMessage = result.error || result.message || 'Registration failed';
        alert(`Registration failed: ${errorMessage}`);
      }
    } catch (error) {
      console.error('Network error during enrollment:', error);
      alert('Network error. Please check your connection and try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleSaveAndContinueLater = () => {
    localStorage.setItem('draftRegistration', JSON.stringify({
      formData,
      currentStep,
      sessionId: session?.id,
      timestamp: new Date().toISOString()
    }));
    alert('Progress saved! We\'ll send you an email reminder to complete your registration.');
  };

  if (!session) {
    return (
      <div className={styles.registrationPage}>
        <div className={styles.container}>
          <div className={styles.loadingContainer}>
            <div className={styles.spinner}></div>
            <p>Loading session information...</p>
          </div>
        </div>
      </div>
    );
  }

  const progressPercent = (currentStep / totalSteps) * 100;
  const studentAge = formData.studentDateOfBirth ? calculateAge(formData.studentDateOfBirth) : 0;

  const stepDescriptions = [
    "Student Information",
    "Parent/Guardian Details", 
    "Emergency Contact & Medical",
    "Permissions & Review"
  ];

  return (
    <div className={styles.registrationPage}>
      <div className={styles.container}>
        {/* Header */}
        <div className={styles.header}>
          <button 
            className={styles.backButton}
            onClick={() => setCurrentPage('class-selection')}
          >
            ← Back to Class Selection
          </button>
          <h1 className={styles.pageTitle}>Class Registration</h1>
          <div className={styles.timeRemaining}>
            <span className={styles.timeEstimate}>
              ⏱️ About {estimatedTimeRemaining} minutes remaining
            </span>
          </div>
        </div>

        {/* Session Summary Card */}
        <div className={styles.sessionSummary}>
          <div className={styles.sessionIcon}>🤖</div>
          <div className={styles.sessionInfo}>
            <h2>{session.title}</h2>
            <div className={styles.sessionDetails}>
              <span className={styles.sessionDate}>📅 {session.startDate} - {session.endDate}</span>
              <span className={styles.sessionTime}>🕐 {session.timeSlot}</span>
              <span className={styles.sessionPrice}>💰 ${(session.price / 100).toFixed(2)}</span>
              <span className={styles.sessionLocation}>📍 Machine.Complex</span>
            </div>
          </div>
          <div className={styles.trustBadge}>
            <div className={styles.trustIcon}>🛡️</div>
            <div className={styles.trustText}>
              <div>Secure Registration</div>
              <div>COPPA Compliant</div>
            </div>
          </div>
        </div>

        {/* Enhanced Progress Bar */}
        <div className={styles.progressSection}>
          <div className={styles.progressHeader}>
            <h3>Step {currentStep} of {totalSteps}: {stepDescriptions[currentStep - 1]}</h3>
            <button 
              className={styles.saveProgress}
              onClick={handleSaveAndContinueLater}
            >
              💾 Save & Continue Later
            </button>
          </div>
          <div className={styles.progressTrack}>
            <div 
              className={styles.progressFill} 
              style={{ width: `${progressPercent}%` }}
            />
            <div className={styles.stepMarkers}>
              {[1, 2, 3, 4].map(step => (
                <div
                  key={step}
                  className={`${styles.stepMarker} ${
                    step < currentStep ? styles.completed :
                    step === currentStep ? styles.active : styles.pending
                  }`}
                >
                  {step < currentStep ? '✓' : step}
                </div>
              ))}
            </div>
          </div>
          <div className={styles.progressText}>
            {Math.round(progressPercent)}% Complete
          </div>
        </div>

        {/* Form Content */}
        <div className={styles.stepContent}>
          {currentStep === 1 && (
            <div className={styles.step}>
              <div className={styles.stepHeader}>
                <h3>👨‍🎓 Student Information</h3>
                <p className={styles.stepDescription}>
                  Tell us about the student who will be participating in the robotics program.
                </p>
              </div>
              
              <div className={styles.formGrid}>
                <div className={styles.formGroup}>
                  <label>Student First Name *</label>
                  <input
                    type="text"
                    value={formData.studentFirstName}
                    onChange={(e) => updateFormData('studentFirstName', e.target.value)}
                    className={errors.studentFirstName ? styles.error : completedFields.has('studentFirstName') ? styles.valid : ''}
                    placeholder="Enter first name"
                    autoComplete="given-name"
                  />
                  {errors.studentFirstName && <span className={styles.errorText}>{errors.studentFirstName}</span>}
                  {completedFields.has('studentFirstName') && !errors.studentFirstName && (
                    <span className={styles.successText}>✓ Looks good!</span>
                  )}
                </div>
                
                <div className={styles.formGroup}>
                  <label>Student Last Name *</label>
                  <input
                    type="text"
                    value={formData.studentLastName}
                    onChange={(e) => updateFormData('studentLastName', e.target.value)}
                    className={errors.studentLastName ? styles.error : completedFields.has('studentLastName') ? styles.valid : ''}
                    placeholder="Enter last name"
                    autoComplete="family-name"
                  />
                  {errors.studentLastName && <span className={styles.errorText}>{errors.studentLastName}</span>}
                  {completedFields.has('studentLastName') && !errors.studentLastName && (
                    <span className={styles.successText}>✓ Looks good!</span>
                  )}
                </div>
                
                <div className={styles.formGroup}>
                  <label>Date of Birth *</label>
                  <input
                    type="date"
                    value={formData.studentDateOfBirth}
                    onChange={(e) => updateFormData('studentDateOfBirth', e.target.value)}
                    className={errors.studentDateOfBirth ? styles.error : completedFields.has('studentDateOfBirth') ? styles.valid : ''}
                    max={new Date().toISOString().split('T')[0]}
                  />
                  {errors.studentDateOfBirth && <span className={styles.errorText}>{errors.studentDateOfBirth}</span>}
                  {studentAge > 0 && !errors.studentDateOfBirth && (
                    <span className={styles.infoText}>Age: {studentAge} years old</span>
                  )}
                </div>
                
                <div className={styles.formGroup}>
                  <label>Gender *</label>
                  <select
                    value={formData.studentGender}
                    onChange={(e) => updateFormData('studentGender', e.target.value)}
                    className={errors.studentGender ? styles.error : completedFields.has('studentGender') ? styles.valid : ''}
                  >
                    <option value="">Select gender</option>
                    <option value="male">Male</option>
                    <option value="female">Female</option>
                    <option value="other">Other</option>
                    <option value="prefer-not-to-say">Prefer not to say</option>
                  </select>
                  {errors.studentGender && <span className={styles.errorText}>{errors.studentGender}</span>}
                </div>
                
                <div className={styles.formGroup}>
                  <label>School Name <span className={styles.optional}>(Optional)</span></label>
                  <input
                    type="text"
                    value={formData.schoolName}
                    onChange={(e) => updateFormData('schoolName', e.target.value)}
                    placeholder="Current school name"
                  />
                </div>
                
                <div className={styles.formGroup}>
                  <label>Grade Level <span className={styles.optional}>(Optional)</span></label>
                  <select
                    value={formData.gradeLevel}
                    onChange={(e) => updateFormData('gradeLevel', e.target.value)}
                  >
                    <option value="">Select grade level</option>
                    <option value="kindergarten">Kindergarten</option>
                    <option value="1st">1st Grade</option>
                    <option value="2nd">2nd Grade</option>
                    <option value="3rd">3rd Grade</option>
                    <option value="4th">4th Grade</option>
                    <option value="5th">5th Grade</option>
                    <option value="6th">6th Grade</option>
                    <option value="7th">7th Grade</option>
                    <option value="8th">8th Grade</option>
                    <option value="9th">9th Grade</option>
                    <option value="10th">10th Grade</option>
                    <option value="11th">11th Grade</option>
                    <option value="12th">12th Grade</option>
                  </select>
                </div>
              </div>
            </div>
          )}

          {currentStep === 2 && (
            <div className={styles.step}>
              <div className={styles.stepHeader}>
                <h3>👨‍👩‍👧‍👦 Parent/Guardian Information</h3>
                <p className={styles.stepDescription}>
                  We need your contact information for registration and emergency purposes.
                </p>
              </div>
              
              <div className={styles.formGrid}>
                <div className={styles.formGroup}>
                  <label>Parent/Guardian First Name *</label>
                  <input
                    type="text"
                    value={formData.parentFirstName}
                    onChange={(e) => updateFormData('parentFirstName', e.target.value)}
                    className={errors.parentFirstName ? styles.error : completedFields.has('parentFirstName') ? styles.valid : ''}
                    placeholder="Your first name"
                    autoComplete="given-name"
                  />
                  {errors.parentFirstName && <span className={styles.errorText}>{errors.parentFirstName}</span>}
                </div>
                
                <div className={styles.formGroup}>
                  <label>Parent/Guardian Last Name *</label>
                  <input
                    type="text"
                    value={formData.parentLastName}
                    onChange={(e) => updateFormData('parentLastName', e.target.value)}
                    className={errors.parentLastName ? styles.error : completedFields.has('parentLastName') ? styles.valid : ''}
                    placeholder="Your last name"
                    autoComplete="family-name"
                  />
                  {errors.parentLastName && <span className={styles.errorText}>{errors.parentLastName}</span>}
                </div>
                
                <div className={styles.formGroup}>
                  <label>Relationship to Student *</label>
                  <select
                    value={formData.parentRelationship}
                    onChange={(e) => updateFormData('parentRelationship', e.target.value)}
                    className={errors.parentRelationship ? styles.error : completedFields.has('parentRelationship') ? styles.valid : ''}
                  >
                    <option value="">Select relationship</option>
                    <option value="mother">Mother</option>
                    <option value="father">Father</option>
                    <option value="guardian">Legal Guardian</option>
                    <option value="grandparent">Grandparent</option>
                    <option value="other">Other Family Member</option>
                  </select>
                  {errors.parentRelationship && <span className={styles.errorText}>{errors.parentRelationship}</span>}
                </div>
                
                <div className={styles.formGroup}>
                  <label>Phone Number *</label>
                  <input
                    type="tel"
                    value={formData.parentPhone}
                    onChange={(e) => {
                      const formatted = formatPhoneNumber(e.target.value);
                      updateFormData('parentPhone', formatted);
                    }}
                    className={errors.parentPhone ? styles.error : completedFields.has('parentPhone') ? styles.valid : ''}
                    placeholder="(555) 123-4567"
                    autoComplete="tel"
                  />
                  {errors.parentPhone && <span className={styles.errorText}>{errors.parentPhone}</span>}
                  <div className={styles.helpText}>We'll use this for important updates and emergencies</div>
                </div>
                
                <div className={styles.formGroup}>
                  <label>Email Address *</label>
                  <input
                    type="email"
                    value={formData.parentEmail}
                    onChange={(e) => updateFormData('parentEmail', e.target.value)}
                    className={errors.parentEmail ? styles.error : completedFields.has('parentEmail') ? styles.valid : ''}
                    placeholder="your.email@example.com"
                    autoComplete="email"
                  />
                  {errors.parentEmail && <span className={styles.errorText}>{errors.parentEmail}</span>}
                  <div className={styles.helpText}>Confirmation and updates will be sent here</div>
                </div>
                
                <div className={styles.formGroup}>
                  <label>Street Address *</label>
                  <input
                    type="text"
                    value={formData.parentAddress}
                    onChange={(e) => updateFormData('parentAddress', e.target.value)}
                    className={errors.parentAddress ? styles.error : completedFields.has('parentAddress') ? styles.valid : ''}
                    placeholder="123 Main Street"
                    autoComplete="street-address"
                  />
                  {errors.parentAddress && <span className={styles.errorText}>{errors.parentAddress}</span>}
                </div>
                
                <div className={styles.formGroup}>
                  <label>City *</label>
                  <input
                    type="text"
                    value={formData.parentCity}
                    onChange={(e) => updateFormData('parentCity', e.target.value)}
                    className={errors.parentCity ? styles.error : completedFields.has('parentCity') ? styles.valid : ''}
                    placeholder="City name"
                    autoComplete="address-level2"
                  />
                  {errors.parentCity && <span className={styles.errorText}>{errors.parentCity}</span>}
                </div>
                
                <div className={styles.formGroup}>
                  <label>State *</label>
                  <select
                    value={formData.parentState}
                    onChange={(e) => updateFormData('parentState', e.target.value)}
                    className={errors.parentState ? styles.error : completedFields.has('parentState') ? styles.valid : ''}
                    autoComplete="address-level1"
                  >
                    <option value="">Select state</option>
                    <option value="VA">Virginia</option>
                    <option value="MD">Maryland</option>
                    <option value="DC">Washington DC</option>
                    <option value="WV">West Virginia</option>
                    {/* Add more states as needed */}
                  </select>
                  {errors.parentState && <span className={styles.errorText}>{errors.parentState}</span>}
                </div>
                
                <div className={styles.formGroup}>
                  <label>ZIP Code *</label>
                  <input
                    type="text"
                    value={formData.parentZip}
                    onChange={(e) => updateFormData('parentZip', e.target.value)}
                    className={errors.parentZip ? styles.error : completedFields.has('parentZip') ? styles.valid : ''}
                    placeholder="12345"
                    autoComplete="postal-code"
                  />
                  {errors.parentZip && <span className={styles.errorText}>{errors.parentZip}</span>}
                </div>
              </div>
            </div>
          )}

          {currentStep === 3 && (
            <div className={styles.step}>
              <div className={styles.stepHeader}>
                <h3>🚨 Emergency Contact & Medical Information</h3>
                <p className={styles.stepDescription}>
                  Safety is our priority. Please provide emergency contact and relevant medical information.
                </p>
              </div>
              
              <div className={styles.sectionDivider}>
                <h4>Emergency Contact</h4>
                <p className={styles.sectionNote}>Someone other than yourself who can be reached in case of emergency</p>
              </div>
              
              <div className={styles.formGrid}>
                <div className={styles.formGroup}>
                  <label>Emergency Contact Name *</label>
                  <input
                    type="text"
                    value={formData.emergencyContactName}
                    onChange={(e) => updateFormData('emergencyContactName', e.target.value)}
                    className={errors.emergencyContactName ? styles.error : completedFields.has('emergencyContactName') ? styles.valid : ''}
                    placeholder="Full name"
                  />
                  {errors.emergencyContactName && <span className={styles.errorText}>{errors.emergencyContactName}</span>}
                </div>
                
                <div className={styles.formGroup}>
                  <label>Emergency Contact Phone *</label>
                  <input
                    type="tel"
                    value={formData.emergencyContactPhone}
                    onChange={(e) => {
                      const formatted = formatPhoneNumber(e.target.value);
                      updateFormData('emergencyContactPhone', formatted);
                    }}
                    className={errors.emergencyContactPhone ? styles.error : completedFields.has('emergencyContactPhone') ? styles.valid : ''}
                    placeholder="(555) 123-4567"
                  />
                  {errors.emergencyContactPhone && <span className={styles.errorText}>{errors.emergencyContactPhone}</span>}
                </div>
                
                <div className={styles.formGroup}>
                  <label>Relationship to Student *</label>
                  <select
                    value={formData.emergencyContactRelationship}
                    onChange={(e) => updateFormData('emergencyContactRelationship', e.target.value)}
                    className={errors.emergencyContactRelationship ? styles.error : completedFields.has('emergencyContactRelationship') ? styles.valid : ''}
                  >
                    <option value="">Select relationship</option>
                    <option value="grandparent">Grandparent</option>
                    <option value="aunt-uncle">Aunt/Uncle</option>
                    <option value="family-friend">Family Friend</option>
                    <option value="neighbor">Neighbor</option>
                    <option value="other-parent">Other Parent</option>
                    <option value="other">Other</option>
                  </select>
                  {errors.emergencyContactRelationship && <span className={styles.errorText}>{errors.emergencyContactRelationship}</span>}
                </div>
              </div>

              <div className={styles.sectionDivider}>
                <h4>Medical Information</h4>
                <p className={styles.sectionNote}>Help us keep your child safe by sharing relevant medical information</p>
              </div>
              
              <div className={styles.formGrid}>
                <div className={`${styles.formGroup} ${styles.fullWidth}`}>
                  <label>Medical Conditions <span className={styles.optional}>(Optional)</span></label>
                  <textarea
                    value={formData.medicalConditions}
                    onChange={(e) => updateFormData('medicalConditions', e.target.value)}
                    placeholder="Please list any medical conditions we should be aware of (diabetes, asthma, etc.)"
                    rows={3}
                  />
                </div>
                
                <div className={`${styles.formGroup} ${styles.fullWidth}`}>
                  <label>Allergies <span className={styles.optional}>(Optional)</span></label>
                  <textarea
                    value={formData.allergies}
                    onChange={(e) => updateFormData('allergies', e.target.value)}
                    placeholder="Please list any allergies (food, environmental, etc.)"
                    rows={3}
                  />
                </div>
                
                <div className={`${styles.formGroup} ${styles.fullWidth}`}>
                  <label>Current Medications <span className={styles.optional}>(Optional)</span></label>
                  <textarea
                    value={formData.medications}
                    onChange={(e) => updateFormData('medications', e.target.value)}
                    placeholder="Please list any medications your child currently takes"
                    rows={3}
                  />
                </div>
              </div>
            </div>
          )}

          {currentStep === 4 && (
            <div className={styles.step}>
              <div className={styles.stepHeader}>
                <h3>✅ Permissions & Legal Agreements</h3>
                <p className={styles.stepDescription}>
                  Please review and agree to the following permissions and policies.
                </p>
              </div>

              <div className={styles.permissionsGrid}>
                <div className={styles.permissionGroup}>
                  <h4>📷 Photo & Video Consent</h4>
                  <label className={styles.checkboxLabel}>
                    <input
                      type="checkbox"
                      checked={formData.photoVideoConsent}
                      onChange={(e) => updateFormData('photoVideoConsent', e.target.checked)}
                    />
                    <div className={styles.checkboxContent}>
                      <div className={styles.checkboxTitle}>I consent to photos and videos</div>
                      <div className={styles.checkboxDescription}>
                        Machine.Complex may take photos/videos during classes for promotional purposes, 
                        social media, and educational materials. Your child's name will not be used without separate permission.
                      </div>
                    </div>
                  </label>
                </div>

                <div className={styles.permissionGroup}>
                  <h4>📧 Communication Preferences</h4>
                  <div className={styles.communicationOptions}>
                    <label className={styles.checkboxLabel}>
                      <input
                        type="checkbox"
                        checked={formData.emailUpdates}
                        onChange={(e) => updateFormData('emailUpdates', e.target.checked)}
                      />
                      <div>Email updates about classes, schedules, and programs</div>
                    </label>
                    
                    <label className={styles.checkboxLabel}>
                      <input
                        type="checkbox"
                        checked={formData.smsUpdates}
                        onChange={(e) => updateFormData('smsUpdates', e.target.checked)}
                      />
                      <div>SMS updates for time-sensitive notifications</div>
                    </label>
                  </div>
                </div>

                <div className={styles.permissionGroup}>
                  <h4>👨‍👩‍👧‍👦 Pickup Authorization</h4>
                  <div className={styles.formGroup}>
                    <label>Who is authorized to pick up your child? *</label>
                    <textarea
                      value={formData.pickupAuthorization}
                      onChange={(e) => updateFormData('pickupAuthorization', e.target.value)}
                      className={errors.pickupAuthorization ? styles.error : ''}
                      placeholder="List names of people authorized to pick up your child (e.g., John Smith - Father, Jane Doe - Grandmother)"
                      rows={3}
                    />
                    {errors.pickupAuthorization && <span className={styles.errorText}>{errors.pickupAuthorization}</span>}
                    <div className={styles.helpText}>
                      Photo ID will be required for pickup. Only listed individuals will be allowed to pick up your child.
                    </div>
                  </div>
                </div>

                {studentAge < 13 && (
                  <div className={styles.permissionGroup}>
                    <h4>🛡️ COPPA Compliance (Required for children under 13)</h4>
                    <div className={styles.coppaNotice}>
                      <p>Federal law requires special protections for children under 13. Please review and agree to the following:</p>
                    </div>
                    
                    <label className={styles.checkboxLabel}>
                      <input
                        type="checkbox"
                        checked={formData.parentalConsent}
                        onChange={(e) => updateFormData('parentalConsent', e.target.checked)}
                        className={errors.parentalConsent ? styles.error : ''}
                      />
                      <div className={styles.checkboxContent}>
                        <div className={styles.checkboxTitle}>Parental Consent for Child Under 13 *</div>
                        <div className={styles.checkboxDescription}>
                          I am the parent/legal guardian and give consent for my child's participation 
                          and the collection of personal information as described in our Privacy Policy.
                        </div>
                      </div>
                    </label>
                    {errors.parentalConsent && <span className={styles.errorText}>{errors.parentalConsent}</span>}
                    
                    <label className={styles.checkboxLabel}>
                      <input
                        type="checkbox"
                        checked={formData.dataCollectionConsent}
                        onChange={(e) => updateFormData('dataCollectionConsent', e.target.checked)}
                        className={errors.dataCollectionConsent ? styles.error : ''}
                      />
                      <div className={styles.checkboxContent}>
                        <div className={styles.checkboxTitle}>Data Collection Consent *</div>
                        <div className={styles.checkboxDescription}>
                          I understand what information is being collected and how it will be used. 
                          I can review, modify, or delete my child's information at any time.
                        </div>
                      </div>
                    </label>
                    {errors.dataCollectionConsent && <span className={styles.errorText}>{errors.dataCollectionConsent}</span>}
                  </div>
                )}

                <div className={styles.legalNotice}>
                  <p>By completing this registration, you acknowledge that you have read and agree to our Safety Waiver & Terms of Service, Privacy Policy, and Cancellation Policy.</p>
                </div>
              </div>
            </div>
          )}

          {/* Navigation */}
          <div className={styles.navigationButtons}>
            {currentStep > 1 && (
              <button 
                className={styles.secondaryButton}
                onClick={handlePrevious}
              >
                ← Previous Step
              </button>
            )}
            
            {currentStep < totalSteps ? (
              <button 
                className={styles.primaryButton}
                onClick={handleNext}
              >
                Continue to Next Step →
              </button>
            ) : (
              <button 
                className={`${styles.primaryButton} ${styles.submitButton}`}
                onClick={handleSubmit}
                disabled={loading}
              >
                {loading ? (
                  <>
                    <div className={styles.spinner}></div>
                    Processing Registration...
                  </>
                ) : (
                  <>
                    ✅ Complete Registration & Continue to Payment
                  </>
                )}
              </button>
            )}
          </div>
        </div>

        {/* Help Section */}
        <div className={styles.helpSection}>
          <h3>Need Help?</h3>
          <div className={styles.helpOptions}>
            <div className={styles.helpOption}>
              <div className={styles.helpIcon}>📞</div>
              <div>
                <div className={styles.helpTitle}>Call Us</div>
                <div className={styles.helpText}>(555) 123-4567</div>
              </div>
            </div>
            <div className={styles.helpOption}>
              <div className={styles.helpIcon}>📧</div>
              <div>
                <div className={styles.helpTitle}>Email Support</div>
                <div className={styles.helpText}>support@mplex.io</div>
              </div>
            </div>
            <div className={styles.helpOption}>
              <div className={styles.helpIcon}>💬</div>
              <div>
                <div className={styles.helpTitle}>Live Chat</div>
                <div className={styles.helpText}>Available 9am-5pm EST</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ClassRegistrationPage;