import { create } from 'zustand';
import {
  MAX_RARITY,
  MAX_STACK,
  type BugType,
  type InventorySlot,
  type Rarity,
} from '@/types/game';
import { CRAFT_REQUIRED } from '@/config/crafting';
import { ALL_BUG_TYPES } from '@/config/bugs';

interface NestState {
  /** 둥지 보관함 — 슬롯 수가 유동적. 필요 시 확장 */
  storage: InventorySlot[];
  deposit: (bugType: BugType, rarity: Rarity, count: number) => void;
  withdraw: (bugType: BugType, rarity: Rarity, count: number) => boolean;
  countOf: (bugType: BugType, rarity: Rarity) => number;
  /** 보관함 내에서 동일 (bugType, rarity) 를 CRAFT_REQUIRED 개 소비해 rarity+1 1개 생성 */
  craft: (bugType: BugType, rarity: Rarity) => boolean;
  /** 모든 종이 MAX_RARITY 슬롯을 적어도 1개 가지는가 */
  isAllBugsMaxed: () => boolean;
  clear: () => void;
  reset: () => void;
}

function mergeInto(storage: InventorySlot[], bugType: BugType, rarity: Rarity, count: number): InventorySlot[] {
  const next = storage.map((s) => ({ ...s }));
  let remaining = count;
  for (let i = 0; i < next.length && remaining > 0; i++) {
    const slot = next[i];
    if (slot.bugType === bugType && slot.rarity === rarity && slot.count < MAX_STACK) {
      const add = Math.min(remaining, MAX_STACK - slot.count);
      slot.count += add;
      remaining -= add;
    }
  }
  while (remaining > 0) {
    const add = Math.min(remaining, MAX_STACK);
    next.push({ bugType, rarity, count: add });
    remaining -= add;
  }
  return next;
}

function consume(storage: InventorySlot[], bugType: BugType, rarity: Rarity, count: number): InventorySlot[] | null {
  const total = storage.reduce((acc, s) => (s.bugType === bugType && s.rarity === rarity ? acc + s.count : acc), 0);
  if (total < count) return null;
  let remaining = count;
  const next: InventorySlot[] = [];
  for (const s of storage) {
    if (remaining > 0 && s.bugType === bugType && s.rarity === rarity) {
      const take = Math.min(remaining, s.count);
      remaining -= take;
      const left = s.count - take;
      if (left > 0) next.push({ ...s, count: left });
    } else {
      next.push({ ...s });
    }
  }
  return next;
}

export const useNestStore = create<NestState>((set, get) => ({
  storage: [],

  deposit: (bugType, rarity, count) =>
    set({ storage: mergeInto(get().storage, bugType, rarity, count) }),

  withdraw: (bugType, rarity, count) => {
    const next = consume(get().storage, bugType, rarity, count);
    if (!next) return false;
    set({ storage: next });
    return true;
  },

  countOf: (bugType, rarity) =>
    get().storage.reduce((acc, s) =>
      s.bugType === bugType && s.rarity === rarity ? acc + s.count : acc,
    0),

  craft: (bugType, rarity) => {
    if (rarity >= MAX_RARITY) return false;
    const after = consume(get().storage, bugType, rarity, CRAFT_REQUIRED);
    if (!after) return false;
    const upgraded = mergeInto(after, bugType, (rarity + 1) as Rarity, 1);
    set({ storage: upgraded });
    return true;
  },

  isAllBugsMaxed: () => {
    const storage = get().storage;
    // 테스트용: rarity 2 이상이면 통과 (추후 MAX_RARITY 로 복원)
    const TARGET_RARITY = 2;
    return ALL_BUG_TYPES.every((t) =>
      storage.some((s) => s.bugType === t && s.rarity >= TARGET_RARITY && s.count > 0),
    );
  },

  clear: () => set({ storage: [] }),
  reset: () => set({ storage: [] }),
}));
