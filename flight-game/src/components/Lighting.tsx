import { Sky } from '@react-three/drei';

export function Lighting() {
  return (
    <>
      {/* Sun */}
      <directionalLight
        position={[200, 300, 100]}
        intensity={2}
        castShadow
        shadow-mapSize-width={2048}
        shadow-mapSize-height={2048}
        shadow-camera-left={-200}
        shadow-camera-right={200}
        shadow-camera-top={200}
        shadow-camera-bottom={-200}
        shadow-camera-far={600}
      />

      {/* Ambient fill */}
      <hemisphereLight args={['#b1e1ff', '#2a2a2a', 0.6]} />

      {/* Sky */}
      <Sky
        distance={450000}
        sunPosition={[200, 300, 100]}
        inclination={0.6}
        azimuth={0.25}
        rayleigh={0.5}
      />

      {/* Fog for distance fade */}
      <fogExp2 attach="fog" args={['#aaccee', 0.0015]} />
    </>
  );
}
