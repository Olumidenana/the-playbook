import { useState } from 'react';
import { Sliders } from 'lucide-react';
import { playStamp } from '../engine/sound';

interface AnnualBudgetModalProps {
  yearLabel: string;
  onLockBudget: (alloc: { food: number; power: number; security: number; senate: number }) => void;
}

export function AnnualBudgetModal({ yearLabel, onLockBudget }: AnnualBudgetModalProps) {
  const [food, setFood] = useState(25);
  const [power, setPower] = useState(25);
  const [security, setSecurity] = useState(25);
  const [senate, setSenate] = useState(25);

  const total = food + power + security + senate;
  const remaining = 100 - total;

  const updateSlider = (
    setter: (v: number) => void,
    currentVal: number,
    nextVal: number
  ) => {
    const maxAllowed = currentVal + remaining;
    setter(Math.max(0, Math.min(maxAllowed, nextVal)));
  };

  const handleLock = () => {
    playStamp('reform');
    onLockBudget({ food, power, security, senate });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4 backdrop-blur-md">
      <div className="w-full max-w-md overflow-hidden rounded-2xl border-[3px] border-[#B8924A] bg-[#FAFBF7] text-[#13201A] shadow-2xl">
        <div className="border-b-[3px] border-[#1A2921] bg-[#0B291E] px-5 py-3.5 text-center text-white">
          <div className="font-monopoly inline-flex items-center gap-1.5 text-[10px] font-bold tracking-[0.2em] text-[#F3D792] uppercase">
            <Sliders className="h-3.5 w-3.5" /> {yearLabel} NATIONAL BUDGET
          </div>
          <h2 className="font-monopoly mt-0.5 text-2xl font-bold tracking-wide uppercase">
            SPLIT ₦100 TRILLION
          </h2>
          <p className="mt-0.5 text-xs text-emerald-200">
            You can’t fund everything — whatever you starve will bite back!
          </p>
        </div>

        <div className="p-5">
          <div className="mb-3 flex items-center justify-between rounded-xl border border-[#1D2E25]/20 bg-[#ECF3E8] px-3 py-2 text-xs font-extrabold">
            <span>UNALLOCATED FUNDS</span>
            <span className={`font-monopoly text-base ${remaining === 0 ? 'text-emerald-800' : 'text-amber-800'}`}>
              ₦{remaining}T LEFT
            </span>
          </div>

          <div className="space-y-3">
            {[
              { label: '🍚 Food & Fuel Relief', val: food, set: setFood, color: 'accent-amber-600' },
              { label: '⚡ Power Grid & Solar', val: power, set: setPower, color: 'accent-sky-600' },
              { label: '🛡️ National Security', val: security, set: setSecurity, color: 'accent-emerald-600' },
              { label: '🏛️ States & Senate', val: senate, set: setSenate, color: 'accent-rose-600' },
            ].map((row) => (
              <div key={row.label}>
                <div className="mb-1 flex justify-between text-xs font-bold">
                  <span>{row.label}</span>
                  <span className="font-monopoly text-sm text-[#0B291E]">₦{row.val}T</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={60}
                  step={5}
                  value={row.val}
                  onChange={(e) => updateSlider(row.set, row.val, Number(e.target.value))}
                  className={`h-2 w-full cursor-pointer rounded-lg bg-slate-200 ${row.color}`}
                />
              </div>
            ))}
          </div>

          <button
            onClick={handleLock}
            className="font-monopoly mt-5 w-full cursor-pointer rounded-xl border-2 border-[#0D2118] bg-[#0B291E] py-3 text-sm font-bold tracking-[0.14em] text-[#F3D792] uppercase hover:bg-[#133C2C]"
          >
            LOCK IN {yearLabel} BUDGET →
          </button>
        </div>
      </div>
    </div>
  );
}
