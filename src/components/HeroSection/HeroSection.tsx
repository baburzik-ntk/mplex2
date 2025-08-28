// frontend/src/components/HeroSection/HeroSection.tsx
import React from 'react';
import { PageType } from '../../types';
import { useTab } from '../../contexts/TabContext';
import styles from './HeroSection.module.css';

interface HeroSectionProps {
  setCurrentPage: (page: PageType) => void;
}

const HeroSection: React.FC<HeroSectionProps> = ({ setCurrentPage }) => {
  const { activeTab, setActiveTab } = useTab();

  return (
    <section className={styles.section}>
      <div className={styles.hero}>
        <div className={styles.content}>
          {/* Tab Navigation */}
          <div className={styles.tabNavigation}>
            <button
              className={`${styles.tab} ${activeTab === 'academy' ? styles.activeTab : ''}`}
              onClick={() => setActiveTab('academy')}
            >
              🎓 Academy
            </button>
            <button
              className={`${styles.tab} ${activeTab === 'game' ? styles.activeTab : ''}`}
              onClick={() => setActiveTab('game')}
            >
              ⚔️ Battle Arena
            </button>
          </div>

          <div className={styles.textContent}>
            {activeTab === 'academy' ? (
              // Academy Content
              <>
                <h1 className={styles.title}>
                  Build Tomorrow's Innovators
                </h1>
                <p className={styles.description}>
                  Professional robotics education for ages 7-17. Master programming and engineering, 
                  through hands-on projects with industry-grade robot kits. From Micro:bit 
                  foundations to Arduino to advanced ROS development - every student takes home their robot!
                </p>
                
                <div className={styles.ctaGroup}>
                  <div className={styles.ctaWrapper}>
                    <button
                      className={styles.cta}
                      onClick={() => setCurrentPage('academy' as PageType)}
                    >
                      Explore Our Programs
                    </button>
                    
                    {/* CTA Corner decorations */}
                    <div className={styles.ctaLeftTopCorner}></div>
                    <div className={styles.ctaLeftBottomCorner}></div>
                    <div className={styles.ctaRightTopCorner}></div>
                    <div className={styles.ctaRightBottomCorner}></div>
                  </div>
                </div>
              </>
            ) : (
              // Game Content
              <>
                <h1 className={styles.title}>
                  Strategize. Execute. Conquer.
                </h1>
                <p className={styles.description}>
                  A real-time robotic strategy game where you command advanced tech machines 
                  and your tactics determine victory! Digital meets physical combat - 
                  real robots, real battles, real competition.
                </p>
                
                <div className={styles.ctaGroup}>
                  <div className={styles.ctaWrapper}>
                    <button
                      className={styles.cta}
                      onClick={() => setCurrentPage('booking' as PageType)}
                    >
                      Join the Battle
                    </button>
                    
                    {/* CTA Corner decorations */}
                    <div className={styles.ctaLeftTopCorner}></div>
                    <div className={styles.ctaLeftBottomCorner}></div>
                    <div className={styles.ctaRightTopCorner}></div>
                    <div className={styles.ctaRightBottomCorner}></div>
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
        
        {/* Decorative borders */}
        <div className={`${styles.border} ${styles.borderLeft}`}></div>
        <div className={`${styles.border} ${styles.borderRight}`}></div>
      </div>

      {/* Stats Section - Dynamic based on active tab */}
      <div className={styles.stats}>
        <div className={styles.statsBorderTop}></div>
        <div className={styles.statsContent}>
          <div className={styles.statsTableHeader}>
            {activeTab === 'academy' ? (
              <>
                🎓 MACHINE COMPLEX ACADEMY - Empowering Future Innovators<br/>
                <strong>3 Age Groups | Professional Robot Kits Included </strong><br/>
                Learn robotics from Micro:bit basics to Arduino to professional ROS development
              </>
            ) : (
              <>
                ⚔️ ROBOT BATTLE ARENA - Real Robots, Real Competition<br/>
                <strong>Strategic Programming | Live Combat | Skill-Based Matchmaking</strong><br/>
                Master tactics through three phases: Program, Execute, Battle
              </>
            )}
          </div>
        </div>
        <div className={styles.statsBorderBottom}></div>
      </div>
    </section>
  );
};

export default HeroSection;