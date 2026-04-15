import { useFrame } from '@react-three/fiber';
import { type MutableRefObject } from 'react';
import type { Group } from 'three';
import { CAMERA_ROT_SPEED } from '@/config/controls';
import type { InputState } from '@/hooks/useInput';

/**
 * 외부에서 소유한 yawRef 를 mutate 합니다.
 * rigRef.rotation.y 도 매 프레임 yawRef.current 로 동기화합니다.
 */
export function useCameraRotation(
  rigRef: MutableRefObject<Group | null>,
  inputRef: MutableRefObject<InputState>,
  yawRef: MutableRefObject<number>,
): void {
  useFrame((_, dt) => {
    const rig = rigRef.current;
    const input = inputRef.current;
    if (input.camLeft) yawRef.current += CAMERA_ROT_SPEED * dt;
    if (input.camRight) yawRef.current -= CAMERA_ROT_SPEED * dt;
    if (rig) rig.rotation.y = yawRef.current;
  });
}
