import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { RigidBody, CuboidCollider } from '@react-three/rapier';
import type { RapierRigidBody } from '@react-three/rapier';
import { Euler, Quaternion, Vector3 } from 'three';
import { useFlightControls } from '@/hooks/useFlightControls';
import { useGameStore } from '@/store/gameStore';

/**
 * Procedural low-poly airplane built from box geometries.
 * Wrapped in a Rapier RigidBody for physics-driven flight.
 */
export function Airplane() {
  const rigidBodyRef = useRef<RapierRigidBody>(null);
  const collisionCooldownRef = useRef(0);
  const alive = useGameStore((s) => s.alive);
  const respawn = useGameStore((s) => s.respawn);

  useFlightControls(rigidBodyRef);

  // Smooth chase camera
  useFrame((state, delta) => {
    const rb = rigidBodyRef.current;
    if (!rb) return;

    if (collisionCooldownRef.current > 0) {
      collisionCooldownRef.current = Math.max(0, collisionCooldownRef.current - delta);
    }

    const pos = rb.translation();
    const rot = rb.rotation();
    const quat = new Quaternion(rot.x, rot.y, rot.z, rot.w);

    // Camera offset behind and above the plane
    const offset = new Vector3(0, 6, 20);
    offset.applyQuaternion(quat);

    const targetCamPos = new Vector3(pos.x + offset.x, pos.y + offset.y, pos.z + offset.z);
    const lookAt = new Vector3(pos.x, pos.y, pos.z);

    state.camera.position.lerp(targetCamPos, 0.05);
    state.camera.lookAt(lookAt);
  });

  // Respawn when dead
  useFrame(() => {
    if (!alive) {
      const rb = rigidBodyRef.current;
      if (rb) {
        rb.setTranslation({ x: 0, y: 80, z: 0 }, true);
        rb.setLinvel({ x: 0, y: 0, z: 0 }, true);
        rb.setAngvel({ x: 0, y: 0, z: 0 }, true);
        rb.setRotation({ x: 0, y: 0, z: 0, w: 1 }, true);
      }
      respawn();
    }
  });

  return (
    <RigidBody
      ref={rigidBodyRef}
      type="dynamic"
      position={[0, 80, 0]}
      linearDamping={2}
      angularDamping={6}
      mass={1}
      gravityScale={0}
      colliders={false}
      onCollisionEnter={() => {
        const rb = rigidBodyRef.current;
        if (!rb || collisionCooldownRef.current > 0) {
          return;
        }

        collisionCooldownRef.current = 0.35;

        const velocity = rb.linvel();
        rb.setLinvel(
          {
            x: -velocity.x * 0.55,
            y: Math.max(8, Math.abs(velocity.y) * 0.4),
            z: -velocity.z * 0.55,
          },
          true,
        );

        const rotation = rb.rotation();
        const nextRotation = new Quaternion(rotation.x, rotation.y, rotation.z, rotation.w);
        const nextEuler = new Euler().setFromQuaternion(nextRotation, 'YXZ');
        nextEuler.y += 0.45;
        nextEuler.z *= -0.5;
        nextRotation.setFromEuler(nextEuler);
        rb.setRotation(
          {
            x: nextRotation.x,
            y: nextRotation.y,
            z: nextRotation.z,
            w: nextRotation.w,
          },
          true,
        );
      }}
    >
      <CuboidCollider args={[1.2, 0.5, 3]} />
      <group>
        {/* Fuselage */}
        <mesh castShadow>
          <boxGeometry args={[1.4, 0.8, 6]} />
          <meshStandardMaterial color="#c0c0c0" metalness={0.7} roughness={0.3} />
        </mesh>

        {/* Nose cone */}
        <mesh position={[0, 0, -3.2]} rotation={[Math.PI / 2, 0, 0]} castShadow>
          <coneGeometry args={[0.5, 1.2, 8]} />
          <meshStandardMaterial color="#909090" metalness={0.8} roughness={0.2} />
        </mesh>

        {/* Main wings */}
        <mesh position={[0, -0.1, 0]} castShadow>
          <boxGeometry args={[10, 0.15, 1.8]} />
          <meshStandardMaterial color="#d0d0d0" metalness={0.6} roughness={0.3} />
        </mesh>

        {/* Tail horizontal stabilizer */}
        <mesh position={[0, 0.1, 2.8]} castShadow>
          <boxGeometry args={[4, 0.1, 0.8]} />
          <meshStandardMaterial color="#d0d0d0" metalness={0.6} roughness={0.3} />
        </mesh>

        {/* Tail vertical stabilizer */}
        <mesh position={[0, 0.8, 2.6]} castShadow>
          <boxGeometry args={[0.1, 1.4, 1]} />
          <meshStandardMaterial color="#b0b0b0" metalness={0.6} roughness={0.3} />
        </mesh>

        {/* Engine left */}
        <mesh position={[-2.5, -0.4, -0.5]} rotation={[Math.PI / 2, 0, 0]} castShadow>
          <cylinderGeometry args={[0.35, 0.35, 1.6, 8]} />
          <meshStandardMaterial color="#707070" metalness={0.9} roughness={0.1} />
        </mesh>

        {/* Engine right */}
        <mesh position={[2.5, -0.4, -0.5]} rotation={[Math.PI / 2, 0, 0]} castShadow>
          <cylinderGeometry args={[0.35, 0.35, 1.6, 8]} />
          <meshStandardMaterial color="#707070" metalness={0.9} roughness={0.1} />
        </mesh>

        {/* Cockpit glass */}
        <mesh position={[0, 0.45, -1.8]}>
          <boxGeometry args={[0.8, 0.5, 1.2]} />
          <meshStandardMaterial
            color="#4488ff"
            metalness={0.1}
            roughness={0.1}
            transparent
            opacity={0.6}
          />
        </mesh>
      </group>
    </RigidBody>
  );
}
