import { useEffect, useRef } from 'react';

interface CitizenPulseCanvasProps {
  mentalHealth: number; // 0..100
  hope: number; // 0..100
  shockNonce: number;
  lastKind: 'reform' | 'palliative' | 'playbook' | null;
}

interface CitizenDot {
  x: number;
  y: number;
  baseX: number;
  baseY: number;
  phase: number;
}

/**
 * Luxury dark-emerald Aso Rock Situation Room Glass embedded inside the classic Monopoly board center.
 * Renders a stylized Nigeria silhouette + 200 living citizen minds reacting in real time!
 */
export function CitizenPulseCanvas({
  mentalHealth,
  hope,
  shockNonce,
  lastKind,
}: CitizenPulseCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const stateRef = useRef({ mentalHealth, hope, ripple: 0, lastKind });

  useEffect(() => {
    stateRef.current.mentalHealth = mentalHealth;
    stateRef.current.hope = hope;
    stateRef.current.lastKind = lastKind;
    if (shockNonce > 0) {
      stateRef.current.ripple = 1;
    }
  }, [mentalHealth, hope, shockNonce, lastKind]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const W = 380;
    const H = 185;
    canvas.width = W;
    canvas.height = H;

    // 6 Nigerian geopolitical cluster centers matching Nigeria's real map proportions
    const zones = [
      { cx: W * 0.25, cy: H * 0.65, label: 'SW' },
      { cx: W * 0.49, cy: H * 0.47, label: 'NC' },
      { cx: W * 0.35, cy: H * 0.25, label: 'NW' },
      { cx: W * 0.72, cy: H * 0.26, label: 'NE' },
      { cx: W * 0.59, cy: H * 0.68, label: 'SE' },
      { cx: W * 0.44, cy: H * 0.79, label: 'SS' },
    ];

    const dots: CitizenDot[] = Array.from({ length: 200 }, (_, i) => {
      const z = i % 6;
      const angle = (i * 2.39996) % (Math.PI * 2);
      const r = 6 + Math.sqrt((i % 34) / 34) * 32;
      const bx = zones[z].cx + Math.cos(angle) * r;
      const by = zones[z].cy + Math.sin(angle) * r * 0.72;
      return {
        x: bx,
        y: by,
        baseX: bx,
        baseY: by,
        phase: Math.random() * Math.PI * 2,
      };
    });

    // Stylized Nigeria border outline path inside canvas
    const nigeriaPoly: [number, number][] = [
      [W * 0.21, H * 0.23],
      [W * 0.36, H * 0.12],
      [W * 0.56, H * 0.14],
      [W * 0.81, H * 0.15],
      [W * 0.86, H * 0.29],
      [W * 0.76, H * 0.47],
      [W * 0.66, H * 0.78],
      [W * 0.53, H * 0.89],
      [W * 0.39, H * 0.88],
      [W * 0.26, H * 0.76],
      [W * 0.17, H * 0.64],
      [W * 0.16, H * 0.41],
    ];

    let rafId = 0;
    let t = 0;

    const render = () => {
      t += 0.024;
      const { mentalHealth: mh, hope: hp, lastKind: lk } = stateRef.current;

      // Deep emerald brass-trimmed war room glass
      const bg = ctx.createRadialGradient(W / 2, H / 2, 10, W / 2, H / 2, W * 0.62);
      bg.addColorStop(0, '#0E2D22');
      bg.addColorStop(1, '#05130E');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, W, H);

      // Draw stylized Nigeria Map Silhouette
      ctx.save();
      ctx.beginPath();
      nigeriaPoly.forEach(([px, py], idx) => {
        if (idx === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      });
      ctx.closePath();
      ctx.fillStyle = 'rgba(16, 185, 129, 0.08)';
      ctx.fill();
      ctx.strokeStyle = 'rgba(184, 146, 74, 0.45)';
      ctx.lineWidth = 1.5;
      ctx.stroke();
      ctx.restore();

      // Subtle zone labels
      ctx.fillStyle = 'rgba(255, 255, 255, 0.18)';
      ctx.font = '700 9px Oswald, sans-serif';
      ctx.textAlign = 'center';
      zones.forEach((z) => ctx.fillText(z.label, z.cx, z.cy + 3));

      // Shockwave ripple on every stamped presidential move
      if (stateRef.current.ripple > 0.02) {
        const prog = 1 - stateRef.current.ripple;
        const color =
          lk === 'reform'
            ? `rgba(16, 185, 129, ${stateRef.current.ripple * 0.8})`
            : lk === 'playbook'
              ? `rgba(239, 68, 68, ${stateRef.current.ripple * 0.85})`
              : `rgba(245, 158, 11, ${stateRef.current.ripple * 0.75})`;
        ctx.strokeStyle = color;
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.arc(W / 2, H / 2, 10 + prog * 155, 0, Math.PI * 2);
        ctx.stroke();
        stateRef.current.ripple *= 0.93;
      }

      const hopefulCount = Math.round(200 * Math.max(0.05, Math.min(0.92, (mh * 0.55 + hp * 0.45) / 100)));
      const burnedOutCount = Math.round(200 * Math.max(0, (100 - mh) / 165));
      const angryCount = Math.round(200 * Math.max(0, (100 - hp) / 210));

      for (let i = 0; i < dots.length; i++) {
        const d = dots[i];
        let color = '#10B981';
        let jitter = 0.22;

        if (i >= 200 - burnedOutCount) {
          color = '#64748B'; // Mentally Numb
          jitter = 0.04;
        } else if (i >= 200 - burnedOutCount - angryCount) {
          color = '#F43F5E'; // Angry & Divided
          jitter = 1.5;
        } else if (i >= hopefulCount) {
          color = '#F59E0B'; // Anxious
          jitter = 0.82;
        }

        d.x += (d.baseX - d.x) * 0.04 + Math.cos(t * 2 + d.phase) * jitter;
        d.y += (d.baseY - d.y) * 0.04 + Math.sin(t * 2.3 + d.phase) * jitter;

        ctx.fillStyle = color;
        ctx.beginPath();
        ctx.arc(d.x, d.y, color === '#F43F5E' ? 2.7 : 2.2, 0, Math.PI * 2);
        ctx.fill();
      }

      rafId = requestAnimationFrame(render);
    };

    rafId = requestAnimationFrame(render);
    return () => cancelAnimationFrame(rafId);
  }, []);

  const hopefulPct = Math.round(Math.max(5, Math.min(92, mentalHealth * 0.55 + hope * 0.45)));
  const burnedPct = Math.round(Math.max(0, (100 - mentalHealth) / 1.65));
  const angryPct = Math.round(Math.max(0, (100 - hope) / 2.1));
  const anxiousPct = Math.max(0, 100 - hopefulPct - burnedPct - angryPct);

  return (
    <div className="relative flex min-h-0 w-full flex-col overflow-hidden rounded-lg border-2 border-[#B8924A]/60 bg-[#05130E] shadow-inner sm:flex-1 sm:rounded-xl">
      <div className="relative min-h-[96px] w-full flex-1">
        <canvas ref={canvasRef} className="block h-[96px] w-full sm:h-full" />
      </div>
      <div className="flex shrink-0 flex-wrap items-center justify-between gap-x-1.5 gap-y-0.5 border-t border-[#B8924A]/30 bg-[#071B14] px-2 py-1 text-[8px] font-bold tracking-wide sm:px-2.5 sm:text-[10px]">
        <span className="text-emerald-400">● {hopefulPct}%</span>
        <span className="text-amber-400">● {anxiousPct}%</span>
        <span className="text-rose-400">● {angryPct}%</span>
        <span className="text-slate-400">● {burnedPct}%</span>
      </div>
    </div>
  );
}
