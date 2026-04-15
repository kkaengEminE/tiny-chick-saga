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
  camLeft: boolean;
  camRight: boolean;
  // 엣지 트리거 (눌린 순간 1프레임만 true)
  jumpRequested: boolean;
  wingLTriggered: boolean;
  wingRTriggered: boolean;
  peckTriggered: boolean;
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
    camLeft: false,
    camRight: false,
    jumpRequested: false,
    wingLTriggered: false,
    wingRTriggered: false,
    peckTriggered: false,
    consumeTriggers() {
      this.jumpRequested = false;
      this.wingLTriggered = false;
      this.wingRTriggered = false;
      this.peckTriggered = false;
    },
  });

  useEffect(() => {
    const s = stateRef.current;

    function applyMovement(code: string, pressed: boolean) {
      const keys: ControlKey[] = ['forward', 'back', 'left', 'right', 'camLeft', 'camRight'];
      for (const k of keys) {
        if (matches(code, CONTROLS[k])) {
          (s as unknown as Record<ControlKey, boolean>)[k] = pressed;
        }
      }
    }

    function onKeyDown(e: KeyboardEvent) {
      // 모든 키 입력은 기본 스크롤 등 방지
      if (e.code === 'Space') e.preventDefault();

      // UI 토글 키는 UI 상태와 무관하게 동작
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

      // UI 가 열려 있을 땐 게임 조작 입력 무시
      if (!isGameInputActive()) return;

      // 달리기 토글
      if (matches(e.code, CONTROLS.runToggle) && !e.repeat) {
        usePlayerStore.getState().toggleRun();
        return;
      }

      // 둥지 상호작용
      if (matches(e.code, CONTROLS.interact) && !e.repeat) {
        if (useGameStore.getState().nestInRange) {
          useGameStore.getState().setUiMode('nest');
        }
        return;
      }

      applyMovement(e.code, true);

      if (!e.repeat) {
        if (matches(e.code, CONTROLS.jump)) s.jumpRequested = true;
        if (matches(e.code, CONTROLS.wingLeft)) s.wingLTriggered = true;
        if (matches(e.code, CONTROLS.wingRight)) s.wingRTriggered = true;
        if (matches(e.code, CONTROLS.peck)) s.peckTriggered = true;
      }
    }

    function onKeyUp(e: KeyboardEvent) {
      applyMovement(e.code, false);
    }

    function onBlur() {
      // 포커스 잃으면 모든 키 해제 (stuck 방지)
      s.forward = s.back = s.left = s.right = false;
      s.camLeft = s.camRight = false;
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
