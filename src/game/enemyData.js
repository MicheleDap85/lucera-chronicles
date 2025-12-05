import { TILE_TYPE } from "./constants.js";
import { getTileTypeFromMap } from "./mapGeneration.js";

export function getRandomEnemyForPosition(map, x, y, playerLevel) {
  const rows = map.length;
  const cols = map[0].length;

  let nearVillaOrCastle = false;

  for (let yy = Math.max(0, y - 4); yy <= Math.min(rows - 1, y + 4); yy++) {
    for (let xx = Math.max(0, x - 4); xx <= Math.min(cols - 1, x + 4); xx++) {
      const t = getTileTypeFromMap(map, xx, yy);
      if (t === TILE_TYPE.VILLA || t === TILE_TYPE.CASTLE) {
        nearVillaOrCastle = true;
        break;
      }
    }
    if (nearVillaOrCastle) break;
  }

  let base;

  if (nearVillaOrCastle) {
    const tougher = [
      { name: "Pseudo Maranza", hp: 26, maxHp: 26, attack: 5 },
      { name: "Inglesofoni aziendali", hp: 30, maxHp: 30, attack: 6 },
    ];
    base = tougher[Math.floor(Math.random() * tougher.length)];
  } else if (y < rows / 2) {
    const mid = [
      { name: "Cantante neomelodico", hp: 20, maxHp: 20, attack: 4 },
      { name: "TikToker", hp: 18, maxHp: 18, attack: 4 },
    ];
    base = mid[Math.floor(Math.random() * mid.length)];
  } else {
    const easy = [
      { name: "Analfabeta funzionale", hp: 14, maxHp: 14, attack: 3 },
      { name: "Cafone", hp: 12, maxHp: 12, attack: 3 },
    ];
    base = easy[Math.floor(Math.random() * easy.length)];
  }

  const levelMultiplier = 1 + (playerLevel - 1) * 0.15;
  const scaledHp = Math.round(base.hp * levelMultiplier);
  const scaledMaxHp = Math.round(base.maxHp * levelMultiplier);
  const scaledAttack = Math.max(
    1,
    Math.round(base.attack * (1 + (playerLevel - 1) * 0.1))
  );

  return {
    ...base,
    hp: scaledHp,
    maxHp: scaledMaxHp,
    attack: scaledAttack,
  };
}

export function getEffectiveAttack(playerStats, equipment) {
  let bonus = 0;
  if (equipment.weapon === "sword") bonus += 10;
  return playerStats.attack + bonus;
}

export function getDamageToPlayer(baseDamage, equipment) {
  if (equipment.shield === "shield") {
    const halved = Math.ceil(baseDamage / 2);
    return Math.min(3, halved);
  }
  return baseDamage;
}
