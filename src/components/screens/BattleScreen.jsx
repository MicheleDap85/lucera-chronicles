export function BattleScreen({
  playerName,
  playerStats,
  effectiveAttack,
  equipment,
  enemy,
  battleTurn,
  playerTimer,
  enemyCountdown,
  playerLevel,
  playerExp,
  playerExpToNext,
  onAttack,
  onUsePotion,
  onUseMegapotion,
  onRun,
}) {
  const isPlayerTurn = battleTurn === "player";
  const isEnemyTurn = battleTurn === "enemy";

  // Normalizziamo il nome in modo sicuro
  const safeName =
    typeof playerName === "string" ? playerName.trim() : "";

  const displayName = safeName || "Tu";

  const expPercent = Math.min(
    100,
    Math.round((playerExp / Math.max(1, playerExpToNext)) * 100)
  );

  return (
    <div className="overlay">
      <div className="battle-box">
        <h2>⚔️ Battaglia</h2>

        <div className="battle-status">
          <div
            className={
              "battle-side battle-side--player" +
              (isPlayerTurn ? " battle-side--active" : "")
            }
          >
            <h3>{displayName}</h3>
            <p>
              HP: {playerStats.hp} / {playerStats.maxHp}
            </p>
            <p>
              ATT: {effectiveAttack}
              {equipment.weapon === "sword" ? " (Spada)" : ""}
            </p>
            {equipment.shield === "shield" && <p>Scudo equipaggiato 🛡️</p>}

            <p style={{ marginTop: "0.35rem", fontSize: "0.8rem" }}>
              Livello: <b>{playerLevel}</b> – EXP: {playerExp} /{" "}
              {playerExpToNext}
            </p>
            <div
              style={{
                marginTop: "0.2rem",
                width: "100%",
                height: "6px",
                borderRadius: "999px",
                background: "#111827",
                overflow: "hidden",
              }}
            >
              <div
                style={{
                  width: `${expPercent}%`,
                  height: "100%",
                  background: "linear-gradient(90deg, #22c55e, #a3e635)",
                  transition: "width 0.2s ease-out",
                }}
              />
            </div>
          </div>

          <div
            className={
              "battle-side battle-side--enemy" +
              (isEnemyTurn ? " battle-side--active" : "")
            }
          >
            <h3>{enemy.name}</h3>
            <p>
              HP: {enemy.hp} / {enemy.maxHp}
            </p>
            <p>ATT: {enemy.attack}</p>
          </div>
        </div>

        <div className="battle-turn-info">
          {isPlayerTurn ? (
            <p>
              È il turno di <b>{displayName}</b> – tempo rimasto: {playerTimer}s
            </p>
          ) : (
            <p>
              Turno del nemico – attacco tra: {enemyCountdown}s
              {equipment.shield === "shield" && (
                <>
                  {" "}
                  (premi <b>S</b> per provare a parare)
                </>
              )}
            </p>
          )}
        </div>

        <div className="battle-actions">
          <button onClick={onAttack} disabled={!isPlayerTurn}>
            Attacca
          </button>
          <button onClick={onUsePotion} disabled={!isPlayerTurn}>
            Usa Pozione
          </button>
          <button onClick={onUseMegapotion} disabled={!isPlayerTurn}>
            Usa Megapozione
          </button>
          <button onClick={onRun} disabled={!isPlayerTurn}>
            Fuggi
          </button>
        </div>
      </div>
    </div>
  );
}

