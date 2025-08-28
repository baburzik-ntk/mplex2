import React, { useState, useEffect, useCallback } from 'react';
import { PageType, ClassSession, ClassType, ClassDayOfWeek } from '../../types';
import styles from './ClassSelectionPage.module.css';

interface ClassSelectionPageProps {
  setCurrentPage: (page: PageType) => void;
  selectedClassType?: ClassType;
}

const ClassSelectionPage: React.FC<ClassSelectionPageProps> = ({ 
  setCurrentPage, 
  selectedClassType 
}) => {
  const [sessions, setSessions] = useState<ClassSession[]>([]);
  const [classType, setClassType] = useState<ClassType | 'all' | 'engineering'>('all');

  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string>('');

  const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:3000/api';

  // Format day of week for display
  const formatDayOfWeek = (day: ClassDayOfWeek): string => {
    return day.charAt(0).toUpperCase() + day.slice(1);
  };

  // Format date for display
  const formatDate = (dateString: string): string => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      weekday: 'short',
      month: 'short', 
      day: 'numeric'
    });
  };

  // Format time for display
  const formatTime = (timeString: string): string => {
    if (!timeString) return 'TBD';
    const [hours, minutes] = timeString.split(':');
    const hour24 = parseInt(hours);
    const hour12 = hour24 === 0 ? 12 : hour24 > 12 ? hour24 - 12 : hour24;
    const ampm = hour24 >= 12 ? 'PM' : 'AM';
    return `${hour12}:${minutes} ${ampm}`;
  };

  // Get session time display
  const getSessionTime = (session: ClassSession): string => {
    if (session.timeStart && session.timeEnd) {
      return `${formatTime(session.timeStart)} - ${formatTime(session.timeEnd)}`;
    }
    if (session.timeSlot) {
      return session.timeSlot;
    }
    return 'Time TBD';
  };

  // Get availability status
  const getAvailabilityStatus = (session: ClassSession) => {
    const enrolled = session.currentEnrollments || 0;
    const capacity = session.maxStudents || 10;
    const spotsRemaining = capacity - enrolled;
    const percentFull = (enrolled / capacity) * 100;

    // Debug log to see what's happening
    console.log(`📊 Session ${session.title}: ${enrolled}/${capacity} enrolled, ${spotsRemaining} remaining`);

    if (spotsRemaining <= 0) {
      return { 
        status: 'full' as const, 
        text: 'Full',
        spots: 0,
        className: styles.full
      };
    } else if (percentFull >= 80) {
      return { 
        status: 'almostFull' as const, 
        text: `${spotsRemaining} spots left`,
        spots: spotsRemaining,
        className: styles.almostFull
      };
    } else {
      return { 
        status: 'available' as const, 
        text: `${spotsRemaining} available`,
        spots: spotsRemaining,
        className: styles.available
      };
    }
  };

  // Get display name and age range for class type
  const getClassTypeInfo = (type: string) => {
    switch (type) {
      case 'foundations':
        return { name: 'Foundations', ageRange: 'Ages 7-9' };
      case 'engineering':
        return { name: 'Engineering', ageRange: 'Ages 10-12' };
      case 'advanced':
        return { name: 'Advanced', ageRange: 'Ages 13-17' };
      default:
        return { name: 'Unknown', ageRange: '' };
    }
  };

  // Initialize component
  useEffect(() => {
    // Check for pre-selected class type from localStorage or props
    const storedClassType = localStorage.getItem('selectedClassType') as ClassType;
    if (storedClassType && ['foundations', 'engineering', 'advanced'].includes(storedClassType)) {
      setClassType(storedClassType);
      localStorage.removeItem('selectedClassType'); // Clean up
    } else if (selectedClassType) {
      setClassType(selectedClassType);
    }
  }, [selectedClassType]);

  // Load sessions from database
  const loadSessions = useCallback(async () => {
    setLoading(true);
    setError('');
    
    try {
      const response = await fetch(`${API_URL}/classes/sessions?available=true`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        throw new Error(`Failed to load sessions: ${response.status}`);
      }

      const data = await response.json();
      console.log('📊 Raw session data:', data); // Debug log
      setSessions(Array.isArray(data) ? data : data.sessions || []);
    } catch (err) {
      console.error('Error loading sessions:', err);
      setError('Unable to load available sessions. Please check your connection and try again.');
    } finally {
      setLoading(false);
    }
  }, [API_URL]);

  // Reload sessions when filters change
  useEffect(() => {
    loadSessions();
  }, [classType, loadSessions]);

  // Handle session selection
  const handleSelectSession = (session: ClassSession) => {
    // Store selected session for registration page
    localStorage.setItem('selectedSession', JSON.stringify(session));
    setCurrentPage('class-registration');
  };

  // Filter sessions based on selected filters
  const filteredSessions = sessions.filter(session => {
    const typeMatch = classType === 'all' || session.classType === classType;
    return typeMatch;
  });


  // Loading state
  if (loading) {
    return (
      <div className={styles.classSelectionPage}>
        <div className={styles.container}>
          <div className={styles.loadingContainer}>
            <div className={styles.spinner}></div>
            <p>Loading available sessions...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={styles.classSelectionPage}>
      <div className={styles.container}>
        {/* Header */}
        <div className={styles.header}>
          <button 
            className={styles.backButton}
            onClick={() => setCurrentPage('academy')}
          >
            ← Back to Academy
          </button>
          <h1 className={styles.pageTitle}>Choose Your Class Session</h1>
          <p className={styles.pageDescription}>
            Select the session that works best for your schedule. All classes include 
            hands-on robotics projects, programming fundamentals, and team challenges.
          </p>
        </div>

        {/* Filters Section */}
        <div className={styles.filtersSection}>
          {/* Class Type Filter - Now Tabular */}
          <div className={styles.filterGroup}>
            <label className={styles.filterLabel}>Class Type:</label>
            <div className={styles.classTypeTable}>
              <table className={styles.typeTable}>
                <thead>
                  <tr>
                    <th>Class Type</th>
                    <th>Age Range</th>
                    <th>Select</th>
                  </tr>
                </thead>
                <tbody>
                  <tr className={classType === 'all' ? styles.selectedRow : ''}>
                    <td>All Classes</td>
                    <td>Show all types</td>
                    <td>
                      <button
                        className={`${styles.selectButton} ${classType === 'all' ? styles.active : ''}`}
                        onClick={() => setClassType('all')}
                      >
                        {classType === 'all' ? 'Selected' : 'Select'}
                      </button>
                    </td>
                  </tr>
                  <tr className={classType === 'foundations' ? styles.selectedRow : ''}>
                    <td>Foundations</td>
                    <td>Ages 7-9</td>
                    <td>
                      <button
                        className={`${styles.selectButton} ${classType === 'foundations' ? styles.active : ''}`}
                        onClick={() => setClassType('foundations')}
                      >
                        {classType === 'foundations' ? 'Selected' : 'Select'}
                      </button>
                    </td>
                  </tr>
                  <tr className={classType === 'engineering' ? styles.selectedRow : ''}>
                    <td>Engineering</td>
                    <td>Ages 10-12</td>
                    <td>
                      <button
                        className={`${styles.selectButton} ${classType === 'engineering' ? styles.active : ''}`}
                        onClick={() => setClassType('engineering')}
                      >
                        {classType === 'engineering' ? 'Selected' : 'Select'}
                      </button>
                    </td>
                  </tr>
                  <tr className={classType === 'advanced' ? styles.selectedRow : ''}>
                    <td>Advanced</td>
                    <td>Ages 13-17</td>
                    <td>
                      <button
                        className={`${styles.selectButton} ${classType === 'advanced' ? styles.active : ''}`}
                        onClick={() => setClassType('advanced')}
                      >
                        {classType === 'advanced' ? 'Selected' : 'Select'}
                      </button>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Class Information (only show if specific type selected) */}
        {classType !== 'all' && (
          <div className={styles.classInfoSection}>
            <div className={styles.classInfoCard}>
              <h3>Selected Class Type: {classType.charAt(0).toUpperCase() + classType.slice(1)}</h3>
              <p>Viewing sessions for {getClassTypeInfo(classType).ageRange}</p>
            </div>
          </div>
        )}

        {/* Error State */}
        {error && (
          <div className={styles.errorContainer}>
            <div className={styles.errorMessage}>
              <p>{error}</p>
              <button onClick={loadSessions} className={styles.retryButton}>
                Try Again
              </button>
            </div>
          </div>
        )}

        {/* Sessions Table */}
        {!error && (
          filteredSessions.length === 0 ? (
            <div className={styles.noSessions}>
              <h3>No sessions available</h3>
              <p>
                {classType === 'all' 
                  ? 'There are currently no available class sessions.'
                  : `There are currently no available ${classType} sessions`}.
              </p>
            </div>
          ) : (
            <div className={styles.sessionsTableContainer}>
              <h2 className={styles.sessionsTitle}>Available Sessions</h2>
              <table className={styles.sessionsTable}>
                <thead>
                  <tr>
                    <th>Class Type</th>
                    <th>Day</th>
                    <th>Time</th>
                    <th>Start Date</th>
                    <th>End Date</th>
                    <th>Price</th>
                    <th>Availability</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredSessions.map((session) => {
                    const availability = getAvailabilityStatus(session);
                    const classInfo = getClassTypeInfo(session.classType);
                    
                    return (
                      <tr key={session.id} className={styles.sessionRow}>
                        <td>
                          <div className={styles.classTypeCell}>
                            <div className={styles.className}>{classInfo.name}</div>
                            <div className={styles.classAge}>{classInfo.ageRange}</div>
                          </div>
                        </td>
                        <td>{formatDayOfWeek(session.dayOfWeek)}</td>
                        <td>{getSessionTime(session)}</td>
                        <td>{formatDate(session.startDate)}</td>
                        <td>{formatDate(session.endDate)}</td>
                        <td>
                          <div className={styles.priceCell}>
                            <span className={styles.price}>${(session.price / 100).toFixed(2)}</span>
                          </div>
                        </td>
                        <td>
                          <span className={`${styles.availabilityBadge} ${availability.className}`}>
                            {availability.text}
                          </span>
                        </td>
                        <td>
                          <button 
                            className={`${styles.tableSelectButton} ${availability.status === 'full' ? styles.disabled : ''}`}
                            onClick={() => handleSelectSession(session)}
                            disabled={availability.status === 'full'}
                          >
                            {availability.status === 'full' ? 'Full' : 'Enroll'}
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )
        )}

        {/* What's Included Section */}
        <div className={styles.infoSection}>
          <h2 className={styles.infoTitle}>What's Included in Every Class</h2>
          <div className={styles.infoGrid}>
            <div className={styles.infoItem}>
              <div>
                <h4>4-Week Intensive</h4>
                <p>Each session runs for 4 weeks with 2+ hours of hands-on learning per class</p>
              </div>
            </div>
            <div className={styles.infoItem}>
              <div>
                <h4>Robot Kit Included</h4>
                <p>Professional robot kits, sensors, and all materials included - yours to keep!</p>
              </div>
            </div>
            <div className={styles.infoItem}>
              <div>
                <h4>Expert Instruction</h4>
                <p>Experienced educators with small class sizes (max 10 students per session)</p>
              </div>
            </div>
            <div className={styles.infoItem}>
              <div>
                <h4>Final Showcase</h4>
                <p>Students demonstrate their completed projects to family and friends</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ClassSelectionPage;