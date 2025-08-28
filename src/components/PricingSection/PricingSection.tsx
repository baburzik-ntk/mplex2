import React from 'react';
import { PageType } from '../../types';
import styles from './PricingSection.module.css';

interface PricingSectionProps {
  setCurrentPage: (page: PageType) => void;
}

const PricingSection: React.FC<PricingSectionProps> = ({ setCurrentPage }) => {
  return (
    <section className={styles.section}>
      <div className={styles.sectionBorderTop}></div>
      <div className={styles.container}>
        <div className={styles.header}>
          <div className={styles.labelWrapper}>
            <div>🏆</div>
            <div className={styles.label}>Play</div>
          </div>
          <h2 className={styles.title}>Choose your battle path</h2>
        </div>
        
        <div className={styles.pricingGrid}>
          <div className={styles.pricingCard}>
            <h3 className={styles.pricingTitle}>Friday Tournaments</h3>
            <div className={`${styles.pricingAmount} ${styles.textGreen}`}>FREE</div>
            <p className={styles.pricingDescription}>Weekly tournaments. First 20 players enter free! $100 prize pool.</p>
            <div style={{ marginBottom: '12px' }}>
              <button 
                className={`${styles.ctaButton} ${styles.ctaGreen}`} 
                onClick={() => setCurrentPage('auth')}
              >
                Register
              </button>
            </div>
            <button 
              className={styles.ctaButton} 
              onClick={() => setCurrentPage('friday-tournaments-info')}
            >
              More Info
            </button>
          </div>

          <div className={styles.pricingCard}>
            <h3 className={styles.pricingTitle}>Casual Play</h3>
            <div className={`${styles.pricingAmount} ${styles.textBlue}`}>FREE</div>
            <p className={styles.pricingDescription}>Drop-in matches anytime. Practice your skills and challenge other players.</p>
            <div style={{ marginBottom: '12px' }}>
              <button 
                className={`${styles.ctaButton} ${styles.ctaBlue}`} 
                onClick={() => setCurrentPage('auth')}
              >
                Start Playing
              </button>
            </div>
            <button 
              className={styles.ctaButton} 
              onClick={() => setCurrentPage('casual-play-info')}
            >
              More Info
            </button>
          </div>
        </div>
      </div>
      <div className={`${styles.sectionBorder} ${styles.borderLeft}`}></div>
      <div className={`${styles.sectionBorder} ${styles.borderRight}`}></div>
    </section>
  );
};

export default PricingSection;