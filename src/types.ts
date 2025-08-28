// frontend/src/types.ts - Updated with class registration types and new time fields

export type PageType =
  | "admin"
  | "landing"
  | "auth"
  | "academy"
  | "dashboard"
  | "tournaments"
  | "regular-season"
  | "profile"
  | "regular-season-info"
  | "friday-tournaments-info"
  | "casual-play-info"
  | "safety-waiver-terms"
  | "how-to-play"
  | "booking"
  | "settings"
  | "class-selection"
  | "class-registration"
  | "class-payment"
  | "my-enrollments"
  | "leaderboard";

export type DivisionType = "recruit" | "cadet" | "acolyte" | "commander";

export type ExperienceLevel =
  | "beginner"
  | "intermediate"
  | "advanced"
  | "expert";

export type UserRole = "user" | "admin";

// Class Registration Types - UPDATED
export type ClassType = "foundations" | "advanced" | "engineering";

// Updated to include all days of the week
export type ClassDayOfWeek =
  | "monday"
  | "tuesday"
  | "Wednesday"
  | "thursday"
  | "friday"
  | "saturday"
  | "sunday";

// Updated ClassSession interface with new time fields
export interface ClassSession {
  id: string;
  classType: ClassType;
  title: string;
  startDate: string; // '2024-09-02'
  endDate: string; // '2024-11-04'
  dayOfWeek: ClassDayOfWeek;

  // New time fields (24-hour format)
  timeStart?: string; // '16:00' - optional for backward compatibility
  timeEnd?: string; // '18:00' - optional for backward compatibility

  // Legacy time field (for backward compatibility)
  timeSlot?: string; // '4:00 PM - 6:00 PM' or '10:00-12:00'

  maxStudents: number; // 8
  currentEnrollments: number;
  price: number; // 19900 (cents)
  status: "open" | "full" | "completed" | "cancelled";
  instructorId?: string;
  description?: string;

  // Frontend-added fields for display
  availabilityStatus?: "available" | "almostFull" | "full";
  spotsRemaining?: number;
  createdAt?: string;
  updatedAt?: string;
}

export interface ClassEnrollment {
  id: string;
  userId: string;
  sessionId: string;
  studentName: string;
  parentEmail: string;
  parentPhone: string;
  emergencyContact: string;
  emergencyPhone: string;
  medicalNotes?: string;
  enrollmentDate: string;
  paymentStatus: "pending" | "paid" | "refunded";
  status: "pending" | "enrolled" | "withdrawn" | "completed";
  session?: ClassSession; // Optional session details
}

export interface StudentInfo {
  studentName: string;
  parentEmail: string;
  parentPhone: string;
  emergencyContact: string;
  emergencyPhone: string;
  medicalNotes?: string;
}

// Comprehensive registration form data (for the full 6-step form)
export interface RegistrationFormData {
  // Student Information
  studentFirstName: string;
  studentLastName: string;
  studentName: string; // Auto-generated
  studentDateOfBirth: string;
  studentGender: "male" | "female" | "other" | "prefer-not-to-say" | "";
  schoolName: string;
  gradeLevel: string;

  // Parent/Guardian Information
  parentFirstName: string;
  parentLastName: string;
  parentRelationship: "mother" | "father" | "guardian" | "other" | "";
  parentPhone: string;
  parentEmail: string;
  parentAddress: string;
  parentCity: string;
  parentState: string;
  parentZipCode: string;

  // Emergency Contact
  emergencyContactName: string;
  emergencyContactRelationship: string;
  emergencyContactPhone: string;
  emergencyContactPhone2: string;
  emergencyContact: string; // Auto-generated
  emergencyPhone: string; // Auto-generated

  // Medical Information
  medicalConditions: string;
  medications: string;
  allergies: string;
  dietaryRestrictions: string;
  accessibilityNeeds: string;
  medicalNotes: string; // Auto-generated summary

  // Permissions & Authorizations
  photoRelease: boolean;
  pickupAuthorization: string[];
  walkAlonePermission: boolean;
  fieldTripConsent: boolean;
  photographyConsent: boolean;
  emailCommunicationConsent: boolean;

  // Legal Waivers (ALL REQUIRED)
  liabilityWaiver: boolean;
  medicalTreatmentConsent: boolean;
  privacyPolicyConsent: boolean;
  codeOfConductAgreement: boolean;

  // COPPA Compliance (Under 13)
  parentalConsent: boolean;
  dataCollectionConsent: boolean;

  // Financial
  scholarshipRequest: boolean;
  financialAidReason: string;
}

// Used for registration/login forms - UPDATED with optional id
export interface UserData {
  id?: string; // Add optional id field for JWT token support
  username: string;
  email: string;
  password?: string; // Make optional for instances without password
  ageDivision?: DivisionType | ""; // Make optional
  experience?: ExperienceLevel; // Make optional
  waiver?: boolean; // Make optional
  role?: UserRole;
}

// Complete user profile from backend
export interface UserProfile {
  id: string;
  username: string;
  email: string;

  // Basic info
  ageDivision: DivisionType;
  experience: ExperienceLevel;
  waiver: boolean;

  // System fields
  role: UserRole;
  credits: number;

  // Game stats
  rating: number;
  wins: number;
  losses: number;
  currentStreak: number;
  peakRating: number;
  totalMatches: number;
  avgMatchDuration: number;

  // Timestamps
  createdAt: string;
  updatedAt: string;
  premiumUntil?: string;
}

// Updated with new fields
export interface MatchHistory {
  id?: string;
  opponent: string;
  opponentRating?: number;
  result: "win" | "loss";
  score: string;
  date: string;
  duration: string;
  ratingChange?: number;
}

// Updated with new fields
export interface PlayerStats {
  id: string;
  name: string;
  avatar: string;
  rating: number;
  wins: number;
  losses: number;
  winRate: number;
  streak: string;
  avgTime: string;
  peakRating: number;
  rank: number;
  badges: string[];
  matchHistory: MatchHistory[];
  lastActive?: string;
  totalMatches?: number;
  memberSince?: string;
}

export interface LeaderboardPlayer {
  id: string;
  username: string;
  avatar: string;
  rating: number;
  wins: number;
  losses: number;
  win_rate: number; // Note: API returns win_rate, not winRate
  current_streak: number; // Note: API returns current_streak
  avg_match_duration: number; // Note: API returns avg_match_duration
  last_active: string | null;
  total_matches: number;
  ageDivision?: DivisionType; // Added age division
  // These are added by frontend:
  rank?: number;
  winRate?: number;
  streak?: string;
  avgTime?: string;
  badges?: string[]; // Added badges as optional
}

export interface Workshop {
  id: string;
  title: string;
  icon: string;
  description: string;
  price: string;
  nextSession: string;
  duration: string;
  spotsAvailable: string;
  variant: "orange" | "blue" | "red" | "green";
  disabled?: boolean;
}

// Booking System Types
export interface Booking {
  id: string;
  date: string;
  timeSlot: string;

  // Player information
  player1Id: string;
  player1Username: string;
  player1SkillLevel: string;

  player2Id?: string;
  player2Username?: string;
  player2SkillLevel?: string;

  // Match settings
  openTo:
    | "all"
    | "beginner"
    | "intermediate"
    | "advanced"
    | "expert"
    | "similar";

  // Status
  status: "waiting" | "ready" | "completed" | "cancelled";

  // Match results (for admin)
  winner?: string;
  player1Score?: number;
  player2Score?: number;
  matchCompleted?: boolean;

  // Timestamps (as strings when fetched from API)
  createdAt: string;
  updatedAt: string;
  player2JoinedAt?: string;
  cancelledAt?: string;
}

export interface TimeSlotInfo {
  timeSlot: string;
  status: "available" | "joinable" | "waiting" | "ready" | "full";
  canBook: boolean;
  message: string;
  isMyBooking?: boolean;
  role?: "player1" | "player2";
  booking?: {
    id: string;
    player1Username?: string;
    player1SkillLevel?: string;
    opponent?: string | null;
    openTo?: string;
  };
}

export interface CreditPackage {
  id: string;
  name: string;
  credits: number;
  price: number;
  description: string;
  popular: boolean;
}

export interface BookingResult {
  success: boolean;
  message: string;
  booking: Booking;
  role: "player1" | "player2";
}

// Payment-related types
export interface PaymentIntentResponse {
  clientSecret: string;
  amount: number;
  paymentId: string;
  sessionTitle: string;
  studentName: string;
}

export interface ClassPayment {
  id: string;
  enrollmentId: string;
  sessionId: string;
  userId: string;
  amount: number;
  currency: string;
  paymentMethod: "stripe" | "cash" | "check";
  stripePaymentIntentId?: string;
  stripeChargeId?: string;
  status: "pending" | "completed" | "failed" | "refunded";
  createdAt: string;
  updatedAt: string;
  refundedAt?: string;
  refundReason?: string;
}

// Component Props
export interface HeaderProps {
  currentPage: PageType;
  setCurrentPage: (page: PageType) => void;
  isAuthenticated: boolean;
  logout: () => void;
}

export interface LandingPageProps {
  setCurrentPage: (page: PageType) => void;
  showPlayerStats: (playerId: string) => void;
}

export interface AuthPageProps {
  onLogin: (userData: UserData, token?: string) => void;
  setCurrentPage: (page: PageType) => void;
}

export interface AcademyPageProps {
  setCurrentPage: (page: PageType) => void;
  isAuthenticated?: boolean; // Make optional - add this to check auth status
}

export interface ClassSelectionPageProps {
  setCurrentPage: (page: PageType) => void;
  selectedClassType?: ClassType; // Pre-selected from Academy page
}

export interface ClassRegistrationPageProps {
  setCurrentPage: (page: PageType) => void;
  selectedSession?: ClassSession;
}

export interface DashboardPageProps {
  setCurrentPage: (page: PageType) => void;
}

export interface MyEnrollmentsPageProps {
  setCurrentPage: (page: PageType) => void;
}

export interface BookingPageProps {
  setCurrentPage: (page: PageType) => void;
}

export interface LeaderboardPageProps {
  setCurrentPage: (page: PageType) => void;
  showPlayerStats: (playerId: string) => void;
}

export interface AdminPageProps {
  setCurrentPage: (page: PageType) => void;
}

export interface LeaderboardProps {
  showPlayerStats: (playerId: string) => void;
}

export interface PlayerStatsModalProps {
  isOpen: boolean;
  onClose: () => void;
  playerId: string | null;
}

export interface ClassPaymentPageProps {
  setCurrentPage: (page: PageType) => void;
  enrollmentData?: RegistrationFormData & { enrollmentId: string };
  sessionData?: ClassSession;
}

// Admin specific types
export interface AdminUser {
  id: string;
  username: string;
  email: string;
  credits: number;
  role: string;
  rating: number;
  wins: number;
  losses: number;
  createdAt: string;
}

export interface AdminBooking extends Booking {
  // All fields from Booking are included
  // Additional admin-specific fields can be added here if needed
}

export interface AdminAnalytics {
  period: string;
  totalBookings: number;
  activeBookings: number;
  cancelledBookings: number;
  totalRevenue: number;
  totalRefunds: number;
  netRevenue: number;
  popularTimeSlots: Array<{ time: string; count: number }>;
}

// API Response types
export interface ApiResponse<T = any> {
  success: boolean;
  message?: string;
  data?: T;
  error?: string;
}

export interface PaginatedResponse<T = any> {
  data: T[];
  total: number;
  page: number;
  limit: number;
  hasMore: boolean;
}

// Form validation types
export interface ValidationError {
  field: string;
  message: string;
}

export interface FormValidationResult {
  isValid: boolean;
  errors: ValidationError[];
}
export interface TournamentPageProps {
  setCurrentPage: (page: PageType) => void;
}
