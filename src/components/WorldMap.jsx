import React from "react";

export function WorldMap({ map, player, playerAvatar }) {
  if (!map || !map.length) return null;

  const rows = map.length;
  const cols = map[0]?.length || 0;

  // ----------------------------
  //  PARAMETRI "VISIONE POKÉMON"
  // ----------------------------
  const VIEW_WIDTH = 15;  // larghezza finestra in tile
  const VIEW_HEIGHT = 11; // altezza finestra in tile

  const halfW = Math.floor(VIEW_WIDTH / 2);
  const halfH = Math.floor(VIEW_HEIGHT / 2);

  // centro la view sul giocatore
  let startX = player.x - halfW;
  let startY = player.y - halfH;

  // clamp ai bordi della mappa
  if (startX < 0) startX = 0;
  if (startY < 0) startY = 0;
  if (startX + VIEW_WIDTH > cols) {
    startX = Math.max(0, cols - VIEW_WIDTH);
  }
  if (startY + VIEW_HEIGHT > rows) {
    startY = Math.max(0, rows - VIEW_HEIGHT);
  }

  const endX = Math.min(cols, startX + VIEW_WIDTH);
  const endY = Math.min(rows, startY + VIEW_HEIGHT);

  // ricavo solo le righe/colonne visibili
  const viewRows = [];
  for (let y = startY; y < endY; y++) {
    viewRows.push(map[y].slice(startX, endX));
  }

  function getTileClass(tile) {
    const t = tile?.type || tile;

    switch (t) {
      case "WALL":
        return "tile-wall";
      case "GRASS":
        return "tile-grass";
      case "ROAD":
        return "tile-road";
      case "CASTLE":
        return "tile-castle";
      case "DUOMO":
        return "tile-duomo";
      case "VILLA":
        return "tile-villa";
      case "HOUSE":
        return "tile-house";
      case "AMPHI":
        return "tile-amphi";
      case "NPC":
        return "tile-npc";
      case "ENEMY":
        return "tile-enemy";
      default:
        return "tile-grass";
    }
  }

  function getLabel(tile) {
    const t = tile?.type || tile;
    if (t === "CASTLE") return "C";
    if (t === "DUOMO") return "D";
    if (t === "VILLA") return "V";
    if (t === "HOUSE") return "H";
    if (t === "AMPHI") return "A";
    return null;
  }

  return (
    <div
      className="world-map"
      style={{
        gridTemplateColumns: `repeat(${endX - startX}, 20px)`,
      }}
    >
      {viewRows.map((row, localY) =>
        row.map((tile, localX) => {
          const globalX = startX + localX;
          const globalY = startY + localY;

          const isPlayer =
            player && player.x === globalX && player.y === globalY;

          const classes = ["tile", getTileClass(tile)];
          if (isPlayer) {
            classes.push("tile-player");
            if (playerAvatar) {
              classes.push(`tile-player--${playerAvatar}`);
            }
          }

          const label = getLabel(tile);

          return (
            <div key={`${globalX}-${globalY}`} className={classes.join(" ")}>
              {label && <span className="tile-label">{label}</span>}
            </div>
          );
        })
      )}
    </div>
  );
}
