import { useGameStore } from '@/store/gameStore';

export function TitleOverlay() {
  const phase = useGameStore((s) => s.phase);
  const run = useGameStore((s) => s.run);
  const startWakeup = useGameStore((s) => s.startWakeup);
  if (phase !== 'title') return null;

  const title = run === 'eagle' ? 'The Tiny Eagle Saga' : 'The Tiny Chick Saga';

  return (
    <div className="pointer-events-auto absolute inset-0 z-40 flex items-center justify-center bg-black/45 backdrop-blur-[1px]">
      <div className="toon-card flex flex-col items-center gap-4 px-10 py-8 text-center">
        <div className="font-script text-4xl text-pastel-ink">{title}</div>
        <div className="text-sm text-pastel-ink/70">둥지 옆의 병아리가 잠들어 있습니다</div>
        <button className="toon-btn mt-2 px-8 py-2 text-lg" onClick={startWakeup}>
          시작하기
        </button>
      </div>
    </div>
  );
}
