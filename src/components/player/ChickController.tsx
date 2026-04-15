import { CapsuleCollider, RigidBody, useRapier, type RapierRigidBody } from '@react-three/rapier';
import { useFrame } from '@react-three/fiber';
import { useRef, type MutableRefObject } from 'react';
import { Group, Vector3 } from 'three';
import { Chick } from '@/components/player/Chick';
import type { InputState } from '@/hooks/useInput';
import { usePlayerStore } from '@/store/playerStore';
import {
  ATTACK_COOLDOWN,
  JUMP_VELOCITY,
  PECK_DASH_IMPULSE,
  RUN_SPEED,
  WALK_SPEED,
} from '@/config/controls';

const tmpMove = new Vector3();
const tmpForward = new Vector3();

type AttackKind = 'wingL' | 'wingR' | 'peck';

interface ChickControllerProps {
  inputRef: MutableRefObject<InputState>;
  yawRef: MutableRefObject<number>;
  /** 매 프레임 플레이어 월드 좌표를 여기에 써 줍니다 (카메라 추적/근접 감지에 사용) */
  positionRef: MutableRefObject<Vector3>;
  spawnAt?: [number, number, number];
  onAttack?: (kind: AttackKind, position: Vector3) => void;
}

export function ChickController({
  inputRef,
  yawRef,
  positionRef,
  spawnAt = [0, 2, 0],
  onAttack,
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

  const { world, rapier } = useRapier();

  const triggerAttack = (kind: AttackKind) => {
    if (attackStateRef.current.cooldown > 0) return;
    attackStateRef.current.kind = kind;
    attackStateRef.current.t = 0;
    attackStateRef.current.cooldown = ATTACK_COOLDOWN;
    if (!onAttack) return;
    tmpForward.set(Math.sin(facingYaw.current), 0, Math.cos(facingYaw.current));
    const hit = positionRef.current.clone().addScaledVector(tmpForward, 0.9);
    hit.y = 0.4;
    onAttack(kind, hit);
  };

  useFrame((_, dt) => {
    const body = bodyRef.current;
    if (!body) return;
    const input = inputRef.current;
    const player = usePlayerStore.getState();

    // 현재 위치를 외부 ref 에 반영
    const t = body.translation();
    positionRef.current.set(t.x, t.y, t.z);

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
    // 카메라 yaw 를 XZ 평면 회전으로 적용 → 월드 이동 벡터
    const cos = Math.cos(yawRef.current);
    const sin = Math.sin(yawRef.current);
    const wx = ix * cos - iz * sin;
    const wz = ix * sin + iz * cos;
    const speed = player.isRunning && player.stamina > 0 ? RUN_SPEED : WALK_SPEED;

    const linvel = body.linvel();
    tmpMove.set(wx * speed, linvel.y, wz * speed);
    body.setLinvel(tmpMove, true);

    // 점프: 캡슐 하단에서 짧은 ray
    if (input.jumpRequested) {
      const ray = new rapier.Ray(
        { x: t.x, y: t.y - 0.4, z: t.z },
        { x: 0, y: -1, z: 0 },
      );
      const hit = world.castRay(ray, 0.2, true);
      if (hit) {
        body.setLinvel({ x: linvel.x, y: JUMP_VELOCITY, z: linvel.z }, true);
      }
    }

    if (input.wingLTriggered) triggerAttack('wingL');
    if (input.wingRTriggered) triggerAttack('wingR');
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
      const progress = Math.min(1, atk.t / 0.3);
      const swing = Math.sin(progress * Math.PI);
      if (atk.kind === 'wingL' && wingLRef.current) {
        wingLRef.current.rotation.z = swing * -1.3;
      }
      if (atk.kind === 'wingR' && wingRRef.current) {
        wingRRef.current.rotation.z = swing * 1.3;
      }
      if (atk.kind === 'peck' && headRef.current) {
        headRef.current.position.z = 0.1 + swing * 0.25;
      }
      if (progress >= 1) {
        if (wingLRef.current) wingLRef.current.rotation.z = 0;
        if (wingRRef.current) wingRRef.current.rotation.z = 0;
        if (headRef.current) headRef.current.position.z = 0.1;
        atk.kind = null;
      }
    }
    if (atk.cooldown > 0) atk.cooldown = Math.max(0, atk.cooldown - dt);

    player.tick(dt);
  });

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
      <Chick ref={visualRef} headRef={headRef} wingLRef={wingLRef} wingRRef={wingRRef} />
    </RigidBody>
  );
}
