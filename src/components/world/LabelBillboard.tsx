import { Html } from '@react-three/drei';

interface LabelBillboardProps {
  text: string;
  position?: [number, number, number];
}

/**
 * 월드 오브젝트 위에 띄우는 작은 라벨. 카메라를 바라보도록 billboarding.
 */
export function LabelBillboard({ text, position = [0, 0, 0] }: LabelBillboardProps) {
  return (
    <Html position={position} center distanceFactor={16} zIndexRange={[10, 0]} pointerEvents="none">
      <div className="pointer-events-none whitespace-nowrap rounded-md border border-pastel-ink/60 bg-pastel-cream/90 px-2 py-0.5 text-[11px] font-bold text-pastel-ink shadow-[2px_2px_0_0_rgba(58,47,42,0.45)]">
        {text}
      </div>
    </Html>
  );
}
