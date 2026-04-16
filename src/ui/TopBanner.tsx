import { useGameStore } from '@/store/gameStore';

export function TopBanner() {
  const run = useGameStore((s) => s.run);
  const title = run === 'eagle' ? 'The Tiny Eagle Saga' : 'The Tiny Chick Saga';
  return (
    <div className="pointer-events-auto absolute left-4 top-4 z-20 flex items-center gap-2 pb-4">
      <span className="font-script text-xl text-pastel-ink drop-shadow-[1px_1px_0_rgba(255,248,232,0.9)]">
        {title}
      </span>
      <div className="group relative">
        <span className="cursor-help select-none text-sm text-pastel-ink/50">?</span>
        <div className="pointer-events-none absolute left-0 top-6 hidden whitespace-nowrap rounded bg-pastel-ink px-2 py-1 text-xs text-white group-hover:block">
          v{APP_VERSION}
        </div>
      </div>
    </div>
  );
}
