export function GameOverScreen({ playerName, reason = "death", onRestart, onQuit }) {
  const isComplete = reason === "complete";

  const title = isComplete ? "Complimenti!" : "Game Over";

  const message = isComplete
    ? `${
        playerName ? playerName + "," : "Ehi avventuriero,"
      } hai completato il gioco al 100%. Vuoi ricominciare da capo?`
    : playerName
    ? `${playerName}, sei stato sconfitto. Vuoi ricominciare?`
    : "Sei stato sconfitto. Vuoi ricominciare?";

  return (
    <div className="overlay">
      <div className="dialog-box">
        <h2>{title}</h2>
        <p>{message}</p>
        <div style={{ display: "flex", gap: "1rem", marginTop: "1rem" }}>
          <button onClick={onRestart}>Sì</button>
          <button onClick={onQuit}>No</button>
        </div>
      </div>
    </div>
  );
}
