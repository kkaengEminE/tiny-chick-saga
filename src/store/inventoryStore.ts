import { create } from 'zustand';
import {
  INVENTORY_SIZE,
  MAX_STACK,
  type BugType,
  type InventorySlot,
  type Rarity,
  type SlotArray,
} from '@/types/game';

interface InventoryState {
  slots: SlotArray;
  /** 가능한 만큼 추가. 반환값은 실제로 추가된 수량. */
  addBug: (bugType: BugType, rarity: Rarity, count?: number) => number;
  /** 슬롯에서 count 만큼 제거. 부족하면 false. */
  removeFromSlot: (index: number, count: number) => boolean;
  /** 해당 (bugType, rarity) 를 count 만큼 소비. 부족하면 false. */
  consume: (bugType: BugType, rarity: Rarity, count: number) => boolean;
  /** 해당 (bugType, rarity) 가 몇 개 있는지 조회 */
  countOf: (bugType: BugType, rarity: Rarity) => number;
  clear: () => void;
}

function emptySlots(): SlotArray {
  return Array.from({ length: INVENTORY_SIZE }, () => null);
}

export const useInventoryStore = create<InventoryState>((set, get) => ({
  slots: emptySlots(),

  addBug: (bugType, rarity, count = 1) => {
    let remaining = count;
    const slots = get().slots.slice();
    // 1단계: 동일 종·레어도 스택에 합치기
    for (let i = 0; i < slots.length && remaining > 0; i++) {
      const slot = slots[i];
      if (!slot) continue;
      if (slot.bugType === bugType && slot.rarity === rarity && slot.count < MAX_STACK) {
        const add = Math.min(remaining, MAX_STACK - slot.count);
        slots[i] = { ...slot, count: slot.count + add };
        remaining -= add;
      }
    }
    // 2단계: 빈 슬롯에 새로 배치
    for (let i = 0; i < slots.length && remaining > 0; i++) {
      if (slots[i] === null) {
        const add = Math.min(remaining, MAX_STACK);
        slots[i] = { bugType, rarity, count: add };
        remaining -= add;
      }
    }
    set({ slots });
    return count - remaining;
  },

  removeFromSlot: (index, count) => {
    const slots = get().slots.slice();
    const slot = slots[index];
    if (!slot || slot.count < count) return false;
    const next = slot.count - count;
    slots[index] = next <= 0 ? null : { ...slot, count: next };
    set({ slots });
    return true;
  },

  consume: (bugType, rarity, count) => {
    if (get().countOf(bugType, rarity) < count) return false;
    const slots = get().slots.slice();
    let remaining = count;
    for (let i = 0; i < slots.length && remaining > 0; i++) {
      const slot = slots[i];
      if (!slot || slot.bugType !== bugType || slot.rarity !== rarity) continue;
      const take = Math.min(remaining, slot.count);
      const next = slot.count - take;
      slots[i] = next <= 0 ? null : { ...slot, count: next };
      remaining -= take;
    }
    set({ slots });
    return true;
  },

  countOf: (bugType, rarity) =>
    get().slots.reduce<number>((acc, s) => {
      if (s && s.bugType === bugType && s.rarity === rarity) return acc + s.count;
      return acc;
    }, 0),

  clear: () => set({ slots: emptySlots() }),
}));

export type { InventorySlot };
