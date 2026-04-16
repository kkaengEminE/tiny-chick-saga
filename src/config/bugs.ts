import type { BugType } from '@/types/game';

export interface BugDef {
  type: BugType;
  label: string;
  color: string;
  scale: number;
  speed: number;
}

export const BUG_DEFS: Record<BugType, BugDef> = {
  ant: {
    type: 'ant',
    label: '개미',
    color: '#6b3f2a',
    scale: 0.35,
    speed: 0.9,
  },
  spider: {
    type: 'spider',
    label: '거미',
    color: '#3d2b4f',
    scale: 0.55,
    speed: 0.7,
  },
  ladybug: {
    type: 'ladybug',
    label: '무당벌레',
    color: '#e34a3f',
    scale: 0.45,
    speed: 0.6,
  },
  butterfly: {
    type: 'butterfly',
    label: '나비',
    color: '#ffb0d6',
    scale: 0.55,
    speed: 1.2,
  },
};

export const ALL_BUG_TYPES: BugType[] = Object.keys(BUG_DEFS) as BugType[];

export const SPAWN_COUNT = 26;
export const SPAWN_AREA = 28; // 월드 범위 반경
export const PICKUP_RADIUS = 1.9; // 공격/근접 시 수집 판정 (보이는 것보다 넓게)
