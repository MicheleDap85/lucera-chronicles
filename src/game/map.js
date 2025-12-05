// src/game/map.js
import { TILE_TYPE } from "./constants.js";

// =======================
//   MAP GENERATOR
// =======================
export function createLuceraMap(width, height) {
  const map = Array.from({ length: height }, () =>
    Array.from({ length: width }, () => TILE_TYPE.GRASS)
  );

  // mura bordo
  for (let x = 0; x < width; x++) {
    map[0][x] = TILE_TYPE.WALL;
    map[height - 1][x] = TILE_TYPE.WALL;
  }
  for (let y = 0; y < height; y++) {
    map[y][0] = TILE_TYPE.WALL;
    map[y][width - 1] = TILE_TYPE.WALL;
  }

  const centerX = Math.floor(width / 2);
  const centerY = Math.floor(height / 2);

  // Porta Troia + corso
  map[height - 1][centerX] = TILE_TYPE.ROAD;
  map[height - 2][centerX] = TILE_TYPE.ROAD;
  for (let y = height - 2; y >= centerY + 3; y--) {
    map[y][centerX] = TILE_TYPE.ROAD;
  }
  for (let x = centerX - 1; x >= centerX - 3; x--) {
    map[centerY + 3][x] = TILE_TYPE.ROAD;
  }

  // Piazza Duomo a diamante
  const duomoCenterX = centerX;
  const duomoCenterY = centerY;

  for (let y = duomoCenterY - 3; y <= duomoCenterY + 3; y++) {
    let halfWidth;
    if (y === duomoCenterY - 3 || y === duomoCenterY + 3) halfWidth = 1;
    else if (y === duomoCenterY - 2 || y === duomoCenterY + 2) halfWidth = 2;
    else if (y === duomoCenterY - 1 || y === duomoCenterY + 1) halfWidth = 3;
    else halfWidth = 4;

    for (let x = duomoCenterX - halfWidth; x <= duomoCenterX + halfWidth; x++) {
      map[y][x] = TILE_TYPE.DUOMO;
    }
  }

  const piazzaLeft = duomoCenterX - 4;
  const piazzaRight = duomoCenterX + 4;

  for (let x = piazzaLeft - 4; x < piazzaLeft; x++) {
    map[duomoCenterY][x] = TILE_TYPE.ROAD;
  }
  for (let x = piazzaRight + 1; x <= piazzaRight + 4; x++) {
    map[duomoCenterY - 1][x] = TILE_TYPE.ROAD;
  }

  // Villa NW, fuori mura
  const villaTop = duomoCenterY - 10;
  const villaBottom = villaTop + 5;
  const villaCenterX = duomoCenterX - 10;
  const villaLeft = villaCenterX - 4;
  const villaRight = villaCenterX + 3;

  for (let y = villaTop; y <= villaBottom; y++) {
    for (let x = villaLeft; x <= villaRight; x++) {
      map[y][x] = TILE_TYPE.VILLA;
    }
  }

  for (let y = duomoCenterY - 1; y >= villaBottom + 1; y--) {
    map[y][duomoCenterX - 3] = TILE_TYPE.ROAD;
  }
  for (let x = duomoCenterX - 3; x >= villaCenterX; x--) {
    map[villaBottom + 1][x] = TILE_TYPE.ROAD;
  }

  // Castello Ovest della villa
  const castleCenterY = villaTop - 1;
  const castleCenterX = villaLeft - 5;
  const castleTop = castleCenterY - 3;
  const castleBottom = castleCenterY + 3;

  for (let y = castleTop; y <= castleBottom; y++) {
    let halfWidth;
    if (y === castleTop || y === castleBottom) halfWidth = 3;
    else if (y === castleTop + 1 || y === castleBottom - 1) halfWidth = 4;
    else halfWidth = 5;

    const left = castleCenterX - halfWidth;
    const right = castleCenterX + halfWidth;

    for (let x = left; x <= right; x++) {
      if (y > 0 && y < height - 1 && x > 0 && x < width - 1) {
        map[y][x] = TILE_TYPE.CASTLE;
      }
    }
  }

  for (let x = villaLeft - 1; x >= castleCenterX + 1; x--) {
    map[villaTop + 1][x] = TILE_TYPE.ROAD;
  }

  // Anfiteatro a Est
  const amphiTop = duomoCenterY - 1;
  const amphiBottom = amphiTop + 5;
  const amphiLeft = duomoCenterX + 12;
  const amphiRight = amphiLeft + 6;

  for (let y = amphiTop; y <= amphiBottom; y++) {
    for (let x = amphiLeft; x <= amphiRight; x++) {
      if (y > 0 && y < height - 1 && x > 0 && x < width - 1) {
        map[y][x] = TILE_TYPE.AMPHI;
      }
    }
  }

  for (let x = piazzaRight + 1; x <= amphiLeft - 1; x++) {
    map[duomoCenterY - 1][x] = TILE_TYPE.ROAD;
  }
  for (let y = duomoCenterY - 1; y <= amphiTop + 1; y++) {
    map[y][amphiLeft - 1] = TILE_TYPE.ROAD;
  }

  // ===== PORTE =====

  // Porta Foggia SE
  {
    const portaFoggiaX = duomoCenterX + 10;
    const portaFoggiaY = duomoCenterY + 10;

    if (
      portaFoggiaX > 1 &&
      portaFoggiaX < width - 1 &&
      portaFoggiaY > 1 &&
      portaFoggiaY < height - 1
    ) {
      map[portaFoggiaY][portaFoggiaX] = TILE_TYPE.ROAD;
      for (let x = piazzaRight + 2; x <= portaFoggiaX; x++) {
        map[duomoCenterY + 4][x] = TILE_TYPE.ROAD;
      }
      for (let y = duomoCenterY + 4; y <= portaFoggiaY; y++) {
        map[y][portaFoggiaX] = TILE_TYPE.ROAD;
      }

      map[portaFoggiaY][portaFoggiaX + 1] = {
        type: TILE_TYPE.NPC,
        id: "npc_porta_foggia",
      };
    }
  }

  // Porta Albana SO
  {
    const portaAlbanaX = duomoCenterX - 10;
    const portaAlbanaY = duomoCenterY + 10;

    if (
      portaAlbanaX > 1 &&
      portaAlbanaX < width - 1 &&
      portaAlbanaY > 1 &&
      portaAlbanaY < height - 1
    ) {
      map[portaAlbanaY][portaAlbanaX] = TILE_TYPE.ROAD;
      for (let x = piazzaLeft - 2; x >= portaAlbanaX; x--) {
        map[duomoCenterY + 4][x] = TILE_TYPE.ROAD;
      }
      for (let y = duomoCenterY + 4; y <= portaAlbanaY; y++) {
        map[y][portaAlbanaX] = TILE_TYPE.ROAD;
      }

      map[portaAlbanaY][portaAlbanaX - 1] = {
        type: TILE_TYPE.NPC,
        id: "npc_porta_albana",
      };
    }
  }

  // Porta San Severo NE
  {
    const portaSanSeveroX = duomoCenterX + 10;
    const portaSanSeveroY = duomoCenterY - 10;

    if (
      portaSanSeveroX > 1 &&
      portaSanSeveroX < width - 1 &&
      portaSanSeveroY > 1 &&
      portaSanSeveroY < height - 1
    ) {
      map[portaSanSeveroY][portaSanSeveroX] = TILE_TYPE.ROAD;

      for (let y = duomoCenterY - 3; y >= portaSanSeveroY; y--) {
        map[y][duomoCenterX + 4] = TILE_TYPE.ROAD;
      }
      for (let x = duomoCenterX + 4; x <= portaSanSeveroX; x++) {
        map[portaSanSeveroY][x] = TILE_TYPE.ROAD;
      }

      map[portaSanSeveroY - 1][portaSanSeveroX] = {
        type: TILE_TYPE.NPC,
        id: "npc_porta_san_severo",
      };
    }
  }

  // Porta San Giacomo tra centro e anfiteatro
  {
    const portaSanGiacomoY = duomoCenterY - 1;
    const portaSanGiacomoX = piazzaRight + 3;

    if (
      portaSanGiacomoX > 1 &&
      portaSanGiacomoX < width - 1 &&
      portaSanGiacomoY > 1 &&
      portaSanGiacomoY < height - 1
    ) {
      map[portaSanGiacomoY][portaSanGiacomoX] = TILE_TYPE.ROAD;

      map[portaSanGiacomoY + 1][portaSanGiacomoX] = {
        type: TILE_TYPE.NPC,
        id: "npc_porta_san_giacomo",
      };
    }
  }

  // case attorno al centro
  function isInSpecialArea(x, y) {
    const inVilla =
      y >= villaTop && y <= villaBottom && x >= villaLeft && x <= villaRight;
    const inCastle =
      y >= castleTop &&
      y <= castleBottom &&
      x >= castleCenterX - 7 &&
      x <= castleCenterX + 7;
    const inAmphi =
      y >= amphiTop && y <= amphiBottom && x >= amphiLeft && x <= amphiRight;
    const inDuomo =
      y >= duomoCenterY - 3 &&
      y <= duomoCenterY + 3 &&
      x >= duomoCenterX - 4 &&
      x <= duomoCenterX + 4;

    return inVilla || inCastle || inAmphi || inDuomo;
  }

  for (let y = 5; y < height - 4; y++) {
    for (let x = 2; x < centerX - 5; x++) {
      if (map[y][x] === TILE_TYPE.GRASS && !isInSpecialArea(x, y)) {
        map[y][x] = TILE_TYPE.HOUSE;
      }
    }
  }

  for (let y = 5; y < height - 4; y++) {
    for (let x = centerX + 5; x < width - 3; x++) {
      if (map[y][x] === TILE_TYPE.GRASS && !isInSpecialArea(x, y)) {
        map[y][x] = TILE_TYPE.HOUSE;
      }
    }
  }

  // NPC principali
  map[duomoCenterY][duomoCenterX] = {
    type: TILE_TYPE.NPC,
    id: "npc_duomo",
  };

  const villaNpcY = villaTop + 2;
  const villaNpcX = villaCenterX;
  map[villaNpcY][villaNpcX] = {
    type: TILE_TYPE.NPC,
    id: "npc_villa",
  };

  map[height - 3][centerX + 2] = {
    type: TILE_TYPE.NPC,
    id: "npc_porta_troia",
  };

  return map;
}

// =======================
//  ENCOUNTER LOGIC
// =======================
export function isRandomEncounterTile(tileType) {
  return tileType === TILE_TYPE.GRASS || tileType === TILE_TYPE.HOUSE;
}
