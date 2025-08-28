import React, { useState, useEffect } from 'react';
import styles from './HowToPlayAnimation.module.css';

interface HowToPlayAnimationProps {
  isVisible: boolean;
}

const HowToPlayAnimation: React.FC<HowToPlayAnimationProps> = ({ isVisible }) => {
  const [currentPhase, setCurrentPhase] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [selectedCards, setSelectedCards] = useState<number[]>([]);
  const [timer, setTimer] = useState(30);
  const [battleTimer, setBattleTimer] = useState(60);
  const [score, setScore] = useState({ player: 0, opponent: 0 });
  const [tutorialStep, setTutorialStep] = useState(0);
  // Removed autoCardSelection state since we're syncing with tutorialStep

  const phases = [
    {
      title: "1. Programming Phase",
      subtitle: "30 seconds to plan your strategy",
      description: "Select 3 movement cards to program your robot's sequence. Think strategically about positioning and movement!",
      icon: "⚡",
      color: "var(--accent-orange)",
      tutorials: [
        "Welcome to the Programming Phase! 🎯",
        "You have 30 seconds to select your moves ⏰",
        "Click on movement cards to build your sequence 👆",
        "Choose 3 cards to program your robot's path 🤖",
        "Strategic positioning wins battles! 💪"
      ]
    },
    {
      title: "2. Execution Phase", 
      subtitle: "Watch your strategy unfold",
      description: "Robots execute programmed movements simultaneously on the battlefield. Positioning matters for the battle phase!",
      icon: "🤖",
      color: "var(--brand)",
      tutorials: [
        "Now watch your strategy come to life! 🎬",
        "Both robots execute moves simultaneously ⚡",
        "Your programmed sequence plays out step by step 🔄",
        "Position matters for the upcoming battle! 🎯",
        "Get ready for combat phase! ⚔️"
      ]
    },
    {
      title: "3. Battle Phase",
      subtitle: "60 seconds of real-time combat",
      description: "Control your tank's turret to aim and fire at your opponent. Score hits to win points and rounds!",
      icon: "🎯",
      color: "var(--accent-blue)",
      tutorials: [
        "Battle time! Take control of your turret 🔫",
        "Aim at your opponent to score hits 🎯",
        "You have 60 seconds of real-time combat ⏰",
        "Each hit earns you points! 💯",
        "Best positioning from programming phase helps! 🧠"
      ]
    }
  ];

  const movementCards = [
    { name: "Move Forward", icon: "⬆️", type: "movement", description: "Move one space forward" },
    { name: "Strafe Left", icon: "⬅️", type: "strafe", description: "Move left without turning" },
    { name: "Strafe Right", icon: "➡️", type: "strafe", description: "Move right without turning" },
    { name: "Turn Left", icon: "↺", type: "rotation", description: "Rotate 90° counterclockwise" },
    { name: "Turn Right", icon: "↻", type: "rotation", description: "Rotate 90° clockwise" },
    { name: "Diag Forward", icon: "↗️", type: "diagonal", description: "Move diagonally forward" },
    { name: "Move Back", icon: "⬇️", type: "movement", description: "Move one space backward" },
    { name: "Diag Back", icon: "↙️", type: "diagonal", description: "Move diagonally backward" }
  ];

  // Auto-advance phases - FIXED: Now matches the 3-second tutorial interval
  useEffect(() => {
    if (!isPlaying) return;
    
    const currentPhaseTutorials = phases[currentPhase].tutorials;
    const totalTutorialTime = currentPhaseTutorials.length * 1000; // 3 seconds per tutorial (matches interval below)
    
    const interval = setInterval(() => {
      setCurrentPhase((prev) => {
        const next = (prev + 1) % phases.length;
        if (next === 0) {
          setSelectedCards([]);
          setTimer(30);
          setBattleTimer(60);
          setScore({ player: 0, opponent: 0 });
          setTutorialStep(0);
        } else {
          setTutorialStep(0); // Reset tutorial step when changing phases
        }
        return next;
      });
    }, totalTutorialTime);

    return () => clearInterval(interval);
  }, [isPlaying, currentPhase, phases]);

  // Tutorial text animation - 3 seconds per sentence
  useEffect(() => {
    if (!isPlaying) return;
    
    const tutorialInterval = setInterval(() => {
      setTutorialStep((prev) => {
        const nextStep = prev + 1;
        const maxSteps = phases[currentPhase].tutorials.length;
        
        // Don't advance past the last tutorial for this phase
        if (nextStep >= maxSteps) {
          return prev; // Stay on the last tutorial
        }
        
        return nextStep;
      });
    }, 3000); // 3 seconds per tutorial sentence

    return () => clearInterval(tutorialInterval);
  }, [isPlaying, currentPhase, phases]);

  // ADDED: Reset tutorial step when phase changes manually
  useEffect(() => {
    setTutorialStep(0);
  }, [currentPhase]);

  // Auto-select cards during programming phase demo - synced with tutorial timing
  useEffect(() => {
    if (!isPlaying || currentPhase !== 0) return;
    
    const cardSelectionPattern = [0, 3, 6]; // Forward, Turn Left, Move Back
    
    // Select cards based on tutorial step instead of separate interval
    const selectCard = () => {
      if (tutorialStep === 2) {
        // Tutorial step 2: "Click on movement cards to build your sequence"
        setSelectedCards([0]); // Select first card (Move Forward)
      } else if (tutorialStep === 3) {
        // Tutorial step 3: "Choose 3 cards to program your robot's path"
        setSelectedCards([0, 3]); // Add second card (Turn Left)
      } else if (tutorialStep === 4) {
        // Tutorial step 4: "Strategic positioning wins battles!"
        setSelectedCards([0, 3, 6]); // Add third card (Move Back)
      } else if (tutorialStep === 0 || tutorialStep === 1) {
        // Clear cards at start
        setSelectedCards([]);
      }
    };

    selectCard();
  }, [isPlaying, currentPhase, tutorialStep]);

  // Programming phase timer
  useEffect(() => {
    if (currentPhase === 0 && isPlaying && timer > 0) {
      const timerInterval = setInterval(() => {
        setTimer((prev) => Math.max(0, prev - 1));
      }, 100);
      return () => clearInterval(timerInterval);
    }
  }, [currentPhase, isPlaying, timer]);

  // Battle phase timer and scoring
  useEffect(() => {
    if (currentPhase === 2 && isPlaying) {
      const battleInterval = setInterval(() => {
        setBattleTimer((prev) => Math.max(0, prev - 1));
      }, 100);

      const scoreInterval = setInterval(() => {
        if (Math.random() > 0.7) {
          setScore(prev => ({
            ...prev,
            player: prev.player + 1
          }));
        }
      }, 1500);

      return () => {
        clearInterval(battleInterval);
        clearInterval(scoreInterval);
      };
    }
  }, [currentPhase, isPlaying]);

  const handleCardSelect = (index: number) => {
    if (selectedCards.length < 3 && !selectedCards.includes(index)) {
      setSelectedCards([...selectedCards, index]);
    } else if (selectedCards.includes(index)) {
      setSelectedCards(selectedCards.filter(i => i !== index));
    }
  };

  const startAnimation = () => {
    setIsPlaying(!isPlaying);
    if (!isPlaying) {
      setCurrentPhase(0);
      setSelectedCards([]);
      setTimer(30);
      setBattleTimer(60);
      setScore({ player: 0, opponent: 0 });
      setTutorialStep(0);
    }
  };

  if (!isVisible) return null;

  return (
    <div className={styles.container}>
      {/* ✅ TUTORIAL BANNER AT TOP - Always Visible */}
      <div className={styles.tutorialContainerTop}>
        <div 
          key={`${currentPhase}-${tutorialStep}`}
          className={`${styles.tutorialTextTop} ${isPlaying ? styles.tutorialFadeIn : ''}`}
        >
          {isPlaying ? phases[currentPhase].tutorials[tutorialStep] : "Click 'Start Demo' below to begin the interactive tutorial and learn how to play Machine.Complex!"}
        </div>
      </div>

      {/* ✅ PHASE INDICATORS - No Header/Title */}
      <div className={styles.phaseIndicator}>
        {phases.map((phase, index) => (
          <div
            key={index}
            className={`${styles.phaseStep} ${index === currentPhase ? styles.active : ''}`}
            style={{ '--phase-color': phase.color } as React.CSSProperties}
            onClick={() => !isPlaying && setCurrentPhase(index)}
          >
            <span className={styles.phaseIcon}>{phase.icon}</span>
            <span className={styles.phaseTitle}>{phase.title}</span>
          </div>
        ))}
      </div>

      {/* ✅ MAIN DEMO AREA */}
      <div className={styles.gameArea}>
        
        {/* Programming Phase */}
        {currentPhase === 0 && (
          <div className={`${styles.phaseContent} ${styles.fadeIn}`}>
            <div className={styles.programmingPhase}>
              {/* Timer */}
              <div className={styles.timer}>
                <span className={styles.timerText}>{timer}s</span>
                <div className={styles.timerBar}>
                  <div
                    className={styles.timerProgress}
                    style={{ width: `${(timer / 30) * 100}%` }}
                  />
                </div>
              </div>
              
              {/* Card Selection */}
              <div className={styles.cardSection}>
                <h3 className={styles.sectionTitle}>
                  Select 3 Movement Cards (Click to select/deselect):
                </h3>
                <div className={styles.cardGrid}>
                  {movementCards.map((card, index) => (
                    <div
                      key={index}
                      className={`${styles.card} ${styles.cardBox} ${selectedCards.includes(index) ? styles.selected : ''} ${styles[card.type]} ${isPlaying && selectedCards.includes(index) ? styles.autoSelected : ''}`}
                      onClick={() => !isPlaying && handleCardSelect(index)}
                      title={card.description}
                    >
                      <div className={styles.cardIconBox}>{card.icon}</div>
                      <div className={styles.cardNameBox}>{card.name}</div>
                      {selectedCards.includes(index) && (
                        <div className={styles.cardOrder}>
                          {selectedCards.indexOf(index) + 1}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
                
                {/* Selected sequence display */}
                {selectedCards.length > 0 && (
                  <div className={`${styles.sequenceDisplay} ${styles.slideUp}`}>
                    <h4 className={styles.sequenceTitle}>
                      Your Sequence ({selectedCards.length}/3):
                    </h4>
                    <div className={styles.sequenceCards}>
                      {selectedCards.map((cardIndex, i) => (
                        <div
                          key={i}
                          className={`${styles.miniCard} ${styles[movementCards[cardIndex].type]}`}
                        >
                          {movementCards[cardIndex].icon}
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Execution Phase */}
        {currentPhase === 1 && (
          <div className={`${styles.phaseContent} ${styles.fadeIn}`}>
            <div className={styles.executionPhase}>
              {/* Battlefield */}
              <div className={styles.battlefield}>
                <div className={styles.grid}>
                  {Array.from({ length: 64 }, (_, i) => (
                    <div key={i} className={styles.gridCell} />
                  ))}
                </div>
                
                {/* Tank 1 (Your tank) */}
                <div
                  className={`${styles.tank} ${styles.playerTank} ${isPlaying ? styles.tankAnimation1 : ''}`}
                >
                  🚜
                </div>
                
                {/* Tank 2 (Opponent) */}
                <div
                  className={`${styles.tank} ${styles.enemyTank} ${isPlaying ? styles.tankAnimation2 : ''}`}
                >
                  🚜
                </div>
              </div>
              
              {/* Sequence Display */}
              <div className={styles.executionInfo}>
                <h3 className={styles.sectionTitle}>Executing Movement Sequences...</h3>
                <div className={styles.tankSequences}>
                  <div className={styles.tankSequence}>
                    <span className={styles.tankLabel}>Player 1:</span>
                    <div className={styles.sequenceCards}>
                      {(selectedCards.length > 0 ? selectedCards : [0, 1, 2]).slice(0, 3).map((cardIndex, i) => (
                        <div
                          key={i}
                          className={`${styles.miniCard} ${styles.player} ${isPlaying ? styles.sequenceHighlight : ''}`}
                          style={{ animationDelay: `${i * 1.3}s` }}
                        >
                          {movementCards[cardIndex]?.icon || '⬆️'}
                        </div>
                      ))}
                    </div>
                  </div>
                  
                  <div className={styles.tankSequence}>
                    <span className={styles.tankLabel}>Player 2:</span>
                    <div className={styles.sequenceCards}>
                      {['⬅️', '⬇️', '↻'].map((icon, i) => (
                        <div
                          key={i}
                          className={`${styles.miniCard} ${styles.enemy} ${isPlaying ? styles.sequenceHighlight : ''}`}
                          style={{ animationDelay: `${i * 1.3}s` }}
                        >
                          {icon}
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Battle Phase */}
        {currentPhase === 2 && (
          <div className={`${styles.phaseContent} ${styles.fadeIn}`}>
            <div className={styles.battlePhase}>
              {/* Battle Timer */}
              <div className={styles.battleTimer}>
                <span className={styles.battleTimerText}>BATTLE: {battleTimer}s</span>
              </div>
              
              {/* Combat View */}
              <div className={styles.combatView}>
                {/* Crosshair */}
                <div className={styles.crosshair}>
                  <div className={`${styles.crosshairInner} ${isPlaying ? styles.spinning : ''}`}>
                    ⊕
                  </div>
                </div>
                
                {/* Target Area */}
                <div className={styles.targetArea}>
                  <div className={`${styles.enemyTarget} ${isPlaying ? styles.targetMoving : ''}`}>
                    🚜
                  </div>
                </div>
                
                {/* Shot Effects */}
                <div className={`${styles.shotEffect} ${isPlaying ? styles.shotAnimation : ''}`}>
                  💥
                </div>
                
                {/* Hit indicator */}
                <div className={`${styles.hitIndicator} ${isPlaying ? styles.hitAnimation : ''}`}>
                  +1 HIT!
                </div>
              </div>
              
              {/* Score Board */}
              <div className={styles.scoreBoard}>
                <div className={styles.score}>
                  <span>You: </span>
                  <span className={`${styles.scoreValue} ${score.player > 0 ? styles.scoreUpdate : ''}`}>
                    {score.player}
                  </span>
                </div>
                <div className={styles.score}>
                  <span>Opponent: </span>
                  <span className={styles.scoreValue}>{score.opponent}</span>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Phase Description */}
        <div 
          key={currentPhase}
          className={`${styles.phaseDescription} ${styles.fadeIn}`}
          style={{ '--phase-color': phases[currentPhase].color } as React.CSSProperties}
        >
          <h3 className={styles.phaseDescTitle}>{phases[currentPhase].title}</h3>
          <p className={styles.phaseDescText}>{phases[currentPhase].description}</p>
        </div>
      </div>

      {/* ✅ PLAY BUTTON AT BOTTOM */}
      <div className={styles.bottomControls}>
        <button 
          className={`${styles.playButton} ${isPlaying ? styles.playing : ''}`}
          onClick={startAnimation}
        >
          {isPlaying ? "⏹ Stop Demo" : "▶ Start Demo"}
        </button>
      </div>
    </div>
  );
};

export default HowToPlayAnimation;