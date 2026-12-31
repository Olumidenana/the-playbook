interface PhysicalDiceProps {
  value: number;
  rolling: boolean;
}

const PIP_MAP: Record<number, [number, number][]> = {
  1: [[50, 50]],
  2: [[26, 26], [74, 74]],
  3: [[26, 26], [50, 50], [74, 74]],
  4: [[26, 26], [74, 26], [26, 74], [74, 74]],
  5: [[26, 26], [74, 26], [50, 50], [26, 74], [74, 74]],
  6: [[26, 24], [74, 24], [26, 50], [74, 50], [26, 76], [74, 76]],
};

/** 3D-shaded Ivory Monopoly Die with recessed pips */
export function PhysicalDice({ value, rolling }: PhysicalDiceProps) {
  const pips = PIP_MAP[Math.max(1, Math.min(6, value))] ?? PIP_MAP[1];
  return (
    <div
      className={`relative h-10 w-10 rounded-xl border border-stone-300 bg-gradient-to-br from-[#FFFFFF] via-[#F7F4EC] to-[#E3DDD0] shadow-[0_4px_0_#BEB6A4,0_7px_14px_rgba(0,0,0,0.28)] sm:h-11 sm:w-11 ${
        rolling ? 'animate-dice-tumble' : ''
      }`}
    >
      <svg viewBox="0 0 100 100" className="h-full w-full">
        {pips.map(([cx, cy], i) => (
          <circle
            key={i}
            cx={cx}
            cy={cy}
            r={value === 1 ? 11.5 : 8.5}
            fill={value === 1 ? '#B91C1C' : '#18181B'}
          />
        ))}
      </svg>
    </div>
  );
}
