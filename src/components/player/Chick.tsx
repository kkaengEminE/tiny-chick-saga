import { forwardRef, type ReactNode, type Ref } from 'react';
import type { Group } from 'three';
import { ToonMesh } from '@/components/scene/ToonMesh';

interface ChickProps {
  children?: ReactNode;
  headRef?: Ref<Group>;
  wingLRef?: Ref<Group>;
  wingRRef?: Ref<Group>;
  /** 타이틀/웨이크업용 — 눈 감김 상태 */
  sleeping?: boolean;
}

/**
 * 병아리 비주얼. 외곽선 두껍게 그려 카툰 느낌 강조.
 * 외부에서 head/wing 애니메이션을 주입할 수 있도록 해당 부위의 Group ref 를 props 로 받습니다.
 */
export const Chick = forwardRef<Group, ChickProps>(function Chick(
  { children, headRef, wingLRef, wingRRef, sleeping = false },
  ref,
) {
  return (
    <group ref={ref}>
      {/* 몸 */}
      <ToonMesh color="#ffd84d" position={[0, 0.45, 0]} outline={0.08}>
        <sphereGeometry args={[0.55, 20, 16]} />
      </ToonMesh>
      {/* 머리 */}
      <group ref={headRef} position={[0, 1.0, 0.1]}>
        <ToonMesh color="#ffdf63" outline={0.075}>
          <sphereGeometry args={[0.4, 18, 14]} />
        </ToonMesh>
        {/* 부리 */}
        <ToonMesh color="#f59e0b" position={[0, -0.05, 0.4]} rotation={[Math.PI / 2, 0, 0]} outline={0.06}>
          <coneGeometry args={[0.13, 0.28, 12]} />
        </ToonMesh>
        {/* 눈 — 자는 상태면 아치, 깨어있으면 점 */}
        {sleeping ? (
          <>
            <mesh position={[0.18, 0.1, 0.34]} rotation={[0, 0, Math.PI]}>
              <torusGeometry args={[0.07, 0.015, 6, 10, Math.PI]} />
              <meshBasicMaterial color="#241a16" />
            </mesh>
            <mesh position={[-0.18, 0.1, 0.34]} rotation={[0, 0, Math.PI]}>
              <torusGeometry args={[0.07, 0.015, 6, 10, Math.PI]} />
              <meshBasicMaterial color="#241a16" />
            </mesh>
          </>
        ) : (
          <>
            <mesh position={[0.18, 0.1, 0.32]}>
              <sphereGeometry args={[0.055, 10, 8]} />
              <meshBasicMaterial color="#241a16" />
            </mesh>
            <mesh position={[-0.18, 0.1, 0.32]}>
              <sphereGeometry args={[0.055, 10, 8]} />
              <meshBasicMaterial color="#241a16" />
            </mesh>
          </>
        )}
      </group>
      {/* 날개 좌우 */}
      <group ref={wingLRef} position={[-0.5, 0.5, 0]}>
        <ToonMesh color="#ffc107" outline={0.06} rotation={[0, 0, Math.PI / 2]}>
          <sphereGeometry args={[0.25, 12, 10]} />
        </ToonMesh>
      </group>
      <group ref={wingRRef} position={[0.5, 0.5, 0]}>
        <ToonMesh color="#ffc107" outline={0.06} rotation={[0, 0, -Math.PI / 2]}>
          <sphereGeometry args={[0.25, 12, 10]} />
        </ToonMesh>
      </group>
      {/* 다리 */}
      <ToonMesh color="#f59e0b" position={[-0.18, 0.05, 0]} outline={0.05}>
        <cylinderGeometry args={[0.05, 0.05, 0.2, 8]} />
      </ToonMesh>
      <ToonMesh color="#f59e0b" position={[0.18, 0.05, 0]} outline={0.05}>
        <cylinderGeometry args={[0.05, 0.05, 0.2, 8]} />
      </ToonMesh>
      {children}
    </group>
  );
});
