import { useEffect, useState } from 'react';
import { FileWarning, PenLine } from 'lucide-react';
import { playStamp } from '../engine/sound';
import { playCountdownTick } from '../engine/voiceEngine';

interface BudgetLine {
  id: string;
  label: string;
  amount: string;
  isPadding: boolean;
}

const BILL_ROUNDS: { title: string; subtitle: string; lines: BudgetLine[] }[] = [
  {
    title: 'FEDERAL APPROPRIATION BILL (YEAR 2)',
    subtitle: 'Tap every PADDED item with your red pen before signing!',
    lines: [
      { id: 'l1', label: '774 Primary Health Clinics & Drugs', amount: '₦18B', isPadding: false },
      { id: 'l2', label: 'Lawmaker Bulletproof Luxury SUVs', amount: '₦120B', isPadding: true },
      { id: 'l3', label: 'State Solar Mini-Grid Transformers', amount: '₦25B', isPadding: false },
      { id: 'l4', label: 'Aso Rock Cutlery & Tea Upgrade', amount: '₦45B', isPadding: true },
      { id: 'l5', label: 'Frontline Soldier & Police Allowances', amount: '₦22B', isPadding: false },
      { id: 'l6', label: 'Committee To Study Last Committee', amount: '₦32B', isPadding: true },
    ],
  },
  {
    title: 'SUPPLEMENTARY BUDGET (YEAR 3)',
    subtitle: '14 seconds! Slash the hidden padding — keep real projects!',
    lines: [
      { id: 's1', label: 'Federal Highway & Farm Security Drones', amount: '₦19B', isPadding: false },
      { id: 's2', label: 'VIP Foreign Medical Retreat Fund', amount: '₦68B', isPadding: true },
      { id: 's3', label: 'University Lab & ASUU Settlement', amount: '₦28B', isPadding: false },
      { id: 's4', label: '50-Car Presidential Convoy Polish', amount: '₦54B', isPadding: true },
      { id: 's5', label: 'Rural Cold-Storage For Farmers', amount: '₦16B', isPadding: false },
      { id: 's6', label: 'Emergency "Vibes & Hospitality" Vote', amount: '₦41B', isPadding: true },
    ],
  },
];

interface BudgetPaddingModalProps {
  roundIndex: 0 | 1;
  onComplete: (result: {
    treasuryDelta: number;
    hopeDelta: number;
    mentalDelta: number;
    cabalDelta: number;
    headline: string;
  }) => void;
}

export function BudgetPaddingModal({ roundIndex, onComplete }: BudgetPaddingModalProps) {
  const bill = BILL_ROUNDS[roundIndex] ?? BILL_ROUNDS[0];
  const [slashed, setSlashed] = useState<Record<string, boolean>>({});
  const [secondsLeft, setSecondsLeft] = useState(14);
  const [submitted, setSubmitted] = useState(false);

  const toggleSlash = (id: string) => {
    if (submitted) return;
    playStamp('palliative');
    setSlashed((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const handleSign = () => {
    if (submitted) return;
    setSubmitted(true);
    let caughtPadding = 0;
    let missedPadding = 0;
    let cutEssential = 0;

    bill.lines.forEach((line) => {
      const isCut = Boolean(slashed[line.id]);
      if (line.isPadding && isCut) caughtPadding++;
      if (line.isPadding && !isCut) missedPadding++;
      if (!line.isPadding && isCut) cutEssential++;
    });

    if (caughtPadding === 3 && cutEssential === 0) {
      playStamp('reform');
      onComplete({
        treasuryDelta: +12,
        hopeDelta: +11,
        mentalDelta: +9,
        cabalDelta: -10,
        headline: '🔍 EAGLE EYE! You slashed ALL 3 padded budget items — Treasury saved +₦12T!',
      });
    } else if (missedPadding >= 2) {
      playStamp('playbook');
      onComplete({
        treasuryDelta: -10,
        hopeDelta: -9,
        mentalDelta: -8,
        cabalDelta: +8,
        headline: `📱 TWITTER ROAST: You signed ${missedPadding} padded items into law — citizens furious!`,
      });
    } else {
      playStamp('palliative');
      onComplete({
        treasuryDelta: caughtPadding * 3 - cutEssential * 4,
        hopeDelta: caughtPadding * 2 - cutEssential * 4,
        mentalDelta: caughtPadding * 2 - cutEssential * 3,
        cabalDelta: -3,
        headline: `🖊️ Budget signed: caught ${caughtPadding}/3 padded lines${cutEssential > 0 ? ` (accidentally cut ${cutEssential} essential!)` : ''}.`,
      });
    }
  };

  useEffect(() => {
    if (submitted) return;
    const t = window.setInterval(() => {
      setSecondsLeft((s) => {
        if (s <= 1) {
          window.clearInterval(t);
          handleSign();
          return 0;
        }
        if (s <= 5) playCountdownTick();
        return s - 1;
      });
    }, 1000);
    return () => window.clearInterval(t);
  }, [submitted, slashed]);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4 backdrop-blur-md">
      <div className="max-h-[92vh] w-full max-w-md overflow-y-auto rounded-2xl border-[3px] border-[#1A2921] bg-[#FDFBF3] text-[#13201A] shadow-2xl">
        {/* Official Budget Header + Red Timer */}
        <div className="flex items-center justify-between border-b-[3px] border-[#1A2921] bg-[#7F1D1D] px-4 py-3 text-white">
          <div>
            <div className="font-monopoly flex items-center gap-1.5 text-[10px] font-bold tracking-[0.2em] text-amber-300 uppercase">
              <FileWarning className="h-3.5 w-3.5" /> TACTILE AUDIT · SPOT THE PADDING
            </div>
            <div className="font-monopoly text-lg font-bold tracking-wide uppercase">{bill.title}</div>
          </div>
          <div className="rounded-lg border-2 border-amber-300 bg-black/40 px-2.5 py-1 font-monopoly text-xl font-black text-amber-300">
            {secondsLeft}s
          </div>
        </div>

        <div className="p-4">
          <p className="text-xs font-bold text-[#34463D]">{bill.subtitle}</p>

          <div className="mt-3 space-y-2">
            {bill.lines.map((line) => {
              const isCut = Boolean(slashed[line.id]);
              return (
                <button
                  key={line.id}
                  onClick={() => toggleSlash(line.id)}
                  className={`relative flex w-full cursor-pointer items-center justify-between rounded-xl border-2 px-3 py-2.5 text-left transition active:scale-[0.98] ${
                    isCut
                      ? 'border-rose-600 bg-rose-50 text-rose-900'
                      : 'border-[#1D2E25]/25 bg-white text-[#14201A] hover:border-[#0B291E]'
                  }`}
                >
                  <span className={`text-xs font-bold ${isCut ? 'line-through decoration-rose-600 decoration-2 opacity-75' : ''}`}>
                    {line.label}
                  </span>
                  <span className="ml-2 shrink-0 rounded bg-[#0B291E]/10 px-2 py-0.5 font-monopoly text-xs font-bold">
                    {line.amount}
                  </span>
                  {isCut && (
                    <span className="font-monopoly absolute right-14 rotate-[-6deg] rounded border border-rose-600 bg-rose-600 px-1.5 py-0.5 text-[9px] font-black text-white uppercase">
                      SLASHED!
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          <button
            onClick={handleSign}
            className="font-monopoly mt-4 flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl border-2 border-[#0D2118] bg-[#0B291E] py-3 text-sm font-bold tracking-[0.14em] text-[#F3D792] uppercase shadow hover:bg-[#133C2C]"
          >
            <PenLine className="h-4 w-4" /> SIGN &amp; APPROVE BUDGET →
          </button>
        </div>
      </div>
    </div>
  );
}
