import { FormEvent, useEffect, useState } from 'react';
import { Award, MessageSquare, Send, ShieldCheck, ThumbsDown, ThumbsUp, X } from 'lucide-react';
import {
  PlayerRecordSummary,
  TownhallMessage,
  TownhallStance,
  fetchTownhallMessages,
  postTownhallMessage,
  voteTownhallMessage,
} from '../engine/telemetry';

interface TownhallChatDrawerProps {
  defaultAuthorName: string;
}

const STANCES: { id: TownhallStance; label: string; badgeClass: string }[] = [
  { id: 'general', label: '💬 View', badgeClass: 'bg-slate-200 text-slate-800' },
  { id: 'reform', label: '⚡ Reform', badgeClass: 'bg-emerald-100 text-emerald-900' },
  { id: 'reality', label: '💡 Reality', badgeClass: 'bg-amber-100 text-amber-900' },
  { id: 'humor', label: '😂 Banter', badgeClass: 'bg-sky-100 text-sky-900' },
];

function formatRelativeTime(iso: string): string {
  const diffSec = Math.max(0, Math.floor((Date.now() - new Date(iso).getTime()) / 1000));
  if (diffSec < 45) return 'just now';
  if (diffSec < 3600) return `${Math.floor(diffSec / 60)}m ago`;
  if (diffSec < 86400) return `${Math.floor(diffSec / 3600)}h ago`;
  return `${Math.floor(diffSec / 86400)}d ago`;
}

function gradeBadgeColor(grade: string | null): string {
  if (!grade) return 'bg-slate-200 text-slate-700';
  if (grade === 'S' || grade === 'A') return 'bg-emerald-700 text-[#F3D792]';
  if (grade.startsWith('B') || grade.startsWith('C')) return 'bg-amber-600 text-white';
  return 'bg-rose-700 text-white';
}

export function TownhallChatDrawer({ defaultAuthorName }: TownhallChatDrawerProps) {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<TownhallMessage[]>([]);
  const [myRecord, setMyRecord] = useState<PlayerRecordSummary | null>(null);
  const [myTag, setMyTag] = useState<string | null>(null);
  const [onlineNow, setOnlineNow] = useState<number>(1);
  const [expandedProfileId, setExpandedProfileId] = useState<number | null>(null);
  const [loading, setLoading] = useState(false);
  const [authorName, setAuthorName] = useState(defaultAuthorName || 'Citizen');
  const [draft, setDraft] = useState('');
  const [stance, setStance] = useState<TownhallStance>('general');
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (defaultAuthorName && defaultAuthorName !== 'Your Name') {
      setAuthorName(defaultAuthorName);
    }
  }, [defaultAuthorName]);

  const loadFeed = async () => {
    const feed = await fetchTownhallMessages();
    setMessages(feed.messages);
    setMyRecord(feed.myRecord);
    setMyTag(feed.myTag);
    setOnlineNow(feed.onlineNow);
  };

  useEffect(() => {
    void loadFeed();
  }, []);

  useEffect(() => {
    if (!open) return;
    setLoading(messages.length === 0);
    void loadFeed().then(() => setLoading(false));
    const timer = window.setInterval(() => {
      void loadFeed();
    }, 7000);
    return () => window.clearInterval(timer);
  }, [open]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    const trimmed = draft.trim();
    if (trimmed.length < 2) {
      setError('Type a short view first.');
      return;
    }
    setSending(true);
    const res = await postTownhallMessage(authorName.trim() || 'Citizen', trimmed, stance);
    setSending(false);
    if (!res.ok) {
      setError(res.error || 'Could not send message.');
      return;
    }
    setDraft('');
    if (res.message) {
      setMessages((prev) => [{ ...res.message!, record: myRecord }, ...prev.slice(0, 39)]);
    } else {
      void loadFeed();
    }
  };

  const handleVote = async (msgId: number, vote: 'agree' | 'disagree') => {
    const result = await voteTownhallMessage(msgId, vote);
    if (!result) return;
    setMessages((prev) =>
      prev.map((m) =>
        m.id === msgId
          ? {
              ...m,
              agreeCount: result.agreeCount,
              disagreeCount: result.disagreeCount,
              myVote: result.myVote,
            }
          : m
      )
    );
  };

  const getStanceMeta = (id: TownhallStance) => STANCES.find((s) => s.id === id) ?? STANCES[0];

  return (
    <>
      {!open && (
        <button
          onClick={() => setOpen(true)}
          className="fixed bottom-4 right-4 z-40 flex cursor-pointer items-center gap-2 rounded-full border-2 border-[#E6C57A] bg-[#0B291E] px-4 py-2.5 text-xs font-black tracking-wide text-[#F3D792] shadow-[0_8px_24px_rgba(0,0,0,0.45)] transition hover:scale-105 hover:bg-[#123D2D]"
          title="Open Live Nigerian Townhall Chat"
        >
          <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-400" />
          <MessageSquare className="h-4 w-4" />
          <span className="font-monopoly uppercase">Townhall</span>
          <span className="rounded-full bg-emerald-500/25 px-1.5 py-0.5 text-[9.5px] font-bold text-emerald-200">
            {onlineNow} online
          </span>
          {messages.length > 0 && (
            <span className="rounded-full bg-[#F3D792] px-1.5 py-0.5 text-[10px] font-black text-[#0B291E]">
              {messages.length}
            </span>
          )}
        </button>
      )}

      {open && (
        <div className="fixed inset-0 z-50 flex items-end justify-end bg-black/50 backdrop-blur-[2px] sm:items-stretch">
          <div className="flex h-[84vh] w-full flex-col overflow-hidden rounded-t-2xl border-t-[3px] border-[#B8924A] bg-[#FAFBF7] text-[#13201A] shadow-2xl sm:h-full sm:max-w-md sm:rounded-none sm:border-l-[3px] sm:border-t-0">
            {/* Header */}
            <div className="flex items-center justify-between border-b-2 border-[#1D2E25] bg-[#0B291E] px-4 py-3 text-white">
              <div>
                <div className="font-monopoly flex flex-wrap items-center gap-1.5 text-sm font-bold tracking-wider text-[#F3D792] uppercase">
                  <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-400" />
                  <span>Live Townhall</span>
                  <span className="rounded-full border border-emerald-400/40 bg-emerald-500/20 px-2 py-0.5 text-[10px] font-bold text-emerald-300">
                    {onlineNow} Online Now
                  </span>
                </div>
                <p className="text-[10px] text-emerald-200">
                  Tap any citizen’s badge to see what they actually did for Nigeria!
                </p>
              </div>
              <button
                onClick={() => setOpen(false)}
                className="cursor-pointer rounded-lg border border-white/20 p-1.5 text-slate-200 hover:bg-white/10"
                title="Close chat"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Message Feed */}
            <div className="flex-1 space-y-2.5 overflow-y-auto p-3.5">
              {loading ? (
                <div className="py-10 text-center text-xs font-semibold text-[#5A6D64]">
                  Loading live Townhall views...
                </div>
              ) : messages.length === 0 ? (
                <div className="rounded-xl border border-dashed border-[#1D2E25]/30 bg-white/80 p-5 text-center text-xs text-[#4B5E54]">
                  No messages yet. Be the first citizen to drop your take — and back it up with your Presidential Record!
                </div>
              ) : (
                messages.map((m) => {
                  const meta = getStanceMeta(m.stance);
                  const isExpanded = expandedProfileId === m.id;
                  return (
                    <div
                      key={m.id}
                      className="rounded-xl border border-[#1D2E25]/20 bg-white p-3 shadow-sm"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-1.5">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="font-monopoly text-xs font-bold uppercase text-[#0B291E]">
                            {m.authorName}
                          </span>
                          {m.citizenTag && (
                            <span
                              className={`rounded px-1 py-0.5 font-mono text-[9px] font-bold ${
                                myTag && m.citizenTag === myTag
                                  ? 'bg-emerald-100 text-emerald-900'
                                  : 'bg-slate-100 text-slate-600'
                              }`}
                              title="Unique un-spoofable Citizen ID for this player"
                            >
                              {m.citizenTag}
                              {myTag && m.citizenTag === myTag ? ' · You' : ''}
                            </span>
                          )}
                          {/* Clickable Presidential Receipt Badge! */}
                          <button
                            type="button"
                            onClick={() => setExpandedProfileId(isExpanded ? null : m.id)}
                            className={`inline-flex cursor-pointer items-center gap-1 rounded px-1.5 py-0.5 font-monopoly text-[9px] font-bold uppercase transition hover:brightness-95 ${
                              m.record
                                ? gradeBadgeColor(m.record.grade)
                                : 'border border-amber-400 bg-amber-50 text-amber-900'
                            }`}
                            title="Tap to inspect this player's Presidential track record"
                          >
                            {m.record ? (
                              <>
                                <Award className="h-2.5 w-2.5" />
                                Grade {m.record.grade || '—'} · View Record
                              </>
                            ) : (
                              <>No Term Yet</>
                            )}
                          </button>
                          <span className={`rounded px-1.5 py-0.5 text-[9px] font-bold ${meta.badgeClass}`}>
                            {meta.label}
                          </span>
                        </div>
                        <span className="text-[9.5px] font-semibold text-[#6B7E75]">
                          {formatRelativeTime(m.createdAt)}
                        </span>
                      </div>

                      {/* Expandable Presidential Track Record Receipt Card */}
                      {isExpanded && (
                        <div className="mt-2 rounded-lg border border-[#B8924A]/50 bg-[#0B291E] p-2.5 text-[10px] text-white">
                          {m.record ? (
                            <>
                              <div className="flex items-center justify-between">
                                <span className="font-monopoly inline-flex items-center gap-1 font-bold tracking-wider text-[#F3D792] uppercase">
                                  <ShieldCheck className="h-3.5 w-3.5 text-emerald-400" />
                                  {m.record.archetype || 'VERIFIED PRESIDENT'}
                                </span>
                                <span className="text-[9px] text-emerald-300">
                                  {m.record.totalTerms} {m.record.totalTerms === 1 ? 'Term' : 'Terms'} Served
                                </span>
                              </div>
                              <div className="mt-2 grid grid-cols-3 gap-1.5 text-center">
                                <div className="rounded bg-black/35 py-1">
                                  <div className="text-[8px] text-slate-400">FUEL/L</div>
                                  <div className="font-monopoly text-[11px] font-bold text-amber-300">
                                    ₦{m.record.fuelPrice ?? '—'}
                                  </div>
                                </div>
                                <div className="rounded bg-black/35 py-1">
                                  <div className="text-[8px] text-slate-400">RICE</div>
                                  <div className="font-monopoly text-[11px] font-bold text-amber-300">
                                    {m.record.ricePrice ? `₦${(m.record.ricePrice / 1000).toFixed(0)}k` : '—'}
                                  </div>
                                </div>
                                <div className="rounded bg-black/35 py-1">
                                  <div className="text-[8px] text-slate-400">POWER</div>
                                  <div className="font-monopoly text-[11px] font-bold text-sky-300">
                                    {m.record.powerMw ? `${(m.record.powerMw / 1000).toFixed(1)}kMW` : '—'}
                                  </div>
                                </div>
                                <div className="rounded bg-black/35 py-1">
                                  <div className="text-[8px] text-slate-400">SAFETY ↑</div>
                                  <div className="font-monopoly text-[11px] font-bold text-emerald-300">
                                    {m.record.securityPct != null ? `${m.record.securityPct}%` : '—'}
                                  </div>
                                </div>
                                <div className="rounded bg-black/35 py-1">
                                  <div className="text-[8px] text-slate-400">PEACE</div>
                                  <div className="font-monopoly text-[11px] font-bold text-emerald-300">
                                    {m.record.mentalHealth != null ? `${m.record.mentalHealth}%` : '—'}
                                  </div>
                                </div>
                                <div className="rounded bg-black/35 py-1">
                                  <div className="text-[8px] text-slate-400">GOAL HIT</div>
                                  <div className="font-monopoly text-[11px] font-bold text-[#F3D792]">
                                    {m.record.idealPct != null ? `${m.record.idealPct}%` : '—'}
                                  </div>
                                </div>
                              </div>
                            </>
                          ) : (
                            <p className="text-[10.5px] leading-relaxed text-amber-200">
                              <strong>No Workings Yet:</strong> {m.authorName} hasn’t completed a 4-year term in Aso Rock yet. Finish a term to earn a verified Presidential Record badge!
                            </p>
                          )}
                        </div>
                      )}

                      <p className="mt-1.5 text-xs leading-relaxed font-medium text-[#1E2E26] break-words">
                        {m.message}
                      </p>

                      {/* Agree / Disagree Live Voting */}
                      <div className="mt-2 flex items-center gap-2">
                        <button
                          onClick={() => void handleVote(m.id, 'agree')}
                          className={`flex cursor-pointer items-center gap-1 rounded-lg border px-2.5 py-1 text-[10.5px] font-bold transition ${
                            m.myVote === 'agree'
                              ? 'border-emerald-700 bg-emerald-700 text-white'
                              : 'border-[#CBD5CE] bg-[#F6F9F4] text-[#1D352B] hover:border-emerald-600'
                          }`}
                        >
                          <ThumbsUp className="h-3 w-3" /> Agree {m.agreeCount > 0 ? `(${m.agreeCount})` : ''}
                        </button>
                        <button
                          onClick={() => void handleVote(m.id, 'disagree')}
                          className={`flex cursor-pointer items-center gap-1 rounded-lg border px-2.5 py-1 text-[10.5px] font-bold transition ${
                            m.myVote === 'disagree'
                              ? 'border-rose-700 bg-rose-700 text-white'
                              : 'border-[#CBD5CE] bg-[#F6F9F4] text-[#1D352B] hover:border-rose-600'
                          }`}
                        >
                          <ThumbsDown className="h-3 w-3" /> Disagree {m.disagreeCount > 0 ? `(${m.disagreeCount})` : ''}
                        </button>
                      </div>
                    </div>
                  );
                })
              )}
            </div>

            {/* Composer */}
            <form
              onSubmit={(e) => void handleSubmit(e)}
              className="border-t-2 border-[#1D2E25]/20 bg-white p-3"
            >
              {/* Show your own attached Presidential Record badge before you argue! */}
              <div className="mb-2 flex items-center justify-between gap-2 rounded-lg bg-[#F2F6F0] px-2.5 py-1 text-[10px] font-bold text-[#273B31]">
                {myRecord ? (
                  <span className="inline-flex items-center gap-1 text-emerald-900">
                    <ShieldCheck className="h-3.5 w-3.5 text-emerald-700" />
                    Posting as <strong>{myTag || 'You'}</strong> · <strong>Grade {myRecord.grade}</strong> (Rice ₦{myRecord.ricePrice ? `${(myRecord.ricePrice / 1000).toFixed(0)}k` : '—'})
                  </span>
                ) : (
                  <span className="text-amber-800">
                    ID <strong>{myTag || '—'}</strong> · Finish 1 term to unlock your verified record badge!
                  </span>
                )}
              </div>

              <div className="mb-2 flex flex-wrap gap-1">
                {STANCES.map((s) => (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => setStance(s.id)}
                    className={`cursor-pointer rounded-md border px-2 py-0.5 text-[10px] font-bold transition ${
                      stance === s.id
                        ? 'border-[#0B291E] bg-[#0B291E] text-[#F3D792]'
                        : 'border-[#CBD5CE] bg-[#FAFBF7] text-[#34463D] hover:border-[#0B291E]'
                    }`}
                  >
                    {s.label}
                  </button>
                ))}
              </div>
              <div className="mb-2 flex gap-2">
                <input
                  type="text"
                  maxLength={28}
                  value={authorName}
                  onChange={(e) => setAuthorName(e.target.value)}
                  placeholder="Your display name"
                  className="w-36 rounded-lg border border-[#CBD5CE] bg-[#FAFBF7] px-2.5 py-1.5 text-[11px] font-bold text-[#111D18] focus:border-[#0B291E] focus:outline-none"
                />
                <span className="self-center text-[10px] font-semibold text-[#6B7E75]">
                  {240 - draft.length} left
                </span>
              </div>
              <div className="flex gap-2">
                <input
                  type="text"
                  maxLength={240}
                  value={draft}
                  onChange={(e) => setDraft(e.target.value)}
                  placeholder="Drop your take — and back it up with your record..."
                  className="flex-1 rounded-lg border border-[#CBD5CE] bg-[#FAFBF7] px-3 py-2 text-xs font-medium text-[#111D18] focus:border-[#0B291E] focus:outline-none"
                />
                <button
                  type="submit"
                  disabled={sending}
                  className="flex cursor-pointer items-center justify-center rounded-lg bg-[#0B291E] px-3.5 py-2 text-[#F3D792] transition hover:bg-[#144332] disabled:opacity-50"
                  title="Send message"
                >
                  <Send className="h-4 w-4" />
                </button>
              </div>
              {error && <p className="mt-1.5 text-[10.5px] font-bold text-rose-700">{error}</p>}
            </form>
          </div>
        </div>
      )}
    </>
  );
}
