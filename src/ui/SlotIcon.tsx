import { BUG_DEFS } from '@/config/bugs';
import type { BugType, InventorySlot, Rarity } from '@/types/game';
import { Stars } from '@/ui/Stars';

/**
 * 2D 벌레 아이콘 (SVG) — 종류별 간단한 원형 실루엣
 */
function BugIcon({ type }: { type: BugType }) {
  const color = BUG_DEFS[type].color;
  return (
    <svg viewBox="0 0 40 40" width={40} height={40} className="drop-shadow-[1.5px_1.5px_0_rgba(58,47,42,0.8)]">
      {type === 'ant' && (
        <>
          <circle cx="14" cy="22" r="5" fill={color} stroke="#241a16" strokeWidth="1.5" />
          <circle cx="22" cy="22" r="4" fill={color} stroke="#241a16" strokeWidth="1.5" />
          <circle cx="29" cy="22" r="5" fill={color} stroke="#241a16" strokeWidth="1.5" />
        </>
      )}
      {type === 'spider' && (
        <>
          <circle cx="20" cy="22" r="8" fill={color} stroke="#241a16" strokeWidth="1.5" />
          {Array.from({ length: 8 }).map((_, i) => {
            const a = (i / 8) * Math.PI * 2;
            return (
              <line
                key={i}
                x1={20 + Math.cos(a) * 8}
                y1={22 + Math.sin(a) * 8}
                x2={20 + Math.cos(a) * 16}
                y2={22 + Math.sin(a) * 16}
                stroke="#241a16"
                strokeWidth="1.5"
              />
            );
          })}
        </>
      )}
      {type === 'ladybug' && (
        <>
          <circle cx="20" cy="22" r="9" fill={color} stroke="#241a16" strokeWidth="1.5" />
          <line x1="20" y1="13" x2="20" y2="31" stroke="#241a16" strokeWidth="1.5" />
          <circle cx="16" cy="19" r="1.5" fill="#241a16" />
          <circle cx="24" cy="19" r="1.5" fill="#241a16" />
          <circle cx="16" cy="26" r="1.5" fill="#241a16" />
          <circle cx="24" cy="26" r="1.5" fill="#241a16" />
        </>
      )}
      {type === 'butterfly' && (
        <>
          <ellipse cx="14" cy="22" rx="8" ry="7" fill={color} stroke="#241a16" strokeWidth="1.5" />
          <ellipse cx="26" cy="22" rx="8" ry="7" fill={color} stroke="#241a16" strokeWidth="1.5" />
          <rect x="19" y="18" width="2" height="10" rx="1" fill="#241a16" />
        </>
      )}
    </svg>
  );
}

interface SlotIconProps {
  slot: InventorySlot | null;
  selected?: boolean;
  onClick?: () => void;
}

export function SlotIcon({ slot, selected, onClick }: SlotIconProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`toon-slot transition ${selected ? 'ring-4 ring-chick-yellow' : ''} ${
        onClick ? 'cursor-pointer hover:brightness-105' : 'cursor-default'
      }`}
    >
      {slot ? (
        <>
          <BugIcon type={slot.bugType} />
          <span className="absolute bottom-0.5 right-1 rounded bg-pastel-ink/90 px-1.5 text-[11px] font-extrabold text-white tabular-nums">
            ×{slot.count}
          </span>
          <span className="absolute -top-1 left-1/2 -translate-x-1/2 rounded-full bg-white/95 px-1 py-0.5">
            <Stars rarity={slot.rarity as Rarity} />
          </span>
        </>
      ) : (
        <span className="text-pastel-ink/30 text-2xl">·</span>
      )}
    </button>
  );
}

export { BugIcon };
