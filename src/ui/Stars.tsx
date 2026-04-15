import type { Rarity } from '@/types/game';

/**
 * 명세서 해석:
 *   1–4성: 작은 별 rarity개
 *   5성: 큰 별 1개
 *   6–9성: 큰 별 1 + 작은 별(rarity-5)개
 *   10성: 큰 별 2개
 */
export function rarityBreakdown(rarity: Rarity): { big: number; small: number } {
  if (rarity === 10) return { big: 2, small: 0 };
  if (rarity >= 5) return { big: 1, small: rarity - 5 };
  return { big: 0, small: rarity };
}

interface StarsProps {
  rarity: Rarity;
  className?: string;
}

function StarIcon({ size, filled }: { size: number; filled: boolean }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      className="inline-block"
      style={{ filter: 'drop-shadow(1px 1px 0 rgba(58,47,42,0.8))' }}
    >
      <path
        d="M12 2l3 6.5 7 1-5 5 1.5 7.5L12 18l-6.5 4 1.5-7.5-5-5 7-1z"
        fill={filled ? '#ffcf3f' : '#e9e9e9'}
        stroke="#241a16"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function Stars({ rarity, className }: StarsProps) {
  const { big, small } = rarityBreakdown(rarity);
  return (
    <span className={`inline-flex items-center gap-0.5 ${className ?? ''}`}>
      {Array.from({ length: big }).map((_, i) => (
        <StarIcon key={`b-${i}`} size={18} filled />
      ))}
      {Array.from({ length: small }).map((_, i) => (
        <StarIcon key={`s-${i}`} size={11} filled />
      ))}
    </span>
  );
}
