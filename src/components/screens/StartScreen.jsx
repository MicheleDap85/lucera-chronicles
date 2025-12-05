import React from "react";

const CHARACTERS = [
  {
    id: "hero-blue",
    label: "'U murar d'a Porta Troije",
    description: "Poche parole, molti fatti. Non fare arrabbiare 'u murar, perché gli si inceppa la centralina e tira sighizzoni a destra e manca!",
  },
  {
    id: "hero-red",
    label: "'U giacumine d'u Walle Pagghione",
    description: "Lavora dalla mattina alla sera, torna a casa, si finisce una cavidara di pasta ed è pronto a portare caos e confusione ammizze a' chiazze!",
  },
  {
    id: "hero-green",
    label: "U frabbecatore d'a Porta Sanzevire",
    description: "Rissoso come pochi, se lo guardi troppo non ti avvisa: parte direttamente la mappina 'nde dinde!",
  },
  {
    id: "hero-purple",
    label: "'U cafon a Port Fogge",
    description: "Dopo una dura giornata ammizze e terre, lascialo stare che n'arraggione pe' ninde!",
  },
  {
    id: "hero-gold",
    label: "'U signore a Porta Croce",
    description: "Passa le giornate e tener conto delle sue rendite immobiliari, ma se non si trova coi conti te pigghie a cavece pure ammizze o' larghe!",
  },
];

export function StartScreen({
  playerName,
  setPlayerName,
  playerAvatar,
  setPlayerAvatar,
  onStart,
}) {
  function handleSubmit(e) {
    e.preventDefault();
    if (!playerName.trim()) return;
    onStart();
  }

  return (
    <div className="start-screen">
      <h1 className="title">Lucera Chronicles: La minaccia del Cörsivœ Oscuro</h1>

      <form className="start-form" onSubmit={handleSubmit}>
        <label className="start-label">
          Nome del personaggio
          <input
            className="start-input"
            type="text"
            value={playerName}
            onChange={(e) => setPlayerName(e.target.value)}
            placeholder="Inserisci il tuo nome..."
          />
        </label>

        <div className="start-label" style={{ marginTop: "1rem" }}>
          Scegli il tuo personaggio
        </div>

        <div className="character-grid">
          {CHARACTERS.map((ch) => (
            <button
              key={ch.id}
              type="button"
              className={
                "character-option" +
                (playerAvatar === ch.id ? " character-option--active" : "")
              }
              onClick={() => setPlayerAvatar(ch.id)}
            >
              <div className="character-tile-wrapper">
                <div
                  className={
                    "tile tile-player " + `tile-player--${ch.id} character-tile-preview`
                  }
                />
              </div>
              <div className="character-name">{ch.label}</div>
              <div className="character-desc">{ch.description}</div>
            </button>
          ))}
        </div>

        <button
          type="submit"
          className="start-button"
          disabled={!playerName.trim()}
        >
          Inizia l&apos;avventura
        </button>
      </form>
    </div>
  );
}
