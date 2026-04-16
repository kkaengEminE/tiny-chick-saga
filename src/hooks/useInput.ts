import { useEffect, useRef, type MutableRefObject } from 'react';
import { CONTROLS, type ControlKey } from '@/config/controls';
import { useGameStore, isGameInputActive } from '@/store/gameStore';
import { usePlayerStore } from '@/store/playerStore';

export interface InputState {
  // 이동 (연속)
  forward: boolean;
  back: boolean;
  left: boolean;
  right: boolean;
  // 엣지 트리거 (눌린 순간 1프레임만 true)
  jumpRequested: boolean;
  wingLTriggered: boolean;
  wingRTriggered: boolean;
  peckTriggered: boolean;
  evadeTriggered: boolean;
  consumeTriggers: () => void;
}

function matches(code: string, list: readonly string[]): boolean {
  return list.includes(code);
}

/**
 * 키보드 입력을 ref 로 읽을 수 있는 싱글톤 상태를 제공합니다.
 * 이동 키는 매 프레임 ref.state 로 읽고, 토글/공격 키는 triggered 플래그를 1프레임 소비 방식으로 사용합니다.
 */
export function useInput(): MutableRefObject<InputState> {
  const stateRef = useRef<InputState>({
    forward: false,
    back: false,
    left: false,
    right: false,
    jumpRequested: false,
    wingLTriggered: false,
    wingRTriggered: false,
    peckTriggered: false,
    evadeTriggered: false,
    consumeTriggers() {
      this.jumpRequested = false;
      this.wingLTriggered = false;
      this.wingRTriggered = false;
      this.peckTriggered = false;
      this.evadeTriggered = false;
    },
  });

  useEffect(() => {
    const s = stateRef.current;

    function applyMovement(code: string, pressed: boolean) {
      const keys: ControlKey[] = ['forward', 'back', 'left', 'right'];
      for (const k of keys) {
        if (matches(code, CONTROLS[k])) {
          (s as unknown as Record<ControlKey, boolean>)[k] = pressed;
        }
      }
    }

    function onKeyDown(e: KeyboardEvent) {
      if (e.code === 'Space' || e.code.startsWith('Arrow')) e.preventDefault();

      // UI 토글 키는 UI 상태와 무관하게 동작 (단, 타이틀/엔딩에서는 무시)
      const phase = useGameStore.getState().phase;
      if (phase === 'playing' || useGameStore.getState().uiMode !== 'game') {
        if (matches(e.code, CONTROLS.status)) {
          useGameStore.getState().toggleUiMode('status');
          return;
        }
        if (matches(e.code, CONTROLS.inventory)) {
          useGameStore.getState().toggleUiMode('inventory');
          return;
        }
        if (matches(e.code, CONTROLS.close)) {
          useGameStore.getState().setUiMode('game');
          return;
        }
      }

      // UI 가 열려 있거나 타이틀·엔딩이면 게임 조작 입력 무시
      if (!isGameInputActive()) return;

      // 달리기 토글
      if (matches(e.code, CONTROLS.runToggle) && !e.repeat) {
        usePlayerStore.getState().toggleRun();
        return;
      }

      // 상호작용 (F) — 부모 닭 대화 우선, 아니면 둥지
      if (matches(e.code, CONTROLS.interact) && !e.repeat) {
        const gs = useGameStore.getState();
        if (gs.phase === 'parentsReady' && gs.parentInRange) {
          gs.setPhase('endingSpeech');
        } else if (gs.nestInRange) {
          gs.setUiMode('nest');
        }
        return;
      }

      applyMovement(e.code, true);

      if (!e.repeat) {
        if (matches(e.code, CONTROLS.jump)) s.jumpRequested = true;
        if (matches(e.code, CONTROLS.evade)) s.evadeTriggered = true;
        if (matches(e.code, CONTROLS.wingLeft)) s.wingLTriggered = true;
        if (matches(e.code, CONTROLS.wingRight)) s.wingRTriggered = true;
        if (matches(e.code, CONTROLS.peck)) s.peckTriggered = true;
      }
    }

    function onKeyUp(e: KeyboardEvent) {
      applyMovement(e.code, false);
    }

    function onBlur() {
      s.forward = s.back = s.left = s.right = false;
    }

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('blur', onBlur);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('blur', onBlur);
    };
  }, []);

  return stateRef;
}
