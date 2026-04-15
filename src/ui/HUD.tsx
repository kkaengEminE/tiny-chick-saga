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
  const { level, hp, hpMax, mp, mpMax, stamina, staminaMax, isRunning } = usePlayerStore();
  const nestInRange = useGameStore((s) => s.nestInRange);

  return (
    <div className="pointer-events-none absolute inset-0 select-none">
      {/* 좌상단 상태 바 */}
      <div className="toon-card pointer-events-auto absolute left-4 top-4 flex flex-col gap-1.5 px-4 py-3">
        <div className="flex items-center gap-2 pb-1 text-base font-extrabold">
          <span className="rounded-md bg-chick-yellow px-2 py-0.5 text-pastel-ink shadow-toon">Lv {level}</span>
          <span className="text-pastel-ink/80">Tiny Chick</span>
        </div>
        <Bar label="HP" value={hp} max={hpMax} color="#ff6b6b" />
        <Bar label="MP" value={mp} max={mpMax} color="#6aa7ff" />
        <Bar label="STM" value={stamina} max={staminaMax} color="#6bcf7e" />
        <div className="mt-1 text-xs text-pastel-ink/70">
          현재: <b>{isRunning ? '달리기' : '걷기'}</b> · R로 토글
        </div>
      </div>

      {/* 우상단 조작 힌트 */}
      <div className="toon-card pointer-events-auto absolute right-4 top-4 px-4 py-3 text-xs leading-5">
        <div><b>WASD</b> 이동 · <b>Space</b> 점프 · <b>R</b> 걷기/달리기</div>
        <div><b>Q / E</b> 카메라 회전</div>
        <div><b>J / L</b> 날개 · <b>K</b> 부리 찍기</div>
        <div><b>C</b> 스탯 · <b>I</b> 인벤토리 · <b>ESC</b> 닫기</div>
      </div>

      {/* 둥지 안내 토스트 */}
      {nestInRange && (
        <div className="toon-card pointer-events-auto absolute bottom-8 left-1/2 -translate-x-1/2 px-6 py-2 text-sm font-bold">
          <kbd className="rounded bg-chick-yellow px-2 py-0.5 text-pastel-ink shadow-toon">F</kbd> 눌러 둥지 열기
        </div>
      )}
    </div>
  );
}
