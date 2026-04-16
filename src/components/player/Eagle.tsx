import { forwardRef, type ReactNode, type Ref } from 'react';
import type { Group } from 'three';
import { ToonMesh } from '@/components/scene/ToonMesh';

interface EagleProps {
  children?: ReactNode;
  headRef?: Ref<Group>;
  wingLRef?: Ref<Group>;
  wingRRef?: Ref<Group>;
  /** 타이틀/웨이크업용 — 눈 감김 상태 (Chick 와 인터페이스 통일) */
  sleeping?: boolean;
}

/**
 * 독수리(흰머리수리) 비주얼. Chick 과 동일한 인터페이스로 플레이어 컨트롤러에서 교체 가능.
 */
export const Eagle = forwardRef<Group, EagleProps>(function Eagle(
  { children, headRef, wingLRef, wingRRef, sleeping = false },
  ref,
) {
  void sleeping; // 독수리는 타이틀 상태에서 등장하지 않지만 인터페이스 일치 위해 수용
  return (
    <group ref={ref}>
      {/* 몸 (진갈색) */}
      <ToonMesh color="#5a3a24" position={[0, 0.5, 0]} outline={0.08}>
        <sphereGeometry args={[0.6, 20, 16]} />
      </ToonMesh>
      {/* 머리 (흰) */}
      <group ref={headRef} position={[0, 1.1, 0.1]}>
        <ToonMesh color="#f5f3ee" outline={0.075}>
          <sphereGeometry args={[0.42, 18, 14]} />
        </ToonMesh>
        {/* 부리 (노란-주황, 날카롭게) */}
        <ToonMesh color="#f7c948" position={[0, -0.08, 0.42]} rotation={[Math.PI / 2, 0, 0]} outline={0.06}>
          <coneGeometry args={[0.12, 0.36, 12]} />
        </ToonMesh>
        {/* 눈 */}
        <mesh position={[0.19, 0.08, 0.34]}>
          <sphereGeometry args={[0.06, 10, 8]} />
          <meshBasicMaterial color="#f5a524" />
        </mesh>
        <mesh position={[-0.19, 0.08, 0.34]}>
          <sphereGeometry args={[0.06, 10, 8]} />
          <meshBasicMaterial color="#f5a524" />
        </mesh>
        <mesh position={[0.19, 0.08, 0.38]}>
          <sphereGeometry args={[0.025, 8, 6]} />
          <meshBasicMaterial color="#1a1410" />
        </mesh>
        <mesh position={[-0.19, 0.08, 0.38]}>
          <sphereGeometry args={[0.025, 8, 6]} />
          <meshBasicMaterial color="#1a1410" />
        </mesh>
      </group>
      {/* 날개 좌우 — 더 크게 */}
      <group ref={wingLRef} position={[-0.55, 0.55, 0]}>
        <ToonMesh color="#4a2f1e" outline={0.065} rotation={[0, 0, Math.PI / 2]}>
          <sphereGeometry args={[0.32, 12, 10]} />
        </ToonMesh>
      </group>
      <group ref={wingRRef} position={[0.55, 0.55, 0]}>
        <ToonMesh color="#4a2f1e" outline={0.065} rotation={[0, 0, -Math.PI / 2]}>
          <sphereGeometry args={[0.32, 12, 10]} />
        </ToonMesh>
      </group>
      {/* 꼬리 */}
      <ToonMesh color="#f5f3ee" position={[0, 0.42, -0.45]} rotation={[0.3, 0, 0]} outline={0.06}>
        <coneGeometry args={[0.25, 0.35, 10]} />
      </ToonMesh>
      {/* 다리 (노랑) */}
      <ToonMesh color="#f5a524" position={[-0.2, 0.08, 0]} outline={0.05}>
        <cylinderGeometry args={[0.06, 0.06, 0.22, 8]} />
      </ToonMesh>
      <ToonMesh color="#f5a524" position={[0.2, 0.08, 0]} outline={0.05}>
        <cylinderGeometry args={[0.06, 0.06, 0.22, 8]} />
      </ToonMesh>
      {children}
    </group>
  );
});
