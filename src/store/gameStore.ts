import { create } from 'zustand';
import type { UiMode } from '@/types/game';

export type Phase =
  | 'title'
  | 'wakeup'
  | 'playing'
  | 'parentsReady'
  | 'endingSpeech'
  | 'endingMorph'
  | 'theEnd'
  | 'dreamDissolve';

export type Run = 'chick' | 'eagle';

interface GameState {
  uiMode: UiMode;
  phase: Phase;
  run: Run;
  nestInRange: boolean;
  parentInRange: boolean;
  wakeStartedAt: number;
  setUiMode: (mode: UiMode) => void;
  toggleUiMode: (mode: Exclude<UiMode, 'game'>) => void;
  setNestInRange: (inRange: boolean) => void;
  setParentInRange: (inRange: boolean) => void;
  setPhase: (phase: Phase) => void;
  setRun: (run: Run) => void;
  startWakeup: () => void;
  softResetToEagleRun: () => void;
  resetToTitle: () => void;
}

export const useGameStore = create<GameState>((set, get) => ({
  uiMode: 'game',
  phase: 'title',
  run: 'chick',
  nestInRange: false,
  parentInRange: false,
  wakeStartedAt: 0,

  setUiMode: (mode) => set({ uiMode: mode }),
  toggleUiMode: (mode) => {
    const cur = get().uiMode;
    set({ uiMode: cur === mode ? 'game' : mode });
  },
  setNestInRange: (inRange) => {
    if (get().nestInRange !== inRange) set({ nestInRange: inRange });
  },
  setParentInRange: (inRange) => {
    if (get().parentInRange !== inRange) set({ parentInRange: inRange });
  },
  setPhase: (phase) => set({ phase }),
  setRun: (run) => set({ run }),
  startWakeup: () =>
    set({ phase: 'wakeup', wakeStartedAt: performance.now() }),
  softResetToEagleRun: () =>
    set({ phase: 'playing', run: 'eagle', uiMode: 'game', parentInRange: false }),
  resetToTitle: () =>
    set({ phase: 'title', run: 'chick', uiMode: 'game', nestInRange: false, parentInRange: false }),
}));

/** 조작 입력이 게임에 반영되어야 하는지 여부 */
export function isGameInputActive(): boolean {
  const s = useGameStore.getState();
  if (s.uiMode !== 'game') return false;
  return s.phase === 'playing' || s.phase === 'parentsReady';
}
