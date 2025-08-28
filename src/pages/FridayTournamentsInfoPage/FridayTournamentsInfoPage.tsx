import React, { useState, useEffect, useCallback } from "react";
import { PageType } from "../../types";
import styles from "./FridayTournamentsInfoPage.module.css";

import TournamentBracket from "./TournamentBracket";

interface FridayTournamentsInfoPageProps {
  setCurrentPage: (page: PageType) => void;
  isAuthenticated?: boolean;
  currentUser?: { username: string } | null;
}

const FridayTournamentsInfoPage: React.FC<FridayTournamentsInfoPageProps> = (
  props
) => {
  const [previousChampions] = useState<{ name: string; tournament: string }[]>(
    []
  );
  const { setCurrentPage, isAuthenticated, currentUser } = props;
  const [participants, setParticipants] = useState<string[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const API_URL = process.env.REACT_APP_API_URL || "http://localhost:3000/api";

  // Fetch participants from API

  const fetchParticipants = useCallback(async () => {
    setLoading(true);
    try {
      const response = await fetch(
        `${API_URL}/tournaments/friday/participants`
      );
      if (!response.ok) throw new Error("Failed to fetch participants");
      const data = await response.json();
      setParticipants(Array.isArray(data.data) ? data.data : []);
    } catch (err) {
      setParticipants([]);
    } finally {
      setLoading(false);
    }
  }, [API_URL]);

  useEffect(() => {
    fetchParticipants();
  }, [fetchParticipants]);

  // Register user for tournament
  const [showRegisterModal, setShowRegisterModal] = useState(false);
  const [registering, setRegistering] = useState(false);
  const [registerError, setRegisterError] = useState<string | null>(null);
  const [registerSuccess, setRegisterSuccess] = useState(false);

  const handleRegisterClick = () => {
    // Only redirect if NOT logged in or no username
    if (!isAuthenticated || !currentUser?.username) {
      localStorage.setItem("pendingFridayTournamentRegistration", "1");
      setCurrentPage("auth");
      return;
    }
    // If logged in, always show modal
    setShowRegisterModal(true);
  };

  const confirmRegister = async () => {
    setRegistering(true);
    setRegisterError(null);
    setRegisterSuccess(false);
    try {
      const response = await fetch(`${API_URL}/tournaments/friday/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username: currentUser?.username }),
      });
      if (!response.ok) throw new Error("Registration failed");
      await fetchParticipants(); // Refresh bracket
      setRegisterSuccess(true);
    } catch (err) {
      setRegisterError("Registration failed. Please try again.");
    } finally {
      setRegistering(false);
    }
  };

  // Show bracket only on Friday
  const today = new Date();
  const isFriday = today.getDay() === 5;

  return (
    <div>
      <section className={styles.infoSection}>
        <div className={`${styles.sectionBorder} ${styles.borderLeft}`}></div>
        <div className={`${styles.sectionBorder} ${styles.borderRight}`}></div>
        <div className={styles.infoContainer}>
          <div style={{ marginBottom: "32px" }}>
            <button
              className={styles.backButton}
              onClick={() => setCurrentPage("landing")}
            >
              ← Back
            </button>
          </div>

          <h1 className={styles.pageTitle}>Friday Night Tournaments</h1>

          {isFriday ? (
            <>
              {/* Register Button */}
              <div
                className={styles.infoCard}
                style={{ marginBottom: "32px", textAlign: "center" }}
              >
                <button
                  className={`${styles.ctaButton} ${styles.ctaGreen}`}
                  onClick={handleRegisterClick}
                  style={{ fontSize: "1.2em", padding: "12px 32px" }}
                  disabled={
                    loading ||
                    !!(
                      isAuthenticated &&
                      currentUser?.username &&
                      participants.includes(currentUser.username)
                    )
                  }
                >
                  {loading
                    ? "Loading..."
                    : isAuthenticated &&
                      currentUser?.username &&
                      participants.includes(currentUser.username)
                    ? "Already Registered"
                    : "Register for Friday Tournament"}
                </button>
                <div style={{ marginTop: 12, color: "#888" }}>
                  {loading
                    ? "Loading spots..."
                    : `${participants.length}/20 spots filled`}
                </div>
              </div>

              {/* Registration Modal/Section */}
              {showRegisterModal && (
                <div className={styles.modalOverlay}>
                  <div className={styles.modalContent}>
                    <h2>Confirm Registration</h2>
                    <p>
                      Register as <b>{currentUser?.username}</b> for this
                      Friday's tournament?
                    </p>
                    {registerError && (
                      <div style={{ color: "#c00", marginBottom: 8 }}>
                        {registerError}
                      </div>
                    )}
                    {registerSuccess ? (
                      <div style={{ color: "green", marginBottom: 8 }}>
                        Registration successful!
                      </div>
                    ) : null}
                    <div style={{ display: "flex", gap: 12, marginTop: 16 }}>
                      <button
                        className={styles.ctaButton}
                        onClick={() => setShowRegisterModal(false)}
                        disabled={registering}
                      >
                        Cancel
                      </button>
                      <button
                        className={styles.ctaButton}
                        style={{ background: "#16a34a", color: "#fff" }}
                        onClick={confirmRegister}
                        disabled={registering || registerSuccess}
                      >
                        {registering
                          ? "Registering..."
                          : registerSuccess
                          ? "Registered!"
                          : "Confirm"}
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {/* Tournament Bracket */}
              <TournamentBracket maxParticipants={16} />
            </>
          ) : (
            <div className={styles.infoCard} style={{ marginBottom: 32 }}>
              <h2 className={styles.infoCardTitle} style={{ marginBottom: 16 }}>
                Previous Champions
              </h2>
              <ul style={{ listStyle: "none", padding: 0, margin: 0 }}>
                {previousChampions.map((champ, idx) => (
                  <li key={idx} style={{ marginBottom: 12 }}>
                    <span style={{ fontWeight: 600 }}>{champ.name}</span>
                    <span style={{ color: "#888", marginLeft: 8 }}>
                      ({champ.tournament})
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Overview */}
          <div className={styles.infoCard} style={{ marginBottom: "32px" }}>
            <div className={styles.infoGrid}>
              <div>
                <h2 className={`${styles.infoCardTitle} text-green`}>
                  Tournament Overview
                </h2>
                <div className={styles.infoCardContent}>
                  <div className={styles.overviewRow}>
                    <span className={styles.overviewLabel}>Schedule:</span>
                    <span>Every Friday, 8:00 PM</span>
                  </div>
                  <div className={styles.overviewRow}>
                    <span className={styles.overviewLabel}>Entry Fee:</span>
                    <span className="text-green" style={{ fontWeight: "600" }}>
                      FREE (First 20)
                    </span>
                  </div>
                  <div className={styles.overviewRow}>
                    <span className={styles.overviewLabel}>Format:</span>
                    <span>Single Elimination</span>
                  </div>
                  <div className={styles.overviewRow}>
                    <span className={styles.overviewLabel}>Prize:</span>
                    <span style={{ color: "#ffd700", fontWeight: "600" }}>
                      $50 Gift Certificate
                    </span>
                  </div>
                  <div className={styles.overviewRow}>
                    <span className={styles.overviewLabel}>Duration:</span>
                    <span>~2.5 hours</span>
                  </div>
                  <div className={styles.overviewRow}>
                    <span className={styles.overviewLabel}>Skill Level:</span>
                    <span>All levels welcome</span>
                  </div>
                </div>
              </div>
              <div>
                <h2 className={`${styles.infoCardTitle} text-blue`}>
                  Tournament Flow
                </h2>
                <div
                  style={{
                    display: "flex",
                    flexDirection: "column",
                    gap: "12px",
                  }}
                >
                  <div
                    className={styles.flowCard}
                    style={{ background: "rgba(0, 102, 255, 0.1)" }}
                  >
                    <div className={styles.flowTitle}>7:30 PM: Check-in</div>
                    <div className={styles.flowDescription}>
                      Equipment check and bracket seeding
                    </div>
                  </div>
                  <div
                    className={styles.flowCard}
                    style={{ background: "rgba(22, 163, 74, 0.1)" }}
                  >
                    <div className={styles.flowTitle}>8:00 PM: Round 1</div>
                    <div className={styles.flowDescription}>
                      First round matches begin
                    </div>
                  </div>
                  <div
                    className={styles.flowCard}
                    style={{ background: "rgba(255, 215, 0, 0.1)" }}
                  >
                    <div className={styles.flowTitle}>
                      9:00 PM: Quarterfinals
                    </div>
                    <div className={styles.flowDescription}>Top 8 compete</div>
                  </div>
                  <div
                    className={styles.flowCard}
                    style={{ background: "rgba(255, 69, 0, 0.1)" }}
                  >
                    <div className={styles.flowTitle}>10:00 PM: Finals</div>
                    <div className={styles.flowDescription}>
                      Championship match
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Tournament Rules */}
          <div className={styles.infoCard} style={{ marginBottom: "32px" }}>
            <h2
              className={styles.infoCardTitle}
              style={{ marginBottom: "24px" }}
            >
              Tournament Rules
            </h2>

            <div className={styles.infoGrid}>
              <div>
                <h3 className={`text-green ${styles.rulesSubtitle}`}>
                  Registration & Seeding
                </h3>
                <ul className={styles.infoList}>
                  <li>Registration opens Friday at 6:00 PM</li>
                  <li>First 20 registrants play for free</li>
                  <li>Seeding based on current season ranking</li>
                  <li>Late arrivals may forfeit first round</li>
                  <li>Substitutes allowed if spots available</li>
                  <li>All age divisions compete together</li>
                </ul>
              </div>
              <div>
                <h3 className={`text-red ${styles.rulesSubtitle}`}>
                  Match Format
                </h3>
                <ul className={styles.infoList}>
                  <li>Single elimination bracket</li>
                  <li>Best of 3 rounds (not 5 like regular season)</li>
                  <li>5-minute break between matches</li>
                  <li>No coaching between rounds</li>
                  <li>Equipment failures result in replays</li>
                  <li>Referee decisions are final</li>
                </ul>
              </div>
            </div>
          </div>

          {/* Special Features */}
          <div className={styles.infoCard} style={{ marginBottom: "32px" }}>
            <h2
              className={styles.infoCardTitle}
              style={{ marginBottom: "24px" }}
            >
              Special Features
            </h2>

            <div className={styles.featuresGrid}>
              <div
                className={styles.featureCard}
                style={{ background: "rgba(0, 102, 255, 0.1)" }}
              >
                <div className={styles.featureIcon}>📺</div>
                <div className={styles.featureTitle}>Live Stream</div>
                <div className={styles.featureDescription}>
                  All matches streamed live on Twitch with commentary
                </div>
              </div>
              <div
                className={styles.featureCard}
                style={{ background: "rgba(22, 163, 74, 0.1)" }}
              >
                <div className={styles.featureIcon}>🎯</div>
                <div className={styles.featureTitle}>Instant Replays</div>
                <div className={styles.featureDescription}>
                  Key moments captured and shared on social media
                </div>
              </div>
              <div
                className={styles.featureCard}
                style={{ background: "rgba(255, 69, 0, 0.1)" }}
              >
                <div className={styles.featureIcon}>🏆</div>
                <div className={styles.featureTitle}>Hall of Fame</div>
                <div className={styles.featureDescription}>
                  Winners featured on the championship wall
                </div>
              </div>
            </div>
          </div>

          {/* Prize Highlight */}
          <div className={styles.infoCard} style={{ marginBottom: "32px" }}>
            <div className={styles.prizeHighlight}>
              <div className={styles.prizeIcon}>💰</div>
              <div className={styles.prizeTitle}>
                $50 Gift Certificate Prize
              </div>
              <div className={styles.prizeSubtitle}>
                Winner takes home a $100 gift certificate + bragging rights
              </div>
              <div className={styles.prizeNote}>
                Valid for equipment, workshops, or future tournament entries
              </div>
            </div>
          </div>

          {/* Registration */}
          <div className={styles.infoCard}>
            <div style={{ textAlign: "center" }}>
              <h2
                className={styles.infoCardTitle}
                style={{ marginBottom: "16px" }}
              >
                Join This Friday!
              </h2>
              <p
                className={styles.infoCardContent}
                style={{ marginBottom: "24px" }}
              >
                Registration opens every Friday at 6 PM. First 20 players
                compete for free!
              </p>
              <div style={{ marginBottom: "16px" }}>
                <button
                  className={`${styles.ctaButton} ${styles.ctaGreen}`}
                  onClick={() => setCurrentPage("auth")}
                >
                  REGISTER FOR FRIDAY (FREE)
                </button>
              </div>
              <div className={styles.registrationNote}>
                Must arrive by 7:45 PM for equipment check. Bring ID for age
                verification.
              </div>
            </div>
          </div>
        </div>
        {/* ...existing code... */}
      </section>
    </div>
  );
};

export default FridayTournamentsInfoPage;
