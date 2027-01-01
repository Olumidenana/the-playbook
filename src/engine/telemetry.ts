// Lightweight Supabase REST telemetry for THE PLAYBOOK (zero extra npm bundle size!)
const SUPABASE_URL = 'https://hvpeyjxlgfasjsbjrwcr.supabase.co';
const SUPABASE_KEY = 'sb_publishable_GuuPfQWYS26mEpW2oLKoOA_STodfnU4';

const headers = {
  apikey: SUPABASE_KEY,
  Authorization: `Bearer ${SUPABASE_KEY}`,
  'Content-Type': 'application/json',
};

export interface PlaybookLiveStats {
  totalRegistered: number;
  totalCompleted: number;
}

/** Fetches live count of registered/started & completed terms from Supabase */
export async function fetchPlaybookStats(): Promise<PlaybookLiveStats> {
  try {
    const [startedRes, completedRes] = await Promise.all([
      fetch(`${SUPABASE_URL}/rest/v1/playbook_runs?select=id&status=eq.started`, {
        method: 'HEAD',
        headers: { ...headers, Prefer: 'count=exact' },
      }),
      fetch(`${SUPABASE_URL}/rest/v1/playbook_runs?select=id&status=eq.completed`, {
        method: 'HEAD',
        headers: { ...headers, Prefer: 'count=exact' },
      }),
    ]);

    const parseCount = (res: Response) => {
      const range = res.headers.get('content-range'); // e.g. "0-0/12" or "*/0"
      if (!range) return 0;
      const total = Number(range.split('/')[1]);
      return Number.isFinite(total) ? total : 0;
    };

    return {
      totalRegistered: parseCount(startedRes),
      totalCompleted: parseCount(completedRes),
    };
  } catch {
    return { totalRegistered: 0, totalCompleted: 0 };
  }
}

const REGISTERED_KEY = 'the_playbook_registered_v1';

/** Logs a unique player registration ONCE per browser/device (replays won't inflate player count!) */
export async function logPlayerStart(playerName: string, candidateMode: 'preset' | 'custom') {
  try {
    if (typeof window !== 'undefined' && window.localStorage.getItem(REGISTERED_KEY)) {
      return; // Already counted this unique player!
    }
    const res = await fetch(`${SUPABASE_URL}/rest/v1/playbook_runs`, {
      method: 'POST',
      headers,
      body: JSON.stringify({
        player_name: playerName.slice(0, 36),
        candidate_mode: candidateMode,
        status: 'started',
      }),
    });
    if (res.ok && typeof window !== 'undefined') {
      window.localStorage.setItem(REGISTERED_KEY, '1');
    }
  } catch {
    // Non-blocking telemetry
  }
}

/** Logs when a player finishes a term with their final Grade & economic metrics */
export async function logPlayerCompletion(payload: {
  playerName: string;
  candidateMode: 'preset' | 'custom';
  finalGrade: string;
  fuelPrice: number;
  ricePrice: number;
  mentalHealth: number;
}) {
  try {
    await fetch(`${SUPABASE_URL}/rest/v1/playbook_runs`, {
      method: 'POST',
      headers,
      body: JSON.stringify({
        player_name: payload.playerName.slice(0, 36),
        candidate_mode: payload.candidateMode,
        status: 'completed',
        final_grade: payload.finalGrade,
        fuel_price: payload.fuelPrice,
        rice_price: payload.ricePrice,
        mental_health: payload.mentalHealth,
      }),
    });
  } catch {
    // Non-blocking telemetry
  }
}
