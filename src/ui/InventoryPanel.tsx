import { useInventoryStore } from '@/store/inventoryStore';
import { useGameStore } from '@/store/gameStore';
import { BUG_DEFS } from '@/config/bugs';
import { SlotIcon } from '@/ui/SlotIcon';

export function InventoryPanel() {
  const uiMode = useGameStore((s) => s.uiMode);
  const slots = useInventoryStore((s) => s.slots);
  const close = () => useGameStore.getState().setUiMode('game');

  if (uiMode !== 'inventory') return null;

  return (
    <div className="absolute inset-0 flex items-center justify-center bg-pastel-ink/20 backdrop-blur-[2px]">
      <div className="toon-card w-[380px] px-5 py-5">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-xl font-extrabold">인벤토리</h2>
          <button className="toon-btn !px-3 !py-1 text-sm" onClick={close}>
            닫기 (Esc)
          </button>
        </div>
        <div className="grid grid-cols-3 gap-2">
          {slots.map((slot, i) => (
            <SlotIcon key={i} slot={slot} />
          ))}
        </div>
        <div className="mt-4 border-t-2 border-dashed border-pastel-ink/30 pt-3 text-xs text-pastel-ink/70">
          수집 대상: {Object.values(BUG_DEFS).map((b) => b.label).join(', ')}
        </div>
      </div>
    </div>
  );
}
