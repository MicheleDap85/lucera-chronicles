function createInteriorBase(width, height, floorType = "ROAD") {
  const map = Array.from({ length: height }, () =>
    Array.from({ length: width }, () => floorType)
  );

  // muri esterni
  for (let x = 0; x < width; x++) {
    map[0][x] = "WALL";
    map[height - 1][x] = "WALL";
  }
  for (let y = 0; y < height; y++) {
    map[y][0] = "WALL";
    map[y][width - 1] = "WALL";
  }

  return map;
}

// =======================
//   DUOMO INTERIOR
// =======================
//
// Layout:
//   - Sala principale rettangolare con pavimento "ROAD"
//   - Zona centrale marcata come "DUOMO"
//   - Bazar (NPC) in basso a sinistra
//   - Miniboss (NPC) in alto al centro
//
function createDuomoInterior() {
  const width = 15;
  const height = 11;
  const map = createInteriorBase(width, height, "ROAD");

  const centerX = Math.floor(width / 2);
  const centerY = Math.floor(height / 2);

  // Zona "navata" del duomo (una specie di rettangolo centrale)
  for (let y = centerY - 2; y <= centerY + 2; y++) {
    for (let x = centerX - 3; x <= centerX + 3; x++) {
      if (y > 0 && y < height - 1 && x > 0 && x < width - 1) {
        map[y][x] = "DUOMO";
      }
    }
  }

  // Bazar: NPC nell'angolo in basso a sinistra, appena dentro le mura
  map[height - 2][2] = {
    type: "NPC",
    id: "npc_bazar_duomo",
  };

  // Miniboss del duomo: in alto al centro
  map[2][centerX] = {
    type: "NPC",
    id: "npc_miniboss_duomo",
  };

  return map;
}

// Punto di spawn del giocatore nel Duomo:
// in basso al centro, davanti alla "navata"
function getDuomoStart() {
  const width = 15;
  const height = 11;
  return {
    x: Math.floor(width / 2),
    y: height - 2,
  };
}

// =======================
//   VILLA INTERIOR
// =======================
//
// Layout:
//   - Parco rettangolare con pavimento "ROAD"
//   - Zona centrale "VILLA" (come una sorta di giardino/area principale)
//   - Miniboss in alto a sinistra
//
function createVillaInterior() {
  const width = 15;
  const height = 11;
  const map = createInteriorBase(width, height, "ROAD");

  const centerX = Math.floor(width / 2);
  const centerY = Math.floor(height / 2);

  // Zona verde della villa
  for (let y = centerY - 2; y <= centerY + 2; y++) {
    for (let x = centerX - 4; x <= centerX + 4; x++) {
      if (y > 0 && y < height - 1 && x > 0 && x < width - 1) {
        map[y][x] = "VILLA";
      }
    }
  }

  // Miniboss villa: in alto a sinistra dell'area centrale
  map[2][2] = {
    type: "NPC",
    id: "npc_miniboss_villa",
  };

  return map;
}

function getVillaStart() {
  const width = 15;
  const height = 11;
  return {
    x: Math.floor(width / 2),
    y: height - 2,
  };
}

// =======================
//   AMPHI INTERIOR
// =======================
//
// Layout:
//   - Arena ellittica semplificata con tipo "AMPHI"
//   - Miniboss in alto a destra
//   - Volendo qui si potrebbe in futuro mettere anche un saggio/NPC lore
//
function createAmphiInterior() {
  const width = 17;
  const height = 11;
  const map = createInteriorBase(width, height, "ROAD");

  const centerX = Math.floor(width / 2);
  const centerY = Math.floor(height / 2);

  // Ellisse molto semplificata di "gradinate" / arena
  for (let y = centerY - 3; y <= centerY + 3; y++) {
    for (let x = centerX - 5; x <= centerX + 5; x++) {
      const dy = y - centerY;
      const dx = x - centerX;

      // Piccola formula per dare una forma "ovale"
      const norm = (dx * dx) / 16 + (dy * dy) / 9;
      if (norm <= 1.1 && y > 0 && y < height - 1 && x > 0 && x < width - 1) {
        map[y][x] = "AMPHI";
      }
    }
  }

  // Miniboss anfiteatro: in alto a destra dell'arena
  map[2][width - 3] = {
    type: "NPC",
    id: "npc_miniboss_amphi",
  };

  return map;
}

function getAmphiStart() {
  const width = 17;
  const height = 11;
  return {
    x: Math.floor(width / 2),
    y: height - 2,
  };
}

// =======================
//   CASTLE INTERIOR (mini-dungeon)
// =======================
//
// Layout:
//   - Ingresso in basso al centro
//   - Corridoio che porta a una sala centrale
//   - Sala del boss in alto
//   - Il boss è una tile type: "ENEMY", id: "boss_castello"
//   - In futuro puoi aggiungere altre stanze, deviazioni, ecc.
//
function createCastleInterior() {
  const width = 17;
  const height = 13;
  const map = createInteriorBase(width, height, "ROAD");

  const centerX = Math.floor(width / 2);

  // Sala centrale "CASTLE" (tipo pietra/sala del trono)
  const roomTop = 4;
  const roomBottom = 8;
  const roomLeft = centerX - 3;
  const roomRight = centerX + 3;

  for (let y = roomTop; y <= roomBottom; y++) {
    for (let x = roomLeft; x <= roomRight; x++) {
      if (y > 0 && y < height - 1 && x > 0 && x < width - 1) {
        map[y][x] = "CASTLE";
      }
    }
  }

  // Corridoio verticale dal basso verso la sala centrale
  for (let y = height - 2; y >= roomBottom + 1; y--) {
    map[y][centerX] = "ROAD";
  }

  // Corridoio verticale dalla sala centrale verso la sala del boss
  for (let y = roomTop - 2; y <= roomTop - 1; y++) {
    if (y > 0) {
      map[y][centerX] = "ROAD";
    }
  }

  // Sala del boss (piccola stanza superiore)
  const bossRoomTop = 1;
  const bossRoomBottom = 3;
  const bossRoomLeft = centerX - 2;
  const bossRoomRight = centerX + 2;

  for (let y = bossRoomTop; y <= bossRoomBottom; y++) {
    for (let x = bossRoomLeft; x <= bossRoomRight; x++) {
      if (y > 0 && y < height - 1 && x > 0 && x < width - 1) {
        map[y][x] = "CASTLE";
      }
    }
  }

  // Boss finale al centro della stanza del boss
  const bossX = centerX;
  const bossY = bossRoomTop + 1;
  map[bossY][bossX] = {
    type: "ENEMY",
    id: "boss_castello",
  };

  return map;
}

function getCastleStart() {
  const width = 17;
  const height = 13;
  return {
    x: Math.floor(width / 2),
    y: height - 2,
  };
}

// =======================
//   EXPORT
// =======================

const INTERIORS = {
  duomo: createDuomoInterior(),
  villa: createVillaInterior(),
  amphi: createAmphiInterior(),
  castle: createCastleInterior(),
};

/**
 * Restituisce la mappa interna per una certa scena.
 * scene: "duomo" | "villa" | "amphi" | "castle"
 */
export function getInteriorMapForScene(scene) {
  return INTERIORS[scene] || null;
}

/**
 * Restituisce la posizione di spawn del giocatore dentro la mini-mappa.
 */
export function getInteriorPlayerStart(scene) {
  switch (scene) {
    case "duomo":
      return getDuomoStart();
    case "villa":
      return getVillaStart();
    case "amphi":
      return getAmphiStart();
    case "castle":
      return getCastleStart();
    default:
      return { x: 1, y: 1 };
  }
}
