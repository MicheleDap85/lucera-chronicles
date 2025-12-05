import React from "react";
import { getInteriorMapForScene } from "../game/interiors.js";

export function InteriorMap({
  scene,
  interiorPlayer,
  minibossDefeated,
  playerAvatar,
}) {
  const interiorMap = getInteriorMapForScene(scene) || [];
  const rows = interiorMap.length;
  const cols = interiorMap[0]?.length || 0;

  function getTileClass(tile) {
    const t = tile?.type || tile;

    // base class per tipo
    let baseClass = "";
    switch (t) {
      case "WALL":
        baseClass = "tile-wall";
        break;
      case "GRASS":
        baseClass = "tile-grass";
        break;
      case "ROAD":
        baseClass = "tile-road";
        break;
      case "CASTLE":
        baseClass = "tile-castle";
        break;
      case "DUOMO":
        baseClass = "tile-duomo";
        break;
      case "VILLA":
        baseClass = "tile-villa";
        break;
      case "HOUSE":
        baseClass = "tile-house";
        break;
      case "AMPHI":
        baseClass = "tile-amphi";
        break;
      case "NPC":
        baseClass = "tile-npc";
        break;
      case "ENEMY":
        baseClass = "tile-enemy";
        break;
      default:
        baseClass = "tile-grass";
    }

    const classes = ["tile", baseClass];

    // gestione special NPC/ENEMY per bazar/miniboss/boss
    if (t === "NPC" && tile?.id) {
      if (tile.id === "npc_bazar_duomo" || tile.id === "npc_bazar_villa" || tile.id === "npc_bazar_amphi") {
        classes.push("tile-bazar");
      }

      if (tile.id === "npc_miniboss_duomo") {
        classes.push(
          minibossDefeated?.duomo ? "tile-miniboss-defeated" : "tile-miniboss"
        );
      }
      if (tile.id === "npc_miniboss_villa") {
        classes.push(
          minibossDefeated?.villa ? "tile-miniboss-defeated" : "tile-miniboss"
        );
      }
      if (tile.id === "npc_miniboss_amphi") {
        classes.push(
          minibossDefeated?.amphi ? "tile-miniboss-defeated" : "tile-miniboss"
        );
      }
    }

    if (t === "ENEMY" && tile?.id === "boss_castello") {
      classes.push("tile-enemy");
    }

    return classes;
  }

  return (
    <div
      className="world-map"
      style={{
        gridTemplateColumns: `repeat(${cols}, 20px)`,
      }}
    >
      {interiorMap.map((row, y) =>
        row.map((tile, x) => {
          const isPlayer =
            interiorPlayer && interiorPlayer.x === x && interiorPlayer.y === y;

          const classes = getTileClass(tile);
          if (isPlayer) {
            classes.push("tile-player");
            if (playerAvatar) {
              classes.push(`tile-player--${playerAvatar}`);
            }
          }

          return <div key={`${x}-${y}`} className={classes.join(" ")} />;
        })
      )}
    </div>
  );
}