// frontend/src/pages/DashboardPage/DashboardPage.tsx - Main hub after login
import React, { useState, useEffect } from 'react';
import { PageType } from '../../types';
import styles from './DashboardPage.module.css';

interface DashboardPageProps {
  setCurrentPage: (page: PageType) => void;
}

const DashboardPage: React.FC<DashboardPageProps> = ({ setCurrentPage }) => {
  const [username, setUsername] = useState<string>('');
  const [userStats, setUserStats] = useState({
    credits: 0,
    rating: 1200,
    wins: 0,
    losses: 0,
    classesEnrolled: 0
  });

  useEffect(() => {
    // Get username from localStorage
    const storedUsername = localStorage.getItem('username') || 'Pilot';
    setUsername(storedUsername);

    // TODO: Fetch user stats from API
    fetchUserStats();
  }, []);

  const fetchUserStats = async () => {
    try {
      const token = localStorage.getItem('authToken');
      if (!token) return;

      const response = await fetch(`${process.env.REACT_APP_API_URL}/users/profile`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      if (response.ok) {
        const profile = await response.json();
        setUserStats({
          credits: profile.credits || 0,
          rating: profile.rating || 1200,
          wins: profile.wins || 0,
          losses: profile.losses || 0,
          classesEnrolled: 0 // TODO: Add to API
        });
      }
    } catch (error) {
      console.error('Error fetching user stats:', error);
    }
  };

  const handleNavigation = (destination: PageType) => {
    console.log(`Navigating to: ${destination}`);
    setCurrentPage(destination);
  };

  const formatTime = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Morning';
    if (hour < 17) return 'Afternoon';
    return 'Evening';
  };

  return (
    <div className={styles.dashboardPage}>
      <div className={styles.container}>
        {/* Welcome Header */}
        <div className={styles.welcomeSection}>
          <div className={styles.welcomeContent}>
            <h1 className={styles.welcomeTitle}>
              Good {formatTime()}, {username}!
            </h1>
            <p className={styles.welcomeSubtitle}>
              Ready to explore, learn, and compete? Choose your next adventure.
            </p>
          </div>
          <div className={styles.statsOverview}>
            <div className={styles.statItem}>
              <div className={styles.statValue}>{userStats.credits}</div>
              <div className={styles.statLabel}>Credits</div>
            </div>
            <div className={styles.statItem}>
              <div className={styles.statValue}>{userStats.rating}</div>
              <div className={styles.statLabel}>Rating</div>
            </div>
            <div className={styles.statItem}>
              <div className={styles.statValue}>{userStats.wins}W / {userStats.losses}L</div>
              <div className={styles.statLabel}>Record</div>
            </div>
          </div>
        </div>

        {/* Main Navigation Cards */}
        <div className={styles.navGrid}>

                    {/* Classes Card */}
          <div className={styles.navCard} onClick={() => handleNavigation('class-selection')}>
            <div className={styles.cardContent}>
              <h3 className={styles.cardTitle}>Robotics Academy</h3>
              <p className={styles.cardDescription}>
                Enroll in hands-on robotics classes and learn from expert instructors
              </p>
              <div className={styles.cardStats}>
                <span className={styles.statBadge}>
                  📚 {userStats.classesEnrolled} classes enrolled
                </span>
              </div>
            </div>
            <div className={styles.cardArrow}>→</div>
          </div>

          {/* Battle Card */}
          <div className={styles.navCard} onClick={() => handleNavigation('booking')}>
            <div className={styles.cardContent}>
              <h3 className={styles.cardTitle}>Battle Arena</h3>
              <p className={styles.cardDescription}>
                Book matches, compete with other pilots, and climb the leaderboards
              </p>
              <div className={styles.cardStats}>
                <span className={styles.statBadge}>
                  💰 {userStats.credits} credits available
                </span>
              </div>
            </div>
            <div className={styles.cardArrow}>→</div>
          </div>



          {/* Tournament Card */}
          <div className={styles.navCard} onClick={() => handleNavigation('tournaments')}>
            <div className={styles.cardContent}>
              <h3 className={styles.cardTitle}>Tournaments</h3>
              <p className={styles.cardDescription}>
                Join competitive tournaments and prove your skills against the best
              </p>
              <div className={styles.cardStats}>
                <span className={styles.statBadge}>
                  🔥 Weekly Friday events
                </span>
              </div>
            </div>
            <div className={styles.cardArrow}>→</div>
          </div>
        </div>

        {/* Recent Activity */}
        <div className={styles.recentActivity}>
          <h2 className={styles.sectionTitle}>Recent Activity</h2>
          <div className={styles.activityCard}>
            <div className={styles.activityIcon}>🎯</div>
            <div className={styles.activityContent}>
              <h4>Welcome to the Arena!</h4>
              <p>You've successfully joined our robotics community. Explore classes, book battles, or compete in tournaments.</p>
              <span className={styles.activityTime}>Just now</span>
            </div>
          </div>
        </div>

        {/* Help Section */}
        <div className={styles.helpSection}>
          <div className={styles.helpCard}>
            <h3 className={styles.helpTitle}>Need Help Getting Started?</h3>
            <p className={styles.helpDescription}>
              New to robotics? Check out our academy for beginner-friendly classes, 
              or dive into casual battles to practice your skills.
            </p>
            <div className={styles.helpActions}>
              <button 
                className={styles.helpButton}
                onClick={() => handleNavigation('academy')}
              >
                Explore Academy
              </button>
              <button 
                className={styles.helpButton}
                onClick={() => handleNavigation('casual-play-info')}
              >
                Learn About Battles
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DashboardPage;