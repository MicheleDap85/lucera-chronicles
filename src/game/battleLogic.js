// =======================
//  DANNI & EQUIP
// =======================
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

export function canStartFinalBoss(inventory) {
  return (
    inventory.sword > 0 &&
    inventory.shield > 0 &&
    inventory.potion > 0 &&
    inventory.megapotion > 0
  );
}

export function getExpForBattle(type) {
  switch (type) {
    case "random":
      return 8;
    case "miniboss_duomo":
    case "miniboss_villa":
    case "miniboss_amphi":
      return 25;
    case "final_boss":
      return 80;
    default:
      return 5;
  }
}

export function applyExpAndLevelUp(playerStats, gainedExp) {
  let { level, exp, nextExp, hp, maxHp, attack } = playerStats;

  exp += gainedExp;
  let leveledUp = false;

  // loop nel caso si salga di più livelli (se vuoi)
  while (exp >= nextExp) {
    exp -= nextExp;
    level += 1;
    leveledUp = true;

    // semplice curva di crescita
    maxHp += 5;
    hp = maxHp;
    attack += 2;
    nextExp = Math.round(nextExp * 1.4);
  }

  return {
    playerStats: { level, exp, nextExp, hp, maxHp, attack },
    leveledUp,
  };
}