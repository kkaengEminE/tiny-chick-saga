import { useEffect, useState } from 'react';
import { useGameStore } from '@/store/gameStore';
import { usePlayerStore } from '@/store/playerStore';
import { useInventoryStore } from '@/store/inventoryStore';
import { useNestStore } from '@/store/nestStore';

export function EndingOverlay() {
  const phase = useGameStore((s) => s.phase);
  const run = useGameStore((s) => s.run);

  if (phase === 'endingSpeech') return <SpeechBubble run={run} />;
  if (phase === 'endingMorph') return <MorphFlash />;
  if (phase === 'theEnd') return <TheEndScreen run={run} />;
  if (phase === 'dreamDissolve') return <DreamDissolve />;
  return null;
}

function SpeechBubble({ run }: { run: 'chick' | 'eagle' }) {
  const setPhase = useGameStore((s) => s.setPhase);
  const text = run === 'eagle' ? '아주 잘했다' : '잘 했다';
  useEffect(() => {
    const t = window.setTimeout(() => setPhase('endingMorph'), 1800);
    return () => window.clearTimeout(t);
  }, [setPhase]);
  return (
    <div className="pointer-events-none absolute left-1/2 top-1/4 z-30 -translate-x-1/2">
      <div className="relative rounded-3xl border-2 border-pastel-ink bg-white px-8 py-4 shadow-toon">
        <div className="text-2xl font-extrabold text-pastel-ink">{text}</div>
        <div className="absolute -bottom-3 left-1/2 h-6 w-6 -translate-x-1/2 rotate-45 border-b-2 border-r-2 border-pastel-ink bg-white" />
      </div>
    </div>
  );
}

function MorphFlash() {
  const setPhase = useGameStore((s) => s.setPhase);
  const [opacity, setOpacity] = useState(0);
  useEffect(() => {
    // flash in then fade out, then move to theEnd
    const raf1 = window.setTimeout(() => setOpacity(0.95), 50);
    const raf2 = window.setTimeout(() => setOpacity(0), 800);
    const done = window.setTimeout(() => setPhase('theEnd'), 3500);
    return () => {
      window.clearTimeout(raf1);
      window.clearTimeout(raf2);
      window.clearTimeout(done);
    };
  }, [setPhase]);
  return (
    <div
      className="pointer-events-none absolute inset-0 z-30 bg-white transition-opacity duration-700"
      style={{ opacity }}
    />
  );
}

function TheEndScreen({ run }: { run: 'chick' | 'eagle' }) {
  const softResetToEagleRun = useGameStore((s) => s.softResetToEagleRun);
  const setPhase = useGameStore((s) => s.setPhase);

  const onRestart = () => {
    usePlayerStore.getState().reset();
    useInventoryStore.getState().clear();
    useNestStore.getState().reset();
    if (run === 'chick') {
      softResetToEagleRun();
    } else {
      setPhase('dreamDissolve');
    }
  };

  return (
    <div className="pointer-events-auto absolute inset-0 z-40 flex flex-col items-center justify-center bg-black/65">
      <div className="font-script text-7xl text-white drop-shadow-[0_4px_0_rgba(0,0,0,0.6)]">
        The End
      </div>
      <button className="toon-btn mt-10 px-8 py-2 text-lg" onClick={onRestart}>
        다시 하기
      </button>
    </div>
  );
}

function DreamDissolve() {
  const resetToTitle = useGameStore((s) => s.resetToTitle);

  useEffect(() => {
    const done = window.setTimeout(() => {
      usePlayerStore.getState().reset();
      useInventoryStore.getState().clear();
      useNestStore.getState().reset();
      resetToTitle();
    }, 2400);
    return () => window.clearTimeout(done);
  }, [resetToTitle]);

  return (
    <div className="pointer-events-none absolute inset-0 z-40 overflow-hidden">
      <div
        className="absolute inset-0 animate-[dreamfade_2.4s_ease-out_forwards]"
        style={{
          background:
            'radial-gradient(circle at 50% 50%, rgba(255,255,255,0.0) 0%, rgba(255,255,255,0.2) 40%, rgba(180,160,240,0.95) 100%)',
          backdropFilter: 'blur(8px)',
          WebkitBackdropFilter: 'blur(8px)',
        }}
      />
      <style>{`@keyframes dreamfade { 0%{opacity:0} 20%{opacity:0.5} 80%{opacity:1} 100%{opacity:1} }`}</style>
    </div>
  );
}
