import { useGameStore } from '@/store/gameStore';

export function TopBanner() {
  const run = useGameStore((s) => s.run);
  const title = run === 'eagle' ? 'The Tiny Eagle Saga' : 'The Tiny Chick Saga';
  return (
    <div className="pointer-events-auto absolute left-4 top-4 z-20 flex items-center gap-2 rounded-2xl border-2 border-pastel-ink/80 bg-pastel-cream/95 px-4 py-1 shadow-toon">
      <span className="font-script text-xl text-pastel-ink">{title}</span>
      <div className="group relative">
        <span className="cursor-help select-none text-sm text-pastel-ink/60">?</span>
        <div className="pointer-events-none absolute left-0 top-6 hidden whitespace-nowrap rounded bg-pastel-ink px-2 py-1 text-xs text-white group-hover:block">
          v{APP_VERSION}
        </div>
      </div>
    </div>
  );
}
