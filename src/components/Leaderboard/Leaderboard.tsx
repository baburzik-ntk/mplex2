import React, { useState, useEffect } from 'react';
import { LeaderboardProps, DivisionType, LeaderboardPlayer } from '../../types';
import styles from './Leaderboard.module.css';

const Leaderboard: React.FC<LeaderboardProps> = ({ showPlayerStats }) => {
  const [activeDivision, setActiveDivision] = useState<DivisionType | 'global'>('global');
  const [leaderboardData, setLeaderboardData] = useState<LeaderboardPlayer[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  
  const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:3000/api';

  useEffect(() => {
    fetchLeaderboard();
  }, [activeDivision]);

  const fetchLeaderboard = async () => {
    setLoading(true);
    setError('');
    
    try {
      // Fetch leaderboard - if global, don't send division parameter
      const url = activeDivision === 'global' 
        ? `${API_URL}/matches/leaderboard`
        : `${API_URL}/matches/leaderboard?division=${activeDivision}`;
      
      const response = await fetch(url);
      
      if (!response.ok) {
        throw new Error('Failed to fetch leaderboard');
      }
      
      const data = await response.json();
      
      // Transform the data to match our component's needs
      const transformedData = data.map((player: any, index: number) => ({
        ...player,
        rank: index + 1,
        avatar: player.username.substring(0, 2).toUpperCase(),
        // Convert snake_case to camelCase for display
        winRate: player.win_rate,
        streak: formatStreak(player.current_streak),
        // Calculate badges based on stats
        badges: calculateBadges(player)
      }));
      
      setLeaderboardData(transformedData);
    } catch (err) {
      console.error('Error fetching leaderboard:', err);
      setError('Failed to load leaderboard');
    } finally {
      setLoading(false);
    }
  };

  const calculateBadges = (player: any): string[] => {
    const badges: string[] = [];
    if (player.total_matches >= 100) badges.push('Veteran');
    if (player.wins >= 50) badges.push('Champion');
    if (player.rating >= 1800) badges.push('Master');
    if (player.current_streak >= 10) badges.push('Hot');
    if (player.win_rate >= 70) badges.push('Elite');
    return badges;
  };

  const formatStreak = (streak: number): string => {
    if (streak === 0) return '0';
    return streak > 0 ? `W${streak}` : `L${Math.abs(streak)}`;
  };

  const formatLastActive = (dateString: string | null): string => {
    if (!dateString) return 'Never';
    
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));
    
    if (diffDays === 0) return 'Today';
    if (diffDays === 1) return 'Yesterday';
    if (diffDays < 7) return `${diffDays} days ago`;
    if (diffDays < 30) return `${Math.floor(diffDays / 7)} weeks ago`;
    return `${Math.floor(diffDays / 30)} months ago`;
  };

  const formatDivision = (division: string | undefined): string => {
    if (!division) return 'Unknown';
    switch (division) {
      case 'commander': return 'Commander';
      case 'acolyte': return 'Acolyte';
      case 'cadet': return 'Cadet';
      case 'recruit': return 'Recruit';
      default: return division;
    }
  };

  const getRankBadgeClass = (rank: number): string => {
    if (rank === 1) return `${styles.rankBadge} ${styles.gold}`;
    if (rank === 2) return `${styles.rankBadge} ${styles.silver}`;
    if (rank === 3) return `${styles.rankBadge} ${styles.bronze}`;
    return styles.rankBadge;
  };

  const getRatingClass = (rating: number): string => {
    return rating > 2500 ? styles.ratingHigh : styles.ratingMid;
  };

  const getWinRateClass = (winRate: number): string => {
    return winRate > 70 ? styles.high : styles.mid;
  };

  const getStreakClass = (streak: string): string => {
    return streak.startsWith('W') ? styles.winStreak : styles.lossStreak;
  };

  if (loading) {
    return (
      <div style={{ textAlign: 'center', padding: '48px' }}>
        <div className="leaderboard-spinner"></div>
        <p>Loading leaderboard...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div style={{ textAlign: 'center', padding: '48px', color: '#dc2626' }}>
        <p>{error}</p>
        <button onClick={fetchLeaderboard} className="leaderboard-retry-button">
          Retry
        </button>
      </div>
    );
  }

  return (
    <div>
      {/* Division Tabs */}
      <div className={styles.divisionTabs}>
        <button 
          className={`${styles.divisionTab} ${activeDivision === 'global' ? styles.active : ''}`}
          onClick={() => setActiveDivision('global')}
        >
          Global
        </button>
        <button 
          className={`${styles.divisionTab} ${activeDivision === 'commander' ? styles.active : ''}`}
          onClick={() => setActiveDivision('commander')}
        >
          Commander (18+)
        </button>
        <button 
          className={`${styles.divisionTab} ${activeDivision === 'acolyte' ? styles.active : ''}`}
          onClick={() => setActiveDivision('acolyte')}
        >
          Acolyte (13-17)
        </button>
        <button 
          className={`${styles.divisionTab} ${activeDivision === 'cadet' ? styles.active : ''}`}
          onClick={() => setActiveDivision('cadet')}
        >
          Cadet (10-12)
        </button>
        <button 
          className={`${styles.divisionTab} ${activeDivision === 'recruit' ? styles.active : ''}`}
          onClick={() => setActiveDivision('recruit')}
        >
          Recruit (7-9)
        </button>
      </div>
      
      {/* Leaderboard Table */}
      <div className={styles.leaderboardContainer}>
        <div className={`${styles.leaderboardHeader} ${activeDivision === 'global' ? styles.global : ''}`}>
          <div className={styles.leaderboardCol}>Rank</div>
          <div className={styles.leaderboardCol}>Pilot</div>
          <div className={styles.leaderboardCol}>Rating</div>
          <div className={styles.leaderboardCol}>W/L</div>
          <div className={styles.leaderboardCol}>Win Rate</div>
          <div className={styles.leaderboardCol}>Streak</div>
          {activeDivision === 'global' && (
            <div className={styles.leaderboardCol}>Division</div>
          )}
          <div className={styles.leaderboardCol}>Last Active</div>
        </div>
        
        {leaderboardData.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '48px', color: '#6b7280' }}>
            <p>No players have competed yet. Be the first!</p>
          </div>
        ) : (
          leaderboardData.map((player) => (
            <div 
              key={player.id}
              className={`${styles.leaderboardRow} ${activeDivision === 'global' ? styles.global : ''}`}
              onClick={() => showPlayerStats(player.id)}
            >
              <div className={styles.leaderboardCol}>
                <span className={getRankBadgeClass(player.rank || 0)}>{player.rank}</span>
              </div>
              <div className={styles.leaderboardCol}>
                <div className={styles.pilotInfo}>
                  <span className={styles.pilotName}>{player.username}</span>
                  <div className={styles.pilotBadges}>
                    {player.badges?.map((badge: string, index: number) => (
                      <span key={index} className={styles.badge}>{badge}</span>
                    ))}
                  </div>
                </div>
              </div>
              <div className={styles.leaderboardCol}>
                <span className={`${styles.rating} ${getRatingClass(player.rating)}`}>
                  {player.rating}
                </span>
              </div>
              <div className={styles.leaderboardCol}>
                <span className={styles.wins}>{player.wins}</span>/<span className={styles.losses}>{player.losses}</span>
              </div>
              <div className={styles.leaderboardCol}>
                <span className={`${styles.winRate} ${getWinRateClass(player.winRate || 0)}`}>
                  {player.winRate}%
                </span>
              </div>
              <div className={styles.leaderboardCol}>
                <span className={`${styles.streak} ${getStreakClass(player.streak || '0')}`}>
                  {player.streak}
                </span>
              </div>
              {activeDivision === 'global' && (
                <div className={styles.leaderboardCol}>
                  <span className={styles.divisionBadge}>
                    {formatDivision(player.ageDivision)}
                  </span>
                </div>
              )}
              <div className={styles.leaderboardCol}>
                <span className={styles.lastActive}>{formatLastActive(player.last_active)}</span>
              </div>
            </div>
          ))
        )}
      </div>
      
      <style>{`
        .leaderboard-spinner {
          width: 40px;
          height: 40px;
          border: 3px solid #f3f3f3;
          border-top: 3px solid #ff6b35;
          border-radius: 50%;
          animation: leaderboard-spin 1s linear infinite;
          margin: 0 auto;
        }
        
        @keyframes leaderboard-spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
        
        .leaderboard-retry-button {
          margin-top: 16px;
          padding: 8px 24px;
          background: #ff6b35;
          color: white;
          border: none;
          border-radius: 4px;
          font-weight: 600;
          cursor: pointer;
          transition: background 0.3s ease;
        }
        
        .leaderboard-retry-button:hover {
          background: #e55a2b;
        }
      `}</style>
    </div>
  );
};

export default Leaderboard;