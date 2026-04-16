import { useFrame } from '@react-three/fiber';
import { useRef } from 'react';
import { Group, Vector3 } from 'three';
import type { BugType } from '@/types/game';
import { BUG_DEFS } from '@/config/bugs';
import { ToonMesh } from '@/components/scene/ToonMesh';

interface BugProps {
  type: BugType;
  initial: [number, number, number];
  wanderRadius?: number;
}

const tmp = new Vector3();

/**
 * 단순 wander AI 를 가진 벌레. 일정 시간마다 랜덤 방향으로 전환, 속도도 랜덤.
 * 공용 모양: 몸통(구) + 종에 따라 장식을 덧붙임.
 */
export function Bug({ type, initial, wanderRadius = 4 }: BugProps) {
  const groupRef = useRef<Group>(null);
  const def = BUG_DEFS[type];
  const centerRef = useRef(new Vector3(...initial));
  const dirRef = useRef(new Vector3(Math.random() - 0.5, 0, Math.random() - 0.5).normalize());
  const nextTurnAt = useRef(1 + Math.random() * 1.5);
  const elapsedRef = useRef(0);

  useFrame((_, dt) => {
    elapsedRef.current += dt;
    const g = groupRef.current;
    if (!g) return;

    // 주기적 방향 전환
    if (elapsedRef.current >= nextTurnAt.current) {
      dirRef.current.set(Math.random() - 0.5, 0, Math.random() - 0.5).normalize();
      nextTurnAt.current = elapsedRef.current + 1 + Math.random() * 1.5;
    }

    // 센터에서 너무 멀어지면 끌어오기
    tmp.copy(g.position).sub(centerRef.current);
    if (tmp.length() > wanderRadius) {
      dirRef.current.copy(tmp).negate().setY(0).normalize();
    }

    g.position.addScaledVector(dirRef.current, def.speed * dt);
    g.position.y = 0.15 + (type === 'butterfly' ? Math.sin(elapsedRef.current * 3) * 0.3 + 0.6 : 0);

    // 진행 방향으로 회전
    g.rotation.y = Math.atan2(dirRef.current.x, dirRef.current.z);
  });

  return (
    <group ref={groupRef} position={initial} scale={def.scale}>
      {renderBugBody(type, def.color)}
    </group>
  );
}

function renderBugBody(type: BugType, color: string) {
  switch (type) {
    case 'ant':
      return (
        <>
          <ToonMesh color={color} position={[0, 0.25, 0]} outline={0.03}>
            <sphereGeometry args={[0.32, 12, 10]} />
          </ToonMesh>
          <ToonMesh color={color} position={[0, 0.25, 0.35]} outline={0.03}>
            <sphereGeometry args={[0.22, 12, 10]} />
          </ToonMesh>
          <ToonMesh color={color} position={[0, 0.25, -0.35]} outline={0.03}>
            <sphereGeometry args={[0.28, 12, 10]} />
          </ToonMesh>
        </>
      );
    case 'spider':
      return (
        <>
          <ToonMesh color={color} position={[0, 0.3, 0]} outline={0.035}>
            <sphereGeometry args={[0.45, 14, 12]} />
          </ToonMesh>
          {/* 다리 8개 — 얇은 실린더 */}
          {Array.from({ length: 8 }).map((_, i) => {
            const a = (i / 8) * Math.PI * 2;
            return (
              <ToonMesh
                key={i}
                color="#1f1325"
                position={[Math.cos(a) * 0.45, 0.2, Math.sin(a) * 0.45]}
                rotation={[0, 0, Math.PI / 4]}
                outline={0.02}
              >
                <cylinderGeometry args={[0.035, 0.035, 0.4, 6]} />
              </ToonMesh>
            );
          })}
        </>
      );
    case 'ladybug':
      return (
        <>
          {/* 상단 반구 (돔) */}
          <ToonMesh color={color} position={[0, 0.18, 0]} outline={0.035}>
            <sphereGeometry args={[0.38, 16, 12, 0, Math.PI * 2, 0, Math.PI / 2]} />
          </ToonMesh>
          {/* 반구 바닥면 덮개 */}
          <mesh position={[0, 0.18, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <circleGeometry args={[0.38, 20]} />
            <meshBasicMaterial color="#241a16" />
          </mesh>
          {/* 점박이 (돔 위에 얹기) */}
          {[
            [0.15, 0.44, 0.1],
            [-0.15, 0.44, -0.05],
            [0.08, 0.48, -0.18],
            [-0.12, 0.46, 0.18],
          ].map((p, i) => (
            <mesh key={i} position={p as [number, number, number]}>
              <sphereGeometry args={[0.05, 8, 6]} />
              <meshBasicMaterial color="#241a16" />
            </mesh>
          ))}
          {/* 가운데 분할선 */}
          <mesh position={[0, 0.56, 0]}>
            <boxGeometry args={[0.02, 0.02, 0.74]} />
            <meshBasicMaterial color="#241a16" />
          </mesh>
        </>
      );
    case 'butterfly':
      return (
        <>
          <ToonMesh color="#5a4637" position={[0, 0.25, 0]} outline={0.025}>
            <sphereGeometry args={[0.12, 10, 8]} />
          </ToonMesh>
          {/* 날개 4장 */}
          <ToonMesh color={color} position={[0.35, 0.28, 0]} rotation={[0, 0, 0.3]} outline={0.03}>
            <boxGeometry args={[0.55, 0.02, 0.5]} />
          </ToonMesh>
          <ToonMesh color={color} position={[-0.35, 0.28, 0]} rotation={[0, 0, -0.3]} outline={0.03}>
            <boxGeometry args={[0.55, 0.02, 0.5]} />
          </ToonMesh>
        </>
      );
  }
}
