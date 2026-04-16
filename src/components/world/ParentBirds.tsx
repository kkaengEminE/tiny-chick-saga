import { useFrame } from '@react-three/fiber';
import { useRef, type MutableRefObject } from 'react';
import type { Group, Vector3 } from 'three';
import { ToonMesh } from '@/components/scene/ToonMesh';
import { useGameStore } from '@/store/gameStore';

interface ParentBirdsProps {
  nestPosition: [number, number, number];
  playerPosRef: MutableRefObject<Vector3>;
}

const INTERACT_RADIUS = 2.8;

export function ParentBirds({ nestPosition, playerPosRef }: ParentBirdsProps) {
  const phase = useGameStore((s) => s.phase);
  const run = useGameStore((s) => s.run);
  const groupRef = useRef<Group>(null);
  const fadeT = useRef(0);

  const visible =
    phase === 'parentsReady' ||
    phase === 'endingSpeech' ||
    phase === 'endingMorph' ||
    phase === 'theEnd';

  const dadPos: [number, number, number] = [nestPosition[0] - 1.8, nestPosition[1], nestPosition[2] + 0.2];
  const momPos: [number, number, number] = [nestPosition[0] + 1.8, nestPosition[1], nestPosition[2] - 0.2];

  useFrame((_, dt) => {
    if (!visible) { fadeT.current = 0; return; }
    const g = groupRef.current;
    if (!g) return;

    // 서서히 등장 (scale 0→1, 1.2s)
    fadeT.current = Math.min(1, fadeT.current + dt / 1.2);
    const s = fadeT.current;
    g.scale.setScalar(s);
    g.visible = s > 0.01;

    // 부모 근처 감지 → parentInRange 설정
    if (phase === 'parentsReady') {
      const px = playerPosRef.current.x;
      const pz = playerPosRef.current.z;
      const nearDad = (px - dadPos[0]) ** 2 + (pz - dadPos[2]) ** 2 < INTERACT_RADIUS * INTERACT_RADIUS;
      const nearMom = (px - momPos[0]) ** 2 + (pz - momPos[2]) ** 2 < INTERACT_RADIUS * INTERACT_RADIUS;
      useGameStore.getState().setParentInRange(nearDad || nearMom);
    }
  });

  if (!visible) return null;

  return (
    <group ref={groupRef} scale={0}>
      {run === 'chick' ? (
        <>
          <Rooster position={dadPos} />
          <Hen position={momPos} />
        </>
      ) : (
        <>
          <EagleDad position={dadPos} />
          <EagleMom position={momPos} />
        </>
      )}
    </group>
  );
}

function Rooster({ position }: { position: [number, number, number] }) {
  return (
    <group position={position}>
      {/* 몸 */}
      <ToonMesh color="#d67845" position={[0, 0.65, 0]} outline={0.08}>
        <sphereGeometry args={[0.75, 20, 16]} />
      </ToonMesh>
      {/* 머리 */}
      <ToonMesh color="#e88858" position={[0, 1.35, 0.1]} outline={0.075}>
        <sphereGeometry args={[0.45, 18, 14]} />
      </ToonMesh>
      {/* 벼슬 (위) — 빨간 물결 */}
      {[0, 0.15, -0.15].map((x, i) => (
        <ToonMesh key={i} color="#e53935" position={[x, 1.75, 0.08]} outline={0.04}>
          <sphereGeometry args={[0.12 + (i === 0 ? 0.04 : 0), 10, 8]} />
        </ToonMesh>
      ))}
      {/* 아래 벼슬 */}
      <ToonMesh color="#e53935" position={[0, 1.15, 0.4]} outline={0.04}>
        <sphereGeometry args={[0.1, 10, 8]} />
      </ToonMesh>
      {/* 부리 */}
      <ToonMesh color="#f5a524" position={[0, 1.3, 0.48]} rotation={[Math.PI / 2, 0, 0]} outline={0.05}>
        <coneGeometry args={[0.1, 0.22, 10]} />
      </ToonMesh>
      {/* 꼬리 */}
      <ToonMesh color="#1f1a17" position={[0, 1.0, -0.7]} rotation={[0.4, 0, 0]} outline={0.06}>
        <coneGeometry args={[0.25, 0.7, 10]} />
      </ToonMesh>
      {/* 눈 */}
      <mesh position={[0.2, 1.4, 0.38]}>
        <sphereGeometry args={[0.05, 10, 8]} />
        <meshBasicMaterial color="#241a16" />
      </mesh>
      <mesh position={[-0.2, 1.4, 0.38]}>
        <sphereGeometry args={[0.05, 10, 8]} />
        <meshBasicMaterial color="#241a16" />
      </mesh>
      {/* 다리 */}
      <ToonMesh color="#f5a524" position={[-0.18, 0.1, 0]} outline={0.05}>
        <cylinderGeometry args={[0.06, 0.06, 0.25, 8]} />
      </ToonMesh>
      <ToonMesh color="#f5a524" position={[0.18, 0.1, 0]} outline={0.05}>
        <cylinderGeometry args={[0.06, 0.06, 0.25, 8]} />
      </ToonMesh>
    </group>
  );
}

function Hen({ position }: { position: [number, number, number] }) {
  return (
    <group position={position}>
      <ToonMesh color="#c99a6e" position={[0, 0.6, 0]} outline={0.08}>
        <sphereGeometry args={[0.68, 20, 16]} />
      </ToonMesh>
      <ToonMesh color="#d8ac82" position={[0, 1.25, 0.1]} outline={0.075}>
        <sphereGeometry args={[0.4, 18, 14]} />
      </ToonMesh>
      {/* 작은 벼슬 */}
      <ToonMesh color="#e53935" position={[0, 1.6, 0.05]} outline={0.035}>
        <sphereGeometry args={[0.08, 10, 8]} />
      </ToonMesh>
      <ToonMesh color="#f5a524" position={[0, 1.2, 0.43]} rotation={[Math.PI / 2, 0, 0]} outline={0.045}>
        <coneGeometry args={[0.09, 0.2, 10]} />
      </ToonMesh>
      <mesh position={[0.18, 1.3, 0.33]}>
        <sphereGeometry args={[0.045, 10, 8]} />
        <meshBasicMaterial color="#241a16" />
      </mesh>
      <mesh position={[-0.18, 1.3, 0.33]}>
        <sphereGeometry args={[0.045, 10, 8]} />
        <meshBasicMaterial color="#241a16" />
      </mesh>
      <ToonMesh color="#f5a524" position={[-0.16, 0.1, 0]} outline={0.045}>
        <cylinderGeometry args={[0.05, 0.05, 0.22, 8]} />
      </ToonMesh>
      <ToonMesh color="#f5a524" position={[0.16, 0.1, 0]} outline={0.045}>
        <cylinderGeometry args={[0.05, 0.05, 0.22, 8]} />
      </ToonMesh>
    </group>
  );
}

function EagleDad({ position }: { position: [number, number, number] }) {
  return (
    <group position={position}>
      <ToonMesh color="#5a3a24" position={[0, 0.7, 0]} outline={0.08}>
        <sphereGeometry args={[0.8, 20, 16]} />
      </ToonMesh>
      {/* 흰머리 */}
      <ToonMesh color="#f5f3ee" position={[0, 1.45, 0.1]} outline={0.075}>
        <sphereGeometry args={[0.48, 18, 14]} />
      </ToonMesh>
      {/* 빨간 벼슬 (위) */}
      {[0, 0.15, -0.15].map((x, i) => (
        <ToonMesh key={i} color="#e53935" position={[x, 1.9, 0.08]} outline={0.04}>
          <sphereGeometry args={[0.12 + (i === 0 ? 0.04 : 0), 10, 8]} />
        </ToonMesh>
      ))}
      {/* 아래 벼슬 */}
      <ToonMesh color="#e53935" position={[0, 1.2, 0.5]} outline={0.04}>
        <sphereGeometry args={[0.1, 10, 8]} />
      </ToonMesh>
      <ToonMesh color="#f7c948" position={[0, 1.38, 0.56]} rotation={[Math.PI / 2, 0, 0]} outline={0.06}>
        <coneGeometry args={[0.13, 0.32, 12]} />
      </ToonMesh>
      <mesh position={[0.22, 1.5, 0.4]}>
        <sphereGeometry args={[0.06, 10, 8]} />
        <meshBasicMaterial color="#f5a524" />
      </mesh>
      <mesh position={[-0.22, 1.5, 0.4]}>
        <sphereGeometry args={[0.06, 10, 8]} />
        <meshBasicMaterial color="#f5a524" />
      </mesh>
      <ToonMesh color="#f5f3ee" position={[0, 0.6, -0.7]} rotation={[0.3, 0, 0]} outline={0.06}>
        <coneGeometry args={[0.3, 0.5, 10]} />
      </ToonMesh>
      <ToonMesh color="#f5a524" position={[-0.2, 0.12, 0]} outline={0.05}>
        <cylinderGeometry args={[0.07, 0.07, 0.28, 8]} />
      </ToonMesh>
      <ToonMesh color="#f5a524" position={[0.2, 0.12, 0]} outline={0.05}>
        <cylinderGeometry args={[0.07, 0.07, 0.28, 8]} />
      </ToonMesh>
    </group>
  );
}

function EagleMom({ position }: { position: [number, number, number] }) {
  return (
    <group position={position}>
      <ToonMesh color="#6a4838" position={[0, 0.65, 0]} outline={0.08}>
        <sphereGeometry args={[0.72, 20, 16]} />
      </ToonMesh>
      {/* 분홍빛 머리 */}
      <ToonMesh color="#f8ddd8" position={[0, 1.35, 0.1]} outline={0.075}>
        <sphereGeometry args={[0.44, 18, 14]} />
      </ToonMesh>
      <ToonMesh color="#f7c948" position={[0, 1.28, 0.5]} rotation={[Math.PI / 2, 0, 0]} outline={0.055}>
        <coneGeometry args={[0.12, 0.3, 12]} />
      </ToonMesh>
      <mesh position={[0.2, 1.4, 0.35]}>
        <sphereGeometry args={[0.055, 10, 8]} />
        <meshBasicMaterial color="#f5a524" />
      </mesh>
      <mesh position={[-0.2, 1.4, 0.35]}>
        <sphereGeometry args={[0.055, 10, 8]} />
        <meshBasicMaterial color="#f5a524" />
      </mesh>
      <ToonMesh color="#f8ddd8" position={[0, 0.55, -0.65]} rotation={[0.3, 0, 0]} outline={0.055}>
        <coneGeometry args={[0.28, 0.45, 10]} />
      </ToonMesh>
      <ToonMesh color="#f5a524" position={[-0.18, 0.1, 0]} outline={0.05}>
        <cylinderGeometry args={[0.065, 0.065, 0.26, 8]} />
      </ToonMesh>
      <ToonMesh color="#f5a524" position={[0.18, 0.1, 0]} outline={0.05}>
        <cylinderGeometry args={[0.065, 0.065, 0.26, 8]} />
      </ToonMesh>
    </group>
  );
}
