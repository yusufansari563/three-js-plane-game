import { Canvas } from '@react-three/fiber';
import { Physics } from '@react-three/rapier';
import { Airplane } from '@/components/Airplane';
import { CityChunkManager } from '@/systems/CityChunkManager';
import { Lighting } from '@/components/Lighting';
import { PostProcessing } from '@/components/PostProcessing';

export function Scene() {
  return (
    <Canvas
      shadows
      camera={{ fov: 75, near: 0.5, far: 2000, position: [0, 90, 20] }}
      gl={{ antialias: true }}
    >
      <Physics gravity={[0, -9.81, 0]}>
        <Airplane />
        <CityChunkManager />
      </Physics>
      <Lighting />
      <PostProcessing />
    </Canvas>
  );
}
