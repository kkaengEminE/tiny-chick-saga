import { useEffect, useMemo, useRef, useState, type MutableRefObject } from 'react';
import type { Vector3 } from 'three';
import { ALL_BUG_TYPES, PICKUP_RADIUS, SPAWN_AREA, SPAWN_COUNT } from '@/config/bugs';
import type { BugType } from '@/types/game';
import { Bug } from '@/components/bugs/Bug';
import { useInventoryStore } from '@/store/inventoryStore';
import { usePlayerStore } from '@/store/playerStore';

interface SpawnedBug {
  id: number;
  type: BugType;
  position: [number, number, number];
}

let idCounter = 1;

function randomSpawn(): SpawnedBug {
  const type = ALL_BUG_TYPES[Math.floor(Math.random() * ALL_BUG_TYPES.length)];
  const r = Math.random() * SPAWN_AREA;
  const a = Math.random() * Math.PI * 2;
  return {
    id: idCounter++,
    type,
    position: [Math.cos(a) * r, 0.2, Math.sin(a) * r],
  };
}

interface BugSpawnerProps {
  /** 플레이어가 공격할 때 마지막 히트 포인트가 이쪽으로 밀림 */
  attackEventRef: MutableRefObject<{ position: Vector3; time: number } | null>;
  /** 플레이어 위치 (근접 감지용 — 옵션) */
  playerPosRef?: MutableRefObject<Vector3>;
}

export function BugSpawner({ attackEventRef }: BugSpawnerProps) {
  const [bugs, setBugs] = useState<SpawnedBug[]>(() =>
    Array.from({ length: SPAWN_COUNT }, randomSpawn),
  );
  const lastHandledTime = useRef(0);

  useEffect(() => {
    // 5초마다 부족분 리스폰
    const timer = window.setInterval(() => {
      setBugs((cur) => {
        const missing = SPAWN_COUNT - cur.length;
        if (missing <= 0) return cur;
        return [...cur, ...Array.from({ length: missing }, randomSpawn)];
      });
    }, 3500);
    return () => window.clearInterval(timer);
  }, []);

  // 공격 이벤트 폴링: 새 이벤트가 있으면 근처 벌레를 수집 처리
  useEffect(() => {
    let rafId = 0;
    const tick = () => {
      const evt = attackEventRef.current;
      if (evt && evt.time !== lastHandledTime.current) {
        lastHandledTime.current = evt.time;
        setBugs((cur) => {
          const hit: SpawnedBug[] = [];
          const remaining = cur.filter((b) => {
            const dx = b.position[0] - evt.position.x;
            const dz = b.position[2] - evt.position.z;
            const d2 = dx * dx + dz * dz;
            if (d2 <= PICKUP_RADIUS * PICKUP_RADIUS) {
              hit.push(b);
              return false;
            }
            return true;
          });
          if (hit.length > 0) {
            const invStore = useInventoryStore.getState();
            const pStore = usePlayerStore.getState();
            for (const b of hit) {
              const added = invStore.addBug(b.type, 1, 1);
              if (added > 0) {
                pStore.gainXp(2);
                pStore.heal(3); // 벌레 섭취 HP 회복
                if (b.type === 'spider' && Math.random() < 0.25) {
                  pStore.applyPoison(4);
                }
              }
            }
          }
          return remaining;
        });
      }
      rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [attackEventRef]);

  // 실제 렌더할 벌레 목록
  const nodes = useMemo(
    () =>
      bugs.map((b) => (
        <Bug key={b.id} type={b.type} initial={b.position} wanderRadius={3} />
      )),
    [bugs],
  );

  return <>{nodes}</>;
}
