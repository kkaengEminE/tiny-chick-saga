import { useMemo } from 'react';
import { RigidBody } from '@react-three/rapier';
import { ToonMesh } from '@/components/scene/ToonMesh';

const TREES: { position: [number, number, number]; scale: number; hue: string }[] = [
  { position: [6, 0, 4], scale: 1.1, hue: '#6fbf6a' },
  { position: [-8, 0, 3], scale: 0.9, hue: '#83cf73' },
  { position: [2, 0, -9], scale: 1.3, hue: '#5fb260' },
  { position: [-6, 0, -7], scale: 1.0, hue: '#74c26a' },
  { position: [11, 0, -4], scale: 1.2, hue: '#6cc067' },
  { position: [-12, 0, -2], scale: 0.85, hue: '#82d174' },
  { position: [15, 0, 8], scale: 1.0, hue: '#78c46f' },
  { position: [-4, 0, -14], scale: 1.15, hue: '#68b85e' },
  { position: [18, 0, -10], scale: 0.9, hue: '#8ad478' },
  { position: [-15, 0, 12], scale: 1.25, hue: '#6fbf6a' },
  { position: [8, 0, -16], scale: 0.8, hue: '#74c26a' },
  { position: [-18, 0, -10], scale: 1.1, hue: '#5fb260' },
];

const STONES: { position: [number, number, number]; scale: number }[] = [
  { position: [4, 0, -3], scale: 0.8 },
  { position: [-3, 0, 5], scale: 0.6 },
  { position: [9, 0, 6], scale: 1.0 },
  { position: [-10, 0, 7], scale: 0.7 },
  { position: [14, 0, -7], scale: 0.65 },
  { position: [-7, 0, -12], scale: 0.85 },
  { position: [16, 0, 3], scale: 0.55 },
  { position: [-14, 0, -5], scale: 0.9 },
  { position: [5, 0, 14], scale: 0.75 },
  { position: [-16, 0, 8], scale: 0.6 },
];

function Tree({ position, scale, hue }: (typeof TREES)[number]) {
  return (
    <group position={position} scale={scale}>
      {/* 줄기 */}
      <ToonMesh color="#7a4a2e" position={[0, 0.7, 0]} outline={0.035}>
        <cylinderGeometry args={[0.22, 0.28, 1.4, 10]} />
      </ToonMesh>
      {/* 잎 (구체 3개 겹침) */}
      <ToonMesh color={hue} position={[0, 1.9, 0]} outline={0.045}>
        <sphereGeometry args={[0.95, 14, 12]} />
      </ToonMesh>
      <ToonMesh color={hue} position={[0.55, 1.6, 0.2]} outline={0.045}>
        <sphereGeometry args={[0.7, 12, 10]} />
      </ToonMesh>
      <ToonMesh color={hue} position={[-0.5, 1.55, -0.3]} outline={0.045}>
        <sphereGeometry args={[0.65, 12, 10]} />
      </ToonMesh>
    </group>
  );
}

function Stone({ position, scale }: (typeof STONES)[number]) {
  return (
    <group position={position} scale={scale}>
      <ToonMesh color="#b6b1a9" outline={0.04}>
        <dodecahedronGeometry args={[0.5, 0]} />
      </ToonMesh>
    </group>
  );
}

export function World() {
  const trees = useMemo(() => TREES, []);
  const stones = useMemo(() => STONES, []);

  return (
    <group>
      {/* 바닥 (물리 바디 포함) */}
      <RigidBody type="fixed" colliders="cuboid" friction={1}>
        <mesh receiveShadow position={[0, -0.1, 0]}>
          <boxGeometry args={[80, 0.2, 80]} />
          <meshToonMaterial color="#c8e8a6" />
        </mesh>
      </RigidBody>

      {/* 잔디 질감 느낌으로 약간 더 밝은 원판 몇 개 */}
      {[
        [5, 0.01, 2],
        [-4, 0.01, -5],
        [8, 0.01, -7],
        [-9, 0.01, 6],
      ].map((p, i) => (
        <mesh key={i} position={p as [number, number, number]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
          <circleGeometry args={[2.5, 20]} />
          <meshToonMaterial color="#d8f0b1" transparent opacity={0.6} />
        </mesh>
      ))}

      {/* 나무는 현재 물리 콜라이더 없이 장식용 */}
      {trees.map((t, i) => (
        <Tree key={`tree-${i}`} {...t} />
      ))}
      {stones.map((s, i) => (
        <Stone key={`stone-${i}`} {...s} />
      ))}
    </group>
  );
}
