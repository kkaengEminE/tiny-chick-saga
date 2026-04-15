import { useMemo, useState } from 'react';
import { useGameStore } from '@/store/gameStore';
import { useInventoryStore } from '@/store/inventoryStore';
import { useNestStore } from '@/store/nestStore';
import { BUG_DEFS } from '@/config/bugs';
import { CRAFT_REQUIRED } from '@/config/crafting';
import { MAX_RARITY, type BugType, type InventorySlot, type Rarity } from '@/types/game';
import { SlotIcon, BugIcon } from '@/ui/SlotIcon';
import { Stars } from '@/ui/Stars';
import { QuantitySlider } from '@/ui/QuantitySlider';

type Tab = 'transfer' | 'craft';

interface PendingTransfer {
  direction: 'deposit' | 'withdraw';
  slot: InventorySlot;
  maxAmount: number;
}

export function NestPanel() {
  const uiMode = useGameStore((s) => s.uiMode);
  const close = () => useGameStore.getState().setUiMode('game');
  const invSlots = useInventoryStore((s) => s.slots);
  const storage = useNestStore((s) => s.storage);
  const [tab, setTab] = useState<Tab>('transfer');
  const [pending, setPending] = useState<PendingTransfer | null>(null);

  // 합성 탭: 보관함에서 동일 종+레어도 묶음 그룹핑
  const craftable = useMemo(() => {
    const groups = new Map<string, { bugType: BugType; rarity: Rarity; count: number }>();
    for (const s of storage) {
      const key = `${s.bugType}-${s.rarity}`;
      const prev = groups.get(key);
      if (prev) prev.count += s.count;
      else groups.set(key, { bugType: s.bugType, rarity: s.rarity, count: s.count });
    }
    return Array.from(groups.values()).sort((a, b) =>
      a.bugType === b.bugType ? a.rarity - b.rarity : a.bugType.localeCompare(b.bugType),
    );
  }, [storage]);

  if (uiMode !== 'nest') return null;

  const onDepositClick = (slot: InventorySlot | null, idx: number) => {
    if (!slot) return;
    setPending({ direction: 'deposit', slot, maxAmount: slot.count });
    depositIndexRef = idx;
  };

  const onWithdrawClick = (g: { bugType: BugType; rarity: Rarity; count: number }) => {
    setPending({
      direction: 'withdraw',
      slot: { bugType: g.bugType, rarity: g.rarity, count: g.count },
      maxAmount: g.count,
    });
  };

  const confirmTransfer = (amount: number) => {
    if (!pending) return;
    if (pending.direction === 'deposit') {
      const inv = useInventoryStore.getState();
      const ok = inv.removeFromSlot(depositIndexRef, amount);
      if (ok) {
        useNestStore.getState().deposit(pending.slot.bugType, pending.slot.rarity, amount);
      }
    } else {
      const nest = useNestStore.getState();
      const ok = nest.withdraw(pending.slot.bugType, pending.slot.rarity, amount);
      if (ok) {
        const added = useInventoryStore.getState().addBug(pending.slot.bugType, pending.slot.rarity, amount);
        // 인벤토리가 가득차 일부만 들어간 경우 나머지는 보관함으로 돌려놓음
        if (added < amount) {
          nest.deposit(pending.slot.bugType, pending.slot.rarity, amount - added);
        }
      }
    }
    setPending(null);
  };

  return (
    <div className="absolute inset-0 flex items-center justify-center bg-pastel-ink/25 backdrop-blur-[2px]">
      <div className="toon-card w-[720px] px-6 py-5">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-xl font-extrabold">둥지</h2>
          <div className="flex gap-2">
            <button
              className={`toon-btn !px-3 !py-1 text-sm ${tab === 'transfer' ? '' : '!bg-white'}`}
              onClick={() => setTab('transfer')}
            >
              보관
            </button>
            <button
              className={`toon-btn !px-3 !py-1 text-sm ${tab === 'craft' ? '' : '!bg-white'}`}
              onClick={() => setTab('craft')}
            >
              합성
            </button>
            <button className="toon-btn !px-3 !py-1 text-sm !bg-white" onClick={close}>
              닫기 (Esc)
            </button>
          </div>
        </div>

        {tab === 'transfer' ? (
          <div className="grid grid-cols-2 gap-4">
            {/* 인벤토리 */}
            <div>
              <div className="mb-2 text-sm font-bold text-pastel-ink/70">인벤토리 (클릭 → 둥지로 보관)</div>
              <div className="grid grid-cols-3 gap-2">
                {invSlots.map((slot, i) => (
                  <SlotIcon
                    key={i}
                    slot={slot}
                    onClick={slot ? () => onDepositClick(slot, i) : undefined}
                  />
                ))}
              </div>
            </div>
            {/* 둥지 보관함 */}
            <div>
              <div className="mb-2 text-sm font-bold text-pastel-ink/70">둥지 보관함 (클릭 → 인벤토리로 꺼내기)</div>
              {craftable.length === 0 ? (
                <div className="rounded-xl border-2 border-dashed border-pastel-ink/40 p-6 text-center text-sm text-pastel-ink/50">
                  비어 있음
                </div>
              ) : (
                <div className="grid grid-cols-3 gap-2">
                  {craftable.map((g, i) => (
                    <SlotIcon
                      key={i}
                      slot={{ bugType: g.bugType, rarity: g.rarity, count: g.count }}
                      onClick={() => onWithdrawClick(g)}
                    />
                  ))}
                </div>
              )}
            </div>
          </div>
        ) : (
          <CraftTab craftable={craftable} />
        )}

        <div className="mt-4 border-t-2 border-dashed border-pastel-ink/30 pt-3 text-xs text-pastel-ink/70">
          합성 규칙: 동일 종·레어도 <b>{CRAFT_REQUIRED}개</b> 소모 → 1단계 상위 레어도 1개 생성.
          (최대 {MAX_RARITY}성)
        </div>
      </div>

      {pending && (
        <QuantitySlider
          title={
            pending.direction === 'deposit'
              ? `${BUG_DEFS[pending.slot.bugType].label} — 보관함으로`
              : `${BUG_DEFS[pending.slot.bugType].label} — 인벤토리로`
          }
          max={pending.maxAmount}
          onCancel={() => setPending(null)}
          onConfirm={confirmTransfer}
        />
      )}
    </div>
  );
}

// 보관 이동 시 원본 슬롯 인덱스를 기억하기 위한 모듈 스코프 ref
let depositIndexRef = 0;

function CraftTab({ craftable }: { craftable: { bugType: BugType; rarity: Rarity; count: number }[] }) {
  const craft = useNestStore((s) => s.craft);

  if (craftable.length === 0) {
    return (
      <div className="rounded-xl border-2 border-dashed border-pastel-ink/40 p-10 text-center text-sm text-pastel-ink/50">
        합성할 재료가 없습니다. 먼저 벌레를 보관함에 넣어 주세요.
      </div>
    );
  }

  return (
    <div className="grid grid-cols-2 gap-2">
      {craftable.map((g) => {
        const canCraft = g.count >= CRAFT_REQUIRED && g.rarity < MAX_RARITY;
        return (
          <div
            key={`${g.bugType}-${g.rarity}`}
            className="flex items-center justify-between gap-3 rounded-xl border-2 border-pastel-ink/70 bg-white/80 px-3 py-2 shadow-[2px_2px_0_0_rgba(58,47,42,0.5)]"
          >
            <div className="flex items-center gap-2">
              <BugIcon type={g.bugType} />
              <div>
                <div className="text-sm font-bold">{BUG_DEFS[g.bugType].label}</div>
                <div className="flex items-center gap-1.5 text-xs text-pastel-ink/70">
                  <Stars rarity={g.rarity} />
                  <span className="tabular-nums">×{g.count}</span>
                </div>
              </div>
            </div>
            <button
              className="toon-btn !px-3 !py-1 text-sm"
              disabled={!canCraft}
              onClick={() => craft(g.bugType, g.rarity)}
              title={
                g.rarity >= MAX_RARITY
                  ? '최대 레어도'
                  : g.count < CRAFT_REQUIRED
                    ? `${CRAFT_REQUIRED}개 필요`
                    : '합성'
              }
            >
              합성
            </button>
          </div>
        );
      })}
    </div>
  );
}
