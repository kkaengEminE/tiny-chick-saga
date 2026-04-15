import { Outlines } from '@react-three/drei';
import { forwardRef, type ReactNode } from 'react';
import type { MeshProps } from '@react-three/fiber';
import type { Mesh } from 'three';
import { getToonGradient } from '@/shaders/toonGradient';

interface ToonMeshProps extends Omit<MeshProps, 'children'> {
  color: string;
  outline?: number;
  outlineColor?: string;
  children: ReactNode;
}

/**
 * MeshToonMaterial + Outlines 를 결합한 공용 메쉬 래퍼.
 * children 으로 geometry 만 넘기면 됩니다.
 */
export const ToonMesh = forwardRef<Mesh, ToonMeshProps>(function ToonMesh(
  {
    color,
    outline = 0.04,
    outlineColor = '#241a16',
    castShadow = true,
    receiveShadow = false,
    children,
    ...meshProps
  },
  ref,
) {
  const gradient = getToonGradient();
  return (
    <mesh ref={ref} castShadow={castShadow} receiveShadow={receiveShadow} {...meshProps}>
      {children}
      <meshToonMaterial color={color} gradientMap={gradient} />
      {outline > 0 && <Outlines thickness={outline} color={outlineColor} />}
    </mesh>
  );
});
