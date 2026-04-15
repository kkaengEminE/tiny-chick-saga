import { useState } from 'react';

interface QuantitySliderProps {
  title: string;
  max: number;
  onConfirm: (amount: number) => void;
  onCancel: () => void;
}

export function QuantitySlider({ title, max, onConfirm, onCancel }: QuantitySliderProps) {
  const [amount, setAmount] = useState(max);
  return (
    <div className="absolute inset-0 z-10 flex items-center justify-center bg-pastel-ink/40">
      <div className="toon-card w-[300px] px-5 py-4">
        <h3 className="mb-2 text-lg font-extrabold">{title}</h3>
        <div className="mb-2 flex items-center justify-between text-sm">
          <span>수량</span>
          <span className="tabular-nums font-bold">
            {amount} <span className="text-pastel-ink/60">/ {max}</span>
          </span>
        </div>
        <input
          type="range"
          min={1}
          max={max}
          value={amount}
          onChange={(e) => setAmount(Number(e.target.value))}
          className="w-full accent-chick-beak"
        />
        <div className="mt-4 flex justify-end gap-2">
          <button className="toon-btn !bg-white" onClick={onCancel}>
            취소
          </button>
          <button className="toon-btn" onClick={() => onConfirm(amount)}>
            확인
          </button>
        </div>
      </div>
    </div>
  );
}
