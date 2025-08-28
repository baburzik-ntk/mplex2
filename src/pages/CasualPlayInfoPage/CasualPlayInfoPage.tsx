import React from 'react';
import { PageType } from '../../types';
import styles from './CasualPlayInfoPage.module.css';

interface CasualPlayInfoPageProps {
  setCurrentPage: (page: PageType) => void;
}

const CasualPlayInfoPage: React.FC<CasualPlayInfoPageProps> = ({ setCurrentPage }) => {
  return (
    <div>
      <section className={styles.infoSection}>
        <div className={styles.infoContainer}>
          <div style={{ marginBottom: '32px' }}>
            <button className={styles.backButton} onClick={() => setCurrentPage('landing')}>
              ← Back
            </button>
          </div>
          
          <h1 className={styles.pageTitle}>Casual Play</h1>

          {/* Overview */}
          <div className={styles.infoCard} style={{ marginBottom: '32px' }}>
            <div className={styles.infoGrid}>
              <div>
                <h2 className={`${styles.infoCardTitle} text-blue`}>Casual Play Overview</h2>
                <div className={styles.infoCardContent}>
                  <div className={styles.overviewRow}>
                    <span className={styles.overviewLabel}>Availability:</span>
                    <span>When no events scheduled</span>
                  </div>
                  <div className={styles.overviewRow}>
                    <span className={styles.overviewLabel}>2 Matches:</span>
                    <span className="text-blue" style={{ fontWeight: '600' }}>$10</span>
                  </div>
                  <div className={styles.overviewRow}>
                    <span className={styles.overviewLabel}>6 Matches:</span>
                    <span className="text-blue" style={{ fontWeight: '600' }}>$20</span>
                  </div>
                  <div className={styles.overviewRow}>
                    <span className={styles.overviewLabel}>Match Duration:</span>
                    <span>15 minutes per slot</span>
                  </div>
                  <div className={styles.overviewRow}>
                    <span className={styles.overviewLabel}>Scheduling:</span>
                    <span>Reserve time blocks</span>
                  </div>
                  <div className={styles.overviewRow}>
                    <span className={styles.overviewLabel}>Skill Level:</span>
                    <span>Perfect for beginners</span>
                  </div>
                </div>
              </div>
              <div>
                <h2 className={`${styles.infoCardTitle} text-orange`}>Typical Schedule</h2>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                  <div className={styles.scheduleCard} style={{ background: 'rgba(0, 102, 255, 0.1)' }}>
                    <div className={styles.scheduleTitle}>Monday-Thursday</div>
                    <div className={styles.scheduleDescription}>6:00 PM - 10:00 PM (Peak Hours)</div>
                  </div>
                  <div className={styles.scheduleCard} style={{ background: 'rgba(22, 163, 74, 0.1)' }}>
                    <div className={styles.scheduleTitle}>Saturday-Sunday</div>
                    <div className={styles.scheduleDescription}>2:00 PM - 8:00 PM (Weekend Sessions)</div>
                  </div>
                  <div className={styles.scheduleCard} style={{ background: 'rgba(128, 128, 128, 0.1)' }}>
                    <div className={styles.scheduleTitle}>When Available</div>
                    <div className={styles.scheduleDescription}>No regular season or tournament conflicts</div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* How It Works */}
          <div className={styles.infoCard} style={{ marginBottom: '32px' }}>
            <h2 className={styles.infoCardTitle} style={{ marginBottom: '24px' }}>How Casual Play Works</h2>
            
            <div className={styles.processGrid}>
              <div className={styles.processCard}>
                <div className={styles.processNumber} style={{ color: 'var(--accent-blue)' }}>1️⃣</div>
                <h3 className={styles.processTitle}>Purchase Package</h3>
                <p className={styles.processDescription}>Buy 2-match ($10) or 6-match ($20) package online. Credits never expire.</p>
              </div>
              <div className={styles.processCard}>
                <div className={styles.processNumber} style={{ color: 'var(--accent-green)' }}>2️⃣</div>
                <h3 className={styles.processTitle}>Reserve Time Slot</h3>
                <p className={styles.processDescription}>Book 15-minute slots when convenient. Can schedule multiple back-to-back.</p>
              </div>
              <div className={styles.processCard}>
                <div className={styles.processNumber} style={{ color: 'var(--accent-orange)' }}>3️⃣</div>
                <h3 className={styles.processTitle}>Play & Practice</h3>
                <p className={styles.processDescription}>Arrive and play immediately. Perfect for practicing new strategies.</p>
              </div>
            </div>
          </div>

          {/* Game Modes */}
          <div className={styles.infoCard} style={{ marginBottom: '32px' }}>
            <h2 className={styles.infoCardTitle} style={{ marginBottom: '24px' }}>Available Game Modes</h2>
            
            <div className={styles.infoGrid}>
              <div>
                <h3 className={`text-blue ${styles.modesSubtitle}`}>Practice Modes</h3>
                <ul className={styles.infoList}>
                  <li><strong>Solo Training:</strong> Practice against AI opponents</li>
                  <li><strong>Strategy Lab:</strong> Test card combinations</li>
                  <li><strong>Aim Training:</strong> Improve targeting skills</li>
                  <li><strong>Movement Drills:</strong> Master robot positioning</li>
                  <li><strong>Replay Study:</strong> Analyze your match footage</li>
                </ul>
              </div>
              <div>
                <h3 className={`text-orange ${styles.modesSubtitle}`}>Multiplayer Options</h3>
                <ul className={styles.infoList}>
                  <li><strong>Drop-in Matches:</strong> Play others who arrive</li>
                  <li><strong>Friend Battles:</strong> Invite friends to play</li>
                  <li><strong>Skill Matching:</strong> Auto-match similar levels</li>
                  <li><strong>Teaching Mode:</strong> Experienced players mentor new ones</li>
                  <li><strong>Mini Tournaments:</strong> 4-player brackets</li>
                </ul>
              </div>
            </div>
          </div>

          {/* Benefits */}
          <div className={styles.infoCard} style={{ marginBottom: '32px' }}>
            <h2 className={styles.infoCardTitle} style={{ marginBottom: '24px' }}>Why Choose Casual Play?</h2>
            
            <div className={styles.infoGrid}>
              <div>
                <h3 className={`text-green ${styles.benefitsSubtitle}`}>Perfect For</h3>
                <ul className={styles.infoList}>
                  <li>New players learning the basics</li>
                  <li>Testing strategies before tournaments</li>
                  <li>Flexible scheduling around work/school</li>
                  <li>Playing with friends at your own pace</li>
                  <li>Building confidence before joining regular season</li>
                  <li>Experienced players staying sharp between seasons</li>
                </ul>
              </div>
              <div>
                <h3 className={`text-red ${styles.benefitsSubtitle}`}>Features Included</h3>
                <ul className={styles.infoList}>
                  <li>Full access to robot hardware</li>
                  <li>Coaching tips from staff</li>
                  <li>Match recording for later review</li>
                  <li>Equipment maintenance included</li>
                  <li>Flexible cancellation policy</li>
                  <li>Progress tracking and stats</li>
                </ul>
              </div>
            </div>
          </div>

          {/* Pricing & Registration */}
          <div className={styles.infoCard}>
            <div style={{ textAlign: 'center' }}>
              <h2 className={styles.infoCardTitle} style={{ marginBottom: '16px' }}>Start Playing Today!</h2>
              <p className={styles.infoCardContent} style={{ marginBottom: '24px' }}>
                Choose your package and reserve your first time slot. Perfect for getting started!
              </p>
              
              <div className={styles.packageGrid} style={{ marginBottom: '24px' }}>
                <div className={styles.packageCard} style={{ background: 'rgba(0, 102, 255, 0.1)' }}>
                  <div className={styles.packageTitle} style={{ color: 'var(--accent-blue)' }}>Starter Package</div>
                  <div className={styles.packagePrice}>$10</div>
                  <div className={styles.packageDescription}>2 matches • Perfect for trying it out</div>
                  <button 
                    className={`${styles.ctaButton} ${styles.ctaBlue}`} 
                    onClick={() => setCurrentPage('auth')}
                  >
                    BUY STARTER PACKAGE
                  </button>
                </div>
                <div className={styles.packageCard} style={{ background: 'rgba(22, 163, 74, 0.1)' }}>
                  <div className={styles.packageTitle} style={{ color: 'var(--accent-green)' }}>Value Package</div>
                  <div className={styles.packagePrice}>$20</div>
                  <div className={styles.packageDescription}>6 matches • Best value for regular practice</div>
                  <button 
                    className={`${styles.ctaButton} ${styles.ctaGreen}`} 
                    onClick={() => setCurrentPage('auth')}
                  >
                    BUY VALUE PACKAGE
                  </button>
                </div>
              </div>
              
              <div className={styles.registrationNote}>
                Credits never expire • Cancel/reschedule up to 2 hours before • Equipment training included
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default CasualPlayInfoPage;