import { OrthographicCamera } from '@react-three/drei';
import { useFrame, useThree } from '@react-three/fiber';
import { useRef, type MutableRefObject } from 'react';
import { Group, Vector3 } from 'three';
import type { InputState } from '@/hooks/useInput';
import { useCameraRotation } from '@/hooks/useCameraRotation';

const CAMERA_OFFSET: [number, number, number] = [20, 20, 20];
const CAMERA_FRUSTUM = 14;

interface CameraRigProps {
  /** 카메라가 따라갈 목표(플레이어) 위치 ref */
  targetRef: MutableRefObject<Vector3>;
  inputRef: MutableRefObject<InputState>;
  /** 카메라 Y축 회전(rad). Q/E 로 갱신되고 이동 벡터 변환에 쓰임 */
  yawRef: MutableRefObject<number>;
}

export function CameraRig({ targetRef, inputRef, yawRef }: CameraRigProps) {
  const groupRef = useRef<Group>(null);
  useCameraRotation(groupRef, inputRef, yawRef);
  const { size } = useThree();

  useFrame(() => {
    const g = groupRef.current;
    if (!g) return;
    g.position.lerp(targetRef.current, 0.12);
  });

  const aspect = size.width / size.height;
  const vertical = CAMERA_FRUSTUM;
  const horizontal = vertical * aspect;

  return (
    <group ref={groupRef}>
      <OrthographicCamera
        makeDefault
        position={CAMERA_OFFSET}
        left={-horizontal}
        right={horizontal}
        top={vertical}
        bottom={-vertical}
        near={0.1}
        far={200}
        zoom={1}
        onUpdate={(cam) => cam.lookAt(0, 0, 0)}
      />
    </group>
  );
}
