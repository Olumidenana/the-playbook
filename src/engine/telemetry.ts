// Edge IP-deduplicated telemetry + live active-player presence for THE PLAYBOOK

export interface PlaybookLiveStats {
  playingNow: number;
  totalRegistered: number;
  totalCompleted: number;
}

const isWorkerOrigin = () =>
  typeof window !== 'undefined' && window.location.hostname.endsWith('.workers.dev');

/** Fetches live count of currently playing users, unique registered IPs, and completed terms */
export async function fetchPlaybookStats(): Promise<PlaybookLiveStats> {
  try {
    if (isWorkerOrigin()) {
      const res = await fetch('/api/stats', { cache: 'no-store' });
      if (res.ok) {
        const data = (await res.json()) as PlaybookLiveStats;
        return {
          playingNow: Math.max(1, Number(data.playingNow) || 1),
          totalRegistered: Number(data.totalRegistered) || 0,
          totalCompleted: Number(data.totalCompleted) || 0,
        };
      }
    }
  } catch {
    // Fallback gracefully
  }
  return { playingNow: 1, totalRegistered: 0, totalCompleted: 0 };
}

export interface LeaderboardEntry {
  player_name: string;
  citizen_tag?: string;
  final_grade: string | null;
  rice_price: number | null;
  fuel_price: number | null;
  mental_health: number | null;
}

/** Fetches Top 5 Best Presidents live from the Cloudflare Worker / Supabase DB */
export async function fetchLeaderboard(): Promise<LeaderboardEntry[]> {
  try {
    if (!isWorkerOrigin()) return [];
    const res = await fetch('/api/leaderboard', { cache: 'no-store' });
    if (res.ok) {
      const data = (await res.json()) as { leaders?: LeaderboardEntry[] };
      return data.leaders ?? [];
    }
  } catch {
    // Ignore
  }
  return [];
}

/** Registers this IP ONCE on the Cloudflare edge (same IP can NEVER register twice!) */
export async function logPlayerStart(playerName: string, candidateMode: 'preset' | 'custom') {
  try {
    if (!isWorkerOrigin()) return;
    await fetch('/api/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ playerName, candidateMode }),
    });
  } catch {
    // Non-blocking telemetry
  }
}

/** Sends a lightweight active-player heartbeat so the live "Playing Now" count stays accurate */
export async function sendActiveHeartbeat() {
  try {
    if (!isWorkerOrigin()) return;
    await fetch('/api/heartbeat', { method: 'POST' });
  } catch {
    // Ignore transient network errors
  }
}

export interface PlayerRecordSummary {
  grade: string | null;
  fuelPrice: number | null;
  ricePrice: number | null;
  powerMw: number | null;
  securityPct: number | null;
  mentalHealth: number | null;
  idealPct: number | null;
  archetype: string | null;
  totalTerms: number;
}

/** Logs when a player completes a term (or claims a Leaderboard spot with optional Email/@X handle) */
export async function logPlayerCompletion(payload: {
  playerName: string;
  candidateMode: 'preset' | 'custom';
  finalGrade: string;
  fuelPrice: number;
  ricePrice: number;
  powerMw: number;
  securityPct: number;
  mentalHealth: number;
  idealPct: number;
  archetype: string;
  contact?: string;
}) {
  try {
    if (!isWorkerOrigin()) return;
    await fetch('/api/complete', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
  } catch {
    // Non-blocking telemetry
  }
}

export type TownhallStance = 'general' | 'reform' | 'reality' | 'humor';

export interface TownhallMessage {
  id: number;
  authorName: string;
  citizenTag?: string;
  message: string;
  stance: TownhallStance;
  createdAt: string;
  agreeCount: number;
  disagreeCount: number;
  myVote: 'agree' | 'disagree' | null;
  record: PlayerRecordSummary | null;
}

export interface TownhallFeedResponse {
  messages: TownhallMessage[];
  myRecord: PlayerRecordSummary | null;
  myTag: string | null;
  onlineNow: number;
}

export async function fetchTownhallMessages(): Promise<TownhallFeedResponse> {
  try {
    if (!isWorkerOrigin()) return { messages: [], myRecord: null, myTag: null, onlineNow: 1 };
    const res = await fetch('/api/chat', { cache: 'no-store' });
    if (res.ok) {
      const data = (await res.json()) as {
        messages?: TownhallMessage[];
        myRecord?: PlayerRecordSummary | null;
        myTag?: string | null;
        onlineNow?: number;
      };
      return {
        messages: data.messages ?? [],
        myRecord: data.myRecord ?? null,
        myTag: data.myTag ?? null,
        onlineNow: Math.max(1, Number(data.onlineNow) || 1),
      };
    }
  } catch {
    // Ignore transient network errors
  }
  return { messages: [], myRecord: null, myTag: null, onlineNow: 1 };
}

export async function postTownhallMessage(
  authorName: string,
  message: string,
  stance: TownhallStance
): Promise<{ ok: boolean; message?: TownhallMessage; error?: string }> {
  try {
    if (!isWorkerOrigin()) {
      return { ok: false, error: 'Live chat runs on the deployed Cloudflare site.' };
    }
    const res = await fetch('/api/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ authorName, message, stance }),
    });
    const data = (await res.json().catch(() => ({}))) as {
      ok?: boolean;
      message?: TownhallMessage;
      error?: string;
    };
    if (!res.ok) return { ok: false, error: data.error || 'Could not post right now.' };
    return { ok: true, message: data.message };
  } catch {
    return { ok: false, error: 'Network error — try again.' };
  }
}

export async function voteTownhallMessage(
  messageId: number,
  vote: 'agree' | 'disagree'
): Promise<{ agreeCount: number; disagreeCount: number; myVote: 'agree' | 'disagree' } | null> {
  try {
    if (!isWorkerOrigin()) return null;
    const res = await fetch('/api/chat/vote', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ messageId, vote }),
    });
    if (!res.ok) return null;
    const data = (await res.json()) as {
      agreeCount: number;
      disagreeCount: number;
      myVote: 'agree' | 'disagree';
    };
    return data;
  } catch {
    return null;
  }
}
