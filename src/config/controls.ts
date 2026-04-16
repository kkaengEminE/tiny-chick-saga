/**
 * 게임 조작 키 바인딩. 값은 KeyboardEvent.code 기준입니다.
 * 이동은 방향키 전용, 공격은 A/S/D, 회피는 Shift.
 */
export const CONTROLS = {
  // 이동 (방향키 전용)
  forward: ['ArrowUp'],
  back: ['ArrowDown'],
  left: ['ArrowLeft'],
  right: ['ArrowRight'],
  // 기타 이동
  jump: ['Space'],
  evade: ['ShiftLeft', 'ShiftRight'],
  runToggle: ['KeyR'],
  // 공격
  wingLeft: ['KeyA'], // 왼쪽 날개 — 시계 방향 스핀
  peck: ['KeyS'], // 부리 찍기
  wingRight: ['KeyD'], // 오른쪽 날개 — 반시계 방향 스핀
  // UI
  status: ['KeyC'],
  inventory: ['KeyI'],
  interact: ['KeyF'],
  close: ['Escape'],
} as const;

export type ControlKey = keyof typeof CONTROLS;

export const WALK_SPEED = 3;
export const RUN_SPEED = 6.5;
export const JUMP_VELOCITY = 6.5;

export const ATTACK_COOLDOWN = 0.45; // seconds
export const PECK_DASH_IMPULSE = 2.8;

export const EVADE_STAMINA_COST = 8;
export const EVADE_IMPULSE = 7;
export const EVADE_DURATION = 0.45;
