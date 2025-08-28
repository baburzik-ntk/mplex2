// frontend/src/pages/AdminPage/AdminPage.tsx - Complete with All Typography & UX Improvements
import React, { useState, useEffect } from 'react';
import { PageType } from '../../types';
import styles from './AdminPage.module.css';

interface AdminPageProps {
  setCurrentPage: (page: PageType) => void;
}

interface User {
  id: string;
  username: string;
  email: string;
  role: string;
  credits: number;
  rating: number;
  wins: number;
  losses: number;
}

interface ClassSession {
  id: string;
  classType: 'foundations' | 'advanced';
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
  description?: string;
}

interface AdminEnrollment {
  id: string;
  sessionId: string;
  userId: string;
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
    price: number;
  };
}

interface ClassFormData {
  classType: 'foundations' | 'advanced';
  title: string;
  startDate: string;
  endDate: string;
  dayOfWeek: 'monday' | 'tuesday' | 'Wednesday' | 'thursday' | 'friday' | 'saturday' | 'sunday';
  timeStart: string;
  timeEnd: string;
  maxStudents: number;
  price: number;
  description: string;
}

const AdminPage: React.FC<AdminPageProps> = ({ setCurrentPage }) => {
  // Main state
  const [isLoading, setIsLoading] = useState(true);
  const [isAdmin, setIsAdmin] = useState(false);
  const [activeTab, setActiveTab] = useState('users');
  const [message, setMessage] = useState('');
  const [messageType, setMessageType] = useState<'success' | 'error'>('success');
  
  // User management state
  const [users, setUsers] = useState<User[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [loadingUsers, setLoadingUsers] = useState(false);
  
  // Classes management state
  const [classSessions, setClassSessions] = useState<ClassSession[]>([]);
  const [loadingClasses, setLoadingClasses] = useState(false);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [editingSession, setEditingSession] = useState<ClassSession | null>(null);
  const [formData, setFormData] = useState<ClassFormData>({
    classType: 'foundations',
    title: '',
    startDate: '',
    endDate: '',
    dayOfWeek: 'monday',
    timeStart: '16:00',
    timeEnd: '18:00',
    maxStudents: 8,
    price: 199.00,
    description: ''
  });

  // Enrollment management state
  const [enrollments, setEnrollments] = useState<AdminEnrollment[]>([]);
  const [loadingEnrollments, setLoadingEnrollments] = useState(false);
  const [enrollmentSearchTerm, setEnrollmentSearchTerm] = useState('');
  const [selectedEnrollment, setSelectedEnrollment] = useState<AdminEnrollment | null>(null);
  const [showEnrollmentModal, setShowEnrollmentModal] = useState(false);
  const [enrollmentFilter, setEnrollmentFilter] = useState<'all' | 'pending' | 'paid' | 'refunded'>('all');

  const getAuthToken = () => localStorage.getItem('authToken');

  const showMessage = (msg: string, type: 'success' | 'error') => {
    setMessage(msg);
    setMessageType(type);
    setTimeout(() => setMessage(''), 5000);
  };

  // Check admin access
  const checkAdminAccess = async () => {
    try {
      const token = getAuthToken();
      if (!token) {
        setIsAdmin(false);
        setIsLoading(false);
        return;
      }

      const response = await fetch(`${process.env.REACT_APP_API_URL}/auth/profile`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      if (response.ok) {
        const data = await response.json();
        if (data.role === 'admin') {
          setIsAdmin(true);
        } else {
          setIsAdmin(false);
        }
      } else {
        setIsAdmin(false);
      }
    } catch (error) {
      console.error('Error checking admin access:', error);
      setIsAdmin(false);
    } finally {
      setIsLoading(false);
    }
  };

  // Format time for display
  const formatTimeForDisplay = (time24: string): string => {
    if (!time24) return '';
    const [hours, minutes] = time24.split(':');
    const hour = parseInt(hours);
    const ampm = hour >= 12 ? 'PM' : 'AM';
    const hour12 = hour % 12 || 12;
    return `${hour12}:${minutes} ${ampm}`;
  };

  const formatTimeRange = (timeStart: string, timeEnd: string): string => {
    return `${formatTimeForDisplay(timeStart)} - ${formatTimeForDisplay(timeEnd)}`;
  };

  // Day options for dropdown
  const dayOptions = [
    { value: 'monday', label: 'Monday' },
    { value: 'tuesday', label: 'Tuesday' },
    { value: 'Wednesday', label: 'Wednesday' },
    { value: 'thursday', label: 'Thursday' },
    { value: 'friday', label: 'Friday' },
    { value: 'saturday', label: 'Saturday' },
    { value: 'sunday', label: 'Sunday' }
  ];

  // User management functions
  const fetchUsers = async () => {
    setLoadingUsers(true);
    try {
      const token = getAuthToken();
      if (!token) {
        showMessage('Authentication required', 'error');
        return;
      }

      const url = searchTerm 
        ? `${process.env.REACT_APP_API_URL}/admin/users?search=${encodeURIComponent(searchTerm)}`
        : `${process.env.REACT_APP_API_URL}/admin/users`;

      const response = await fetch(url, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      if (response.ok) {
        const data = await response.json();
        setUsers(data.users || []);
      } else {
        const errorData = await response.json();
        showMessage(errorData.error || 'Failed to fetch users', 'error');
      }
    } catch (error) {
      console.error('Error fetching users:', error);
      showMessage('Failed to fetch users', 'error');
    } finally {
      setLoadingUsers(false);
    }
  };

  // Class management functions
  const fetchClassSessions = async () => {
    setLoadingClasses(true);
    try {
      const token = getAuthToken();
      if (!token) {
        showMessage('Authentication required', 'error');
        return;
      }

      const response = await fetch(`${process.env.REACT_APP_API_URL}/admin/classes`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      if (response.ok) {
        const data = await response.json();
        const sessions = (data.sessions || []).map((session: any) => ({
          ...session,
          price: session.price / 100 // Convert from cents to dollars
        }));
        setClassSessions(sessions);
      } else {
        const errorData = await response.json();
        showMessage(errorData.error || 'Failed to fetch class sessions', 'error');
      }
    } catch (error) {
      console.error('Error fetching class sessions:', error);
      showMessage('Failed to fetch class sessions', 'error');
    } finally {
      setLoadingClasses(false);
    }
  };

  const handleCreateSession = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const token = getAuthToken();
      if (!token) {
        showMessage('Authentication required', 'error');
        return;
      }

      const sessionData = {
        ...formData,
        price: Math.round(formData.price * 100) // Convert to cents
      };

      const url = editingSession 
        ? `${process.env.REACT_APP_API_URL}/admin/classes/${editingSession.id}`
        : `${process.env.REACT_APP_API_URL}/admin/classes`;

      const method = editingSession ? 'PUT' : 'POST';

      const response = await fetch(url, {
        method,
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(sessionData)
      });

      if (response.ok) {
        showMessage(
          editingSession ? 'Class session updated successfully' : 'Class session created successfully', 
          'success'
        );
        setShowCreateForm(false);
        setEditingSession(null);
        resetForm();
        fetchClassSessions();
      } else {
        const errorData = await response.json();
        showMessage(errorData.error || 'Failed to save class session', 'error');
      }
    } catch (error) {
      console.error('Error saving class session:', error);
      showMessage('Failed to save class session', 'error');
    }
  };

  const handleDeleteSession = async (sessionId: string) => {
    if (!window.confirm('Are you sure you want to delete this class session?')) {
      return;
    }

    try {
      const token = getAuthToken();
      if (!token) {
        showMessage('Authentication required', 'error');
        return;
      }

      const response = await fetch(`${process.env.REACT_APP_API_URL}/admin/classes/${sessionId}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      if (response.ok) {
        showMessage('Class session deleted successfully', 'success');
        fetchClassSessions();
      } else {
        const errorData = await response.json();
        showMessage(errorData.error || 'Failed to delete class session', 'error');
      }
    } catch (error) {
      console.error('Error deleting class session:', error);
      showMessage('Failed to delete class session', 'error');
    }
  };

  const startEditSession = (session: ClassSession) => {
    let timeStart = session.timeStart || '16:00';
    let timeEnd = session.timeEnd || '18:00';

    if (!session.timeStart && session.timeSlot) {
      const timeSlot = session.timeSlot;
      const timeMatch = timeSlot.match(/(\d{1,2}):(\d{2})\s*(AM|PM)\s*-\s*(\d{1,2}):(\d{2})\s*(AM|PM)/i);
      if (timeMatch) {
        const [, startHour, startMin, startAmPm, endHour, endMin, endAmPm] = timeMatch;
        
        let start24Hour = parseInt(startHour);
        let end24Hour = parseInt(endHour);
        
        if (startAmPm.toLowerCase() === 'pm' && start24Hour !== 12) start24Hour += 12;
        if (startAmPm.toLowerCase() === 'am' && start24Hour === 12) start24Hour = 0;
        if (endAmPm.toLowerCase() === 'pm' && end24Hour !== 12) end24Hour += 12;
        if (endAmPm.toLowerCase() === 'am' && end24Hour === 12) end24Hour = 0;
        
        timeStart = `${start24Hour.toString().padStart(2, '0')}:${startMin}`;
        timeEnd = `${end24Hour.toString().padStart(2, '0')}:${endMin}`;
      }
    }
    
    setFormData({
      classType: session.classType,
      title: session.title,
      startDate: session.startDate,
      endDate: session.endDate,
      dayOfWeek: session.dayOfWeek,
      timeStart,
      timeEnd,
      maxStudents: session.maxStudents,
      price: session.price,
      description: session.description || ''
    });
    setEditingSession(session);
    setShowCreateForm(true);
  };

  const resetForm = () => {
    setFormData({
      classType: 'foundations',
      title: '',
      startDate: '',
      endDate: '',
      dayOfWeek: 'monday',
      timeStart: '16:00',
      timeEnd: '18:00',
      maxStudents: 8,
      price: 199.00,
      description: ''
    });
  };

  // Enrollment management functions
  const fetchEnrollments = async () => {
    setLoadingEnrollments(true);
    try {
      const token = getAuthToken();
      if (!token) {
        showMessage('Authentication required', 'error');
        return;
      }

      const response = await fetch(`${process.env.REACT_APP_API_URL}/admin/enrollments`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      if (response.ok) {
        const data = await response.json();
        setEnrollments(data.enrollments || []);
        console.log('📚 Fetched enrollments:', data.enrollments?.length || 0);
      } else {
        const errorData = await response.json();
        showMessage(errorData.error || 'Failed to fetch enrollments', 'error');
      }
    } catch (error) {
      console.error('Error fetching enrollments:', error);
      showMessage('Failed to fetch enrollments', 'error');
    } finally {
      setLoadingEnrollments(false);
    }
  };

  const handleDeleteEnrollment = async (enrollmentId: string) => {
    if (!window.confirm('Are you sure you want to delete this enrollment? This action cannot be undone.')) {
      return;
    }

    try {
      const token = getAuthToken();
      if (!token) {
        showMessage('Authentication required', 'error');
        return;
      }

      const response = await fetch(`${process.env.REACT_APP_API_URL}/admin/enrollments/${enrollmentId}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      if (response.ok) {
        showMessage('Enrollment deleted successfully', 'success');
        fetchEnrollments();
      } else {
        const errorData = await response.json();
        showMessage(errorData.error || 'Failed to delete enrollment', 'error');
      }
    } catch (error) {
      console.error('Error deleting enrollment:', error);
      showMessage('Failed to delete enrollment', 'error');
    }
  };

  const handleUpdateEnrollment = async (updatedData: Partial<AdminEnrollment>) => {
    if (!selectedEnrollment) return;

    try {
      const token = getAuthToken();
      if (!token) {
        showMessage('Authentication required', 'error');
        return;
      }

      const response = await fetch(`${process.env.REACT_APP_API_URL}/admin/enrollments/${selectedEnrollment.id}`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(updatedData)
      });

      if (response.ok) {
        showMessage('Enrollment updated successfully', 'success');
        setShowEnrollmentModal(false);
        setSelectedEnrollment(null);
        fetchEnrollments();
      } else {
        const errorData = await response.json();
        showMessage(errorData.error || 'Failed to update enrollment', 'error');
      }
    } catch (error) {
      console.error('Error updating enrollment:', error);
      showMessage('Failed to update enrollment', 'error');
    }
  };

  // Filter enrollments
  const filteredEnrollments = enrollments.filter(enrollment => {
    const matchesSearch = enrollmentSearchTerm === '' || 
      enrollment.studentName.toLowerCase().includes(enrollmentSearchTerm.toLowerCase()) ||
      enrollment.studentDateOfBirth.includes(enrollmentSearchTerm) ||
      enrollment.parentEmail.toLowerCase().includes(enrollmentSearchTerm.toLowerCase()) ||
      enrollment.sessionDetails?.title.toLowerCase().includes(enrollmentSearchTerm.toLowerCase());
    
    const matchesFilter = enrollmentFilter === 'all' || enrollment.paymentStatus === enrollmentFilter;
    
    return matchesSearch && matchesFilter;
  });

  // Format date for display
  const formatDate = (dateString: string): string => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });
  };

  // Fetch data when tab changes
  useEffect(() => {
    if (activeTab === 'users') {
      fetchUsers();
    } else if (activeTab === 'classes') {
      fetchClassSessions();
    } else if (activeTab === 'enrollments') {
      fetchEnrollments();
    }
  }, [activeTab]);

  // Check admin access on mount
  useEffect(() => {
    checkAdminAccess();
  }, []);

  // Loading state
  if (isLoading) {
    return (
      <div className={styles.loadingContainer}>
        <div className={styles.spinner}></div>
        <p>Checking admin access...</p>
      </div>
    );
  }

  // Access denied
  if (!isAdmin) {
    return (
      <div className={styles.accessDenied}>
        <h1>Access Denied</h1>
        <p>You do not have permission to access this page.</p>
        <p>Admin privileges are required.</p>
        <button onClick={() => setCurrentPage('landing')} className={styles.backButton}>
          Back to Home
        </button>
      </div>
    );
  }

  return (
    <div className={styles.adminPage}>
      <div className={styles.container}>
        <h1 className={styles.pageTitle}>Admin Dashboard</h1>

        {/* Message Display */}
        {message && (
          <div className={`${styles.message} ${styles[messageType]}`}>
            {message}
          </div>
        )}

        {/* Tab Navigation */}
        <div className={styles.tabNav}>
          <button
            className={`${styles.tabButton} ${activeTab === 'users' ? styles.activeTab : ''}`}
            onClick={() => setActiveTab('users')}
          >
            Users ({users.length})
          </button>
          <button
            className={`${styles.tabButton} ${activeTab === 'classes' ? styles.activeTab : ''}`}
            onClick={() => setActiveTab('classes')}
          >
            Classes ({classSessions.length})
          </button>
          <button
            className={`${styles.tabButton} ${activeTab === 'enrollments' ? styles.activeTab : ''}`}
            onClick={() => setActiveTab('enrollments')}
          >
            Enrollments ({enrollments.length})
          </button>
          <button
            className={`${styles.tabButton} ${activeTab === 'bookings' ? styles.activeTab : ''}`}
            onClick={() => setActiveTab('bookings')}
          >
            Bookings
          </button>
        </div>

        {/* IMPROVED USERS TAB */}
        {activeTab === 'users' && (
          <div className={styles.usersSection}>
            <div className={styles.sectionHeader}>
              <h2>User Management</h2>
              <button onClick={fetchUsers} className={styles.primaryButton}>
                Refresh Users
              </button>
            </div>

            <div className={styles.searchBar}>
              <input
                type="text"
                placeholder="Search users by username or email..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className={styles.searchInput}
              />
              <button onClick={fetchUsers} className={styles.searchButton}>
                Search
              </button>
            </div>

            {loadingUsers ? (
              <div className={styles.loadingContainer}>
                <div className={styles.spinner}></div>
                <p>Loading users...</p>
              </div>
            ) : (
              <div className={styles.usersTable}>
                <div className={styles.tableHeader}>
                  <div>User Information</div>
                  <div>Statistics</div>
                  <div>Role & Credits</div>
                  <div>Battle Record</div>
                  <div>Actions</div>
                </div>
                
                {users.map(user => (
                  <div key={user.id} className={styles.tableRow}>
                    {/* User Information */}
                    <div className={styles.userInfo}>
                      <div className={styles.userName}>{user.username}</div>
                      <div className={styles.userEmail}>{user.email}</div>
                    </div>
                    
                    {/* Statistics */}
                    <div className={styles.userStats}>
                      <div className={styles.statItem}>
                        <span className={styles.statLabel}>Rating</span>
                        <span className={styles.statValue}>{user.rating}</span>
                      </div>
                    </div>
                    
                    {/* Role & Credits */}
                    <div className={styles.roleCredits}>
                      <div className={`${styles.roleBadge} ${styles[user.role]}`}>
                        {user.role}
                      </div>
                      <div className={styles.creditsDisplay}>
                        {user.credits} credits
                      </div>
                    </div>
                    
                    {/* Battle Record */}
                    <div className={styles.battleRecord}>
                      <div className={styles.winLoss}>
                        <span className={styles.wins}>{user.wins}W</span>
                        <span className={styles.losses}>{user.losses}L</span>
                      </div>
                      <div className={styles.winRate}>
                        {user.wins + user.losses > 0 
                          ? Math.round((user.wins / (user.wins + user.losses)) * 100)
                          : 0}% win rate
                      </div>
                    </div>
                    
                    {/* Actions */}
                    <div className={styles.userActions}>
                      <button className={styles.viewButton}>
                        View Profile
                      </button>
                      <button className={styles.editButton}>
                        Edit User
                      </button>
                    </div>
                  </div>
                ))}
                
                {users.length === 0 && (
                  <div className={styles.noResults}>
                    {searchTerm ? 'No users match your search criteria' : 'No users found'}
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {/* IMPROVED CLASSES TAB */}
        {activeTab === 'classes' && (
          <div className={styles.classesSection}>
            <div className={styles.sectionHeader}>
              <h2>Class Sessions</h2>
              <button 
                className={styles.primaryButton}
                onClick={() => setShowCreateForm(true)}
              >
                Create New Session
              </button>
            </div>

            {/* Create/Edit Form */}
            {showCreateForm && (
              <div className={styles.formOverlay}>
                <div className={styles.formModal}>
                  <h3>{editingSession ? 'Edit Class Session' : 'Create New Class Session'}</h3>
                  <form onSubmit={handleCreateSession} className={styles.form}>
                    <div className={styles.formGrid}>
                      <div className={styles.formGroup}>
                        <label>Class Type *</label>
                        <select
                          value={formData.classType}
                          onChange={(e) => setFormData({...formData, classType: e.target.value as 'foundations' | 'advanced'})}
                          required
                        >
                          <option value="foundations">Foundations</option>
                          <option value="advanced">Advanced</option>
                        </select>
                      </div>
                      
                      <div className={styles.formGroup}>
                        <label>Title *</label>
                        <input
                          type="text"
                          value={formData.title}
                          onChange={(e) => setFormData({...formData, title: e.target.value})}
                          required
                        />
                      </div>
                      
                      <div className={styles.formGroup}>
                        <label>Start Date *</label>
                        <input
                          type="date"
                          value={formData.startDate}
                          onChange={(e) => setFormData({...formData, startDate: e.target.value})}
                          required
                        />
                      </div>
                      
                      <div className={styles.formGroup}>
                        <label>End Date *</label>
                        <input
                          type="date"
                          value={formData.endDate}
                          onChange={(e) => setFormData({...formData, endDate: e.target.value})}
                          required
                        />
                      </div>
                      
                      <div className={styles.formGroup}>
                        <label>Day of Week *</label>
                        <select
                          value={formData.dayOfWeek}
                          onChange={(e) => setFormData({...formData, dayOfWeek: e.target.value as any})}
                          required
                        >
                          {dayOptions.map(day => (
                            <option key={day.value} value={day.value}>{day.label}</option>
                          ))}
                        </select>
                      </div>
                      
                      <div className={styles.formGroup}>
                        <label>Start Time *</label>
                        <input
                          type="time"
                          value={formData.timeStart}
                          onChange={(e) => setFormData({...formData, timeStart: e.target.value})}
                          required
                        />
                      </div>
                      
                      <div className={styles.formGroup}>
                        <label>End Time *</label>
                        <input
                          type="time"
                          value={formData.timeEnd}
                          onChange={(e) => setFormData({...formData, timeEnd: e.target.value})}
                          required
                        />
                      </div>
                      
                      <div className={styles.formGroup}>
                        <label>Max Students *</label>
                        <input
                          type="number"
                          min="1"
                          max="20"
                          value={formData.maxStudents}
                          onChange={(e) => setFormData({...formData, maxStudents: parseInt(e.target.value)})}
                          required
                        />
                      </div>
                      
                      <div className={styles.formGroup}>
                        <label>Price (USD) *</label>
                        <input
                          type="number"
                          min="0"
                          step="0.01"
                          value={formData.price}
                          onChange={(e) => setFormData({...formData, price: parseFloat(e.target.value)})}
                          required
                        />
                      </div>
                      
                      <div className={`${styles.formGroup} ${styles.fullWidth}`}>
                        <label>Description</label>
                        <textarea
                          value={formData.description}
                          onChange={(e) => setFormData({...formData, description: e.target.value})}
                          rows={3}
                        />
                      </div>
                    </div>
                    
                    <div className={styles.formActions}>
                      <button type="button" className={styles.secondaryButton} onClick={() => {
                        setShowCreateForm(false);
                        setEditingSession(null);
                        resetForm();
                      }}>
                        Cancel
                      </button>
                      <button type="submit" className={styles.primaryButton}>
                        {editingSession ? 'Update Session' : 'Create Session'}
                      </button>
                    </div>
                  </form>
                </div>
              </div>
            )}

            {loadingClasses ? (
              <div className={styles.loadingContainer}>
                <div className={styles.spinner}></div>
                <p>Loading class sessions...</p>
              </div>
            ) : (
              <div className={styles.classesTable}>
                <div className={styles.tableHeader}>
                  <div>Class Information</div>
                  <div>Schedule</div>
                  <div>Enrollment</div>
                  <div>Status & Price</div>
                  <div>Actions</div>
                </div>
                
                {classSessions.map(session => (
                  <div key={session.id} className={styles.tableRow}>
                    {/* Class Information */}
                    <div className={styles.classInfo}>
                      <div className={styles.className}>{session.title}</div>
                      <div className={styles.classType}>
                        <span className={`${styles.typeBadge} ${styles[session.classType]}`}>
                          {session.classType}
                        </span>
                      </div>
                      {session.description && (
                        <div className={styles.classDescription}>
                          {session.description.substring(0, 80)}
                          {session.description.length > 80 && '...'}
                        </div>
                      )}
                    </div>
                    
                    {/* Schedule */}
                    <div className={styles.scheduleInfo}>
                      <div className={styles.dayTime}>
                        <span className={styles.dayOfWeek}>
                          {dayOptions.find(d => d.value === session.dayOfWeek)?.label}s
                        </span>
                        <span className={styles.timeRange}>
                          {session.timeStart && session.timeEnd 
                            ? formatTimeRange(session.timeStart, session.timeEnd)
                            : session.timeSlot || 'Time TBD'
                          }
                        </span>
                      </div>
                      <div className={styles.duration}>
                        {formatDate(session.startDate)} - {formatDate(session.endDate)}
                      </div>
                    </div>
                    
                    {/* Enrollment */}
                    <div className={styles.enrollmentInfo}>
                      <div className={styles.enrollmentCount}>
                        <span className={styles.enrolled}>{session.currentEnrollments}</span>
                        <span className={styles.separator}>/</span>
                        <span className={styles.maxStudents}>{session.maxStudents}</span>
                      </div>
                      <div className={styles.enrollmentBar}>
                        <div 
                          className={styles.enrollmentProgress}
                          style={{ 
                            width: `${Math.min((session.currentEnrollments / session.maxStudents) * 100, 100)}%` 
                          }}
                        />
                      </div>
                      <div className={styles.spotsRemaining}>
                        {session.maxStudents - session.currentEnrollments} spots remaining
                      </div>
                    </div>
                    
                    {/* Status & Price */}
                    <div className={styles.statusPrice}>
                      <div className={`${styles.statusBadge} ${styles[session.status]}`}>
                        {session.status}
                      </div>
                      <div className={styles.price}>
                        ${session.price.toFixed(2)}
                      </div>
                    </div>
                    
                    {/* Actions */}
                    <div className={styles.classActions}>
                      <button 
                        className={styles.editButton}
                        onClick={() => startEditSession(session)}
                      >
                        Edit
                      </button>
                      <button 
                        className={styles.deleteButton}
                        onClick={() => handleDeleteSession(session.id)}
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                ))}
                
                {classSessions.length === 0 && (
                  <div className={styles.noResults}>
                    No class sessions found. Create your first session!
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {/* IMPROVED ENROLLMENTS TAB */}
        {activeTab === 'enrollments' && (
          <div className={styles.enrollmentsSection}>
            <div className={styles.sectionHeader}>
              <h2>Class Enrollments</h2>
              <button 
                className={styles.primaryButton}
                onClick={fetchEnrollments}
                disabled={loadingEnrollments}
              >
                {loadingEnrollments ? 'Refreshing...' : 'Refresh'}
              </button>
            </div>

            {/* Search and Filter Controls */}
            <div className={styles.searchBar}>
              <input
                type="text"
                placeholder="Search by student name, email, or class..."
                value={enrollmentSearchTerm}
                onChange={(e) => setEnrollmentSearchTerm(e.target.value)}
                className={styles.searchInput}
              />
            </div>
            
            <div className={styles.filterButtons}>
              <button 
                className={`${styles.filterButton} ${enrollmentFilter === 'all' ? styles.active : ''}`}
                onClick={() => setEnrollmentFilter('all')}
              >
                All ({enrollments.length})
              </button>
              <button 
                className={`${styles.filterButton} ${enrollmentFilter === 'pending' ? styles.active : ''}`}
                onClick={() => setEnrollmentFilter('pending')}
              >
                Pending ({enrollments.filter(e => e.paymentStatus === 'pending').length})
              </button>
              <button 
                className={`${styles.filterButton} ${enrollmentFilter === 'paid' ? styles.active : ''}`}
                onClick={() => setEnrollmentFilter('paid')}
              >
                Paid ({enrollments.filter(e => e.paymentStatus === 'paid').length})
              </button>
              <button 
                className={`${styles.filterButton} ${enrollmentFilter === 'refunded' ? styles.active : ''}`}
                onClick={() => setEnrollmentFilter('refunded')}
              >
                Refunded ({enrollments.filter(e => e.paymentStatus === 'refunded').length})
              </button>
            </div>

            {/* Results Summary */}
            <div className={styles.resultsSummary}>
              Showing {filteredEnrollments.length} of {enrollments.length} enrollments
              {enrollmentSearchTerm && (
                <span> matching "{enrollmentSearchTerm}"</span>
              )}
              {enrollmentFilter !== 'all' && (
                <span> with {enrollmentFilter} status</span>
              )}
            </div>

            {/* IMPROVED ENROLLMENTS TABLE */}
            {loadingEnrollments ? (
              <div className={styles.enrollmentsLoading}>
                <div className={styles.spinner}></div>
                <p>Loading enrollments...</p>
              </div>
            ) : (
              <div className={styles.enrollmentsTable}>
                <div className={styles.tableHeader}>
                  <div>Student Information</div>
                  <div>Session Details</div>
                  <div>Payment Status</div>
                  <div>Enrollment Status</div>
                  <div>Enrollment Date</div>
                  <div>Actions</div>
                </div>
                
                {filteredEnrollments.map(enrollment => (
                  <div key={enrollment.id} className={styles.tableRow}>
                    {/* Student Information */}
                    <div className={styles.enrollmentInfo}>
                      <div className={styles.studentName}>{enrollment.studentName}</div>
                      <div className={styles.parentInfo}>
                        <div className={styles.parentEmail}>{enrollment.parentEmail}</div>
                        <div className={styles.parentPhone}>{enrollment.parentPhone}</div>
                      </div>
                    </div>
                    
                    {/* Session Information */}
                    <div className={styles.sessionInfo}>
                      <div className={styles.sessionTitle}>
                        {enrollment.sessionDetails?.title || 'Unknown Class'}
                      </div>
                      <div className={styles.sessionDetails}>
                        {enrollment.sessionDetails?.classType} • {enrollment.sessionDetails?.dayOfWeek}s
                        <br />
                        {enrollment.sessionDetails?.timeStart && enrollment.sessionDetails?.timeEnd && (
                          formatTimeRange(enrollment.sessionDetails.timeStart, enrollment.sessionDetails.timeEnd)
                        )}
                      </div>
                    </div>
                    
                    {/* Payment Status */}
                    <div className={`${styles.paymentStatusBadge} ${styles[enrollment.paymentStatus]}`}>
                      {enrollment.paymentStatus}
                    </div>
                    
                    {/* Enrollment Status */}
                    <div className={`${styles.enrollmentStatusBadge} ${styles[enrollment.status]}`}>
                      {enrollment.status}
                    </div>
                    
                    {/* Enrollment Date */}
                    <div className={styles.enrollmentDate}>
                      {formatDate(enrollment.enrollmentDate)}
                    </div>
                    
                    {/* Actions */}
                    <div className={styles.enrollmentActions}>
                      <button 
                        className={styles.viewButton}
                        onClick={() => {
                          setSelectedEnrollment(enrollment);
                          setShowEnrollmentModal(true);
                        }}
                      >
                        View
                      </button>
                      <button 
                        className={styles.editEnrollmentButton}
                        onClick={() => {
                          setSelectedEnrollment(enrollment);
                          setShowEnrollmentModal(true);
                        }}
                      >
                        Edit
                      </button>
                    </div>
                  </div>
                ))}
                
                {filteredEnrollments.length === 0 && (
                  <div className={styles.noEnrollments}>
                    {enrollmentSearchTerm ? 'No enrollments match your search criteria' : 'No enrollments found'}
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {/* Bookings Tab */}
        {activeTab === 'bookings' && (
          <div className={styles.bookingsSection}>
            <div className={styles.sectionHeader}>
              <h2>Bookings Management</h2>
              <button className={styles.primaryButton}>
                Create Booking
              </button>
            </div>
            <div className={styles.comingSoon}>
              <h3>Coming Soon</h3>
              <p>Bookings management functionality will be available in the next update.</p>
            </div>
          </div>
        )}

        {/* Enrollment Edit Modal */}
        {showEnrollmentModal && selectedEnrollment && (
          <div className={styles.formOverlay}>
            <div className={styles.formModal} style={{ maxWidth: '600px' }}>
              <h3>Edit Enrollment</h3>
              <form onSubmit={(e) => {
                e.preventDefault();
                const formData = new FormData(e.target as HTMLFormElement);
                const updatedData = {
                  studentName: formData.get('studentName') as string,
                  studentDateOfBirth: formData.get('studentDateOfBirth') as string,
                  studentGender: formData.get('studentGender') as string,
                  schoolName: formData.get('schoolName') as string,
                  gradeLevel: formData.get('gradeLevel') as string,
                  parentEmail: formData.get('parentEmail') as string,
                  parentPhone: formData.get('parentPhone') as string,
                  emergencyContact: formData.get('emergencyContact') as string,
                  paymentStatus: formData.get('paymentStatus') as 'pending' | 'paid' | 'refunded',
                  status: formData.get('status') as 'pending' | 'enrolled' | 'withdrawn' | 'completed',
                };
                handleUpdateEnrollment(updatedData);
              }} className={styles.form}>
                
                <div className={styles.formGrid}>
                  <div className={styles.formGroup}>
                    <label>Student Name *</label>
                    <input
                      type="text"
                      name="studentName"
                      defaultValue={selectedEnrollment.studentName}
                      required
                    />
                  </div>
                  
                  <div className={styles.formGroup}>
                    <label>Date of Birth *</label>
                    <input
                      type="date"
                      name="studentDateOfBirth"
                      defaultValue={selectedEnrollment.studentDateOfBirth}
                      required
                    />
                  </div>
                  
                  <div className={styles.formGroup}>
                    <label>Gender</label>
                    <select name="studentGender" defaultValue={selectedEnrollment.studentGender}>
                      <option value="male">Male</option>
                      <option value="female">Female</option>
                      <option value="other">Other</option>
                      <option value="prefer-not-to-say">Prefer not to say</option>
                    </select>
                  </div>
                  
                  <div className={styles.formGroup}>
                    <label>School</label>
                    <input
                      type="text"
                      name="schoolName"
                      defaultValue={selectedEnrollment.schoolName}
                    />
                  </div>
                  
                  <div className={styles.formGroup}>
                    <label>Grade Level</label>
                    <input
                      type="text"
                      name="gradeLevel"
                      defaultValue={selectedEnrollment.gradeLevel}
                    />
                  </div>
                  
                  <div className={styles.formGroup}>
                    <label>Parent Email *</label>
                    <input
                      type="email"
                      name="parentEmail"
                      defaultValue={selectedEnrollment.parentEmail}
                      required
                    />
                  </div>
                  
                  <div className={styles.formGroup}>
                    <label>Parent Phone *</label>
                    <input
                      type="tel"
                      name="parentPhone"
                      defaultValue={selectedEnrollment.parentPhone}
                      required
                    />
                  </div>
                  
                  <div className={styles.formGroup}>
                    <label>Emergency Contact</label>
                    <input
                      type="text"
                      name="emergencyContact"
                      defaultValue={selectedEnrollment.emergencyContact}
                    />
                  </div>
                  
                  <div className={styles.formGroup}>
                    <label>Payment Status *</label>
                    <select name="paymentStatus" defaultValue={selectedEnrollment.paymentStatus} required>
                      <option value="pending">Pending</option>
                      <option value="paid">Paid</option>
                      <option value="refunded">Refunded</option>
                    </select>
                  </div>
                  
                  <div className={styles.formGroup}>
                    <label>Enrollment Status *</label>
                    <select name="status" defaultValue={selectedEnrollment.status} required>
                      <option value="pending">Pending</option>
                      <option value="enrolled">Enrolled</option>
                      <option value="withdrawn">Withdrawn</option>
                      <option value="completed">Completed</option>
                    </select>
                  </div>
                </div>
                
                <div className={styles.formActions}>
                  <button type="button" className={styles.secondaryButton} onClick={() => {
                    setShowEnrollmentModal(false);
                    setSelectedEnrollment(null);
                  }}>
                    Cancel
                  </button>
                  <button type="submit" className={styles.primaryButton}>
                    Update Enrollment
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminPage;