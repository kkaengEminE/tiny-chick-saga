import { Canvas } from '@react-three/fiber';
import { Physics } from '@react-three/rapier';
import { Suspense, useRef } from 'react';
import { Vector3 } from 'three';
import { Lighting } from '@/components/scene/Lighting';
import { World } from '@/components/scene/World';
import { CameraRig } from '@/components/scene/CameraRig';
import { ChickController } from '@/components/player/ChickController';
import { BugSpawner } from '@/components/bugs/BugSpawner';
import { Nest } from '@/components/nest/Nest';
import { useInput } from '@/hooks/useInput';
import { HUD } from '@/ui/HUD';
import { StatusPanel } from '@/ui/StatusPanel';
import { InventoryPanel } from '@/ui/InventoryPanel';
import { NestPanel } from '@/ui/NestPanel';

export default function App() {
  const inputRef = useInput();
  // 공유 ref: Chick 이 매 프레임 자기 위치를 여기로 쓰고, Camera/Nest 는 읽기 전용으로 참조
  const playerPosRef = useRef(new Vector3(0, 2, 0));
  // 공유 ref: Q/E 로 카메라가 쓰고, 플레이어 이동 벡터 변환에 읽음
  const yawRef = useRef(Math.PI / 4);
  // 공격 이벤트: ChickController 가 쓰고 BugSpawner 가 폴링
  const attackEventRef = useRef<{ position: Vector3; time: number } | null>(null);

  return (
    <div className="relative h-full w-full">
      <Canvas shadows dpr={[1, 2]} gl={{ antialias: true }}>
        <color attach="background" args={['#cfe9ff']} />
        <fog attach="fog" args={['#e3f1ff', 45, 95]} />
        <Lighting />
        <Suspense fallback={null}>
          <Physics gravity={[0, -18, 0]}>
            <World />
            <Nest position={[10, 0, 10]} playerPosRef={playerPosRef} />
            <BugSpawner attackEventRef={attackEventRef} playerPosRef={playerPosRef} />
            <ChickController
              inputRef={inputRef}
              yawRef={yawRef}
              positionRef={playerPosRef}
              spawnAt={[0, 2, 0]}
              onAttack={(_, position) => {
                attackEventRef.current = { position: position.clone(), time: performance.now() };
              }}
            />
            <CameraRig targetRef={playerPosRef} inputRef={inputRef} yawRef={yawRef} />
          </Physics>
        </Suspense>
      </Canvas>

      <HUD />
      <StatusPanel />
      <InventoryPanel />
      <NestPanel />
    </div>
  );
}
