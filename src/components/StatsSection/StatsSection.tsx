import React, { useState, useEffect } from 'react';
import Leaderboard from '../Leaderboard/Leaderboard';
import styles from './StatsSection.module.css';

interface StatsSectionProps {
  showPlayerStats: (playerId: string) => void;
}

const StatsSection: React.FC<StatsSectionProps> = ({ showPlayerStats }) => {
  const [platformStats, setPlatformStats] = useState({
    totalMatches: 0,
    activePilots: 0
  });
  const [loading, setLoading] = useState(true);
  
  const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:3000/api';

  useEffect(() => {
    fetchPlatformStats();
  }, []);

  const fetchPlatformStats = async () => {
    try {
      const response = await fetch(`${API_URL}/stats/overview`);
      
      if (!response.ok) {
        throw new Error('Failed to fetch platform stats');
      }
      
      const data = await response.json();
      setPlatformStats(data);
    } catch (err) {
      console.error('Error fetching platform stats:', err);
      // Set default values on error
      setPlatformStats({
        totalMatches: 0,
        activePilots: 0
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className={styles.section}>
      <div className={styles.sectionBorderTop}></div>
      <div className={styles.container}>
        <div className={styles.header}>
          <div className={styles.labelWrapper}>
            <div>📊</div>
            <div className={styles.label}>Live Competition Stats</div>
          </div>
          <h2 className={styles.title}>Current season leaderboards</h2>
        </div>
        
        <Leaderboard showPlayerStats={showPlayerStats} />
        
        {/* Quick Stats */}
        <div className={styles.quickStatsGrid}>
          <div className={styles.quickStat}>
            <div className={styles.statNumber}>
              {loading ? '...' : platformStats.totalMatches.toLocaleString()}
            </div>
            <div className={styles.statLabel}>Matches Played This Season</div>
          </div>
          <div className={styles.quickStat}>
            <div className={styles.statNumber}>
              {loading ? '...' : platformStats.activePilots.toLocaleString()}
            </div>
            <div className={styles.statLabel}>
              {platformStats.totalMatches > 0 ? 'Active Pilots' : 'Registered Pilots'}
            </div>
          </div>
        </div>
      </div>
      <div className={`${styles.sectionBorder} ${styles.borderLeft}`}></div>
      <div className={`${styles.sectionBorder} ${styles.borderRight}`}></div>
    </section>
  );
};

export default StatsSection;