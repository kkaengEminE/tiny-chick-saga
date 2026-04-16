import { BUG_DEFS } from '@/config/bugs';
import { useGameStore } from '@/store/gameStore';

interface Swatch {
  label: string;
  color: string;
  shape?: 'sphere' | 'dome' | 'butterfly' | 'cup' | 'tree' | 'rock';
}

const ENTRIES: Swatch[] = [
  { label: BUG_DEFS.ant.label, color: BUG_DEFS.ant.color, shape: 'sphere' },
  { label: BUG_DEFS.spider.label, color: BUG_DEFS.spider.color, shape: 'sphere' },
  { label: BUG_DEFS.ladybug.label, color: BUG_DEFS.ladybug.color, shape: 'dome' },
  { label: BUG_DEFS.butterfly.label, color: BUG_DEFS.butterfly.color, shape: 'butterfly' },
  { label: '둥지', color: '#a77148', shape: 'cup' },
  { label: '나무', color: '#6fbf6a', shape: 'tree' },
  { label: '돌', color: '#b6b1a9', shape: 'rock' },
];

function Icon({ color, shape }: Pick<Swatch, 'color' | 'shape'>) {
  const base = 'h-5 w-5 border border-pastel-ink/70';
  switch (shape) {
    case 'dome':
      return (
        <div
          className={`${base} rounded-t-full rounded-b-none`}
          style={{ background: color }}
        />
      );
    case 'butterfly':
      return (
        <div className="relative h-5 w-5">
          <div
            className="absolute left-0 top-0.5 h-4 w-2.5 rounded-l-full border border-pastel-ink/70"
            style={{ background: color }}
          />
          <div
            className="absolute right-0 top-0.5 h-4 w-2.5 rounded-r-full border border-pastel-ink/70"
            style={{ background: color }}
          />
        </div>
      );
    case 'cup':
      return (
        <div
          className={`${base} rounded-b-lg rounded-t-sm`}
          style={{ background: color }}
        />
      );
    case 'tree':
      return (
        <div className="relative h-5 w-5">
          <div
            className="absolute left-1/2 top-0 h-3 w-3 -translate-x-1/2 rounded-full border border-pastel-ink/70"
            style={{ background: color }}
          />
          <div className="absolute bottom-0 left-1/2 h-2 w-1 -translate-x-1/2 border border-pastel-ink/70 bg-[#7a4a2e]" />
        </div>
      );
    case 'rock':
      return (
        <div
          className={`${base} rounded-md`}
          style={{
            background: color,
            clipPath: 'polygon(20% 80%, 0% 40%, 30% 10%, 70% 0%, 100% 40%, 85% 85%, 50% 100%)',
          }}
        />
      );
    default:
      return (
        <div className={`${base} rounded-full`} style={{ background: color }} />
      );
  }
}

export function BugLegend() {
  const phase = useGameStore((s) => s.phase);
  if (phase !== 'playing' && phase !== 'parentsReady' && phase !== 'endingSpeech') return null;

  return (
    <div className="toon-card pointer-events-auto absolute right-4 top-4 z-20 grid grid-cols-2 gap-x-3 gap-y-1 px-3 py-2 text-xs">
      {ENTRIES.map((e) => (
        <div key={e.label} className="flex items-center gap-1.5">
          <Icon color={e.color} shape={e.shape} />
          <span className="font-bold text-pastel-ink/80">{e.label}</span>
        </div>
      ))}
    </div>
  );
}
