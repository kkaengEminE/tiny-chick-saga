/**
 * 게임 조작 키 바인딩. 값은 KeyboardEvent.code 기준입니다.
 */
export const CONTROLS = {
  // 이동
  forward: ['KeyW', 'ArrowUp'],
  back: ['KeyS', 'ArrowDown'],
  left: ['KeyA', 'ArrowLeft'],
  right: ['KeyD', 'ArrowRight'],
  // 카메라
  camLeft: ['KeyQ'],
  camRight: ['KeyE'],
  // 기타 이동
  jump: ['Space'],
  runToggle: ['KeyR'],
  // 공격
  wingLeft: ['KeyJ'],
  peck: ['KeyK'],
  wingRight: ['KeyL'],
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
export const CAMERA_ROT_SPEED = 1.8; // rad/s

export const ATTACK_COOLDOWN = 0.45; // seconds
export const PECK_DASH_IMPULSE = 2.8;
