export function Lighting() {
  return (
    <>
      <ambientLight intensity={0.55} color="#fff5d6" />
      <directionalLight
        position={[10, 18, 8]}
        intensity={1.4}
        color="#fff1c1"
        castShadow
        shadow-mapSize-width={2048}
        shadow-mapSize-height={2048}
        shadow-camera-left={-30}
        shadow-camera-right={30}
        shadow-camera-top={30}
        shadow-camera-bottom={-30}
        shadow-camera-near={0.1}
        shadow-camera-far={80}
      />
      <hemisphereLight args={['#e0f2ff', '#b8e0b0', 0.35]} />
    </>
  );
}
