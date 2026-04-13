import { useEffect, useMemo, useRef } from 'react';
import { CuboidCollider, RigidBody } from '@react-three/rapier';
import { InstancedMesh, Object3D, Color } from 'three';

interface CityChunkProps {
  chunkX: number;
  chunkZ: number;
  chunkSize: number;
  enableColliders: boolean;
  detail: ChunkDetail;
}

export type ChunkDetail = 'high' | 'medium' | 'low';

// Simple seeded random number generator
function seededRandom(seed: number) {
  let s = seed;
  return () => {
    s = (s * 16807 + 0) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

const ROAD_WIDTH = 8;
const BLOCK_SIZE = 20;

const BUILDING_COUNT_BY_DETAIL: Record<ChunkDetail, number> = {
  high: 60,
  medium: 36,
  low: 18,
};

interface BuildingData {
  x: number;
  z: number;
  width: number;
  depth: number;
  height: number;
  colorIndex: number;
}

export function CityChunk({ chunkX, chunkZ, chunkSize, enableColliders, detail }: CityChunkProps) {
  const buildingsRef = useRef<InstancedMesh>(null);
  const windowsRef = useRef<InstancedMesh>(null);
  const buildingCount = BUILDING_COUNT_BY_DETAIL[detail];
  const showWindowGlow = detail === 'high';
  const showRoadGrid = detail !== 'low';

  const buildings = useMemo<BuildingData[]>(() => {
    const seed = chunkX * 73856093 + chunkZ * 19349663;
    const rand = seededRandom(Math.abs(seed) + 1);
    const result: BuildingData[] = [];
    const half = chunkSize / 2;

    for (let i = 0; i < buildingCount; i++) {
      const gridX = Math.floor(rand() * (chunkSize / BLOCK_SIZE));
      const gridZ = Math.floor(rand() * (chunkSize / BLOCK_SIZE));

      const baseX = gridX * BLOCK_SIZE - half + ROAD_WIDTH / 2;
      const baseZ = gridZ * BLOCK_SIZE - half + ROAD_WIDTH / 2;

      const width = 4 + rand() * 10;
      const depth = 4 + rand() * 10;
      const height = 10 + rand() * 120;

      result.push({
        x: baseX + rand() * (BLOCK_SIZE - ROAD_WIDTH - width),
        z: baseZ + rand() * (BLOCK_SIZE - ROAD_WIDTH - depth),
        width,
        depth,
        height,
        colorIndex: Math.floor(rand() * 4),
      });
    }

    return result;
  }, [buildingCount, chunkX, chunkZ, chunkSize]);

  // Set up instanced matrices
  useEffect(() => {
    if (!buildingsRef.current) return;

    const dummy = new Object3D();
    const colors = [
      new Color('#8899aa'),
      new Color('#667788'),
      new Color('#556677'),
      new Color('#99aabb'),
    ];

    buildings.forEach((b, i) => {
      dummy.position.set(b.x, b.height / 2, b.z);
      dummy.scale.set(b.width, b.height, b.depth);
      dummy.updateMatrix();
      buildingsRef.current!.setMatrixAt(i, dummy.matrix);
      buildingsRef.current!.setColorAt(i, colors[b.colorIndex]);
    });

    buildingsRef.current.instanceMatrix.needsUpdate = true;
    if (buildingsRef.current.instanceColor) {
      buildingsRef.current.instanceColor.needsUpdate = true;
    }
  }, [buildings]);

  // Window emissive layer
  useEffect(() => {
    if (!showWindowGlow || !windowsRef.current) return;

    const dummy = new Object3D();
    const windowColor = new Color('#ffeecc');

    buildings.forEach((b, i) => {
      dummy.position.set(b.x, b.height / 2, b.z);
      dummy.scale.set(b.width + 0.05, b.height + 0.05, b.depth + 0.05);
      dummy.updateMatrix();
      windowsRef.current!.setMatrixAt(i, dummy.matrix);
      windowsRef.current!.setColorAt(i, windowColor);
    });

    windowsRef.current.instanceMatrix.needsUpdate = true;
    if (windowsRef.current.instanceColor) {
      windowsRef.current.instanceColor.needsUpdate = true;
    }
  }, [buildings, showWindowGlow]);

  const worldX = chunkX * chunkSize;
  const worldZ = chunkZ * chunkSize;

  return (
    <>
      <group position={[worldX, 0, worldZ]}>
        {/* Buildings */}
        <instancedMesh
          ref={buildingsRef}
          args={[undefined, undefined, buildingCount]}
          frustumCulled={false}
          castShadow
          receiveShadow
        >
          <boxGeometry args={[1, 1, 1]} />
          <meshStandardMaterial
            metalness={detail === 'low' ? 0.25 : 0.5}
            roughness={detail === 'low' ? 0.8 : 0.6}
          />
        </instancedMesh>

        {/* Window glow overlay */}
        {showWindowGlow ? (
          <instancedMesh
            ref={windowsRef}
            args={[undefined, undefined, buildingCount]}
            frustumCulled={false}
          >
            <boxGeometry args={[1, 1, 1]} />
            <meshStandardMaterial
              emissive="#ffeecc"
              emissiveIntensity={0.3}
              transparent
              opacity={0.15}
              depthWrite={false}
            />
          </instancedMesh>
        ) : null}

        {/* Ground plane */}
        <mesh rotation-x={-Math.PI / 2} position={[0, -0.1, 0]} receiveShadow>
          <planeGeometry args={[chunkSize, chunkSize]} />
          <meshStandardMaterial color="#2a2a2a" roughness={0.9} metalness={0.1} />
        </mesh>

        {/* Road grid lines */}
        {showRoadGrid
          ? Array.from({ length: Math.ceil(chunkSize / BLOCK_SIZE) + 1 }).map((_, i) => {
              const offset = i * BLOCK_SIZE - chunkSize / 2;
              return (
                <group key={`roads-${i}`}>
                  <mesh rotation-x={-Math.PI / 2} position={[0, 0, offset]}>
                    <planeGeometry args={[chunkSize, ROAD_WIDTH]} />
                    <meshStandardMaterial color="#1a1a1a" roughness={0.95} />
                  </mesh>
                  <mesh rotation-x={-Math.PI / 2} position={[offset, 0, 0]}>
                    <planeGeometry args={[ROAD_WIDTH, chunkSize]} />
                    <meshStandardMaterial color="#1a1a1a" roughness={0.95} />
                  </mesh>
                </group>
              );
            })
          : null}
      </group>

      {enableColliders ? (
        <RigidBody type="fixed" colliders={false} position={[worldX, 0, worldZ]}>
          {buildings.map((building, index) => (
            <CuboidCollider
              key={`building-collider-${index}`}
              args={[building.width / 2, building.height / 2, building.depth / 2]}
              position={[building.x, building.height / 2, building.z]}
              restitution={0.2}
              friction={0.9}
            />
          ))}
        </RigidBody>
      ) : null}
    </>
  );
}
