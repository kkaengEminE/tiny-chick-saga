import { create } from 'zustand';
import type { UiMode } from '@/types/game';

interface GameState {
  uiMode: UiMode;
  nestInRange: boolean;
  setUiMode: (mode: UiMode) => void;
  toggleUiMode: (mode: Exclude<UiMode, 'game'>) => void;
  setNestInRange: (inRange: boolean) => void;
}

export const useGameStore = create<GameState>((set, get) => ({
  uiMode: 'game',
  nestInRange: false,

  setUiMode: (mode) => set({ uiMode: mode }),
  toggleUiMode: (mode) => {
    const cur = get().uiMode;
    set({ uiMode: cur === mode ? 'game' : mode });
  },
  setNestInRange: (inRange) => {
    if (get().nestInRange !== inRange) set({ nestInRange: inRange });
  },
}));

/** 조작 입력이 게임에 반영되어야 하는지 여부 (UI 열림 시 false) */
export function isGameInputActive(): boolean {
  return useGameStore.getState().uiMode === 'game';
}
