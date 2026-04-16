import { CuboidCollider, RigidBody } from '@react-three/rapier';
import { useFrame } from '@react-three/fiber';
import { useRef, type MutableRefObject } from 'react';
import { Vector3 } from 'three';
import { ToonMesh } from '@/components/scene/ToonMesh';
import { useGameStore } from '@/store/gameStore';
import { LabelBillboard } from '@/components/world/LabelBillboard';

interface NestProps {
  position: [number, number, number];
  playerPosRef: MutableRefObject<Vector3>;
  radius?: number;
}

export function Nest({ position, playerPosRef, radius = 2.5 }: NestProps) {
  const inRangeRef = useRef(false);

  useFrame(() => {
    const p = playerPosRef.current;
    const dx = p.x - position[0];
    const dz = p.z - position[2];
    const inRange = dx * dx + dz * dz <= radius * radius;
    if (inRange !== inRangeRef.current) {
      inRangeRef.current = inRange;
      useGameStore.getState().setNestInRange(inRange);
    }
  });

  return (
    <group position={position}>
      {/* 물리 — 둥지는 약간 단단한 정적 바디 */}
      <RigidBody type="fixed" colliders={false}>
        <CuboidCollider args={[0.9, 0.35, 0.9]} position={[0, 0.35, 0]} />
      </RigidBody>

      {/* 둥지 몸체 (접시 느낌) */}
      <ToonMesh color="#a77148" position={[0, 0.35, 0]} outline={0.05}>
        <cylinderGeometry args={[1.1, 0.85, 0.7, 18]} />
      </ToonMesh>
      {/* 안쪽 그릇 */}
      <ToonMesh color="#d8b78b" position={[0, 0.65, 0]} outline={0.04}>
        <cylinderGeometry args={[0.85, 0.6, 0.3, 18, 1, false]} />
      </ToonMesh>
      {/* 알 몇 개 */}
      {[
        [0.25, 0.85, 0.1],
        [-0.25, 0.85, -0.1],
        [0, 0.85, 0.3],
      ].map((p, i) => (
        <ToonMesh key={i} color="#fff4dd" position={p as [number, number, number]} outline={0.03}>
          <sphereGeometry args={[0.22, 14, 10]} />
        </ToonMesh>
      ))}
      <LabelBillboard text="둥지" position={[0, 2.0, 0]} />
    </group>
  );
}
