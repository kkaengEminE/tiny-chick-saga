import { Canvas } from '@react-three/fiber';
import { Physics } from '@react-three/rapier';
import { Suspense, useEffect, useRef } from 'react';
import { Vector3 } from 'three';
import { Lighting } from '@/components/scene/Lighting';
import { World } from '@/components/scene/World';
import { CameraRig } from '@/components/scene/CameraRig';
import { ChickController } from '@/components/player/ChickController';
import { BugSpawner } from '@/components/bugs/BugSpawner';
import { Nest } from '@/components/nest/Nest';
import { ParentBirds } from '@/components/world/ParentBirds';
import { useInput } from '@/hooks/useInput';
import { useIsTouch } from '@/hooks/useIsTouch';
import { HUD } from '@/ui/HUD';
import { StatusPanel } from '@/ui/StatusPanel';
import { InventoryPanel } from '@/ui/InventoryPanel';
import { NestPanel } from '@/ui/NestPanel';
import { TopBanner } from '@/ui/TopBanner';
import { BugLegend } from '@/ui/BugLegend';
import { TitleOverlay } from '@/ui/TitleOverlay';
import { EndingOverlay } from '@/ui/EndingOverlay';
import { MobileControls } from '@/ui/MobileControls';
import { useGameStore } from '@/store/gameStore';
import { useNestStore } from '@/store/nestStore';

const NEST_POS: [number, number, number] = [10, 0, 10];
const TITLE_SPAWN: [number, number, number] = [8.2, 2, 11];

export default function App() {
  const inputRef = useInput();
  const playerPosRef = useRef(new Vector3(...TITLE_SPAWN));
  const attackEventRef = useRef<{ position: Vector3; time: number } | null>(null);
  const isTouch = useIsTouch();

  const phase = useGameStore((s) => s.phase);
  const run = useGameStore((s) => s.run);

  // 합성 완료 감지 → 보관함 닫을 때 parentsReady 로 전이
  useEffect(() => {
    const unsub = useGameStore.subscribe((state, prev) => {
      if (
        state.uiMode === 'game' &&
        prev.uiMode !== 'game' &&
        state.phase === 'playing' &&
        useNestStore.getState().isAllBugsMaxed()
      ) {
        // 약간의 딜레이 후 부모 등장
        window.setTimeout(() => {
          useGameStore.getState().setPhase('parentsReady');
        }, 600);
      }
    });
    return () => unsub();
  }, []);

  // 타이틀에서는 Chick 이 둥지 옆에서 잠자고, wakeup/playing 에서는 그 위치에서 시작
  const sleeping = phase === 'title' || phase === 'wakeup';
  const spawnAt: [number, number, number] = TITLE_SPAWN;

  return (
    <div className="relative h-full w-full">
      <Canvas shadows dpr={[1, 2]} gl={{ antialias: true }}>
        <color attach="background" args={['#cfe9ff']} />
        <fog attach="fog" args={['#e3f1ff', 45, 95]} />
        <Lighting />
        <Suspense fallback={null}>
          <Physics gravity={[0, -18, 0]}>
            <World />
            <Nest position={NEST_POS} playerPosRef={playerPosRef} />
            <BugSpawner attackEventRef={attackEventRef} playerPosRef={playerPosRef} />
            <ParentBirds
              nestPosition={NEST_POS}
              playerPosRef={playerPosRef}
            />
            <ChickController
              key={run}
              inputRef={inputRef}
              positionRef={playerPosRef}
              spawnAt={spawnAt}
              run={run}
              sleeping={sleeping}
              onAttack={(_, position) => {
                attackEventRef.current = { position: position.clone(), time: performance.now() };
              }}
            />
            <CameraRig targetRef={playerPosRef} />
          </Physics>
        </Suspense>
      </Canvas>

      {/* UI 레이어 */}
      <TopBanner />
      <BugLegend />
      <HUD />
      <StatusPanel />
      <InventoryPanel />
      <NestPanel />

      {/* 페이즈 오버레이 */}
      <TitleOverlay />
      <EndingOverlay />

      {/* 모바일 컨트롤 */}
      {isTouch && <MobileControls inputRef={inputRef} />}
    </div>
  );
}
