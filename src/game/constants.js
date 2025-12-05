export const TILE_TYPE = {
  WALL: "WALL",
  GRASS: "GRASS",
  ROAD: "ROAD",
  CASTLE: "CASTLE",
  DUOMO: "DUOMO",
  VILLA: "VILLA",
  HOUSE: "HOUSE",
  AMPHI: "AMPHI",
  NPC: "NPC",
  ENEMY: "ENEMY",
};

export const MAP_WIDTH = 60;
export const MAP_HEIGHT = 40;
export const ENCOUNTER_CHANCE = 0.18;

export const POTION_PRICE = 3;
export const MEGAPOTION_PRICE = 5;

export const SAVE_KEY = "lucera-rpg-save-v1";

export const INITIAL_PLAYER_STATS = {
  hp: 30,
  maxHp: 30,
  attack: 5,
};

export const INITIAL_INVENTORY = {
  potion: 0,
  megapotion: 0,
  sword: 0,
  shield: 0,
};

export const INITIAL_EQUIPMENT = {
  weapon: null,
  shield: null,
};

export const INITIAL_DOORS_VISITED = {
  porta_troia: false,
  porta_foggia: false,
  porta_albana: false,
  porta_san_severo: false,
  porta_san_giacomo: false,
};

export const INITIAL_MINIBOSS_DEFEATED = {
  duomo: false,
  villa: false,
  amphi: false,
};

export function getExpNeededForLevel(level) {
  return 20 + (level - 1) * 10;
}
