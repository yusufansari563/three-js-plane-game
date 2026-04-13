import { create } from 'zustand';
import type { Vector3Tuple } from 'three';

interface GameState {
  position: Vector3Tuple;
  velocity: number;
  altitude: number;
  distance: number;
  heading: number;
  paused: boolean;
  alive: boolean;

  setPosition: (pos: Vector3Tuple) => void;
  setVelocity: (v: number) => void;
  setAltitude: (a: number) => void;
  addDistance: (d: number) => void;
  setHeading: (h: number) => void;
  togglePause: () => void;
  die: () => void;
  respawn: () => void;
}

const SPAWN_POSITION: Vector3Tuple = [0, 80, 0];

export const useGameStore = create<GameState>((set) => ({
  position: SPAWN_POSITION,
  velocity: 0,
  altitude: SPAWN_POSITION[1],
  distance: 0,
  heading: 0,
  paused: false,
  alive: true,

  setPosition: (pos) => set({ position: pos }),
  setVelocity: (v) => set({ velocity: v }),
  setAltitude: (a) => set({ altitude: a }),
  addDistance: (d) => set((s) => ({ distance: s.distance + d })),
  setHeading: (h) => set({ heading: h }),
  togglePause: () => set((s) => ({ paused: !s.paused })),
  die: () => set({ alive: false }),
  respawn: () =>
    set({
      alive: true,
      position: SPAWN_POSITION,
      velocity: 0,
      altitude: SPAWN_POSITION[1],
      distance: 0,
    }),
}));
