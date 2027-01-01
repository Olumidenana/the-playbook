interface Env {
  ASSETS: { fetch: (req: Request) => Promise<Response> };
}

const SUPABASE_URL = 'https://hvpeyjxlgfasjsbjrwcr.supabase.co';
const SUPABASE_KEY = 'sb_publishable_GuuPfQWYS26mEpW2oLKoOA_STodfnU4';

const sbHeaders = {
  apikey: SUPABASE_KEY,
  Authorization: `Bearer ${SUPABASE_KEY}`,
  'Content-Type': 'application/json',
};

async function hashIp(ip: string): Promise<string> {
  const data = new TextEncoder().encode(`playbook-salt-2027:${ip}`);
  const buf = await crypto.subtle.digest('SHA-256', data);
  return Array.from(new Uint8Array(buf))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('')
    .slice(0, 32);
}

function parseRangeTotal(res: Response): number {
  const range = res.headers.get('content-range');
  if (!range) return 0;
  const total = Number(range.split('/')[1]);
  return Number.isFinite(total) ? total : 0;
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);
    const clientIp = request.headers.get('CF-Connecting-IP') || request.headers.get('X-Forwarded-For') || 'local';

    if (url.pathname === '/api/stats' && request.method === 'GET') {
      const cutoff = new Date(Date.now() - 75_000).toISOString();
      const [regRes, compRes, activeRes] = await Promise.all([
        fetch(`${SUPABASE_URL}/rest/v1/playbook_runs?select=id&status=eq.started`, {
          method: 'HEAD',
          headers: { ...sbHeaders, Prefer: 'count=exact' },
        }),
        fetch(`${SUPABASE_URL}/rest/v1/playbook_runs?select=id&status=eq.completed`, {
          method: 'HEAD',
          headers: { ...sbHeaders, Prefer: 'count=exact' },
        }),
        fetch(
          `${SUPABASE_URL}/rest/v1/playbook_runs?select=id&status=eq.started&last_seen=gte.${encodeURIComponent(cutoff)}`,
          {
            method: 'HEAD',
            headers: { ...sbHeaders, Prefer: 'count=exact' },
          }
        ),
      ]);

      return Response.json(
        {
          totalRegistered: parseRangeTotal(regRes),
          totalCompleted: parseRangeTotal(compRes),
          playingNow: Math.max(1, parseRangeTotal(activeRes)),
        },
        { headers: { 'Cache-Control': 'no-store' } }
      );
    }

    if (url.pathname === '/api/leaderboard' && request.method === 'GET') {
      const lbRes = await fetch(
        `${SUPABASE_URL}/rest/v1/playbook_runs?select=player_name,final_grade,rice_price,fuel_price,mental_health&status=eq.completed&rice_price=not.is.null&order=rice_price.asc,mental_health.desc&limit=5`,
        { headers: sbHeaders }
      );
      const rows = (await lbRes.json().catch(() => [])) as {
        player_name: string;
        final_grade: string | null;
        rice_price: number | null;
        fuel_price: number | null;
        mental_health: number | null;
      }[];
      return Response.json({ leaders: rows }, { headers: { 'Cache-Control': 'no-store' } });
    }

    if (url.pathname === '/api/register' && request.method === 'POST') {
      const body = (await request.json().catch(() => ({}))) as {
        playerName?: string;
        candidateMode?: string;
      };
      const ipHash = await hashIp(clientIp);
      const playerName = String(body.playerName || 'Citizen President').slice(0, 36);
      const candidateMode = body.candidateMode === 'custom' ? 'custom' : 'preset';
      const nowIso = new Date().toISOString();

      // Check if this IP is already registered; if so, ONLY update last_seen (never register same IP twice!)
      const checkRes = await fetch(
        `${SUPABASE_URL}/rest/v1/playbook_runs?select=id&status=eq.started&ip_hash=eq.${ipHash}&limit=1`,
        { headers: sbHeaders }
      );
      const existing = (await checkRes.json().catch(() => [])) as { id: number }[];

      if (existing.length > 0) {
        await fetch(`${SUPABASE_URL}/rest/v1/playbook_runs?id=eq.${existing[0].id}`, {
          method: 'PATCH',
          headers: sbHeaders,
          body: JSON.stringify({ last_seen: nowIso, player_name: playerName }),
        });
        return Response.json({ ok: true, deduplicated: true });
      }

      await fetch(`${SUPABASE_URL}/rest/v1/playbook_runs`, {
        method: 'POST',
        headers: sbHeaders,
        body: JSON.stringify({
          player_name: playerName,
          candidate_mode: candidateMode,
          status: 'started',
          ip_hash: ipHash,
          last_seen: nowIso,
        }),
      });
      return Response.json({ ok: true, deduplicated: false });
    }

    if (url.pathname === '/api/heartbeat' && request.method === 'POST') {
      const ipHash = await hashIp(clientIp);
      const nowIso = new Date().toISOString();
      await fetch(
        `${SUPABASE_URL}/rest/v1/playbook_runs?status=eq.started&ip_hash=eq.${ipHash}`,
        {
          method: 'PATCH',
          headers: sbHeaders,
          body: JSON.stringify({ last_seen: nowIso }),
        }
      );
      return Response.json({ ok: true });
    }

    if (url.pathname === '/api/complete' && request.method === 'POST') {
      const body = (await request.json().catch(() => ({}))) as {
        playerName?: string;
        candidateMode?: string;
        finalGrade?: string;
        fuelPrice?: number;
        ricePrice?: number;
        mentalHealth?: number;
        contact?: string;
      };
      const ipHash = await hashIp(clientIp);
      await fetch(`${SUPABASE_URL}/rest/v1/playbook_runs`, {
        method: 'POST',
        headers: sbHeaders,
        body: JSON.stringify({
          player_name: String(body.playerName || 'Citizen President').slice(0, 36),
          candidate_mode: body.candidateMode === 'custom' ? 'custom' : 'preset',
          status: 'completed',
          final_grade: body.finalGrade || null,
          fuel_price: body.fuelPrice ?? null,
          rice_price: body.ricePrice ?? null,
          mental_health: body.mentalHealth ?? null,
          contact: body.contact ? String(body.contact).trim().slice(0, 80) : null,
          ip_hash: ipHash,
          last_seen: new Date().toISOString(),
        }),
      });
      return Response.json({ ok: true });
    }

    return env.ASSETS.fetch(request);
  },
};
