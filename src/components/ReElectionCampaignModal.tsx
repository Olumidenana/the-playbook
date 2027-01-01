import { useState } from 'react';
import { Award, CheckCircle2, Vote, XCircle } from 'lucide-react';
import { IdealNigeriaTargets, computeIdealNigeriaProgress } from '../data/boardData';

interface ReElectionCampaignModalProps {
  playerName: string;
  targets: IdealNigeriaTargets;
  fuelPrice: number;
  ricePrice: number;
  dollarRate: number;
  powerMw: number;
  security: number;
  mentalHealth: number;
  hope: number;
  cabalGrip: number;
  treasury: number;
  onStartTerm2: (strategy: 'record' | 'palliative' | 'playbook') => void;
  onFinishGame: (electionStatus: string, strategy: 'record' | 'palliative' | 'playbook') => void;
}

const ZONES = ['South-West', 'North-Central', 'North-West', 'North-East', 'South-East', 'South-South'];

export function ReElectionCampaignModal({
  playerName,
  targets,
  fuelPrice,
  ricePrice,
  powerMw,
  security,
  mentalHealth,
  hope,
  cabalGrip,
  treasury,
  onStartTerm2,
  onFinishGame,
}: ReElectionCampaignModalProps) {
  const [picked, setPicked] = useState<'record' | 'palliative' | 'playbook' | null>(null);
  const [voteShare, setVoteShare] = useState<number | null>(null);
  const [zoneVotes, setZoneVotes] = useState<number[]>([]);

  const { overallPct, metCount } = computeIdealNigeriaProgress(targets, {
    fuel: fuelPrice,
    rice: ricePrice,
    powerMw,
    security,
  });
  const promiseKept = overallPct >= 75 || metCount >= 3;

  const runCampaign = (strategy: 'record' | 'palliative' | 'playbook') => {
    setPicked(strategy);
    // Compute authentic Nigerian election vote share based on Promise Receipts + Strategy + Hope + Cabal Machinery
    let base = hope * 0.42 + mentalHealth * 0.25 + (promiseKept ? 18 : -10);
    if (strategy === 'record') {
      base += promiseKept ? 14 : -8;
    } else if (strategy === 'palliative') {
      base += treasury >= 12 ? 9 : 2;
    } else {
      // Full Re-Election Playbook uses Cabal machinery to swing votes even when unpopular!
      base += cabalGrip * 0.28;
    }

    const finalPct = Math.max(19, Math.min(82, Math.round(base)));
    const breakdown = ZONES.map((_, i) =>
      Math.max(12, Math.min(90, finalPct + ((i % 2 === 0 ? 1 : -1) * (4 + (i * 3) % 9))))
    );
    setZoneVotes(breakdown);
    setVoteShare(finalPct);
  };

  const wonElection = voteShare !== null && voteShare >= 50;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4 backdrop-blur-md">
      <div className="max-h-[92vh] w-full max-w-lg overflow-y-auto rounded-2xl border-[3px] border-[#B8924A] bg-[#FAFBF7] text-[#13201A] shadow-2xl">
        <div className="border-b-[3px] border-[#1A2921] bg-[#0B291E] px-5 py-4 text-center text-white">
          <div className="font-monopoly inline-flex items-center gap-1.5 text-[10px] font-bold tracking-[0.22em] text-[#F3D792] uppercase">
            <Vote className="h-3.5 w-3.5" /> END OF TERM 1 (4 YEARS COMPLETE)
          </div>
          <h2 className="font-monopoly mt-1 text-2xl font-bold tracking-wide uppercase">
            RE-ELECTION CAMPAIGN NIGHT
          </h2>
          <p className="mt-0.5 text-xs text-emerald-200">
            Nigerians are holding up your Day-1 Promise receipts, Pres. {playerName}.
          </p>
        </div>

        <div className="p-5">
          {/* DAY-1 PROMISE RECEIPTS BILLBOARD */}
          <div
            className={`rounded-xl border-2 p-3.5 ${
              promiseKept ? 'border-emerald-600 bg-emerald-50' : 'border-rose-600 bg-rose-50'
            }`}
          >
            <div className="flex items-center justify-between gap-2">
              <span className="font-monopoly text-xs font-bold tracking-wider uppercase text-[#111D18]">
                YOUR IDEAL NIGERIA: {overallPct}% REACHED ({metCount}/4 GOALS HIT)
              </span>
              <span
                className={`inline-flex items-center gap-1 rounded px-2 py-0.5 font-monopoly text-[10px] font-bold uppercase ${
                  promiseKept ? 'bg-emerald-700 text-white' : 'bg-rose-700 text-white'
                }`}
              >
                {promiseKept ? <CheckCircle2 className="h-3 w-3" /> : <XCircle className="h-3 w-3" />}
                {promiseKept ? 'PROMISE KEPT' : 'FELL SHORT'}
              </span>
            </div>
            <div className="mt-2 grid grid-cols-2 gap-1.5 text-[11px] font-semibold text-[#2E4037]">
              <div>⛽ Fuel: <strong>₦{fuelPrice}</strong> (Goal ₦{targets.fuel})</div>
              <div>🍚 Rice: <strong>₦{(ricePrice / 1000).toFixed(0)}k</strong> (Goal ₦{(targets.rice / 1000).toFixed(0)}k)</div>
              <div>⚡ Power: <strong>{powerMw}MW</strong> (Goal {targets.powerMw}MW)</div>
              <div>🛡️ Security: <strong>{security}%</strong> (Goal {targets.security}%)</div>
            </div>
          </div>

          {!picked ? (
            <div className="mt-4">
              <div className="font-monopoly text-xs font-bold tracking-wider text-[#34463D] uppercase">
                Pick Your Final Campaign Move To Win Term 2:
              </div>
              <div className="mt-2.5 flex flex-col gap-2.5">
                <button
                  onClick={() => runCampaign('record')}
                  className="cursor-pointer rounded-xl border-2 border-[#1D2E25]/35 bg-white p-3 text-left transition hover:border-[#0B291E] hover:bg-[#ECF3E8]"
                >
                  <div className="font-monopoly text-sm font-bold uppercase text-[#111D18]">
                    A. Campaign Strictly on Your Real Record & Live Town Halls
                  </div>
                  <p className="mt-0.5 text-xs text-[#3A4D44]">
                    Face voters directly with your Year-4 numbers and ask for a clean mandate.
                  </p>
                </button>
                <button
                  onClick={() => runCampaign('palliative')}
                  className="cursor-pointer rounded-xl border-2 border-[#1D2E25]/35 bg-white p-3 text-left transition hover:border-[#0B291E] hover:bg-[#ECF3E8]"
                >
                  <div className="font-monopoly text-sm font-bold uppercase text-[#111D18]">
                    B. Launch Nationwide Mega-Rallies, Jingles & ₦15T Palliatives
                  </div>
                  <p className="mt-0.5 text-xs text-[#3A4D44]">
                    Flood stadiums with branded bags, celebrity concerts, and urgent alerts 72 hours before voting.
                  </p>
                </button>
                <button
                  onClick={() => runCampaign('playbook')}
                  className="cursor-pointer rounded-xl border-2 border-[#1D2E25]/35 bg-white p-3 text-left transition hover:border-[#0B291E] hover:bg-[#ECF3E8]"
                >
                  <div className="font-monopoly text-sm font-bold uppercase text-[#111D18]">
                    C. Activate Governors, Senate Machinery & Voter Fatigue
                  </div>
                  <p className="mt-0.5 text-xs text-[#3A4D44]">
                    Lean on political godfathers and media spin to lock down key states at any cost.
                  </p>
                </button>
              </div>
            </div>
          ) : (
            <div className="mt-4">
              {/* LIVE 6-ZONE ELECTION RESULTS */}
              <div
                className={`rounded-xl border-2 p-4 text-center ${
                  wonElection ? 'border-emerald-700 bg-[#0B291E] text-white' : 'border-rose-700 bg-rose-950 text-white'
                }`}
              >
                <div className="font-monopoly text-xs tracking-widest text-[#F3D792] uppercase">
                  INEC NATIONAL COLLATION RESULT
                </div>
                <div className="font-monopoly mt-1 text-3xl font-black tracking-wide">
                  {wonElection ? '🏆 RE-ELECTED FOR TERM 2!' : '🗳️ VOTED OUT BY NIGERIANS!'}
                </div>
                <div className="mt-1 text-sm font-bold text-emerald-300">
                  Final Vote Share: {voteShare}% {wonElection ? '(Won Majority)' : '(Needed 50% to Win)'}
                </div>

                <div className="mt-3 grid grid-cols-2 gap-1.5 text-left text-[10px]">
                  {ZONES.map((z, idx) => (
                    <div key={z} className="rounded bg-black/35 px-2 py-1">
                      <div className="flex justify-between font-bold">
                        <span>{z}</span>
                        <span>{zoneVotes[idx]}%</span>
                      </div>
                      <div className="mt-0.5 h-1 w-full overflow-hidden rounded-full bg-white/15">
                        <div
                          style={{ width: `${zoneVotes[idx]}%` }}
                          className={`h-full ${zoneVotes[idx] >= 50 ? 'bg-emerald-400' : 'bg-rose-400'}`}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="mt-4 flex flex-col gap-2">
                {wonElection && (
                  <button
                    onClick={() => onStartTerm2(picked)}
                    className="font-monopoly flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-xl border-2 border-[#B8924A] bg-[#F3D792] py-3 text-sm font-bold tracking-wider text-[#111D18] uppercase hover:brightness-105"
                  >
                    <Award className="h-4 w-4" /> SERVE TERM 2 (YEARS 5–8) →
                  </button>
                )}
                <button
                  onClick={() =>
                    onFinishGame(
                      wonElection
                        ? `RE-ELECTED (${voteShare}%) · ${promiseKept ? 'PROMISE KEPT' : 'PROMISE BROKEN'}`
                        : `VOTED OUT (${voteShare}%) · ${promiseKept ? 'PROMISE KEPT' : 'PROMISE BROKEN'}`,
                      picked
                    )
                  }
                  className="font-monopoly w-full cursor-pointer rounded-xl border-2 border-[#0D2118] bg-[#0B291E] py-3 text-sm font-bold tracking-wider text-[#F3D792] uppercase hover:bg-[#133C2C]"
                >
                  {wonElection ? 'RETIRE NOW & VIEW FINAL SCORECARD' : 'ACCEPT DEFEAT & VIEW SCORECARD →'}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
