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

/** Logs when a player completes a term with their final grade & economic metrics */
export async function logPlayerCompletion(payload: {
  playerName: string;
  candidateMode: 'preset' | 'custom';
  finalGrade: string;
  fuelPrice: number;
  ricePrice: number;
  mentalHealth: number;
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
