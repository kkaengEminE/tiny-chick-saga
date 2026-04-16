import { useFrame } from '@react-three/fiber';
import { useRef } from 'react';
import type { Mesh } from 'three';
import { useGameStore } from '@/store/gameStore';

// 콧방울 1회 주기 (ms)
const BUBBLE_MS = 700;
// 총 2회 반복 후 깨기
const TOTAL_MS = BUBBLE_MS * 2 + 200;

/**
 * 웨이크업 페이즈에서 부리 끝에 콧방울 버블이 2번 부풀었다 터지는 효과.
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
    const elapsed = performance.now() - wakeStartedAt;
    if (elapsed >= TOTAL_MS) {
      mesh.visible = false;
      setPhase('playing');
      return;
    }
    mesh.visible = true;
    // 현재 어떤 버블 주기인지 계산 (0번째, 1번째)
    const cycleT = elapsed % BUBBLE_MS;
    const p = Math.min(1, cycleT / BUBBLE_MS);
    // 0→0.45: 부풀기, 0.45→1: 터짐
    let scale = 0;
    if (p < 0.45) scale = (p / 0.45) * 1.3;
    else scale = Math.max(0, 1.5 * (1 - (p - 0.45) / 0.55));
    mesh.scale.setScalar(scale * 0.13);
    mesh.position.set(0, 1.0, 0.55);
  });
  return (
    <mesh ref={m} visible={false}>
      <sphereGeometry args={[1, 12, 10]} />
      <meshBasicMaterial color="#ffffff" transparent opacity={0.85} />
    </mesh>
  );
}
