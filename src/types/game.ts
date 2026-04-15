export type BugType = 'ant' | 'spider' | 'ladybug' | 'butterfly';

export type Rarity = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10;

export const MAX_RARITY: Rarity = 10;
export const MAX_STACK = 99;
export const INVENTORY_SIZE = 9;

export interface InventorySlot {
  bugType: BugType;
  rarity: Rarity;
  count: number;
}

export type SlotArray = (InventorySlot | null)[];

export type UiMode = 'game' | 'status' | 'inventory' | 'nest';

export interface PlayerStats {
  level: number;
  xp: number;
  xpToNext: number;
  str: number;
  int: number;
  agi: number;
  hp: number;
  hpMax: number;
  mp: number;
  mpMax: number;
  stamina: number;
  staminaMax: number;
}
