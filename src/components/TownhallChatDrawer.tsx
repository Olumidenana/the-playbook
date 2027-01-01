import { FormEvent, useEffect, useState } from 'react';
import { MessageSquare, Send, ThumbsDown, ThumbsUp, X } from 'lucide-react';
import {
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

export function TownhallChatDrawer({ defaultAuthorName }: TownhallChatDrawerProps) {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<TownhallMessage[]>([]);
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

  // Fetch on mount for subtle count badge, then poll every 7s ONLY when drawer is open (saves mobile data!)
  useEffect(() => {
    void fetchTownhallMessages().then(setMessages);
  }, []);

  useEffect(() => {
    if (!open) return;
    setLoading(messages.length === 0);
    void fetchTownhallMessages().then((list) => {
      setMessages(list);
      setLoading(false);
    });
    const timer = window.setInterval(() => {
      void fetchTownhallMessages().then(setMessages);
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
      setMessages((prev) => [res.message!, ...prev.slice(0, 39)]);
    } else {
      void fetchTownhallMessages().then(setMessages);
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
      {/* Floating Live Townhall Chat Trigger */}
      {!open && (
        <button
          onClick={() => setOpen(true)}
          className="fixed bottom-4 right-4 z-40 flex cursor-pointer items-center gap-2 rounded-full border-2 border-[#E6C57A] bg-[#0B291E] px-4 py-2.5 text-xs font-black tracking-wide text-[#F3D792] shadow-[0_8px_24px_rgba(0,0,0,0.45)] transition hover:scale-105 hover:bg-[#123D2D]"
          title="Open Live Nigerian Townhall Chat"
        >
          <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-400" />
          <MessageSquare className="h-4 w-4" />
          <span className="font-monopoly uppercase">Townhall</span>
          {messages.length > 0 && (
            <span className="rounded-full bg-[#F3D792] px-1.5 py-0.5 text-[10px] font-black text-[#0B291E]">
              {messages.length}
            </span>
          )}
        </button>
      )}

      {/* Slide-Up / Side Live Townhall Drawer */}
      {open && (
        <div className="fixed inset-0 z-50 flex items-end justify-end bg-black/50 backdrop-blur-[2px] sm:items-stretch">
          <div className="flex h-[82vh] w-full flex-col overflow-hidden rounded-t-2xl border-t-[3px] border-[#B8924A] bg-[#FAFBF7] text-[#13201A] shadow-2xl sm:h-full sm:max-w-md sm:rounded-none sm:border-l-[3px] sm:border-t-0">
            {/* Header */}
            <div className="flex items-center justify-between border-b-2 border-[#1D2E25] bg-[#0B291E] px-4 py-3 text-white">
              <div>
                <div className="font-monopoly flex items-center gap-1.5 text-sm font-bold tracking-wider text-[#F3D792] uppercase">
                  <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-400" />
                  Live Townhall Chat
                </div>
                <p className="text-[10px] text-emerald-200">
                  Share your views on Nigeria &amp; vote Agree / Disagree live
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
                  No messages yet. Be the first citizen to drop your take on fuel, power, safety, or how you’d fix Nigeria!
                </div>
              ) : (
                messages.map((m) => {
                  const meta = getStanceMeta(m.stance);
                  return (
                    <div
                      key={m.id}
                      className="rounded-xl border border-[#1D2E25]/20 bg-white p-3 shadow-sm"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-1.5">
                          <span className="font-monopoly text-xs font-bold uppercase text-[#0B291E]">
                            {m.authorName}
                          </span>
                          <span className={`rounded px-1.5 py-0.5 text-[9px] font-bold ${meta.badgeClass}`}>
                            {meta.label}
                          </span>
                        </div>
                        <span className="text-[9.5px] font-semibold text-[#6B7E75]">
                          {formatRelativeTime(m.createdAt)}
                        </span>
                      </div>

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
                  placeholder="Drop your take on Nigeria, fuel, power, safety..."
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
