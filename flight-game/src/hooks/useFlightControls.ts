import { useEffect, useRef } from 'react';
import type { RapierRigidBody } from '@react-three/rapier';
import { useFrame } from '@react-three/fiber';
import { Euler, Quaternion, Vector3 } from 'three';
import { useGameStore } from '@/store/gameStore';

const CRUISE_SPEED = 55;
const VERTICAL_SPEED = 18;
const TURN_RATE = 1.8;
const MAX_PITCH = 0.45;
const MAX_ROLL = 0.65;
const ROTATION_SMOOTHING = 4;
const VELOCITY_SMOOTHING = 3.5;
const MIN_ALTITUDE = 8;

export function useFlightControls(rigidBodyRef: React.RefObject<RapierRigidBody | null>) {
  const keys = useRef<Record<string, boolean>>({});
  const desiredEuler = useRef(new Euler(0, 0, 0, 'YXZ'));
  const desiredVelocity = useRef(new Vector3(0, 0, -CRUISE_SPEED));
  const setPosition = useGameStore((s) => s.setPosition);
  const setVelocity = useGameStore((s) => s.setVelocity);
  const setAltitude = useGameStore((s) => s.setAltitude);
  const addDistance = useGameStore((s) => s.addDistance);
  const setHeading = useGameStore((s) => s.setHeading);
  const alive = useGameStore((s) => s.alive);

  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      keys.current[e.code] = true;
    };
    const up = (e: KeyboardEvent) => {
      keys.current[e.code] = false;
    };
    window.addEventListener('keydown', down);
    window.addEventListener('keyup', up);
    return () => {
      window.removeEventListener('keydown', down);
      window.removeEventListener('keyup', up);
    };
  }, []);

  useFrame((_, delta) => {
    const rb = rigidBodyRef.current;
    if (!rb || !alive) return;

    const dt = Math.min(delta, 0.05);
    const rot = rb.rotation();
    const currentQuat = new Quaternion(rot.x, rot.y, rot.z, rot.w);

    const pitchInput = (keys.current['ArrowUp'] ? 1 : 0) + (keys.current['ArrowDown'] ? -1 : 0);
    const yawInput = (keys.current['ArrowLeft'] ? 1 : 0) + (keys.current['ArrowRight'] ? -1 : 0);

    desiredEuler.current.y += yawInput * TURN_RATE * dt;
    desiredEuler.current.x = pitchInput * MAX_PITCH;
    desiredEuler.current.z = yawInput * MAX_ROLL;

    const targetQuat = new Quaternion().setFromEuler(desiredEuler.current);
    currentQuat.slerp(targetQuat, 1 - Math.exp(-ROTATION_SMOOTHING * dt));

    rb.setRotation(
      { x: currentQuat.x, y: currentQuat.y, z: currentQuat.z, w: currentQuat.w },
      true,
    );
    rb.setAngvel({ x: 0, y: 0, z: 0 }, true);

    const forward = new Vector3(0, 0, -1).applyQuaternion(currentQuat);
    const horizontalVelocity = forward.multiplyScalar(CRUISE_SPEED);
    const verticalVelocity = pitchInput * VERTICAL_SPEED;
    desiredVelocity.current.set(horizontalVelocity.x, verticalVelocity, horizontalVelocity.z);

    const currentVelocity = rb.linvel();
    const nextVelocity = new Vector3(currentVelocity.x, currentVelocity.y, currentVelocity.z).lerp(
      desiredVelocity.current,
      1 - Math.exp(-VELOCITY_SMOOTHING * dt),
    );
    rb.setLinvel({ x: nextVelocity.x, y: nextVelocity.y, z: nextVelocity.z }, true);

    const pos = rb.translation();
    if (pos.y < MIN_ALTITUDE) {
      rb.setTranslation({ x: pos.x, y: MIN_ALTITUDE, z: pos.z }, true);
      if (nextVelocity.y < 0) {
        rb.setLinvel({ x: nextVelocity.x, y: 0, z: nextVelocity.z }, true);
      }
    }

    setPosition([pos.x, pos.y, pos.z]);
    setAltitude(pos.y);
    setHeading(((desiredEuler.current.y * 180) / Math.PI + 360) % 360);

    const vel = rb.linvel();
    const speed = Math.hypot(vel.x, vel.y, vel.z);
    setVelocity(speed);
    addDistance(speed * dt);
  });
}
