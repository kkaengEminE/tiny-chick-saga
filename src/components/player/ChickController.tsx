import { CapsuleCollider, RigidBody, useRapier, type RapierRigidBody } from '@react-three/rapier';
import { useFrame } from '@react-three/fiber';
import { useRef, type MutableRefObject } from 'react';
import { Group, Vector3 } from 'three';
import { Chick } from '@/components/player/Chick';
import { Eagle } from '@/components/player/Eagle';
import { PoisonFx } from '@/components/player/PoisonFx';
import { WakeFx } from '@/components/player/WakeFx';
import type { InputState } from '@/hooks/useInput';
import { usePlayerStore } from '@/store/playerStore';
import { useGameStore } from '@/store/gameStore';
import {
  ATTACK_COOLDOWN,
  EVADE_DURATION,
  EVADE_IMPULSE,
  EVADE_STAMINA_COST,
  JUMP_VELOCITY,
  PECK_DASH_IMPULSE,
  RUN_SPEED,
  WALK_SPEED,
} from '@/config/controls';

const tmpMove = new Vector3();
const tmpForward = new Vector3();

/** 아이소메트릭 축 상수 — 카메라가 [20,20,20]에서 원점을 볼 때 스크린-상대 이동을 계산 */
const SQ = Math.SQRT1_2;

export type AttackKind = 'wingL' | 'wingR' | 'peck';

interface ChickControllerProps {
  inputRef: MutableRefObject<InputState>;
  /** 매 프레임 플레이어 월드 좌표를 여기에 써 줍니다 (카메라 추적/근접 감지에 사용) */
  positionRef: MutableRefObject<Vector3>;
  spawnAt?: [number, number, number];
  onAttack?: (kind: AttackKind, position: Vector3) => void;
  /** 'chick' | 'eagle' — 비주얼 교체 */
  run: 'chick' | 'eagle';
  /** 타이틀/웨이크업 중에는 입력 무시 + 눈 감김 */
  sleeping: boolean;
}

export function ChickController({
  inputRef,
  positionRef,
  spawnAt = [0, 2, 0],
  onAttack,
  run,
  sleeping,
}: ChickControllerProps) {
  const bodyRef = useRef<RapierRigidBody>(null);
  const visualRef = useRef<Group>(null);
  const headRef = useRef<Group>(null);
  const wingLRef = useRef<Group>(null);
  const wingRRef = useRef<Group>(null);
  const facingYaw = useRef(0);
  const attackStateRef = useRef<{ kind: AttackKind | null; t: number; cooldown: number }>({
    kind: null,
    t: 0,
    cooldown: 0,
  });
  const evadeStateRef = useRef<{ t: number; dur: number }>({ t: 0, dur: 0 });
  const poisonedFxRef = useRef(false);

  const { world, rapier } = useRapier();

  const triggerAttack = (kind: AttackKind) => {
    if (attackStateRef.current.cooldown > 0) return;
    attackStateRef.current.kind = kind;
    attackStateRef.current.t = 0;
    attackStateRef.current.cooldown = ATTACK_COOLDOWN;
    if (!onAttack) return;
    tmpForward.set(Math.sin(facingYaw.current), 0, Math.cos(facingYaw.current));
    // 전방 타격 히트 포인트 (range 확장)
    const hit = positionRef.current.clone().addScaledVector(tmpForward, 1.3);
    hit.y = 0.4;
    onAttack(kind, hit);
    // 날개 공격은 좌/우 오프셋으로 추가 히트 포인트 발행해 범위 확장
    if (kind === 'wingL' || kind === 'wingR') {
      const side = kind === 'wingL' ? -1 : 1;
      const right = new Vector3(Math.cos(facingYaw.current), 0, -Math.sin(facingYaw.current));
      const sideHit = positionRef.current
        .clone()
        .addScaledVector(tmpForward, 0.6)
        .addScaledVector(right, side * 0.9);
      sideHit.y = 0.4;
      // 부드러운 동일 시각을 피하기 위해 1ms 차이
      setTimeout(() => onAttack(kind, sideHit), 80);
    }
  };

  useFrame((_, dt) => {
    const body = bodyRef.current;
    if (!body) return;
    const input = inputRef.current;
    const player = usePlayerStore.getState();
    const gameState = useGameStore.getState();

    // 현재 위치를 외부 ref 에 반영
    const t = body.translation();
    positionRef.current.set(t.x, t.y, t.z);

    // 타이틀/엔딩 등에서는 rigid 잠그기 (playing/parentsReady 만 활성)
    const inputActive = gameState.phase === 'playing' || gameState.phase === 'parentsReady';
    if (sleeping || !inputActive) {
      body.setLinvel({ x: 0, y: Math.min(0, body.linvel().y), z: 0 }, true);
      input.consumeTriggers();
      // 부드러운 호흡 애니 (시각만)
      if (visualRef.current) {
        visualRef.current.position.y =
          0 + Math.sin(performance.now() * 0.002) * 0.04;
      }
      return;
    } else if (visualRef.current) {
      visualRef.current.position.y = 0;
    }

    // 회피 중이면 회피 애니만 진행, 이동/공격 입력 무시
    const ev = evadeStateRef.current;
    if (ev.dur > 0) {
      ev.t += dt;
      const p = Math.min(1, ev.t / ev.dur);
      if (visualRef.current) visualRef.current.rotation.x = -Math.PI * 2 * p;
      if (p >= 1) {
        ev.dur = 0;
        ev.t = 0;
        if (visualRef.current) visualRef.current.rotation.x = 0;
      }
      input.consumeTriggers();
      player.tick(dt);
      return;
    }

    // 이동 입력 (정규화)
    let ix = 0;
    let iz = 0;
    if (input.forward) iz -= 1;
    if (input.back) iz += 1;
    if (input.left) ix -= 1;
    if (input.right) ix += 1;
    const hasMove = ix !== 0 || iz !== 0;
    if (hasMove) {
      const len = Math.hypot(ix, iz);
      ix /= len;
      iz /= len;
    }
    // 스크린-상대 이동: 카메라 [20,20,20] 고정 오쏘에서
    //   forward(iz=-1) → world (-SQ, 0, -SQ) = 화면 위
    //   right(ix=+1)  → world (+SQ, 0, -SQ) = 화면 오른쪽
    const wx = (ix + iz) * SQ;
    const wz = (iz - ix) * SQ;
    const speed = player.isRunning && player.stamina > 0 ? RUN_SPEED : WALK_SPEED;

    const linvel = body.linvel();
    tmpMove.set(wx * speed, linvel.y, wz * speed);
    body.setLinvel(tmpMove, true);

    // 점프 — 캡슐 바닥 바로 위에서 아래로 Ray
    if (input.jumpRequested) {
      const ray = new rapier.Ray(
        { x: t.x, y: t.y - 0.05, z: t.z },
        { x: 0, y: -1, z: 0 },
      );
      const hit = world.castRay(ray, 0.25, true);
      if (hit) {
        body.setLinvel({ x: linvel.x, y: JUMP_VELOCITY, z: linvel.z }, true);
      }
    }

    // 회피 — Shift
    if (input.evadeTriggered) {
      const ok = player.spendStamina(EVADE_STAMINA_COST);
      if (ok) {
        const bx = -Math.sin(facingYaw.current) * EVADE_IMPULSE;
        const bz = -Math.cos(facingYaw.current) * EVADE_IMPULSE;
        body.applyImpulse({ x: bx, y: 3, z: bz }, true);
        evadeStateRef.current = { t: 0, dur: EVADE_DURATION };
      }
    }

    // A키 → 오른쪽 날개, D키 → 왼쪽 날개 (플레이어 시점이 아닌 화면 시점 기준)
    if (input.wingLTriggered) triggerAttack('wingR');
    if (input.wingRTriggered) triggerAttack('wingL');
    if (input.peckTriggered) {
      triggerAttack('peck');
      const fx = Math.sin(facingYaw.current) * PECK_DASH_IMPULSE;
      const fz = Math.cos(facingYaw.current) * PECK_DASH_IMPULSE;
      body.applyImpulse({ x: fx, y: 0, z: fz }, true);
    }
    input.consumeTriggers();

    if (hasMove) {
      facingYaw.current = Math.atan2(wx, wz);
    }
    if (visualRef.current) {
      const cur = visualRef.current.rotation.y;
      let diff = facingYaw.current - cur;
      diff = Math.atan2(Math.sin(diff), Math.cos(diff));
      visualRef.current.rotation.y = cur + diff * Math.min(1, dt * 10);
    }

    // 공격 애니메이션
    const atk = attackStateRef.current;
    if (atk.kind) {
      atk.t += dt;
      const progress = Math.min(1, atk.t / 0.45);
      if (atk.kind === 'peck' && headRef.current) {
        const swing = Math.sin(progress * Math.PI);
        headRef.current.position.z = 0.1 + swing * 0.35;
      }
      if (atk.kind === 'wingL' && wingLRef.current) {
        const w = wingLRef.current;
        if (progress < 0.5) {
          // Phase 1: 뻗기
          const p1 = progress / 0.5;
          w.position.z = p1 * 0.35;
          w.scale.z = 1 + p1 * 0.8;
          w.rotation.y = 0;
          w.rotation.z = Math.PI / 2 - p1 * 0.3;
        } else {
          // Phase 2: 시계 방향 스핀 (위에서 볼 때)
          const p2 = (progress - 0.5) / 0.5;
          w.position.z = 0.35;
          w.scale.z = 1.8;
          w.rotation.y = -Math.PI * p2; // 시계
          w.rotation.z = Math.PI / 2 - 0.3;
        }
      }
      if (atk.kind === 'wingR' && wingRRef.current) {
        const w = wingRRef.current;
        if (progress < 0.5) {
          const p1 = progress / 0.5;
          w.position.z = p1 * 0.35;
          w.scale.z = 1 + p1 * 0.8;
          w.rotation.y = 0;
          w.rotation.z = -Math.PI / 2 + p1 * 0.3;
        } else {
          const p2 = (progress - 0.5) / 0.5;
          w.position.z = 0.35;
          w.scale.z = 1.8;
          w.rotation.y = Math.PI * p2; // 반시계
          w.rotation.z = -Math.PI / 2 + 0.3;
        }
      }
      if (progress >= 1) {
        if (wingLRef.current) {
          wingLRef.current.rotation.set(0, 0, Math.PI / 2);
          wingLRef.current.position.z = 0;
          wingLRef.current.scale.set(1, 1, 1);
        }
        if (wingRRef.current) {
          wingRRef.current.rotation.set(0, 0, -Math.PI / 2);
          wingRRef.current.position.z = 0;
          wingRRef.current.scale.set(1, 1, 1);
        }
        if (headRef.current) headRef.current.position.z = 0.1;
        atk.kind = null;
      }
    }
    if (atk.cooldown > 0) atk.cooldown = Math.max(0, atk.cooldown - dt);

    poisonedFxRef.current = player.poisonedUntil > performance.now();

    player.tick(dt);
  });

  const Visual = run === 'eagle' ? Eagle : Chick;

  return (
    <RigidBody
      ref={bodyRef}
      type="dynamic"
      position={spawnAt}
      mass={1}
      linearDamping={2}
      angularDamping={10}
      enabledRotations={[false, false, false]}
      colliders={false}
    >
      <CapsuleCollider args={[0.3, 0.35]} position={[0, 0.55, 0]} friction={0.3} />
      <group ref={visualRef}>
        <Visual headRef={headRef} wingLRef={wingLRef} wingRRef={wingRRef} sleeping={sleeping} />
        <PoisonFx />
        <WakeFx />
      </group>
    </RigidBody>
  );
}
