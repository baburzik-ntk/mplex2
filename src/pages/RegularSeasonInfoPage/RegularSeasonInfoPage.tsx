import React from 'react';
import { PageType } from '../../types';
import styles from './RegularSeasonInfoPage.module.css';

interface RegularSeasonInfoPageProps {
  setCurrentPage: (page: PageType) => void;
}

const RegularSeasonInfoPage: React.FC<RegularSeasonInfoPageProps> = ({ setCurrentPage }) => {
  return (
    // REMOVED "page" class - this was causing the CSS display issue
    <div>
      <section className={styles.infoSection}>
        <div className={styles.infoContainer}>
          <div style={{ marginBottom: '32px' }}>
            <button className={styles.backButton} onClick={() => setCurrentPage('landing')}>
              ← Back
            </button>
          </div>
          
          <h1 className={styles.pageTitle}>Regular Season Details</h1>

          {/* Overview */}
          <div className={styles.infoCard} style={{ marginBottom: '32px' }}>
            <div className={styles.infoGrid}>
              <div>
                <h2 className={`${styles.infoCardTitle} text-orange`}>Season Overview</h2>
                <div className={styles.infoCardContent}>
                  <div className={styles.overviewRow}>
                    <span className={styles.overviewLabel}>Duration:</span>
                    <span>12 weeks total (10 regular + 2 playoff)</span>
                  </div>
                  <div className={styles.overviewRow}>
                    <span className={styles.overviewLabel}>Entry Fee:</span>
                    <span className="text-orange" style={{ fontWeight: '600' }}>$500</span>
                  </div>
                  <div className={styles.overviewRow}>
                    <span className={styles.overviewLabel}>Age Divisions:</span>
                    <span>10-13, 14-18, 18+</span>
                  </div>
                  <div className={styles.overviewRow}>
                    <span className={styles.overviewLabel}>Format:</span>
                    <span>Round Robin → Playoffs</span>
                  </div>
                  <div className={styles.overviewRow}>
                    <span className={styles.overviewLabel}>Match Length:</span>
                    <span>Best of 5 rounds</span>
                  </div>
                  <div className={styles.overviewRow}>
                    <span className={styles.overviewLabel}>Playoff Qualification:</span>
                    <span>Top 8 per division</span>
                  </div>
                </div>
              </div>
              <div>
                <h2 className={`${styles.infoCardTitle} text-blue`}>Season Structure</h2>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                  <div className={styles.structureCard} style={{ background: 'rgba(255, 69, 0, 0.1)' }}>
                    <div className={styles.structureTitle}>Weeks 1-10: Regular Season</div>
                    <div className={styles.structureDescription}>Round robin format, everyone plays everyone</div>
                  </div>
                  <div className={styles.structureCard} style={{ background: 'rgba(0, 102, 255, 0.1)' }}>
                    <div className={styles.structureTitle}>Week 11: Quarterfinals</div>
                    <div className={styles.structureDescription}>Top 8 players compete</div>
                  </div>
                  <div className={styles.structureCard} style={{ background: 'rgba(22, 163, 74, 0.1)' }}>
                    <div className={styles.structureTitle}>Week 12: Semifinals & Finals</div>
                    <div className={styles.structureDescription}>Championship weekend</div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Rules & Regulations */}
          <div className={styles.infoCard} style={{ marginBottom: '32px' }}>
            <h2 className={styles.infoCardTitle} style={{ marginBottom: '24px' }}>Rules & Regulations</h2>
            
            <div className={styles.infoGrid}>
              <div>
                <h3 className={`text-orange ${styles.rulesSubtitle}`}>Match Rules</h3>
                <ul className={styles.infoList}>
                  <li>Each match is best of 5 rounds</li>
                  <li>30-second programming phase per round</li>
                  <li>60-second battle phase per round</li>
                  <li>No timeouts or pauses during execution</li>
                  <li>Points awarded for hits and positioning</li>
                  <li>Winner determined by rounds won (3/5)</li>
                  <li>Tie-breakers decided by total damage dealt</li>
                </ul>
              </div>
              <div>
                <h3 className={`text-blue ${styles.rulesSubtitle}`}>Code of Conduct</h3>
                <ul className={styles.infoList}>
                  <li>Respectful behavior toward all participants</li>
                  <li>No coaching during matches</li>
                  <li>Disputes resolved by referee decision</li>
                  <li>Unsportsmanlike conduct results in disqualification</li>
                  <li>Programming must be done individually</li>
                  <li>No external assistance or pre-written code</li>
                  <li>Equipment tampering strictly prohibited</li>
                </ul>
              </div>
            </div>
          </div>

          {/* Prizes & Recognition */}
          <div className={styles.infoCard} style={{ marginBottom: '32px' }}>
            <h2 className={styles.infoCardTitle} style={{ marginBottom: '24px' }}>Prize Structure</h2>
            
            <div className={styles.prizeGrid}>
              <div className={styles.prizeCard} style={{ background: 'linear-gradient(135deg, rgba(255, 215, 0, 0.1), rgba(255, 215, 0, 0.2))' }}>
                <div className={styles.prizeIcon}>🥇</div>
                <div className={styles.prizeRank}>Champion</div>
                <div className={styles.prizeAmount} style={{ color: '#ffd700' }}>$2,000</div>
                <div className={styles.prizeExtras}>+ Trophy + Title Defense Rights</div>
              </div>
              <div className={styles.prizeCard} style={{ background: 'linear-gradient(135deg, rgba(192, 192, 192, 0.1), rgba(192, 192, 192, 0.2))' }}>
                <div className={styles.prizeIcon}>🥈</div>
                <div className={styles.prizeRank}>Runner-up</div>
                <div className={styles.prizeAmount} style={{ color: '#c0c0c0' }}>$1,000</div>
                <div className={styles.prizeExtras}>+ Medal + Recognition</div>
              </div>
              <div className={styles.prizeCard} style={{ background: 'linear-gradient(135deg, rgba(205, 127, 50, 0.1), rgba(205, 127, 50, 0.2))' }}>
                <div className={styles.prizeIcon}>🥉</div>
                <div className={styles.prizeRank}>Third Place</div>
                <div className={styles.prizeAmount} style={{ color: '#cd7f32' }}>$500</div>
                <div className={styles.prizeExtras}>+ Medal + Recognition</div>
              </div>
            </div>
            
            <div className={styles.prizeNote}>
              All playoff participants receive achievement certificates and ranking points for next season
            </div>
          </div>

          {/* Registration */}
          <div className={styles.infoCard}>
            <div style={{ textAlign: 'center' }}>
              <h2 className={styles.infoCardTitle} style={{ marginBottom: '16px' }}>Ready to Compete?</h2>
              <p className={styles.infoCardContent} style={{ marginBottom: '24px' }}>
                Join the most competitive robot programming league. Next season starts January 15th.
              </p>
              <div style={{ marginBottom: '16px' }}>
                <button 
                  className={`${styles.ctaButton} ${styles.ctaOrange}`} 
                  onClick={() => setCurrentPage('auth')}
                >
                  REGISTER FOR SEASON ($500)
                </button>
              </div>
              <div className={styles.registrationNote}>
                Registration includes: Season entry, playoff eligibility, equipment usage, and coaching sessions
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default RegularSeasonInfoPage;