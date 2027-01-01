import { useEffect, useRef, useState } from 'react';

interface PhysicalDiceProps {
  value: number;
  tumbling: boolean;
  rollNonce: number;
  variant?: 0 | 1;
}

const PIP_MAP: Record<number, [number, number][]> = {
  1: [[50, 50]],
  2: [[26, 26], [74, 74]],
  3: [[26, 26], [50, 50], [74, 74]],
  4: [[26, 26], [74, 26], [26, 74], [74, 74]],
  5: [[26, 26], [74, 26], [50, 50], [26, 74], [74, 74]],
  6: [[26, 22], [74, 22], [26, 50], [74, 50], [26, 78], [74, 78]],
};

// Exact cube rotation so each face points straight toward +Z (the viewer).
// At most one axis is non-zero per face, avoiding gimbal ambiguity.
const FACE_ROTATION: Record<number, { x: number; y: number }> = {
  1: { x: 0, y: 0 },     // Front (+Z)
  2: { x: -90, y: 0 },   // Top (-Y) rotated forward
  3: { x: 0, y: -90 },   // Right (+X) rotated forward
  4: { x: 0, y: 90 },    // Left (-X) rotated forward
  5: { x: 90, y: 0 },    // Bottom (+Y) rotated forward
  6: { x: 0, y: 180 },   // Back (-Z) rotated forward
};

function DiceFace({ num, transform }: { num: number; transform: string }) {
  const pips = PIP_MAP[num] ?? PIP_MAP[1];
  return (
    <div
      className="dice-face"
      style={{ transform }}
      aria-hidden="true"
    >
      <svg viewBox="0 0 100 100" className="h-full w-full">
        <defs>
          <radialGradient id={`pip-dark-${num}`} cx="38%" cy="32%" r="68%">
            <stop offset="0%" stopColor="#3F3F46" />
            <stop offset="55%" stopColor="#18181B" />
            <stop offset="100%" stopColor="#09090B" />
          </radialGradient>
          <radialGradient id="pip-red-1" cx="38%" cy="32%" r="68%">
            <stop offset="0%" stopColor="#EF4444" />
            <stop offset="58%" stopColor="#B91C1C" />
            <stop offset="100%" stopColor="#7F1D1D" />
          </radialGradient>
        </defs>
        {pips.map(([cx, cy], i) => {
          const r = num === 1 ? 13 : 9.6;
          return (
            <g key={i}>
              {/* Subtle bottom bevel highlight simulating carved ivory indentation */}
              <circle cx={cx} cy={cy + 2.2} r={r + 0.6} fill="rgba(255,255,255,0.85)" />
              <circle
                cx={cx}
                cy={cy}
                r={r}
                fill={num === 1 ? 'url(#pip-red-1)' : `url(#pip-dark-${num})`}
              />
              {/* Tiny inner glossy rim shadow */}
              <circle
                cx={cx}
                cy={cy - 1.2}
                r={r * 0.72}
                fill="none"
                stroke="rgba(0,0,0,0.35)"
                strokeWidth="1.2"
              />
            </g>
          );
        })}
      </svg>
    </div>
  );
}

/** True 6-faced 3D Ivory Monopoly Cube with multi-axis tumbling & bounce */
export function PhysicalDice({ value, tumbling, rollNonce, variant = 0 }: PhysicalDiceProps) {
  const safeVal = Math.max(1, Math.min(6, value));
  const target = FACE_ROTATION[safeVal];

  // Track cumulative angles so repeated rolls (even landing on the same number)
  // always tumble forward through multiple 360° rotations.
  const angleRef = useRef<{ x: number; y: number }>({ x: target.x, y: target.y });
  const [angle, setAngle] = useState<{ x: number; y: number }>({ x: target.x, y: target.y });
  const [animateTransition, setAnimateTransition] = useState(false);

  useEffect(() => {
    if (rollNonce === 0) {
      angleRef.current = { x: target.x, y: target.y };
      setAngle({ x: target.x, y: target.y });
      setAnimateTransition(false);
      return;
    }

    const spinsX = variant === 0 ? 2 : 3;
    const spinsY = variant === 0 ? 3 : 2;
    const prev = angleRef.current;

    const baseX = Math.ceil((prev.x + 360 * spinsX) / 360) * 360;
    const baseY = Math.ceil((prev.y + 360 * spinsY) / 360) * 360;

    // Variant 1 reverses one axis direction occasionally for natural asymmetric dice feel
    const nextX = variant === 1 && rollNonce % 2 === 0
      ? Math.floor((prev.x - 360 * spinsX) / 360) * 360 + target.x
      : baseX + target.x;
    const nextY = variant === 0 && rollNonce % 2 === 1
      ? baseY + target.y
      : variant === 1
        ? baseY + target.y
        : Math.floor((prev.y - 360 * spinsY) / 360) * 360 + target.y;

    angleRef.current = { x: nextX, y: nextY };
    setAnimateTransition(true);
    setAngle({ x: nextX, y: nextY });
  }, [rollNonce, safeVal, target.x, target.y, variant]);

  const throwClass = tumbling
    ? variant === 0
      ? 'animate-dice-throw-a'
      : 'animate-dice-throw-b'
    : '';
  const shadowClass = tumbling
    ? variant === 0
      ? 'animate-dice-shadow-a'
      : 'animate-dice-shadow-b'
    : '';

  return (
    <div
      className="dice-scene"
      role="img"
      aria-label={`Die showing ${safeVal}`}
    >
      {/* Dynamic ground contact shadow */}
      <div className={`dice-shadow ${shadowClass}`} />

      {/* Outer arc & bounce wrapper + slight resting camera tilt so edges always read 3D */}
      <div className={`dice-arc ${throwClass}`}>
        <div
          className={`dice-camera-tilt ${
            variant === 0 ? 'dice-camera-left' : 'dice-camera-right'
          }`}
        >
          <div
            className="dice-cube"
            style={{
              transform: `rotateX(${angle.x}deg) rotateY(${angle.y}deg)`,
              transition: animateTransition
                ? `transform ${variant === 0 ? 860 : 920}ms cubic-bezier(0.14, 0.86, 0.22, 1)`
                : 'none',
            }}
          >
            {/* Solid inner ivory core planes so rounded edges never look hollow during spin */}
            <div className="dice-core dice-core-x" />
            <div className="dice-core dice-core-y" />
            <div className="dice-core dice-core-z" />

            <DiceFace num={1} transform="translateZ(var(--dice-half))" />
            <DiceFace num={6} transform="rotateY(180deg) translateZ(var(--dice-half))" />
            <DiceFace num={3} transform="rotateY(90deg) translateZ(var(--dice-half))" />
            <DiceFace num={4} transform="rotateY(-90deg) translateZ(var(--dice-half))" />
            <DiceFace num={2} transform="rotateX(90deg) translateZ(var(--dice-half))" />
            <DiceFace num={5} transform="rotateX(-90deg) translateZ(var(--dice-half))" />
          </div>
        </div>
      </div>
    </div>
  );
}
