import { type MutableRefObject, type PointerEvent as RPE, type ReactNode } from 'react';
import type { InputState } from '@/hooks/useInput';
import { useGameStore } from '@/store/gameStore';
import { usePlayerStore } from '@/store/playerStore';

interface MobileControlsProps {
  inputRef: MutableRefObject<InputState>;
}

/**
 * 하단 터치 컨트롤. 왼쪽 D-pad, 오른쪽 액션 버튼.
 * 타이틀/엔딩 중에는 숨김.
 */
export function MobileControls({ inputRef }: MobileControlsProps) {
  const phase = useGameStore((s) => s.phase);
  const isRunning = usePlayerStore((s) => s.isRunning);
  if (phase !== 'playing') return null;

  const hold = (k: keyof InputState, v: boolean) => {
    (inputRef.current as unknown as Record<string, boolean>)[k as string] = v;
  };
  const tap = (k: keyof InputState) => {
    (inputRef.current as unknown as Record<string, boolean>)[k as string] = true;
  };

  return (
    <div className="pointer-events-none absolute inset-x-0 bottom-0 z-30 flex justify-between px-3 pb-4">
      {/* D-Pad 좌측 */}
      <div className="pointer-events-auto relative h-44 w-44 select-none">
        <DPadBtn cls="left-1/2 top-0 -translate-x-1/2" label="▲"
          onDown={() => hold('forward', true)} onUp={() => hold('forward', false)} />
        <DPadBtn cls="left-1/2 bottom-0 -translate-x-1/2" label="▼"
          onDown={() => hold('back', true)} onUp={() => hold('back', false)} />
        <DPadBtn cls="left-0 top-1/2 -translate-y-1/2" label="◀"
          onDown={() => hold('left', true)} onUp={() => hold('left', false)} />
        <DPadBtn cls="right-0 top-1/2 -translate-y-1/2" label="▶"
          onDown={() => hold('right', true)} onUp={() => hold('right', false)} />
      </div>

      {/* 액션 버튼 우측 */}
      <div className="pointer-events-auto flex flex-col items-end gap-2 select-none">
        <div className="flex gap-2">
          <ActionBtn color="#fcd34d" onTap={() => tap('wingLTriggered')}>A</ActionBtn>
          <ActionBtn color="#fda4af" onTap={() => tap('peckTriggered')}>S</ActionBtn>
          <ActionBtn color="#fcd34d" onTap={() => tap('wingRTriggered')}>D</ActionBtn>
        </div>
        <div className="flex gap-2">
          <ActionBtn color="#93c5fd" onTap={() => tap('evadeTriggered')}>회피</ActionBtn>
          <ActionBtn color="#86efac" onTap={() => tap('jumpRequested')}>점프</ActionBtn>
          <ActionBtn
            color={isRunning ? '#f87171' : '#d1d5db'}
            onTap={() => usePlayerStore.getState().toggleRun()}
          >
            {isRunning ? '달림' : '걷기'}
          </ActionBtn>
        </div>
        <div className="flex gap-2">
          <ActionBtn color="#e9d5ff" onTap={() => useGameStore.getState().toggleUiMode('inventory')}>
            가방
          </ActionBtn>
          <ActionBtn
            color="#fde68a"
            onTap={() => {
              const gs = useGameStore.getState();
              if (gs.phase === 'parentsReady' && gs.parentInRange) {
                gs.setPhase('endingSpeech');
              } else if (gs.nestInRange) {
                gs.setUiMode('nest');
              }
            }}
          >
            대화
          </ActionBtn>
        </div>
      </div>
    </div>
  );
}

function DPadBtn({
  cls,
  label,
  onDown,
  onUp,
}: {
  cls: string;
  label: string;
  onDown: () => void;
  onUp: () => void;
}) {
  const press = (e: RPE<HTMLButtonElement>) => {
    e.preventDefault();
    (e.target as HTMLElement).setPointerCapture?.(e.pointerId);
    onDown();
  };
  const release = () => onUp();
  return (
    <button
      className={`absolute flex h-14 w-14 items-center justify-center rounded-2xl border-2 border-pastel-ink/80 bg-pastel-cream/95 text-xl font-extrabold text-pastel-ink shadow-toon active:translate-x-[1px] active:translate-y-[1px] ${cls}`}
      onPointerDown={press}
      onPointerUp={release}
      onPointerCancel={release}
      onPointerLeave={release}
      onContextMenu={(e) => e.preventDefault()}
    >
      {label}
    </button>
  );
}

function ActionBtn({
  children,
  color,
  onTap,
}: {
  children: ReactNode;
  color: string;
  onTap: () => void;
}) {
  return (
    <button
      className="flex h-14 min-w-14 items-center justify-center rounded-2xl border-2 border-pastel-ink/80 px-3 text-sm font-extrabold text-pastel-ink shadow-toon active:translate-x-[1px] active:translate-y-[1px]"
      style={{ background: color }}
      onPointerDown={(e) => {
        e.preventDefault();
        onTap();
      }}
      onContextMenu={(e) => e.preventDefault()}
    >
      {children}
    </button>
  );
}
