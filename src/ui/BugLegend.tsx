import { Canvas } from '@react-three/fiber';
import { type ReactNode, Suspense } from 'react';
import { BUG_DEFS } from '@/config/bugs';
import type { BugType } from '@/types/game';
import { useGameStore } from '@/store/gameStore';
import { ToonMesh } from '@/components/scene/ToonMesh';

/* ─── 3D 미니 아이콘 ─── */

function MiniScene({ children, zoom = 38 }: { children: ReactNode; zoom?: number }) {
  return (
    <Canvas
      frameloop="demand"
      orthographic
      camera={{ position: [2, 2, 2], zoom, near: 0.1, far: 20 }}
      style={{ width: 28, height: 28 }}
      gl={{ alpha: true, antialias: true }}
    >
      <ambientLight intensity={1.2} />
      <directionalLight position={[3, 5, 4]} intensity={0.8} />
      <Suspense fallback={null}>
        <group rotation={[0, -0.5, 0]}>{children}</group>
      </Suspense>
    </Canvas>
  );
}

function AntIcon() {
  const c = BUG_DEFS.ant.color;
  return (
    <MiniScene zoom={34}>
      <ToonMesh color={c} position={[0, 0, 0]} outline={0.03}>
        <sphereGeometry args={[0.32, 12, 10]} />
      </ToonMesh>
      <ToonMesh color={c} position={[0, 0, 0.35]} outline={0.03}>
        <sphereGeometry args={[0.22, 12, 10]} />
      </ToonMesh>
      <ToonMesh color={c} position={[0, 0, -0.35]} outline={0.03}>
        <sphereGeometry args={[0.28, 12, 10]} />
      </ToonMesh>
    </MiniScene>
  );
}

function SpiderIcon() {
  const c = BUG_DEFS.spider.color;
  return (
    <MiniScene zoom={25}>
      <ToonMesh color={c} position={[0, 0.05, 0]} outline={0.035}>
        <sphereGeometry args={[0.45, 14, 12]} />
      </ToonMesh>
      {Array.from({ length: 8 }).map((_, i) => {
        const a = (i / 8) * Math.PI * 2;
        return (
          <ToonMesh
            key={i}
            color="#1f1325"
            position={[Math.cos(a) * 0.45, -0.05, Math.sin(a) * 0.45]}
            rotation={[0, 0, Math.PI / 4]}
            outline={0.02}
          >
            <cylinderGeometry args={[0.035, 0.035, 0.4, 6]} />
          </ToonMesh>
        );
      })}
    </MiniScene>
  );
}

function LadybugIcon() {
  const c = BUG_DEFS.ladybug.color;
  return (
    <MiniScene>
      <ToonMesh color={c} position={[0, 0, 0]} outline={0.035}>
        <sphereGeometry args={[0.38, 16, 12, 0, Math.PI * 2, 0, Math.PI / 2]} />
      </ToonMesh>
      <mesh position={[0, 0, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <circleGeometry args={[0.38, 20]} />
        <meshBasicMaterial color="#241a16" />
      </mesh>
      {[
        [0.15, 0.22, 0.1],
        [-0.15, 0.22, -0.05],
      ].map((p, i) => (
        <mesh key={i} position={p as [number, number, number]}>
          <sphereGeometry args={[0.05, 8, 6]} />
          <meshBasicMaterial color="#241a16" />
        </mesh>
      ))}
    </MiniScene>
  );
}

function ButterflyIcon() {
  const c = BUG_DEFS.butterfly.color;
  return (
    <MiniScene zoom={32}>
      <ToonMesh color="#5a4637" position={[0, 0, 0]} outline={0.025}>
        <sphereGeometry args={[0.12, 10, 8]} />
      </ToonMesh>
      <ToonMesh color={c} position={[0.35, 0.03, 0]} rotation={[0, 0, 0.3]} outline={0.03}>
        <boxGeometry args={[0.55, 0.02, 0.5]} />
      </ToonMesh>
      <ToonMesh color={c} position={[-0.35, 0.03, 0]} rotation={[0, 0, -0.3]} outline={0.03}>
        <boxGeometry args={[0.55, 0.02, 0.5]} />
      </ToonMesh>
    </MiniScene>
  );
}

function NestIcon() {
  return (
    <MiniScene zoom={32}>
      <ToonMesh color="#a77148" position={[0, 0.1, 0]} outline={0.05}>
        <cylinderGeometry args={[0.7, 0.55, 0.45, 14]} />
      </ToonMesh>
      <ToonMesh color="#fff4dd" position={[0.15, 0.4, 0.05]} outline={0.02}>
        <sphereGeometry args={[0.15, 10, 8]} />
      </ToonMesh>
      <ToonMesh color="#fff4dd" position={[-0.15, 0.4, -0.05]} outline={0.02}>
        <sphereGeometry args={[0.15, 10, 8]} />
      </ToonMesh>
    </MiniScene>
  );
}

function TreeIcon() {
  return (
    <MiniScene zoom={24}>
      <ToonMesh color="#7a4a2e" position={[0, 0.1, 0]} outline={0.03}>
        <cylinderGeometry args={[0.1, 0.14, 0.7, 8]} />
      </ToonMesh>
      <ToonMesh color="#6fbf6a" position={[0, 0.6, 0]} outline={0.04}>
        <sphereGeometry args={[0.45, 12, 10]} />
      </ToonMesh>
    </MiniScene>
  );
}

function StoneIcon() {
  return (
    <MiniScene zoom={32}>
      <ToonMesh color="#b6b1a9" outline={0.04}>
        <dodecahedronGeometry args={[0.4, 0]} />
      </ToonMesh>
    </MiniScene>
  );
}

const BUG_ICONS: Record<BugType, () => JSX.Element> = {
  ant: AntIcon,
  spider: SpiderIcon,
  ladybug: LadybugIcon,
  butterfly: ButterflyIcon,
};

const WORLD_ENTRIES: { label: string; Icon: () => JSX.Element }[] = [
  { label: '둥지', Icon: NestIcon },
  { label: '나무', Icon: TreeIcon },
  { label: '돌', Icon: StoneIcon },
];

/* ─── 메인 ─── */

export function BugLegend() {
  const phase = useGameStore((s) => s.phase);
  if (phase !== 'playing' && phase !== 'parentsReady' && phase !== 'endingSpeech') return null;

  return (
    <div className="pointer-events-auto absolute right-4 top-4 z-20 flex flex-col gap-2">
      {/* 벌레 + 오브젝트 범례 */}
      <div className="toon-card grid grid-cols-2 gap-x-2 gap-y-0.5 px-2 py-2 text-xs">
        {(Object.keys(BUG_ICONS) as BugType[]).map((t) => {
          const Icon = BUG_ICONS[t];
          return (
            <div key={t} className="flex items-center gap-1">
              <Icon />
              <span className="font-bold text-pastel-ink/80">{BUG_DEFS[t].label}</span>
            </div>
          );
        })}
        {WORLD_ENTRIES.map((e) => (
          <div key={e.label} className="flex items-center gap-1">
            <e.Icon />
            <span className="font-bold text-pastel-ink/80">{e.label}</span>
          </div>
        ))}
      </div>

      {/* 조작 힌트 */}
      <div className="toon-card px-3 py-2 text-xs leading-5">
        <div><b>↑↓←→</b> 이동 · <b>Space</b> 점프</div>
        <div><b>A / D</b> 날개 · <b>S</b> 부리 찍기</div>
        <div><b>Shift</b> 회피 · <b>R</b> 달리기</div>
        <div><b>C</b> 스탯 · <b>I</b> 가방 · <b>F</b> 둥지</div>
      </div>
    </div>
  );
}
