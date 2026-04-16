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
  wakeStartedAt: number; // performance.now()
  setUiMode: (mode: UiMode) => void;
  toggleUiMode: (mode: Exclude<UiMode, 'game'>) => void;
  setNestInRange: (inRange: boolean) => void;
  setPhase: (phase: Phase) => void;
  setRun: (run: Run) => void;
  startWakeup: () => void;
  /** 병아리 엔딩 후 독수리 회차로 부드럽게 진입 */
  softResetToEagleRun: () => void;
  /** 타이틀로 완전 복귀 (모든 스토어 리셋은 호출 측에서 추가로 수행) */
  resetToTitle: () => void;
}

export const useGameStore = create<GameState>((set, get) => ({
  uiMode: 'game',
  phase: 'title',
  run: 'chick',
  nestInRange: false,
  wakeStartedAt: 0,

  setUiMode: (mode) => set({ uiMode: mode }),
  toggleUiMode: (mode) => {
    const cur = get().uiMode;
    set({ uiMode: cur === mode ? 'game' : mode });
  },
  setNestInRange: (inRange) => {
    if (get().nestInRange !== inRange) set({ nestInRange: inRange });
  },
  setPhase: (phase) => set({ phase }),
  setRun: (run) => set({ run }),
  startWakeup: () =>
    set({ phase: 'wakeup', wakeStartedAt: performance.now() }),
  softResetToEagleRun: () => set({ phase: 'playing', run: 'eagle', uiMode: 'game' }),
  resetToTitle: () =>
    set({ phase: 'title', run: 'chick', uiMode: 'game', nestInRange: false }),
}));

/** 조작 입력이 게임에 반영되어야 하는지 여부 (UI 열림·타이틀·엔딩 시 false) */
export function isGameInputActive(): boolean {
  const s = useGameStore.getState();
  if (s.uiMode !== 'game') return false;
  // playing 과 parentsReady 에서는 게임 입력 허용 (부모 펙 필요)
  return s.phase === 'playing' || s.phase === 'parentsReady';
}
