import React, { useState, useEffect } from 'react';
import { PageType, TimeSlotInfo, CreditPackage, BookingResult } from '../../types';
import styles from './BookingPage.module.css';

interface BookingPageProps {
  setCurrentPage: (page: PageType) => void;
}

const BookingPage: React.FC<BookingPageProps> = ({ setCurrentPage }) => {
  const [selectedPackage, setSelectedPackage] = useState<string>('');
  const [credits, setCredits] = useState<number>(0);
  const [packages, setPackages] = useState<CreditPackage[]>([]);
  const [showPurchase, setShowPurchase] = useState<boolean>(false);
  const [selectedDate, setSelectedDate] = useState<string>('');
  const [selectedTimeSlot, setSelectedTimeSlot] = useState<TimeSlotInfo | null>(null);
  const [bookingStep, setBookingStep] = useState<'select' | 'confirm' | 'success'>('select');
  const [skillLevel, setSkillLevel] = useState<string>('intermediate');
  const [openTo, setOpenTo] = useState<string>('all');
  const [myBookings, setMyBookings] = useState<any[]>([]);
  const [timeSlots, setTimeSlots] = useState<TimeSlotInfo[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string>('');
  const [bookingResult, setBookingResult] = useState<BookingResult | null>(null);

  const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:3000/api';

  // Get auth token from localStorage
  const getAuthToken = () => localStorage.getItem('authToken');

  // Initialize component
  useEffect(() => {
    // Set initial date to today
    const today = new Date();
    const dateStr = today.toISOString().split('T')[0];
    setSelectedDate(dateStr);
    
    // Fetch initial data
    fetchCredits();
    fetchPackages();
    fetchMyBookings();
  }, []);

  // Fetch time slots when date changes
  useEffect(() => {
    if (selectedDate) {
      fetchTimeSlots(selectedDate);
    }
  }, [selectedDate]);

  // Fetch user's credit balance
  const fetchCredits = async () => {
    try {
      const response = await fetch(`${API_URL}/credits/balance`, {
        headers: {
          'Authorization': `Bearer ${getAuthToken()}`
        }
      });
      
      if (!response.ok) throw new Error('Failed to fetch credits');
      
      const data = await response.json();
      setCredits(data.credits || 0);
    } catch (err) {
      console.error('Error fetching credits:', err);
      setError('Failed to load credit balance');
    }
  };

  // Fetch available packages
  const fetchPackages = async () => {
    try {
      const response = await fetch(`${API_URL}/credits/packages`, {
        headers: {
          'Authorization': `Bearer ${getAuthToken()}`
        }
      });
      
      if (!response.ok) throw new Error('Failed to fetch packages');
      
      const data = await response.json();
      setPackages(data.packages || []);
    } catch (err) {
      console.error('Error fetching packages:', err);
      setError('Failed to load packages');
    }
  };

  // Fetch user's bookings
  const fetchMyBookings = async () => {
    try {
      const response = await fetch(`${API_URL}/bookings/my-bookings`, {
        headers: {
          'Authorization': `Bearer ${getAuthToken()}`
        }
      });
      
      if (!response.ok) throw new Error('Failed to fetch bookings');
      
      const data = await response.json();
      setMyBookings(data.bookings || []);
    } catch (err) {
      console.error('Error fetching bookings:', err);
    }
  };

  // Fetch time slots for a specific date
  const fetchTimeSlots = async (date: string) => {
    setLoading(true);
    setError('');
    
    try {
      const response = await fetch(`${API_URL}/bookings/slots/${date}`, {
        headers: {
          'Authorization': `Bearer ${getAuthToken()}`
        }
      });
      
      if (!response.ok) throw new Error('Failed to fetch time slots');
      
      const data = await response.json();
      console.log('Fetched slots:', data);
      setTimeSlots(data.slots || []);
    } catch (err) {
      console.error('Error fetching time slots:', err);
      setError('Failed to load time slots');
      setTimeSlots([]);
    } finally {
      setLoading(false);
    }
  };

  // Handle package purchase
  const handlePurchase = async () => {
    if (!selectedPackage) return;
    
    setLoading(true);
    setError('');
    
    try {
      const response = await fetch(`${API_URL}/credits/purchase-intent`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${getAuthToken()}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ packageId: selectedPackage })
      });
      
      if (!response.ok) throw new Error('Failed to create payment intent');
      
      const data = await response.json();
      
      // In a real app, you would integrate Stripe here
      // For now, we'll show a success message
      alert(`Payment intent created! In production, this would redirect to Stripe checkout.
Client Secret: ${data.clientSecret}
Amount: $${(data.amount / 100).toFixed(2)}
Credits: ${data.credits}`);
      
      // Refresh credits after "purchase"
      await fetchCredits();
      setShowPurchase(false);
      setSelectedPackage('');
    } catch (err) {
      console.error('Error purchasing:', err);
      setError('Failed to process purchase');
    } finally {
      setLoading(false);
    }
  };

  // Handle booking creation or joining
  const confirmBooking = async () => {
    if (credits < 1) {
      alert('Not enough credits! Please purchase more games.');
      setShowPurchase(true);
      return;
    }
    
    if (!selectedTimeSlot) return;
    
    setLoading(true);
    setError('');
    
    try {
      const body: any = {
        date: selectedDate,
        timeSlot: selectedTimeSlot.timeSlot,
        skillLevel,
        openTo
      };
      
      // If joining existing match
      if (selectedTimeSlot.status === 'joinable' && selectedTimeSlot.booking?.id) {
        body.joinBookingId = selectedTimeSlot.booking.id;
      }
      
      const response = await fetch(`${API_URL}/bookings`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${getAuthToken()}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(body)
      });
      
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to create booking');
      }
      
      const data = await response.json();
      setBookingResult(data);
      
      // Refresh data
      await Promise.all([
        fetchCredits(),
        fetchMyBookings(),
        fetchTimeSlots(selectedDate)
      ]);
      
      setBookingStep('success');
    } catch (err: any) {
      console.error('Error creating booking:', err);
      setError(err.message || 'Failed to create booking');
    } finally {
      setLoading(false);
    }
  };

  // Handle leaving a match
  const leaveMatch = async () => {
    if (!selectedTimeSlot?.booking?.id) return;
    
    if (!window.confirm('Are you sure you want to leave this match? Your credit will be refunded if you cancel 24+ hours in advance.')) {
      return;
    }
    
    setLoading(true);
    setError('');
    
    try {
      const response = await fetch(`${API_URL}/bookings/${selectedTimeSlot.booking.id}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${getAuthToken()}`
        }
      });
      
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to leave match');
      }
      
      const data = await response.json();
      
      // Refresh data
      await Promise.all([
        fetchCredits(),
        fetchMyBookings(),
        fetchTimeSlots(selectedDate)
      ]);
      
      setSelectedTimeSlot(null);
      setBookingStep('select');
      alert(data.message || 'Successfully left the match');
    } catch (err: any) {
      console.error('Error leaving match:', err);
      setError(err.message || 'Failed to leave match');
    } finally {
      setLoading(false);
    }
  };

  // Handle updating match settings (Player 1 only)
  const updateMatchSettings = async () => {
    if (!selectedTimeSlot?.booking?.id) return;
    
    setLoading(true);
    setError('');
    
    try {
      const response = await fetch(`${API_URL}/bookings/${selectedTimeSlot.booking.id}`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${getAuthToken()}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ openTo })
      });
      
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to update settings');
      }
      
      // Refresh data
      await fetchTimeSlots(selectedDate);
      
      alert('Match settings updated successfully!');
    } catch (err: any) {
      console.error('Error updating settings:', err);
      setError(err.message || 'Failed to update settings');
    } finally {
      setLoading(false);
    }
  };

  // Helper functions
  const getSkillDisplayName = (skill: string): string => {
    const skillMap: { [key: string]: string } = {
      'beginner': 'Beginner',
      'intermediate': 'Intermediate',
      'advanced': 'Advanced',
      'expert': 'Expert',
      'all': 'All Levels',
      'similar': 'Similar Skill'
    };
    return skillMap[skill] || skill;
  };

  const formatTimeDisplay = (time: string | undefined): string => {
    if (!time) return 'N/A';
    
    try {
      const [hour, minute] = time.split(':');
      if (!hour) return time;
      
      const hourNum = parseInt(hour);
      const ampm = hourNum >= 12 ? 'PM' : 'AM';
      const displayHour = hourNum > 12 ? hourNum - 12 : hourNum === 0 ? 12 : hourNum;
      return `${displayHour}:${minute || '00'} ${ampm}`;
    } catch (error) {
      console.error('Error formatting time:', time, error);
      return time || 'N/A';
    }
  };

  const handleDateChange = (date: string) => {
    setSelectedDate(date);
    setSelectedTimeSlot(null);
    setBookingStep('select');
  };

  const handleTimeSlotSelect = (slot: TimeSlotInfo) => {
    setSelectedTimeSlot(slot);
    setBookingStep('confirm');
  };

  const bookAnotherSlot = () => {
    setSelectedTimeSlot(null);
    setBookingStep('select');
    setBookingResult(null);
  };

  // Generate dates for the next 7 days
  const generateDates = () => {
    const dates = [];
    const today = new Date();
    
    for (let i = 0; i < 7; i++) {
      const date = new Date(today);
      date.setDate(today.getDate() + i);
      dates.push(date.toISOString().split('T')[0]);
    }
    
    return dates;
  };

  return (
    <div className={`page active ${styles.bookingPage}`}>
      <div className={styles.container}>
        <div className={styles.header}>
          <button className={styles.backButton} onClick={() => setCurrentPage('landing')}>
            ← Back to Home
          </button>
          <h1 className={styles.pageTitle}>Book Your Battle</h1>
          <p className={styles.location}>Machine.Complex Gaming Lounge</p>
        </div>

        {/* Error Display */}
        {error && (
          <div style={{ 
            background: '#fee', 
            border: '1px solid #fcc', 
            padding: '12px', 
            borderRadius: '4px',
            marginBottom: '24px',
            color: '#c00'
          }}>
            {error}
          </div>
        )}

        {/* Credits Display */}
        <div className={styles.creditsDisplay}>
          <div className={styles.creditsText}>
            <h3>Available Games</h3>
            <span className={styles.creditsCount}>{credits}</span>
            {credits === 0 && (
              <button 
                style={{ marginLeft: '16px' }}
                onClick={() => setShowPurchase(true)}
              >
                Purchase Credits
              </button>
            )}
          </div>
        </div>

        {/* Purchase Section */}
        {showPurchase && (
          <div className={styles.section}>
            <h2 className={styles.sectionTitle}>Purchase Game Credits</h2>
            <p className={styles.sectionDescription}>
              Choose a package to get started. Credits never expire and can be used anytime.
            </p>
            
            <div className={styles.packageGrid}>
              {packages.map((pkg) => (
                <div
                  key={pkg.id}
                  className={`${styles.packageCard} ${selectedPackage === pkg.id ? styles.selected : ''}`}
                  onClick={() => setSelectedPackage(pkg.id)}
                >
                  <h3 className={styles.packageName}>{pkg.name}</h3>
                  <div className={styles.packagePrice}>
                    ${(pkg.price / 100).toFixed(2)}
                  </div>
                  <p className={styles.packageDescription}>{pkg.description}</p>
                  {pkg.popular && (
                    <div className={styles.packageValue}>Most Popular!</div>
                  )}
                </div>
              ))}
            </div>

            {selectedPackage && (
              <div className={styles.purchaseSection}>
                <button
                  className={styles.purchaseButton}
                  onClick={handlePurchase}
                  disabled={loading}
                >
                  {loading ? 'Processing...' : 'Purchase with Stripe'}
                </button>
                <p className={styles.purchaseNote}>
                  Secure payment processing • Credits never expire
                </p>
              </div>
            )}
          </div>
        )}

        {/* Booking Section */}
        <div className={styles.section}>
          <h2 className={styles.sectionTitle}>Find Your Opponent</h2>
          <p className={styles.sectionDescription}>
            Start a new match or join an existing one. Each match costs 1 credit per player.
          </p>
          
          {/* Date Selector */}
          <div className={styles.dateSelector}>
            <h3 className={styles.subsectionTitle}>Select Date</h3>
            <div className={styles.dateButtons}>
              {generateDates().map((date) => {
                const dateObj = new Date(date + 'T12:00:00');
                const dayName = dateObj.toLocaleDateString('en-US', { weekday: 'long' });
                const monthDay = dateObj.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
                
                return (
                  <button
                    key={date}
                    className={`${styles.dateButton} ${selectedDate === date ? styles.selected : ''}`}
                    onClick={() => handleDateChange(date)}
                  >
                    <div className={styles.dayName}>{dayName}</div>
                    <div className={styles.monthDay}>{monthDay}</div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Time Slot Selection */}
          {bookingStep === 'select' && selectedDate && (
            <div className={styles.timeSlotSection}>
              <h3 className={styles.subsectionTitle}>Available Time Slots</h3>
              {loading ? (
                <p>Loading time slots...</p>
              ) : (
                <div className={styles.timeSlots}>
                  {timeSlots.map((slot) => {
                    const { timeSlot, status, canBook, booking, message, isMyBooking, role } = slot;
                    
                    return (
                      <button
                        key={timeSlot}
                        className={`${styles.timeSlot} ${
                          status === 'available' ? styles.available :
                          status === 'joinable' ? styles.joinable :
                          status === 'waiting' && isMyBooking ? styles.waiting :
                          status === 'ready' && isMyBooking ? styles.ready :
                          status === 'full' ? styles.full :
                          styles.unavailable
                        }`}
                        onClick={() => canBook ? handleTimeSlotSelect(slot) : null}
                        disabled={!canBook}
                      >
                        <div className={styles.slotTime}>{formatTimeDisplay(timeSlot)}</div>
                        <div className={styles.slotMessage}>{message}</div>
                        
                        {booking?.openTo && status === 'joinable' && (
                          <div className={styles.slotRequirement}>
                            Requires: {getSkillDisplayName(booking.openTo)}
                          </div>
                        )}
                        
                        {isMyBooking && (
                          <div className={styles.myRole}>
                            You are {role === 'player1' ? 'Player 1' : 'Player 2'}
                          </div>
                        )}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* Booking Confirmation */}
          {bookingStep === 'confirm' && selectedTimeSlot && (
            <div className={styles.confirmationSection}>
              <h3 className={styles.subsectionTitle}>
                {selectedTimeSlot.status === 'available' ? 'Create New Match' :
                 selectedTimeSlot.status === 'joinable' ? 'Join Match' :
                 selectedTimeSlot.isMyBooking ? 'Your Match' : 'Match Details'}
              </h3>
              
              <div className={styles.confirmationCard}>
                <div className={styles.confirmationDetails}>
                  <div className={styles.confirmationItem}>
                    <strong>Date:</strong> {new Date(selectedDate + 'T12:00:00').toLocaleDateString('en-US', {
                      weekday: 'long',
                      year: 'numeric',
                      month: 'long',
                      day: 'numeric'
                    })}
                  </div>
                  <div className={styles.confirmationItem}>
                    <strong>Time:</strong> {formatTimeDisplay(selectedTimeSlot.timeSlot)}
                  </div>
                  <div className={styles.confirmationItem}>
                    <strong>Duration:</strong> 1 hour
                  </div>
                  
                  {selectedTimeSlot.status === 'joinable' && selectedTimeSlot.booking && (
                    <>
                      <div className={styles.confirmationItem}>
                        <strong>Opponent:</strong> {selectedTimeSlot.booking.player1Username} ({selectedTimeSlot.booking.player1SkillLevel})
                      </div>
                      <div className={styles.confirmationItem}>
                        <strong>Match Requirements:</strong> {getSkillDisplayName(selectedTimeSlot.booking.openTo || 'all')}
                      </div>
                    </>
                  )}
                  
                  {selectedTimeSlot.isMyBooking && selectedTimeSlot.booking && (
                    <>
                      <div className={styles.confirmationItem}>
                        <strong>Your Role:</strong> {selectedTimeSlot.role === 'player1' ? 'Player 1 (Host)' : 'Player 2'}
                      </div>
                      {selectedTimeSlot.booking.opponent && (
                        <div className={styles.confirmationItem}>
                          <strong>Opponent:</strong> {selectedTimeSlot.booking.opponent}
                        </div>
                      )}
                      {selectedTimeSlot.role === 'player1' && !selectedTimeSlot.booking.opponent && (
                        <div className={styles.confirmationItem}>
                          <strong>Match Open To:</strong>
                          <select
                            className={styles.inlineSelect}
                            value={openTo}
                            onChange={(e) => setOpenTo(e.target.value)}
                          >
                            <option value="all">All Skill Levels</option>
                            <option value="beginner">Beginner Only</option>
                            <option value="intermediate">Intermediate Only</option>
                            <option value="advanced">Advanced Only</option>
                            <option value="expert">Expert Only</option>
                            <option value="similar">Similar Level (±1)</option>
                          </select>
                        </div>
                      )}
                    </>
                  )}
                  
                  {selectedTimeSlot.status === 'available' && (
                    <>
                      <div className={styles.confirmationItem}>
                        <strong>Your Skill Level:</strong>
                        <select
                          className={styles.inlineSelect}
                          value={skillLevel}
                          onChange={(e) => setSkillLevel(e.target.value)}
                        >
                          <option value="beginner">Beginner</option>
                          <option value="intermediate">Intermediate</option>
                          <option value="advanced">Advanced</option>
                          <option value="expert">Expert</option>
                        </select>
                      </div>
                      <div className={styles.confirmationItem}>
                        <strong>Open to:</strong>
                        <select
                          className={styles.inlineSelect}
                          value={openTo}
                          onChange={(e) => setOpenTo(e.target.value)}
                        >
                          <option value="all">All Skill Levels</option>
                          <option value="beginner">Beginner Only</option>
                          <option value="intermediate">Intermediate Only</option>
                          <option value="advanced">Advanced Only</option>
                          <option value="expert">Expert Only</option>
                          <option value="similar">Similar Level (±1)</option>
                        </select>
                      </div>
                    </>
                  )}
                  
                  <div className={styles.confirmationItem}>
                    <strong>Cost:</strong> 1 game credit
                  </div>
                </div>
                
                <div className={styles.confirmationActions}>
                  {!selectedTimeSlot.isMyBooking && (
                    <button
                      className={styles.confirmButton}
                      onClick={confirmBooking}
                      disabled={credits < 1 || loading}
                    >
                      {loading ? 'Processing...' : 
                       credits < 1 ? 'Not Enough Credits' : 
                       selectedTimeSlot.status === 'joinable' ? 'Join Match' : 'Create Match'}
                    </button>
                  )}
                  
                  {selectedTimeSlot.isMyBooking && selectedTimeSlot.role === 'player1' && !selectedTimeSlot.booking?.opponent && (
                    <button
                      className={styles.confirmButton}
                      onClick={updateMatchSettings}
                      disabled={loading}
                    >
                      {loading ? 'Updating...' : 'Update Settings'}
                    </button>
                  )}
                  
                  {selectedTimeSlot.isMyBooking && (
                    <button
                      className={styles.cancelButton}
                      onClick={leaveMatch}
                      disabled={loading}
                    >
                      {loading ? 'Processing...' : 'Leave Match'}
                    </button>
                  )}
                  
                  <button
                    className={styles.backButton}
                    onClick={() => setBookingStep('select')}
                  >
                    Back to Time Selection
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Success Message */}
          {bookingStep === 'success' && bookingResult && (
            <div className={styles.successSection}>
              <div className={styles.successCard}>
                <h3 className={styles.successTitle}>
                  {bookingResult.role === 'player1' ? 'Match Created!' : 'Match Joined!'}
                </h3>
                <p className={styles.successMessage}>
                  {bookingResult.message}
                </p>
                <p className={styles.successInstructions}>
                  {bookingResult.role === 'player1' && bookingResult.booking.status === 'waiting' ?
                    'We\'ll notify you when someone joins your match. You can check back anytime to see if an opponent has joined.' :
                    'Your match is confirmed! Arrive 5 minutes early to get set up.'}
                </p>
                <button
                  className={styles.bookAnotherButton}
                  onClick={bookAnotherSlot}
                >
                  View More Time Slots
                </button>
              </div>
            </div>
          )}
        </div>

        {/* How It Works */}
        <div className={styles.section}>
          <h2 className={styles.sectionTitle}>How Player vs Player Works</h2>
          <div className={styles.howItWorksGrid}>
            <div className={styles.stepCard}>
              <div className={styles.stepNumber}>1</div>
              <h4>Start or Join</h4>
              <p>Create a new match as Player 1 or join an existing match as Player 2</p>
            </div>
            <div className={styles.stepCard}>
              <div className={styles.stepNumber}>2</div>
              <h4>Match Up</h4>
              <p>Player 1 sets skill requirements, Player 2 joins compatible matches</p>
            </div>
            <div className={styles.stepCard}>
              <div className={styles.stepNumber}>3</div>
              <h4>Battle!</h4>
              <p>Both players pay 1 credit, meet at the venue, and compete</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default BookingPage;