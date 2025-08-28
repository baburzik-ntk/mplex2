// frontend/src/components/Header/Header.tsx - Enhanced with Academy link and My Enrollments
import React, { useState } from "react";
import { HeaderProps } from "../../types";
import styles from "./Header.module.css";

const Header: React.FC<HeaderProps> = ({
  currentPage,
  setCurrentPage,
  isAuthenticated,
  logout,
}) => {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const toggleMobileMenu = () => {
    setIsMobileMenuOpen(!isMobileMenuOpen);
  };

  const handleNavigation = (page: string) => {
    // Special handling for Academy navigation
    if (page === "academy") {
      // If authenticated, go directly to class selection
      // If not authenticated, go to academy page for information
      if (isAuthenticated) {
        setCurrentPage("class-selection");
      } else {
        setCurrentPage("academy");
      }
    } else {
      setCurrentPage(page as any);
    }
    setIsMobileMenuOpen(false); // Close mobile menu after navigation
  };

  const getUsername = () => {
    return localStorage.getItem("username") || "User";
  };

  const getUserRole = () => {
    return localStorage.getItem("userRole") || "user";
  };

  return (
    <header className={styles.header}>
      <div className={styles.container}>
        {/* Logo */}
        <div
          className={styles.logoContainer}
          onClick={() => handleNavigation("landing")}
        >
          <div className={styles.logo}>MACHINE.COMPLEX</div>
          <button
            className={styles.location}
            onClick={(e) => {
              e.stopPropagation(); // Prevent navigation when clicking location
              const address = "21100 Dulles Town Cir, Sterling, VA 20166";
              const encodedAddress = encodeURIComponent(address);
              const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodedAddress}`;
              window.open(mapsUrl, "_blank");
            }}
            aria-label="Open Dulles Town Center location in Google Maps"
          >
            DULLES TOWN CENTER
          </button>
        </div>

        {/* Desktop Navigation */}
        <nav className={styles.desktopNav}>
          {!isAuthenticated ? (
            /* Not Authenticated Menu */
            <div className={styles.navLinks}>
              <button
                className={`${styles.navLink} ${
                  currentPage === "landing" ? styles.active : ""
                }`}
                onClick={() => handleNavigation("landing")}
              >
                Home
              </button>
              <button
                className={`${styles.navLink} ${
                  currentPage === "academy" ? styles.active : ""
                }`}
                onClick={() => handleNavigation("academy")}
              >
                Academy
              </button>
              <button
                className={`${styles.navLink} ${
                  currentPage === "leaderboard" ? styles.active : ""
                }`}
                onClick={() => handleNavigation("leaderboard")}
              >
                Leaderboard
              </button>
              <button
                className={`${styles.navLink} ${
                  currentPage === "how-to-play" ? styles.active : ""
                }`}
                onClick={() => handleNavigation("how-to-play")}
              >
                How to Play
              </button>

              <button
                className={styles.authButton}
                onClick={() => handleNavigation("auth")}
              >
                Login
              </button>
            </div>
          ) : (
            /* Authenticated Menu */
            <div className={styles.navLinks}>
              <button
                className={`${styles.navLink} ${
                  currentPage === "dashboard" ? styles.active : ""
                }`}
                onClick={() => handleNavigation("dashboard")}
              >
                Dashboard
              </button>
              <button
                className={`${styles.navLink} ${
                  currentPage === "academy" ? styles.active : ""
                }`}
                onClick={() => handleNavigation("academy")}
              >
                Academy
              </button>
              <button
                className={`${styles.navLink} ${
                  currentPage === "my-enrollments" ? styles.active : ""
                }`}
                onClick={() => handleNavigation("my-enrollments")}
              >
                My Classes
              </button>
              <button
                className={`${styles.navLink} ${
                  currentPage === "booking" ? styles.active : ""
                }`}
                onClick={() => handleNavigation("booking")}
              >
                Battle
              </button>
              <button
                className={`${styles.navLink} ${
                  currentPage === "tournaments" ? styles.active : ""
                }`}
                onClick={() => handleNavigation("tournaments")}
              >
                Tournaments
              </button>
              <button
                className={`${styles.navLink} ${
                  currentPage === "leaderboard" ? styles.active : ""
                }`}
                onClick={() => handleNavigation("leaderboard")}
              >
                Leaderboard
              </button>

              {/* Admin Link (if admin) */}
              {getUserRole() === "admin" && (
                <button
                  className={`${styles.navLink} ${
                    currentPage === "admin" ? styles.active : ""
                  }`}
                  onClick={() => handleNavigation("admin")}
                >
                  Admin
                </button>
              )}

              {/* User Menu */}
              <div className={styles.userMenu}>
                <span className={styles.username}>{getUsername()}</span>
                <button className={styles.logoutButton} onClick={logout}>
                  Logout
                </button>
              </div>
            </div>
          )}
        </nav>

        {/* Mobile Menu Button */}
        <button
          className={styles.mobileMenuButton}
          onClick={toggleMobileMenu}
          aria-label="Toggle mobile menu"
        >
          <div
            className={`${styles.hamburger} ${
              isMobileMenuOpen ? styles.open : ""
            }`}
          >
            <span></span>
            <span></span>
            <span></span>
          </div>
        </button>
      </div>

      {/* Mobile Menu */}
      {isMobileMenuOpen && (
        <div className={styles.mobileMenu}>
          <div className={styles.mobileMenuContent}>
            {!isAuthenticated ? (
              <>
                <button
                  className={`${styles.mobileNavLink} ${
                    currentPage === "landing" ? styles.active : ""
                  }`}
                  onClick={() => handleNavigation("landing")}
                >
                  Home
                </button>
                <button
                  className={`${styles.mobileNavLink} ${
                    currentPage === "academy" ? styles.active : ""
                  }`}
                  onClick={() => handleNavigation("academy")}
                >
                  Academy
                </button>

                <button
                  className={`${styles.mobileNavLink} ${
                    currentPage === "leaderboard" ? styles.active : ""
                  }`}
                  onClick={() => handleNavigation("leaderboard")}
                >
                  Leaderboard
                </button>
                <button
                  className={`${styles.mobileNavLink} ${
                    currentPage === "how-to-play" ? styles.active : ""
                  }`}
                  onClick={() => handleNavigation("how-to-play")}
                >
                  How to Play
                </button>
                <button
                  className={styles.mobileAuthButton}
                  onClick={() => handleNavigation("auth")}
                >
                  Login
                </button>
              </>
            ) : (
              <>
                <div className={styles.mobileUserInfo}>
                  <div className={styles.mobileUsername}>{getUsername()}</div>
                  <span className={styles.mobileUsername}>
                    Welcome, {getUsername()}
                  </span>
                </div>
                <button
                  className={`${styles.mobileNavLink} ${
                    currentPage === "dashboard" ? styles.active : ""
                  }`}
                  onClick={() => handleNavigation("dashboard")}
                >
                  Dashboard
                </button>
                <button
                  className={`${styles.mobileNavLink} ${
                    currentPage === "academy" ? styles.active : ""
                  }`}
                  onClick={() => handleNavigation("academy")}
                >
                  Academy
                </button>
                <button
                  className={`${styles.mobileNavLink} ${
                    currentPage === "my-enrollments" ? styles.active : ""
                  }`}
                  onClick={() => handleNavigation("my-enrollments")}
                >
                  My Classes
                </button>
                <button
                  className={`${styles.mobileNavLink} ${
                    currentPage === "booking" ? styles.active : ""
                  }`}
                  onClick={() => handleNavigation("booking")}
                >
                  Battle
                </button>
                <button
                  className={`${styles.mobileNavLink} ${
                    currentPage === "tournaments" ? styles.active : ""
                  }`}
                  onClick={() => handleNavigation("tournaments")}
                >
                  Tournaments
                </button>
                <button
                  className={`${styles.mobileNavLink} ${
                    currentPage === "leaderboard" ? styles.active : ""
                  }`}
                  onClick={() => handleNavigation("leaderboard")}
                >
                  Leaderboard
                </button>

                {/* Admin Link (if admin) */}
                {getUserRole() === "admin" && (
                  <button
                    className={`${styles.mobileNavLink} ${
                      currentPage === "admin" ? styles.active : ""
                    }`}
                    onClick={() => handleNavigation("admin")}
                  >
                    Admin
                  </button>
                )}

                <button
                  className={styles.mobileLogoutButton}
                  onClick={() => {
                    logout();
                    setIsMobileMenuOpen(false);
                  }}
                >
                  Logout
                </button>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
};

export default Header;
