import { useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import { useGameStore } from '@/store/gameStore';
import { CityChunk, type ChunkDetail } from '@/components/CityChunk';

const CHUNK_SIZE = 200;
const VISUAL_LOAD_RANGE = 4;
const VISUAL_UNLOAD_RANGE = 5;
const COLLIDER_RANGE = 2;

interface ChunkKey {
  x: number;
  z: number;
}

function getChunkCoordinate(value: number) {
  return Math.floor((value + CHUNK_SIZE / 2) / CHUNK_SIZE);
}

function buildChunkGrid(centerX: number, centerZ: number, range: number) {
  const chunks: ChunkKey[] = [];

  for (let dx = -range; dx <= range; dx++) {
    for (let dz = -range; dz <= range; dz++) {
      chunks.push({ x: centerX + dx, z: centerZ + dz });
    }
  }

  return chunks;
}

function getInitialChunks() {
  const [px, , pz] = useGameStore.getState().position;
  return buildChunkGrid(getChunkCoordinate(px), getChunkCoordinate(pz), VISUAL_LOAD_RANGE);
}

function getChunkDetail(centerChunk: ChunkKey, chunk: ChunkKey): ChunkDetail {
  const distance = Math.max(Math.abs(chunk.x - centerChunk.x), Math.abs(chunk.z - centerChunk.z));
  if (distance <= 1) return 'high';
  if (distance <= 3) return 'medium';
  return 'low';
}

export function CityChunkManager() {
  const [activeChunks, setActiveChunks] = useState<ChunkKey[]>(getInitialChunks);
  const [centerChunk, setCenterChunk] = useState<ChunkKey>(() => {
    const [px, , pz] = useGameStore.getState().position;
    return { x: getChunkCoordinate(px), z: getChunkCoordinate(pz) };
  });
  const centerChunkRef = useRef<{ x: number; z: number } | null>(null);

  useFrame(() => {
    const [px, , pz] = useGameStore.getState().position;
    const cx = getChunkCoordinate(px);
    const cz = getChunkCoordinate(pz);

    if (centerChunkRef.current?.x === cx && centerChunkRef.current?.z === cz) {
      return;
    }

    centerChunkRef.current = { x: cx, z: cz };
    setCenterChunk({ x: cx, z: cz });

    const desiredChunks = buildChunkGrid(cx, cz, VISUAL_LOAD_RANGE);
    const desiredKeys = new Set(desiredChunks.map((chunk) => `${chunk.x},${chunk.z}`));

    setActiveChunks((currentChunks) => {
      const nextChunks = currentChunks.filter(
        (chunk) =>
          Math.abs(chunk.x - cx) <= VISUAL_UNLOAD_RANGE &&
          Math.abs(chunk.z - cz) <= VISUAL_UNLOAD_RANGE,
      );
      const nextKeys = new Set(nextChunks.map((chunk) => `${chunk.x},${chunk.z}`));

      for (const chunk of desiredChunks) {
        const key = `${chunk.x},${chunk.z}`;
        if (!nextKeys.has(key)) {
          nextChunks.push(chunk);
          nextKeys.add(key);
        }
      }

      if (nextChunks.length === currentChunks.length && nextKeys.size === desiredKeys.size) {
        let unchanged = true;
        for (const key of nextKeys) {
          if (!desiredKeys.has(key) && !currentChunks.some((chunk) => `${chunk.x},${chunk.z}` === key)) {
            unchanged = false;
            break;
          }
        }
        if (unchanged) {
          return currentChunks;
        }
      }

      return nextChunks;
    });
  });

  return (
    <>
      {activeChunks.map((chunk) => (
        <CityChunk
          key={`${chunk.x},${chunk.z}`}
          chunkX={chunk.x}
          chunkZ={chunk.z}
          chunkSize={CHUNK_SIZE}
          detail={getChunkDetail(centerChunk, chunk)}
          enableColliders={
            Math.abs(chunk.x - centerChunk.x) <= COLLIDER_RANGE &&
            Math.abs(chunk.z - centerChunk.z) <= COLLIDER_RANGE
          }
        />
      ))}
    </>
  );
}
