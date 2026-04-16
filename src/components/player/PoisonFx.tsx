import { useFrame } from '@react-three/fiber';
import { useRef, useState } from 'react';
import type { Group, Mesh } from 'three';
import { usePlayerStore } from '@/store/playerStore';

/**
 * 병아리 머리 위 보라색 소용돌이. 독 상태일 때만 렌더.
 */
export function PoisonFx() {
  const groupRef = useRef<Group>(null);
  const m0 = useRef<Mesh>(null);
  const m1 = useRef<Mesh>(null);
  const m2 = useRef<Mesh>(null);
  const [show, setShow] = useState(false);

  useFrame(() => {
    const poisoned = usePlayerStore.getState().poisonedUntil > performance.now();
    if (poisoned !== show) setShow(poisoned);
    if (!poisoned || !groupRef.current) return;
    const t = performance.now() * 0.004;
    const meshes = [m0.current, m1.current, m2.current];
    for (let i = 0; i < meshes.length; i++) {
      const m = meshes[i];
      if (!m) continue;
      const a = t + (i * Math.PI * 2) / 3;
      const r = 0.32 + Math.sin(t * 1.5 + i) * 0.05;
      m.position.x = Math.cos(a) * r;
      m.position.z = Math.sin(a) * r;
      m.position.y = 1.55 + Math.sin(t * 2 + i) * 0.08;
      const scale = 0.12 + Math.sin(t * 3 + i) * 0.02;
      m.scale.setScalar(scale);
    }
  });

  if (!show) return null;
  return (
    <group ref={groupRef}>
      <mesh ref={m0}>
        <sphereGeometry args={[1, 10, 8]} />
        <meshBasicMaterial color="#a855f7" transparent opacity={0.7} />
      </mesh>
      <mesh ref={m1}>
        <sphereGeometry args={[1, 10, 8]} />
        <meshBasicMaterial color="#c084fc" transparent opacity={0.6} />
      </mesh>
      <mesh ref={m2}>
        <sphereGeometry args={[1, 10, 8]} />
        <meshBasicMaterial color="#9333ea" transparent opacity={0.65} />
      </mesh>
    </group>
  );
}
