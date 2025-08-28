// frontend/src/pages/LeaderboardPage/LeaderboardPage.tsx
import React, { useState, useEffect } from 'react';
import { PageType } from '../../types';
import Leaderboard from '../../components/Leaderboard/Leaderboard';
import styles from './LeaderboardPage.module.css';

interface LeaderboardPageProps {
  setCurrentPage: (page: PageType) => void;
  showPlayerStats: (playerId: string) => void;
}

const LeaderboardPage: React.FC<LeaderboardPageProps> = ({ setCurrentPage, showPlayerStats }) => {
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
    <div className={`page active ${styles.leaderboardPage}`}>
      {/* Hero Section */}
      <section className={styles.heroSection}>
        <div className={styles.heroContainer}>
          <div className={styles.heroContent}>
            <div className={styles.labelWrapper}>
              <div className={styles.heroIcon}>📊</div>
              <div className={styles.heroLabel}>Live Competition Stats</div>
            </div>
            <h1 className={styles.heroTitle}>Season Leaderboards</h1>
            <p className={styles.heroDescription}>
              See how you stack up against other robot pilots. Track rankings, win rates, 
              and climbing the competitive ladder in real-time battles.
            </p>
            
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
        </div>
      </section>

      {/* Leaderboard Section */}
      <section className={styles.leaderboardSection}>
        <div className={styles.container}>
          <Leaderboard showPlayerStats={showPlayerStats} />
        </div>
      </section>
    </div>
  );
};

export default LeaderboardPage;