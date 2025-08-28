import React from "react";
import { PageType } from "../../types";
import HowToPlayAnimation from "../../components/HowToPlayAnimation/HowToPlayAnimation";
import styles from "./HowToPlayPage.module.css";
import battleStyles from "../../components/GameOverviewSection/GameOverviewSection.module.css";

interface HowToPlayPageProps {
  setCurrentPage: (page: PageType) => void;
}

const HowToPlayPage: React.FC<HowToPlayPageProps> = ({ setCurrentPage }) => {
  return (
    <div>
      <section className={styles.infoSection}>
        <div className={styles.infoContainer}>
          {/* Game Modes Info Cards at Top */}
          <div
            style={{
              display: "flex",
              gap: "32px",
              justifyContent: "center",
              marginTop: 40,
              marginBottom: 32,
            }}
          >
            <div
              className={battleStyles.battlePhaseCard}
              style={{ flex: 1, minWidth: 0 }}
            >
              <h2 className={battleStyles.battlePhaseTitle}>FPS Mode</h2>
              <p className={battleStyles.battlePhaseDescription}>
                Control your robot in real time from a first-person perspective!
                Use Left joystick to move, aim with the right joystick, and
                compete in fast-paced, skill-based battles. Precision, reflexes,
                and tactical movement are key to victory.
              </p>
            </div>
            <div
              className={battleStyles.battlePhaseCard}
              style={{ flex: 1, minWidth: 0 }}
            >
              <h2 className={battleStyles.battlePhaseTitle}>Card-Based Mode</h2>
              <p className={battleStyles.battlePhaseDescription}>
                Plan your moves by selecting action cards to program your
                robot's path and attacks. Outthink your opponent with clever
                combos and strategy. Watch your plan unfold in the arena—no
                reflexes required, just pure tactics!
              </p>
            </div>
          </div>
          <div className={styles.tutorialSection}>
            <HowToPlayAnimation isVisible={true} />
          </div>
        </div>
      </section>
      {/* Game Modes Section (removed, now at top) */}
    </div>
  );
};

export default HowToPlayPage;
