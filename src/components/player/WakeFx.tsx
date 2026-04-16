import { useFrame } from '@react-three/fiber';
import { useRef } from 'react';
import type { Mesh } from 'three';
import { useGameStore } from '@/store/gameStore';

const DURATION_MS = 800;

/**
 * 웨이크업 페이즈에서 부리 끝에 콧방울 버블이 생겼다 터지는 효과.
 * 동시에 gameStore 가 애니 종료 시각에 'playing' 으로 전환하도록 측정.
 */
export function WakeFx() {
  const m = useRef<Mesh>(null);
  useFrame(() => {
    const { phase, wakeStartedAt, setPhase } = useGameStore.getState();
    const mesh = m.current;
    if (!mesh) return;
    if (phase !== 'wakeup') {
      mesh.visible = false;
      return;
    }
    mesh.visible = true;
    const elapsed = performance.now() - wakeStartedAt;
    const progress = Math.min(1, elapsed / DURATION_MS);
    // 0→0.5: 부풀기, 0.5→1: 터짐
    let scale = 0;
    if (progress < 0.5) scale = (progress / 0.5) * 1.2;
    else scale = Math.max(0, 1.6 * (1 - (progress - 0.5) / 0.5));
    mesh.scale.setScalar(scale * 0.13);
    // 부리 끝 위치
    mesh.position.set(0, 1.0, 0.55);
    if (progress >= 1) {
      setPhase('playing');
    }
  });
  return (
    <mesh ref={m} visible={false}>
      <sphereGeometry args={[1, 12, 10]} />
      <meshBasicMaterial color="#ffffff" transparent opacity={0.85} />
    </mesh>
  );
}
