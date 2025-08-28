import React, { useEffect, useState } from "react";
import styles from "./FridayTournamentsInfoPage.module.css";

interface TournamentBracketProps {
  maxParticipants?: number;
}

// Helper to generate bracket rounds
function generateBracket(participants: string[], maxParticipants: number) {
  // Only use actual participants, no BYEs
  const filled = [...participants];

  // Each round halves the number of players
  const rounds: string[][] = [];
  let current = filled;
  while (current.length > 1) {
    rounds.push(current);
    current = Array(Math.ceil(current.length / 2)).fill("");
  }
  rounds.push(["Champion"]);
  return rounds;
}

const TournamentBracket: React.FC<TournamentBracketProps> = ({
  maxParticipants = 16,
}) => {
  const [participants, setParticipants] = useState<string[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const API_URL = process.env.REACT_APP_API_URL || "http://localhost:3000/api";

  // MOCK TEST DATA: comment out API fetch and use mock participants for visual test
  useEffect(() => {
    setLoading(true);
    // Fill with 12 mock users for bracket preview
    setTimeout(() => {
      setParticipants([
        "Alice",
        "Bob",
        "Charlie",
        "Diana",
        "Eve",
        "Frank",
        "Grace",
        "Heidi",
        "Ivan",
        "Judy",
        "Mallory",
        "Niaj",
      ]);
      setLoading(false);
    }, 500);
  }, []);

  const bracketRounds = generateBracket(
    participants.slice(0, maxParticipants),
    maxParticipants
  );

  return (
    <div
      className={styles.infoCard}
      style={{ overflowX: "auto", marginBottom: 32 }}
    >
      <h2
        className={styles.infoCardTitle}
        style={{ textAlign: "center", marginBottom: 24 }}
      >
        Tournament Bracket
      </h2>
      {loading ? (
        <div style={{ textAlign: "center", padding: 24 }}>
          Loading bracket...
        </div>
      ) : (
        <div
          style={{
            display: "flex",
            justifyContent: "center",
            alignItems: "flex-start",
            gap: 24,
          }}
        >
          {bracketRounds.map((round, i) => (
            <div key={i} style={{ minWidth: 120 }}>
              <div
                style={{
                  fontWeight: 600,
                  textAlign: "center",
                  marginBottom: 8,
                }}
              >
                {i === 0
                  ? "Round 1"
                  : i === bracketRounds.length - 1
                  ? "Final"
                  : `Round ${i + 1}`}
              </div>
              {i === bracketRounds.length - 1 ? (
                <div
                  style={{
                    background: round[0] === "BYE" ? "#f3f4f6" : "#e0f2fe",
                    color: round[0] === "BYE" ? "#aaa" : "#0369a1",
                    borderRadius: 8,
                    padding: "10px 8px",
                    margin: "12px 0",
                    minHeight: 32,
                    textAlign: "center",
                    fontWeight: 500,
                    fontSize: 14,
                    boxShadow:
                      round[0] !== "BYE" ? "0 2px 8px #0001" : undefined,
                    border:
                      round[0] !== "BYE"
                        ? "1.5px solid #38bdf8"
                        : "1px solid #e5e7eb",
                    opacity: round[0] ? 1 : 0.5,
                  }}
                >
                  {round[0] || "-"}
                </div>
              ) : (
                (() => {
                  // For every round except champion, pair up names and show as "A vs B"
                  const pairs = [];
                  for (let j = 0; j < round.length; j += 2) {
                    const player1 = round[j];
                    const player2 = round[j + 1];
                    if (!player1 && !player2) continue;
                    // Only render if at least one player exists
                    if (player1 || player2) {
                      pairs.push(
                        <div
                          key={j}
                          style={{
                            background: "#e0f2fe",
                            color: "#0369a1",
                            borderRadius: 8,
                            padding: "10px 8px",
                            margin: "12px 0",
                            minHeight: 32,
                            textAlign: "center",
                            fontWeight: 500,
                            fontSize: 14,
                            boxShadow: "0 2px 8px #0001",
                            border: "1.5px solid #38bdf8",
                            opacity: 1,
                          }}
                        >
                          {player1 || "-"}{" "}
                          <span style={{ color: "#888", fontWeight: 400 }}>
                            vs
                          </span>{" "}
                          {player2 || "-"}
                        </div>
                      );
                    }
                  }
                  return pairs;
                })()
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default TournamentBracket;
