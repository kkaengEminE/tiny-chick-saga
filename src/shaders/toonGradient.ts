import * as THREE from 'three';

/**
 * 3단(어두움·중간·밝음) 툰 그라디언트 맵을 런타임에 생성합니다.
 * MeshToonMaterial.gradientMap 에 할당하면 명암이 3단계로 단절되어
 * 카툰 셀 셰이딩 효과를 냅니다.
 */
export function createToonGradientTexture(): THREE.DataTexture {
  // RGBA 4채널 × 3단계. 그림자 / 중간 / 하이라이트.
  const data = new Uint8Array([
    80, 80, 80, 255,
    170, 170, 170, 255,
    255, 255, 255, 255,
  ]);
  const texture = new THREE.DataTexture(data, 3, 1, THREE.RGBAFormat);
  texture.needsUpdate = true;
  texture.magFilter = THREE.NearestFilter;
  texture.minFilter = THREE.NearestFilter;
  texture.generateMipmaps = false;
  return texture;
}

let cached: THREE.DataTexture | null = null;
export function getToonGradient(): THREE.DataTexture {
  if (!cached) cached = createToonGradientTexture();
  return cached;
}
