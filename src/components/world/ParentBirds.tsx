import { useFrame } from '@react-three/fiber';
import { useRef, type MutableRefObject } from 'react';
import type { Vector3 } from 'three';
import { ToonMesh } from '@/components/scene/ToonMesh';
import { LabelBillboard } from '@/components/world/LabelBillboard';
import { useGameStore } from '@/store/gameStore';

interface ParentBirdsProps {
  nestPosition: [number, number, number];
  playerPosRef: MutableRefObject<Vector3>;
  attackEventRef: MutableRefObject<{ position: Vector3; time: number } | null>;
}

const PECK_RADIUS = 2.2;

export function ParentBirds({ nestPosition, playerPosRef, attackEventRef }: ParentBirdsProps) {
  const phase = useGameStore((s) => s.phase);
  const run = useGameStore((s) => s.run);
  const lastHandledTime = useRef(0);

  // 부모는 parentsReady 이상에서만 등장 (morph 중에도 잠시 보이나 theEnd 는 가림)
  const visible =
    phase === 'parentsReady' ||
    phase === 'endingSpeech' ||
    phase === 'endingMorph';

  // 위치: 둥지 좌우
  const dadPos: [number, number, number] = [nestPosition[0] - 1.8, nestPosition[1], nestPosition[2] + 0.2];
  const momPos: [number, number, number] = [nestPosition[0] + 1.8, nestPosition[1], nestPosition[2] - 0.2];

  useFrame(() => {
    if (!visible || phase !== 'parentsReady') return;
    const evt = attackEventRef.current;
    if (!evt || evt.time === lastHandledTime.current) return;
    // player 가 peck (또는 어떤 공격이든) 실행 시, 부모 근처면 엔딩 진입
    const px = playerPosRef.current.x;
    const pz = playerPosRef.current.z;
    const nearDad = (px - dadPos[0]) ** 2 + (pz - dadPos[2]) ** 2 < PECK_RADIUS * PECK_RADIUS;
    const nearMom = (px - momPos[0]) ** 2 + (pz - momPos[2]) ** 2 < PECK_RADIUS * PECK_RADIUS;
    if (nearDad || nearMom) {
      lastHandledTime.current = evt.time;
      useGameStore.getState().setPhase('endingSpeech');
    }
  });

  if (!visible) return null;

  return (
    <group>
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
      <LabelBillboard text="아빠 닭" position={[0, 2.2, 0]} />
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
      <LabelBillboard text="엄마 닭" position={[0, 2.0, 0]} />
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
      <LabelBillboard text="아빠 독수리" position={[0, 2.4, 0]} />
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
      <LabelBillboard text="엄마 독수리" position={[0, 2.3, 0]} />
    </group>
  );
}
