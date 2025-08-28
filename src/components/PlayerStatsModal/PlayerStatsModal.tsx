// frontend/src/components/PlayerStatsModal/PlayerStatsModal.tsx
import React, { useState, useEffect } from 'react';
import { PlayerStatsModalProps, PlayerStats } from '../../types';
import styles from './PlayerStatsModal.module.css';

const PlayerStatsModal: React.FC<PlayerStatsModalProps> = ({ isOpen, onClose, playerId }) => {
  const [playerStats, setPlayerStats] = useState<PlayerStats | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:3000/api';

  useEffect(() => {
    if (isOpen && playerId) {
      fetchPlayerStats();
    }
  }, [isOpen, playerId]);

  const fetchPlayerStats = async () => {
    if (!playerId) return;
    
    setLoading(true);
    setError('');
    
    try {
      const response = await fetch(`${API_URL}/stats/player/${playerId}`);
      
      if (!response.ok) {
        throw new Error('Failed to fetch player stats');
      }
      
      const data = await response.json();
      setPlayerStats(data);
    } catch (err) {
      console.error('Error fetching player stats:', err);
      setError('Failed to load player statistics');
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });
  };

  const getRatingChangeColor = (change: number) => {
    if (change > 0) return 'text-green';
    if (change < 0) return 'text-red';
    return '';
  };

  const formatRatingChange = (change: number) => {
    if (!change || change === 0) return '';
    return change > 0 ? `+${change} pts` : `${change} pts`;
  };

  return (
    <div className={`${styles.playerModal} ${isOpen ? styles.active : ''}`} onClick={onClose}>
      <div className={styles.playerModalContent} onClick={(e) => e.stopPropagation()}>
        {loading ? (
          <div style={{ textAlign: 'center', padding: '48px' }}>
            <div className={styles.spinner}></div>
            <p>Loading player stats...</p>
          </div>
        ) : error ? (
          <div style={{ textAlign: 'center', padding: '48px', color: '#dc2626' }}>
            <p>{error}</p>
            <button onClick={fetchPlayerStats} style={{ marginTop: '16px' }}>
              Retry
            </button>
          </div>
        ) : playerStats ? (
          <>
            <div className={styles.playerHeader}>
              <div className={styles.playerTitle}>
                <div className={styles.playerAvatar}>{playerStats.avatar}</div>
                <div className={styles.playerDetails}>
                  <h2>{playerStats.name}</h2>
                  <div className={styles.playerBadges}>
                    {playerStats.badges.map((badge, index) => (
                      <span key={index} className={styles.badge}>{badge}</span>
                    ))}
                  </div>
                  {playerStats.memberSince && (
                    <div style={{ fontSize: '12px', color: '#6b7280', marginTop: '4px' }}>
                      Member since {formatDate(playerStats.memberSince)}
                    </div>
                  )}
                </div>
              </div>
              <button className={styles.closeModal} onClick={onClose}>&times;</button>
            </div>
            
            <div className={styles.playerStatsGrid}>
              <div className={styles.playerStatCard}>
                <div className={`${styles.playerStatNumber} text-orange`}>{playerStats.rating}</div>
                <div className={styles.playerStatLabel}>Current Rating</div>
              </div>
              <div className={styles.playerStatCard}>
                <div className={`${styles.playerStatNumber} text-green`}>{playerStats.wins}</div>
                <div className={styles.playerStatLabel}>Total Wins</div>
              </div>
              <div className={styles.playerStatCard}>
                <div className={`${styles.playerStatNumber} text-red`}>{playerStats.losses}</div>
                <div className={styles.playerStatLabel}>Total Losses</div>
              </div>
              <div className={styles.playerStatCard}>
                <div className={`${styles.playerStatNumber} text-blue`}>{playerStats.winRate}%</div>
                <div className={styles.playerStatLabel}>Win Rate</div>
              </div>
              <div className={styles.playerStatCard}>
                <div className={styles.playerStatNumber}>{playerStats.streak}</div>
                <div className={styles.playerStatLabel}>Current Streak</div>
              </div>
              <div className={styles.playerStatCard}>
                <div className={`${styles.playerStatNumber} text-orange`}>{playerStats.peakRating}</div>
                <div className={styles.playerStatLabel}>Peak Rating</div>
              </div>
              <div className={styles.playerStatCard}>
                <div className={styles.playerStatNumber}>#{playerStats.rank}</div>
                <div className={styles.playerStatLabel}>Global Rank</div>
              </div>
              <div className={styles.playerStatCard}>
                <div className={styles.playerStatNumber}>{playerStats.totalMatches || 0}</div>
                <div className={styles.playerStatLabel}>Total Matches</div>
              </div>
            </div>
            
            <div className={styles.matchHistory}>
              <h3>Recent Match History</h3>
              {playerStats.matchHistory.length > 0 ? (
                <div>
                  {playerStats.matchHistory.map((match, index) => (
                    <div key={match.id || index} className={styles.matchItem}>
                      <div className={styles.matchResult}>
                        <div className={`${styles.matchOutcome} ${match.result}`}>
                          {match.result === 'win' ? 'W' : 'L'}
                        </div>
                        <div className={styles.matchDetails}>
                          <div className={styles.matchOpponent}>
                            vs {match.opponent}
                            {match.opponentRating && (
                              <span style={{ fontSize: '10px', color: '#6b7280', marginLeft: '4px' }}>
                                ({match.opponentRating})
                              </span>
                            )}
                          </div>
                          <div className={styles.matchScore}>{match.score}</div>
                        </div>
                      </div>
                      <div className={styles.matchMeta}>
                        <div>{formatDate(match.date)}</div>
                        {match.ratingChange !== undefined && (
                          <div className={getRatingChangeColor(match.ratingChange)}>
                            {formatRatingChange(match.ratingChange)}
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p style={{ textAlign: 'center', color: '#6b7280', padding: '24px' }}>
                  No matches played yet
                </p>
              )}
            </div>
            
            {playerStats.lastActive && (
              <div style={{ 
                textAlign: 'center', 
                fontSize: '12px', 
                color: '#6b7280', 
                marginTop: '24px',
                paddingTop: '16px',
                borderTop: '1px solid #e5e7eb'
              }}>
                Last active: {formatDate(playerStats.lastActive)}
              </div>
            )}
          </>
        ) : null}
      </div>
    </div>
  );
};

export default PlayerStatsModal;