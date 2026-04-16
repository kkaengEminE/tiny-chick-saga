import { usePlayerStore } from '@/store/playerStore';
import { useGameStore } from '@/store/gameStore';

function Bar({ label, value, max, color }: { label: string; value: number; max: number; color: string }) {
  const pct = Math.max(0, Math.min(1, value / max));
  return (
    <div className="flex items-center gap-2 text-sm font-bold">
      <span className="w-10 text-pastel-ink/80">{label}</span>
      <div className="h-3 w-40 overflow-hidden rounded-full border-2 border-pastel-ink/70 bg-white/70">
        <div className="h-full" style={{ width: `${pct * 100}%`, background: color }} />
      </div>
      <span className="tabular-nums text-xs text-pastel-ink/70">
        {Math.floor(value)}/{Math.floor(max)}
      </span>
    </div>
  );
}

export function HUD() {
  const { level, hp, hpMax, mp, mpMax, stamina, staminaMax, xp, xpToNext, isRunning, poisonedUntil } =
    usePlayerStore();
  const nestInRange = useGameStore((s) => s.nestInRange);
  const parentInRange = useGameStore((s) => s.parentInRange);
  const phase = useGameStore((s) => s.phase);
  const now = performance.now();
  const poisoned = poisonedUntil > now;

  // 타이틀/엔딩 중에는 숨김
  if (phase !== 'playing' && phase !== 'parentsReady' && phase !== 'endingSpeech') return null;

  return (
    <div className="pointer-events-none absolute inset-0 select-none">
      {/* 좌상단 상태 바 */}
      <div className="toon-card pointer-events-auto absolute left-4 top-[52px] flex flex-col gap-1.5 px-4 py-3">
        <div className="flex items-center gap-2 pb-1 text-base font-extrabold">
          <span className="rounded-md bg-chick-yellow px-2 py-0.5 text-pastel-ink shadow-toon">Lv {level}</span>
        </div>
        <Bar label="HP" value={hp} max={hpMax} color="#ff6b6b" />
        <Bar label="MP" value={mp} max={mpMax} color="#6aa7ff" />
        <Bar label="STM" value={stamina} max={staminaMax} color="#6bcf7e" />
        <Bar label="EXP" value={xp} max={xpToNext} color="#fcd34d" />
        {(poisoned || isRunning) && (
          <div className="mt-1 text-xs">
            {poisoned && (
              <span className="mr-2 rounded bg-purple-500 px-1.5 py-0.5 font-bold text-white">독</span>
            )}
            {isRunning && (
              <span className="font-bold text-pastel-ink/80">달리는 중 · R로 걷기</span>
            )}
          </div>
        )}
      </div>

      {/* 부모 대화 토스트 */}
      {parentInRange && phase === 'parentsReady' && (
        <div className="toon-card pointer-events-auto absolute bottom-28 left-1/2 -translate-x-1/2 px-6 py-2 text-sm font-bold sm:bottom-8">
          <kbd className="rounded bg-chick-yellow px-2 py-0.5 text-pastel-ink shadow-toon">F</kbd> 눌러 말 걸기
        </div>
      )}
      {/* 둥지 안내 토스트 */}
      {nestInRange && phase === 'playing' && (
        <div className="toon-card pointer-events-auto absolute bottom-28 left-1/2 -translate-x-1/2 px-6 py-2 text-sm font-bold sm:bottom-8">
          <kbd className="rounded bg-chick-yellow px-2 py-0.5 text-pastel-ink shadow-toon">F</kbd> 눌러 둥지 열기
        </div>
      )}
    </div>
  );
}
