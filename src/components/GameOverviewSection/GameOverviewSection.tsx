// frontend/src/components/GameOverviewSection/GameOverviewSection.tsx
import React from "react";
import { useTab } from "../../contexts/TabContext";
import styles from "./GameOverviewSection.module.css";

const GameOverviewSection: React.FC = () => {
  const { activeTab } = useTab();

  return (
    <section className={styles.section}>
      <div className={styles.sectionBorderTop}></div>
      <div className={styles.container}>
        <div className={styles.header}>
          <div className={styles.labelWrapper}>
            <div>{activeTab === "academy" ? "🎓" : "⚡"}</div>
            <div className={styles.label}>
              {activeTab === "academy" ? "How You Learn" : "How It Works"}
            </div>
          </div>
          <h2 className={styles.title}>
            {activeTab === "academy"
              ? "Three age groups. Progressive mastery."
              : "Three phases. Total domination."}
          </h2>
        </div>

        <div className={styles.battleGrid}>
          {activeTab === "academy" ? (
            // Academy Content - Age Groups
            <>
              <div className={styles.battlePhaseCard}>
                <div
                  className={`${styles.battlePhaseNumber} ${styles.textOrange}`}
                >
                  7-9
                </div>
                <h3 className={styles.battlePhaseTitle}>
                  Micro:bit Foundations
                </h3>
                <p className={styles.battlePhaseDescription}>
                  Perfect first robotics experience with visual programming and
                  hands-on exploration.
                </p>
                <ul className={styles.battleFeatures}>
                  <li>Microsoft MakeCode visual programming</li>
                  <li>Basic sensors and motors</li>
                  <li>Fun, game-like challenges</li>
                  <li>Take home your robot kit!</li>
                </ul>
              </div>

              <div className={styles.battlePhaseCard}>
                <div
                  className={`${styles.battlePhaseNumber} ${styles.textBlue}`}
                >
                  10-13
                </div>
                <h3 className={styles.battlePhaseTitle}>
                  Engineering Excellence
                </h3>
                <p className={styles.battlePhaseDescription}>
                  Advanced Arduino programming with mechanical design and
                  problem-solving projects.
                </p>
                <ul className={styles.battleFeatures}>
                  <li>Arduino C++ programming</li>
                  <li>3D design and printing</li>
                  <li>Complex sensor integration</li>
                  <li>Engineering challenge projects</li>
                </ul>
              </div>

              <div className={styles.battlePhaseCard}>
                <div
                  className={`${styles.battlePhaseNumber} ${styles.textRed}`}
                >
                  14-17
                </div>
                <h3 className={styles.battlePhaseTitle}>
                  Professional Development
                </h3>
                <p className={styles.battlePhaseDescription}>
                  Industry-standard ROS framework with Python programming and AI
                  fundamentals.
                </p>
                <ul className={styles.battleFeatures}>
                  <li>Python & ROS development</li>
                  <li>SLAM and autonomous navigation</li>
                  <li>Computer vision basics</li>
                  <li>Professional portfolio projects</li>
                </ul>
              </div>
            </>
          ) : (
            // Battle Arena Content - Original Game Phases
            <>
              <div className={styles.battlePhaseCard}>
                <div
                  className={`${styles.battlePhaseNumber} ${styles.textOrange}`}
                >
                  01
                </div>
                <h3 className={styles.battlePhaseTitle}>Programming Phase</h3>
                <p className={styles.battlePhaseDescription}>
                  30 seconds to craft your robot's battle strategy using
                  movement cards.
                </p>
                <ul className={styles.battleFeatures}>
                  <li>Strategic card selection</li>
                  <li>3-step play sequences</li>
                  <li>Live path preview</li>
                  <li>Tactical positioning</li>
                </ul>
              </div>

              <div className={styles.battlePhaseCard}>
                <div
                  className={`${styles.battlePhaseNumber} ${styles.textBlue}`}
                >
                  02
                </div>
                <h3 className={styles.battlePhaseTitle}>Execution Phase</h3>
                <p className={styles.battlePhaseDescription}>
                  Watch your strategies unfold simultaneously. No changes, no
                  mercy.
                </p>
                <ul className={styles.battleFeatures}>
                  <li>Simultaneous execution</li>
                  <li>Strategic thinking payoff</li>
                  <li>Positioning advantage</li>
                  <li>Tactical superiority</li>
                </ul>
              </div>

              <div className={styles.battlePhaseCard}>
                <div
                  className={`${styles.battlePhaseNumber} ${styles.textRed}`}
                >
                  03
                </div>
                <h3 className={styles.battlePhaseTitle}>Live Battle Phase</h3>
                <p className={styles.battlePhaseDescription}>
                  60 seconds of pure skill, reflexes, and tactical execution.
                </p>
                <ul className={styles.battleFeatures}>
                  <li>Real-time robot control</li>
                  <li>Precision gimbal targeting</li>
                  <li>First-person camera feed</li>
                  <li>Hit detection scoring</li>
                </ul>
              </div>
            </>
          )}
        </div>

        <div className={styles.highlightBox}>
          <div className={styles.highlightAmount}>
            {activeTab === "academy" ? "4-WEEK INTENSIVE" : "WIN 3 OF 5 ROUNDS"}
          </div>
          <div className={styles.highlightLabel}>
            {activeTab === "academy"
              ? "GRAND OPENING: $200"
              : "TO CLAIM VICTORY"}
          </div>
        </div>
      </div>
      <div className={`${styles.sectionBorder} ${styles.borderLeft}`}></div>
      <div className={`${styles.sectionBorder} ${styles.borderRight}`}></div>
    </section>
  );
};

export default GameOverviewSection;
