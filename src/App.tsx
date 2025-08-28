// frontend/src/App.tsx - Complete with JWT localStorage persistence and Password Reset Routing
import React, { JSX, useState, useEffect } from "react";
import Header from "./components/Header/Header";
import Footer from "./components/Footer/Footer";
import LandingPage from "./pages/LandingPage/LandingPage";
import AuthPage from "./pages/AuthPage/AuthPage";
import AcademyPage from "./pages/AcademyPage/AcademyPage";
import ClassSelectionPage from "./pages/ClassSelectionPage/ClassSelectionPage";
import ClassRegistrationPage from "./pages/ClassRegistrationPage/ClassRegistrationPage";
import DashboardPage from "./pages/DashboardPage/DashboardPage";
import BookingPage from "./pages/BookingPage/BookingPage";
import AdminPage from "./pages/AdminPage/AdminPage";
import RegularSeasonInfoPage from "./pages/RegularSeasonInfoPage/RegularSeasonInfoPage";
import FridayTournamentsInfoPage from "./pages/FridayTournamentsInfoPage/FridayTournamentsInfoPage";
import CasualPlayInfoPage from "./pages/CasualPlayInfoPage/CasualPlayInfoPage";
import HowToPlayPage from "./pages/HowToPlayPage/HowToPlayPage";
import SafetyWaiverTermsPage from "./pages/SafetyWaiverTermsPage/SafetyWaiverTermsPage";
import MyEnrollmentsPage from "./pages/MyEnrollmentsPage/MyEnrollmentsPage";
import ClassPaymentPage from "./pages/ClassPaymentPage/ClassPaymentPage";
import PlayerStatsModal from "./components/PlayerStatsModal/PlayerStatsModal";
import { UserData, PageType } from "./types";
import "./styles/variables.css";
import "./styles/global.css";

const App: React.FC = () => {
  const [currentPage, setCurrentPage] = useState<PageType>("landing");
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(false);
  const [currentUser, setCurrentUser] = useState<UserData | null>(null);
  const [playerModalOpen, setPlayerModalOpen] = useState<boolean>(false);
  const [selectedPlayer, setSelectedPlayer] = useState<string | null>(null);
  const [isLoadingAuth, setIsLoadingAuth] = useState<boolean>(true);

  // JWT Token Management Functions
  const getStoredToken = (): string | null => {
    try {
      return localStorage.getItem("authToken");
    } catch (error) {
      console.error("Error accessing localStorage:", error);
      return null;
    }
  };

  const setStoredToken = (token: string): void => {
    try {
      localStorage.setItem("authToken", token);
    } catch (error) {
      console.error("Error storing token:", error);
    }
  };

  const removeStoredToken = (): void => {
    try {
      localStorage.removeItem("authToken");
      localStorage.removeItem("username");
      localStorage.removeItem("userRole");
    } catch (error) {
      console.error("Error removing token:", error);
    }
  };

  const isTokenExpired = (token: string): boolean => {
    try {
      const payload = JSON.parse(atob(token.split(".")[1]));
      const currentTime = Date.now() / 1000;
      return payload.exp < currentTime;
    } catch (error) {
      console.error("Error checking token expiration:", error);
      return true;
    }
  };

  const getUserFromToken = (token: string): UserData | null => {
    try {
      const payload = JSON.parse(atob(token.split(".")[1]));
      return {
        id: payload.id || payload.sub,
        username: payload.username,
        email: payload.email,
      };
    } catch (error) {
      console.error("Error extracting user from token:", error);
      return null;
    }
  };

  useEffect(() => {
    const initializeAuth = async () => {
      try {
        const token = getStoredToken();
        if (!token) {
          setIsLoadingAuth(false);
          return;
        }
        if (isTokenExpired(token)) {
          removeStoredToken();
          setIsLoadingAuth(false);
          return;
        }
        const userData = getUserFromToken(token);
        if (userData) {
          setCurrentUser(userData);
          setIsAuthenticated(true);
        } else {
          removeStoredToken();
        }
      } catch (error) {
        removeStoredToken();
      } finally {
        setIsLoadingAuth(false);
      }
    };
    initializeAuth();
  }, []);

  const handlePageChange = (page: PageType): void => {
    try {
      console.log("Changing page to:", page);
      setCurrentPage(page);
    } catch (error) {
      console.error("Error changing page:", error);
    }
  };

  // Updated handleLogin to work with JWT tokens from backend and class enrollment flow
  const handleLogin = async (
    userData: UserData,
    token?: string
  ): Promise<void> => {
    try {
      console.log("Processing login for:", userData.username);

      if (!token) {
        console.error("No JWT token provided to handleLogin");
        return;
      }

      // Store JWT token
      setStoredToken(token);

      // Store additional user data
      localStorage.setItem("username", userData.username);
      localStorage.setItem("userRole", userData.role || "user");

      // Update app state
      setCurrentUser(userData);
      setIsAuthenticated(true);

      console.log("Login successful, navigating to dashboard");
      setCurrentPage("dashboard");
    } catch (error) {
      console.error("Error in handleLogin:", error);
    }
  };

  const handleLogout = (): void => {
    try {
      console.log("Logging out user");

      // Clear all stored data
      removeStoredToken();

      // Update app state
      setCurrentUser(null);
      setIsAuthenticated(false);

      // Redirect to landing page
      setCurrentPage("landing");

      console.log("Logout complete");
    } catch (error) {
      console.error("Error during logout:", error);
    }
  };

  const showPlayerStats = (playerId: string): void => {
    setSelectedPlayer(playerId);
    setPlayerModalOpen(true);
  };

  const closePlayerModal = (): void => {
    setPlayerModalOpen(false);
    setSelectedPlayer(null);
  };

  const renderCurrentPage = (): JSX.Element => {
    if (isLoadingAuth) {
      return (
        <div
          style={{
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            height: "50vh",
            fontSize: "18px",
          }}
        >
          Loading...
        </div>
      );
    }

    switch (currentPage) {
      case "landing":
        return (
          <LandingPage
            setCurrentPage={handlePageChange}
            showPlayerStats={showPlayerStats}
          />
        );
      case "auth":
        return (
          <AuthPage onLogin={handleLogin} setCurrentPage={handlePageChange} />
        );
      case "academy":
        return <AcademyPage setCurrentPage={handlePageChange} />;
      case "class-selection":
        return <ClassSelectionPage setCurrentPage={handlePageChange} />;
      case "class-registration":
        return <ClassRegistrationPage setCurrentPage={handlePageChange} />;
      case "dashboard":
        return isAuthenticated ? (
          <DashboardPage setCurrentPage={handlePageChange} />
        ) : (
          <AuthPage onLogin={handleLogin} setCurrentPage={handlePageChange} />
        );
      case "booking":
        return isAuthenticated ? (
          <BookingPage setCurrentPage={handlePageChange} />
        ) : (
          <AuthPage onLogin={handleLogin} setCurrentPage={handlePageChange} />
        );
      case "admin":
        return isAuthenticated ? (
          <AdminPage setCurrentPage={handlePageChange} />
        ) : (
          <AuthPage onLogin={handleLogin} setCurrentPage={handlePageChange} />
        );
      case "tournaments":
        return <FridayTournamentsInfoPage setCurrentPage={handlePageChange} />;
      case "regular-season-info":
        return <RegularSeasonInfoPage setCurrentPage={handlePageChange} />;
      case "friday-tournaments-info":
        return <FridayTournamentsInfoPage setCurrentPage={handlePageChange} />;
      case "casual-play-info":
        return <CasualPlayInfoPage setCurrentPage={handlePageChange} />;
      case "safety-waiver-terms":
        return <SafetyWaiverTermsPage setCurrentPage={handlePageChange} />;
      case "how-to-play":
        return <HowToPlayPage setCurrentPage={handlePageChange} />;
      case "my-enrollments":
        return isAuthenticated ? (
          <MyEnrollmentsPage setCurrentPage={handlePageChange} />
        ) : (
          <AuthPage onLogin={handleLogin} setCurrentPage={handlePageChange} />
        );
      case "class-payment":
        return isAuthenticated ? (
          <ClassPaymentPage setCurrentPage={handlePageChange} />
        ) : (
          <AuthPage onLogin={handleLogin} setCurrentPage={handlePageChange} />
        );
      default:
        return (
          <LandingPage
            setCurrentPage={handlePageChange}
            showPlayerStats={showPlayerStats}
          />
        );
    }
  };

  return (
    <div className="app">
      <Header
        currentPage={currentPage}
        setCurrentPage={handlePageChange}
        isAuthenticated={isAuthenticated}
        logout={handleLogout}
      />
      <main>{renderCurrentPage()}</main>
      <Footer />
      <PlayerStatsModal
        isOpen={playerModalOpen}
        onClose={closePlayerModal}
        playerId={selectedPlayer}
      />

      {/* CSS for loading spinner */}
      <style>
        {`
          @keyframes spin {
            0% { transform: rotate(0deg); }
            100% { transform: rotate(360deg); }
          }
        `}
      </style>
    </div>
  );
};

export default App;
