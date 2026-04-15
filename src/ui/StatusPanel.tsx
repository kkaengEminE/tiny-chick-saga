import { usePlayerStore } from '@/store/playerStore';
import { useGameStore } from '@/store/gameStore';

function Stat({ label, value }: { label: string; value: number | string }) {
  return (
    <div className="flex items-center justify-between rounded-lg bg-white/70 px-3 py-1.5">
      <span className="text-sm text-pastel-ink/70">{label}</span>
      <span className="font-extrabold tabular-nums">{value}</span>
    </div>
  );
}

export function StatusPanel() {
  const uiMode = useGameStore((s) => s.uiMode);
  const close = () => useGameStore.getState().setUiMode('game');
  const p = usePlayerStore();

  if (uiMode !== 'status') return null;

  const xpPct = Math.min(1, p.xp / p.xpToNext);

  return (
    <div className="absolute inset-0 flex items-center justify-center bg-pastel-ink/20 backdrop-blur-[2px]">
      <div className="toon-card w-[320px] px-5 py-5">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-xl font-extrabold">상태창</h2>
          <button className="toon-btn !px-3 !py-1 text-sm" onClick={close}>
            닫기 (Esc)
          </button>
        </div>
        <div className="mb-2 flex items-center gap-2">
          <span className="rounded-md bg-chick-yellow px-2 py-0.5 text-sm font-extrabold shadow-toon">
            Lv {p.level}
          </span>
          <span className="text-sm text-pastel-ink/70">다음 레벨까지</span>
        </div>
        <div className="mb-4 h-3 overflow-hidden rounded-full border-2 border-pastel-ink/70 bg-white/70">
          <div className="h-full bg-chick-yellow" style={{ width: `${xpPct * 100}%` }} />
        </div>
        <div className="grid grid-cols-2 gap-2">
          <Stat label="힘 (Str)" value={p.str} />
          <Stat label="지능 (Int)" value={p.int} />
          <Stat label="민첩 (Agi)" value={p.agi} />
          <Stat label="XP" value={`${p.xp}/${p.xpToNext}`} />
          <Stat label="HP" value={`${Math.floor(p.hp)}/${p.hpMax}`} />
          <Stat label="MP" value={`${Math.floor(p.mp)}/${p.mpMax}`} />
          <Stat label="스태미너" value={`${Math.floor(p.stamina)}/${p.staminaMax}`} />
          <Stat label="상태" value={p.isRunning ? '달리기' : '걷기'} />
        </div>
      </div>
    </div>
  );
}
