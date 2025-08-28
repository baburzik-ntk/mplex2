import React from 'react';
import { PageType } from '../../types';
import styles from './Footer.module.css';

interface FooterProps {
  setCurrentPage?: (page: PageType) => void;
}

const Footer: React.FC<FooterProps> = ({ setCurrentPage }) => {
  const handleNavigation = (page: PageType) => {
    if (setCurrentPage) {
      setCurrentPage(page);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  return (
    <footer className={styles.footer}>
      <div className={styles.mainFooter}>
        <div className={styles.logoWrapper}>
          <div className={styles.logo}>MACHINE.COMPLEX</div>
          <div className={styles.description}>All Systems Operational</div>
          <div className={styles.address}>
            <div>Dulles Town Center</div>
            <div>21100 Dulles Town Cir</div>
            <div>Sterling, VA 20166</div>
          </div>
        </div>

        <div className={styles.footerSection}>
          <h4 className={styles.sectionTitle}>Learn</h4>
          <div className={styles.linkGroup}>
            <button onClick={() => handleNavigation('academy')} className={styles.footerLink}>
              Academy Programs
            </button>
            <button onClick={() => handleNavigation('how-to-play')} className={styles.footerLink}>
              How to Play
            </button>
            <button onClick={() => handleNavigation('casual-play-info')} className={styles.footerLink}>
              Casual Play
            </button>
            <button onClick={() => handleNavigation('friday-tournaments-info')} className={styles.footerLink}>
              Friday Tournaments
            </button>
          </div>
        </div>

        <div className={styles.footerSection}>
          <h4 className={styles.sectionTitle}>Compete</h4>
          <div className={styles.linkGroup}>
            <button onClick={() => handleNavigation('booking')} className={styles.footerLink}>
              Battle Arena
            </button>
            <button onClick={() => handleNavigation('leaderboard')} className={styles.footerLink}>
              Leaderboard
            </button>
            <button onClick={() => handleNavigation('tournaments')} className={styles.footerLink}>
              Tournaments
            </button>
          </div>
        </div>

        <div className={styles.footerSection}>
          <h4 className={styles.sectionTitle}>Connect</h4>
          <div className={styles.linkGroup}>
            <a href="https://www.instagram.com/machine.complex/" target="_blank" rel="noopener noreferrer" className={styles.footerLink}>
              Instagram
            </a>
            <a href="https://discord.com/invite/dMqgC5VT9a" target="_blank" rel="noopener noreferrer" className={styles.footerLink}>
              Discord
            </a>
            <a href="mailto:support@mplex.io" className={styles.footerLink}>
              Contact Us
            </a>
          </div>
        </div>

        <div className={styles.verticalLine}></div>
      </div>

      <div className={styles.secondaryFooter}>
        <div className={styles.secondaryFooterContent}>
          <div className={`${styles.borderBase} ${styles.borderLeft}`}></div>
          <div className={`${styles.borderBase} ${styles.borderRight}`}></div>
          <div className={styles.secondaryFooterContentRow}>
            <span className={styles.secondaryFooterText}>©2025 Machine.Complex</span>
            <span className={styles.secondaryFooterText}>Building the Imagination</span>
          </div>
          <div className={styles.secondaryFooterContentRow}>
            <div className={styles.legalLinks}>
              <button onClick={() => handleNavigation('safety-waiver-terms')} className={styles.legalLink}>
                Safety & Terms
              </button>
              <a href="#" className={styles.legalLink}>Privacy Policy</a>
              <a href="#" className={styles.legalLink}>Terms of Service</a>
            </div>
            <div className={styles.socialLinks}>
              <a href="https://www.instagram.com/machine.complex/" target="_blank" rel="noopener noreferrer" className={styles.socialLink}>
                Instagram
              </a>
              <a href="https://discord.com/invite/dMqgC5VT9a" target="_blank" rel="noopener noreferrer" className={styles.socialLink}>
                Discord
              </a>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;