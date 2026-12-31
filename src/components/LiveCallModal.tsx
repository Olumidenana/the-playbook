import { useEffect, useState } from 'react';
import { Phone, PhoneOff, Volume2 } from 'lucide-react';
import { TileChoice } from '../data/boardData';
import {
  playCountdownTick,
  speakCallerLine,
  startPhoneRing,
  stopPhoneRing,
  stopSpeech,
} from '../engine/voiceEngine';

export interface LiveCallEvent {
  id: string;
  callerName: string;
  callerSub: string;
  voiceProfile: 'mummy' | 'senator' | 'spindoctor';
  spokenLine: string;
  accentBg: string;
  choices: [TileChoice, TileChoice];
}

interface LiveCallModalProps {
  call: LiveCallEvent;
  onResolve: (choice: TileChoice) => void;
}

export function LiveCallModal({ call, onResolve }: LiveCallModalProps) {
  const [answered, setAnswered] = useState(false);
  const [speaking, setSpeaking] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState(14);

  // Start ringing immediately when incoming call pops up!
  useEffect(() => {
    startPhoneRing();
    return () => {
      stopPhoneRing();
      stopSpeech();
    };
  }, [call.id]);

  // 14-second live adrenaline countdown once answered!
  useEffect(() => {
    if (!answered) return;
    const timer = window.setInterval(() => {
      setSecondsLeft((s) => {
        if (s <= 1) {
          window.clearInterval(timer);
          stopSpeech();
          // Time ran out -> default to the second (tougher/hesitation) choice!
          onResolve(call.choices[1]);
          return 0;
        }
        if (s <= 5) playCountdownTick();
        return s - 1;
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [answered, call, onResolve]);

  const handleAnswer = () => {
    stopPhoneRing();
    setAnswered(true);
    setSpeaking(true);
    speakCallerLine(call.spokenLine, call.voiceProfile, () => setSpeaking(false));
  };

  const handlePick = (ch: TileChoice) => {
    stopPhoneRing();
    stopSpeech();
    onResolve(ch);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4 backdrop-blur-md">
      <div className="w-full max-w-sm overflow-hidden rounded-[2rem] border-4 border-slate-800 bg-gradient-to-b from-[#0E1E19] to-[#050C0A] text-white shadow-2xl">
        {/* Top Phone Notch & Status */}
        <div className={`${call.accentBg} px-5 py-4 text-center`}>
          <div className="text-[10px] font-bold tracking-[0.22em] uppercase opacity-90">
            {answered ? 'LIVE CALL · AUDIO ON' : 'INCOMING PRIVATE CALL'}
          </div>
          <div className="font-monopoly mt-1 text-2xl font-bold tracking-wide uppercase">
            {call.callerName}
          </div>
          <div className="text-xs opacity-90">{call.callerSub}</div>
        </div>

        <div className="p-5">
          {!answered ? (
            <div className="py-5 text-center">
              <div className="mx-auto flex h-20 w-20 animate-pulse items-center justify-center rounded-full bg-emerald-500/20 ring-4 ring-emerald-400/40">
                <Phone className="h-9 w-9 text-emerald-400" />
              </div>
              <p className="mt-4 text-xs text-slate-300">
                Tap <strong>Answer</strong> to hear them speak live!
              </p>
              <div className="mt-6 flex items-center justify-center gap-4">
                <button
                  onClick={() => handlePick(call.choices[1])}
                  className="flex cursor-pointer items-center gap-1.5 rounded-full bg-rose-600 px-5 py-3 text-xs font-black tracking-wide uppercase hover:bg-rose-500"
                >
                  <PhoneOff className="h-4 w-4" /> Ignore
                </button>
                <button
                  onClick={handleAnswer}
                  className="flex cursor-pointer items-center gap-1.5 rounded-full bg-emerald-500 px-6 py-3 text-xs font-black tracking-wide text-black uppercase shadow-lg shadow-emerald-500/30 hover:bg-emerald-400"
                >
                  <Phone className="h-4 w-4" /> Answer
                </button>
              </div>
            </div>
          ) : (
            <div>
              {/* Live Countdown Bar */}
              <div className="mb-3 flex items-center justify-between text-[11px] font-bold">
                <span className="flex items-center gap-1 text-emerald-400">
                  <Volume2 className={`h-4 w-4 ${speaking ? 'animate-pulse' : ''}`} />
                  {speaking ? 'Speaking live...' : 'Waiting for your answer'}
                </span>
                <span className={`font-monopoly text-sm ${secondsLeft <= 5 ? 'text-rose-400' : 'text-amber-300'}`}>
                  00:{secondsLeft.toString().padStart(2, '0')}
                </span>
              </div>
              <div className="mb-4 h-1.5 w-full overflow-hidden rounded-full bg-white/10">
                <div
                  style={{ width: `${(secondsLeft / 14) * 100}%` }}
                  className={`h-full transition-all duration-1000 ${
                    secondsLeft <= 5 ? 'bg-rose-500' : 'bg-emerald-400'
                  }`}
                />
              </div>

              {/* Live Spoken Transcript Bubble */}
              <div className="rounded-2xl border border-white/15 bg-white/5 p-3.5 text-sm leading-relaxed italic text-slate-100">
                “{call.spokenLine}”
              </div>

              {/* 2 Fast Blind Live Responses (no green/red spoilers!) */}
              <div className="mt-4 flex flex-col gap-2.5">
                {call.choices.map((ch, idx) => (
                  <button
                    key={ch.label}
                    onClick={() => handlePick(ch)}
                    className="cursor-pointer rounded-xl border-2 border-white/20 bg-white/10 p-3 text-left transition hover:border-[#F5DE9E] hover:bg-white/15 active:scale-[0.98]"
                  >
                    <div className="font-monopoly text-sm font-bold tracking-wide text-white uppercase">
                      {idx === 0 ? 'A. ' : 'B. '}
                      {ch.label}
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
