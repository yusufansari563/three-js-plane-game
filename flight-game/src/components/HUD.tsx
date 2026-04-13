import { useGameStore } from '@/store/gameStore';

export function HUD() {
  const velocity = useGameStore((s) => s.velocity);
  const altitude = useGameStore((s) => s.altitude);
  const distance = useGameStore((s) => s.distance);
  const heading = useGameStore((s) => s.heading);

  return (
    <div
      style={{
        position: 'absolute',
        bottom: 20,
        left: 20,
        color: '#fff',
        fontFamily: 'monospace',
        fontSize: 14,
        background: 'rgba(0, 0, 0, 0.5)',
        padding: '12px 16px',
        borderRadius: 8,
        pointerEvents: 'none',
        userSelect: 'none',
        lineHeight: 1.8,
        backdropFilter: 'blur(4px)',
      }}
    >
      <div>SPD {velocity.toFixed(0)} m/s</div>
      <div>ALT {altitude.toFixed(0)} m</div>
      <div>DST {(distance / 1000).toFixed(1)} km</div>
      <div>HDG {heading.toFixed(0)}°</div>
    </div>
  );
}
