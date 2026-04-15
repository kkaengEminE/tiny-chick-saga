import { create } from 'zustand';
import type { PlayerStats } from '@/types/game';

interface PlayerState extends PlayerStats {
  isRunning: boolean;
  toggleRun: () => void;
  gainXp: (amount: number) => void;
  damage: (amount: number) => void;
  heal: (amount: number) => void;
  spendStamina: (amount: number) => boolean;
  tick: (dt: number) => void;
}

const INITIAL: PlayerStats = {
  level: 1,
  xp: 0,
  xpToNext: 10,
  str: 3,
  int: 2,
  agi: 4,
  hp: 20,
  hpMax: 20,
  mp: 10,
  mpMax: 10,
  stamina: 30,
  staminaMax: 30,
};

export const usePlayerStore = create<PlayerState>((set, get) => ({
  ...INITIAL,
  isRunning: false,

  toggleRun: () => set((s) => ({ isRunning: !s.isRunning })),

  gainXp: (amount) =>
    set((s) => {
      let xp = s.xp + amount;
      let level = s.level;
      let xpToNext = s.xpToNext;
      let { str, int: intel, agi, hpMax, mpMax, staminaMax } = s;
      while (xp >= xpToNext) {
        xp -= xpToNext;
        level += 1;
        xpToNext = Math.floor(xpToNext * 1.35);
        str += 1;
        intel += 1;
        agi += 1;
        hpMax += 5;
        mpMax += 3;
        staminaMax += 4;
      }
      return {
        xp,
        level,
        xpToNext,
        str,
        int: intel,
        agi,
        hpMax,
        mpMax,
        staminaMax,
        hp: hpMax, // 레벨업 시 전부 회복 (단순화)
        mp: mpMax,
        stamina: staminaMax,
      };
    }),

  damage: (amount) =>
    set((s) => ({ hp: Math.max(0, s.hp - amount) })),

  heal: (amount) =>
    set((s) => ({ hp: Math.min(s.hpMax, s.hp + amount) })),

  spendStamina: (amount) => {
    const cur = get().stamina;
    if (cur < amount) return false;
    set({ stamina: cur - amount });
    return true;
  },

  tick: (dt) =>
    set((s) => ({
      hp: Math.min(s.hpMax, s.hp + dt * 0.5),
      mp: Math.min(s.mpMax, s.mp + dt * 0.8),
      stamina: Math.min(
        s.staminaMax,
        s.stamina + dt * (s.isRunning ? -3 : 2),
      ),
    })),
}));
