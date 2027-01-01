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

function toCitizenTag(ipHash: string | null | undefined): string {
  if (!ipHash) return '#0000';
  return `#${ipHash.slice(-4).toUpperCase()}`;
}

function parseRangeTotal(res: Response): number {
  const range = res.headers.get('content-range');
  if (!range) return 0;
  const total = Number(range.split('/')[1]);
  return Number.isFinite(total) ? total : 0;
}

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type',
};

function apiJson(data: unknown, init?: { status?: number; noStore?: boolean }): Response {
  return Response.json(data, {
    status: init?.status ?? 200,
    headers: {
      ...corsHeaders,
      ...(init?.noStore ? { 'Cache-Control': 'no-store' } : {}),
    },
  });
}

function normalizeSource(raw: unknown): 'workers' | 'itch' | 'other' {
  const s = String(raw || '').toLowerCase();
  if (s === 'itch') return 'itch';
  if (s === 'other') return 'other';
  return 'workers';
}

async function upsertPresence(ipHash: string, source: 'workers' | 'itch' | 'other', bumpVisit: boolean) {
  const nowIso = new Date().toISOString();
  const checkRes = await fetch(
    `${SUPABASE_URL}/rest/v1/playbook_presence?select=ip_hash,visit_count&ip_hash=eq.${ipHash}&limit=1`,
    { headers: sbHeaders }
  );
  const existing = (await checkRes.json().catch(() => [])) as { ip_hash: string; visit_count: number }[];
  if (existing.length > 0) {
    await fetch(`${SUPABASE_URL}/rest/v1/playbook_presence?ip_hash=eq.${ipHash}`, {
      method: 'PATCH',
      headers: sbHeaders,
      body: JSON.stringify({
        last_seen: nowIso,
        source,
        ...(bumpVisit ? { visit_count: (existing[0].visit_count || 1) + 1 } : {}),
      }),
    });
  } else {
    await fetch(`${SUPABASE_URL}/rest/v1/playbook_presence`, {
      method: 'POST',
      headers: sbHeaders,
      body: JSON.stringify({
        ip_hash: ipHash,
        source,
        visit_count: 1,
        first_seen: nowIso,
        last_seen: nowIso,
      }),
    });
  }
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);
    const clientIp = request.headers.get('CF-Connecting-IP') || request.headers.get('X-Forwarded-For') || 'local';

    if (url.pathname.startsWith('/api/') && request.method === 'OPTIONS') {
      return new Response(null, { status: 204, headers: corsHeaders });
    }

    if (url.pathname === '/api/stats' && request.method === 'GET') {
      const cutoff = new Date(Date.now() - 75_000).toISOString();
      const [visRes, regRes, compRes, activeRes] = await Promise.all([
        fetch(`${SUPABASE_URL}/rest/v1/playbook_presence?select=ip_hash`, {
          method: 'HEAD',
          headers: { ...sbHeaders, Prefer: 'count=exact' },
        }),
        fetch(`${SUPABASE_URL}/rest/v1/playbook_runs?select=id&status=eq.started`, {
          method: 'HEAD',
          headers: { ...sbHeaders, Prefer: 'count=exact' },
        }),
        fetch(`${SUPABASE_URL}/rest/v1/playbook_runs?select=id&status=eq.completed`, {
          method: 'HEAD',
          headers: { ...sbHeaders, Prefer: 'count=exact' },
        }),
        fetch(
          `${SUPABASE_URL}/rest/v1/playbook_presence?select=ip_hash&last_seen=gte.${encodeURIComponent(cutoff)}`,
          {
            method: 'HEAD',
            headers: { ...sbHeaders, Prefer: 'count=exact' },
          }
        ),
      ]);

      return apiJson(
        {
          totalVisitors: Math.max(parseRangeTotal(visRes), parseRangeTotal(regRes)),
          totalRegistered: parseRangeTotal(regRes),
          totalCompleted: parseRangeTotal(compRes),
          playingNow: Math.max(1, parseRangeTotal(activeRes)),
        },
        { noStore: true }
      );
    }

    if (url.pathname === '/api/leaderboard' && request.method === 'GET') {
      const lbRes = await fetch(
        `${SUPABASE_URL}/rest/v1/playbook_runs?select=player_name,final_grade,rice_price,fuel_price,mental_health,ip_hash,contact,created_at&status=eq.completed&rice_price=not.is.null&order=rice_price.asc,mental_health.desc,contact.asc.nullslast,created_at.desc&limit=100`,
        { headers: sbHeaders }
      );
      const rawRows = (await lbRes.json().catch(() => [])) as {
        player_name: string;
        final_grade: string | null;
        rice_price: number | null;
        fuel_price: number | null;
        mental_health: number | null;
        ip_hash: string | null;
        contact: string | null;
      }[];
      // Show each unique player (by ip_hash) only once with their BEST term,
      // and prefer their claimed display name (never exposing their private contact email/handle)!
      const latestClaimedName = new Map<string, string>();
      for (const r of rawRows) {
        if (r.ip_hash && r.contact && r.player_name) {
          latestClaimedName.set(r.ip_hash, r.player_name);
        }
      }

      const seen = new Set<string>();
      const leaders: {
        player_name: string;
        citizen_tag: string;
        final_grade: string | null;
        rice_price: number | null;
        fuel_price: number | null;
        mental_health: number | null;
      }[] = [];
      for (const r of rawRows) {
        const key = r.ip_hash || `${r.player_name}-${leaders.length}`;
        if (seen.has(key)) continue;
        seen.add(key);
        leaders.push({
          player_name: (r.ip_hash && latestClaimedName.get(r.ip_hash)) || r.player_name,
          citizen_tag: toCitizenTag(r.ip_hash),
          final_grade: r.final_grade,
          rice_price: r.rice_price,
          fuel_price: r.fuel_price,
          mental_health: r.mental_health,
        });
        if (leaders.length >= 5) break;
      }
      return apiJson({ leaders }, { noStore: true });
    }

    if (url.pathname === '/api/register' && request.method === 'POST') {
      const body = (await request.json().catch(() => ({}))) as {
        playerName?: string;
        candidateMode?: string;
        source?: string;
      };
      const ipHash = await hashIp(clientIp);
      const source = normalizeSource(body.source);
      const playerName = String(body.playerName || 'Citizen President').slice(0, 36);
      const candidateMode = body.candidateMode === 'custom' ? 'custom' : 'preset';
      const nowIso = new Date().toISOString();

      await upsertPresence(ipHash, source, false);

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
        return apiJson({ ok: true, deduplicated: true });
      }

      await fetch(`${SUPABASE_URL}/rest/v1/playbook_runs`, {
        method: 'POST',
        headers: sbHeaders,
        body: JSON.stringify({
          player_name: playerName,
          candidate_mode: candidateMode,
          status: 'started',
          source,
          ip_hash: ipHash,
          last_seen: nowIso,
        }),
      });
      return apiJson({ ok: true, deduplicated: false });
    }

    if (url.pathname === '/api/heartbeat' && request.method === 'POST') {
      const body = (await request.json().catch(() => ({}))) as {
        source?: string;
        isNewVisit?: boolean;
      };
      const ipHash = await hashIp(clientIp);
      const source = normalizeSource(body.source);
      const nowIso = new Date().toISOString();
      await Promise.all([
        upsertPresence(ipHash, source, Boolean(body.isNewVisit)),
        fetch(
          `${SUPABASE_URL}/rest/v1/playbook_runs?status=eq.started&ip_hash=eq.${ipHash}`,
          {
            method: 'PATCH',
            headers: sbHeaders,
            body: JSON.stringify({ last_seen: nowIso }),
          }
        ),
      ]);
      return apiJson({ ok: true });
    }

    if (url.pathname === '/api/complete' && request.method === 'POST') {
      const body = (await request.json().catch(() => ({}))) as {
        playerName?: string;
        candidateMode?: string;
        finalGrade?: string;
        fuelPrice?: number;
        ricePrice?: number;
        powerMw?: number;
        securityPct?: number;
        mentalHealth?: number;
        idealPct?: number;
        archetype?: string;
        contact?: string;
        source?: string;
        isClaim?: boolean;
      };
      const ipHash = await hashIp(clientIp);
      const source = normalizeSource(body.source);
      const nowIso = new Date().toISOString();
      const playerName = String(body.playerName || 'Citizen President').slice(0, 36);
      const contact = body.contact ? String(body.contact).trim().slice(0, 80) : null;

      await upsertPresence(ipHash, source, false);

      // Leaderboard CLAIM updates the player's latest completed row (NO duplicate row!)
      if (body.isClaim && contact) {
        const latestRes = await fetch(
          `${SUPABASE_URL}/rest/v1/playbook_runs?select=id&status=eq.completed&ip_hash=eq.${ipHash}&order=created_at.desc&limit=1`,
          { headers: sbHeaders }
        );
        const latestRows = (await latestRes.json().catch(() => [])) as { id: number }[];
        if (latestRows.length > 0) {
          await fetch(`${SUPABASE_URL}/rest/v1/playbook_runs?id=eq.${latestRows[0].id}`, {
            method: 'PATCH',
            headers: sbHeaders,
            body: JSON.stringify({ player_name: playerName, contact, last_seen: nowIso }),
          });
          return apiJson({ ok: true, updated: true });
        }
      }

      await fetch(`${SUPABASE_URL}/rest/v1/playbook_runs`, {
        method: 'POST',
        headers: sbHeaders,
        body: JSON.stringify({
          player_name: playerName,
          candidate_mode: body.candidateMode === 'custom' ? 'custom' : 'preset',
          status: 'completed',
          source,
          final_grade: body.finalGrade || null,
          fuel_price: body.fuelPrice ?? null,
          rice_price: body.ricePrice ?? null,
          power_mw: body.powerMw ?? null,
          security_pct: body.securityPct ?? null,
          mental_health: body.mentalHealth ?? null,
          ideal_pct: body.idealPct ?? null,
          archetype: body.archetype ? String(body.archetype).slice(0, 60) : null,
          contact,
          ip_hash: ipHash,
          last_seen: nowIso,
        }),
      });
      return apiJson({ ok: true, updated: false });
    }

    // LIVE TOWNHALL CHAT: GET messages + Agree/Disagree counts + each speaker's REAL Presidential Record!
    if (url.pathname === '/api/chat' && request.method === 'GET') {
      const ipHash = await hashIp(clientIp);
      const msgRes = await fetch(
        `${SUPABASE_URL}/rest/v1/playbook_chat?select=id,author_name,message,stance,ip_hash,created_at&order=created_at.desc&limit=40`,
        { headers: sbHeaders }
      );
      const msgs = (await msgRes.json().catch(() => [])) as {
        id: number;
        author_name: string;
        message: string;
        stance: 'general' | 'reform' | 'reality' | 'humor';
        ip_hash: string | null;
        created_at: string;
      }[];

      const ids = msgs.map((m) => m.id);
      const authorHashes = Array.from(
        new Set(msgs.map((m) => m.ip_hash).filter((h): h is string => Boolean(h)))
      );
      if (!authorHashes.includes(ipHash)) authorHashes.push(ipHash);

      const agreeMap = new Map<number, number>();
      const disagreeMap = new Map<number, number>();
      const myVoteMap = new Map<number, 'agree' | 'disagree'>();
      const recordMap = new Map<
        string,
        {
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
      >();

      const cutoff = new Date(Date.now() - 75_000).toISOString();
      const [voteRes, runsRes, activeRes] = await Promise.all([
        ids.length > 0
          ? fetch(
              `${SUPABASE_URL}/rest/v1/playbook_chat_votes?select=message_id,ip_hash,vote&message_id=in.(${ids.join(',')})`,
              { headers: sbHeaders }
            )
          : Promise.resolve(null),
        authorHashes.length > 0
          ? fetch(
              `${SUPABASE_URL}/rest/v1/playbook_runs?select=ip_hash,final_grade,fuel_price,rice_price,power_mw,security_pct,mental_health,ideal_pct,archetype,created_at&status=eq.completed&ip_hash=in.(${authorHashes.join(',')})&order=created_at.desc&limit=200`,
              { headers: sbHeaders }
            )
          : Promise.resolve(null),
        fetch(
          `${SUPABASE_URL}/rest/v1/playbook_presence?select=ip_hash&last_seen=gte.${encodeURIComponent(cutoff)}`,
          {
            method: 'HEAD',
            headers: { ...sbHeaders, Prefer: 'count=exact' },
          }
        ),
      ]);
      const onlineNow = Math.max(1, parseRangeTotal(activeRes));

      if (voteRes) {
        const votes = (await voteRes.json().catch(() => [])) as {
          message_id: number;
          ip_hash: string;
          vote: 'agree' | 'disagree';
        }[];
        for (const v of votes) {
          if (v.vote === 'agree') agreeMap.set(v.message_id, (agreeMap.get(v.message_id) ?? 0) + 1);
          else disagreeMap.set(v.message_id, (disagreeMap.get(v.message_id) ?? 0) + 1);
          if (v.ip_hash === ipHash) myVoteMap.set(v.message_id, v.vote);
        }
      }

      if (runsRes) {
        const runs = (await runsRes.json().catch(() => [])) as {
          ip_hash: string;
          final_grade: string | null;
          fuel_price: number | null;
          rice_price: number | null;
          power_mw: number | null;
          security_pct: number | null;
          mental_health: number | null;
          ideal_pct: number | null;
          archetype: string | null;
        }[];
        for (const r of runs) {
          const existing = recordMap.get(r.ip_hash);
          if (!existing) {
            recordMap.set(r.ip_hash, {
              grade: r.final_grade,
              fuelPrice: r.fuel_price,
              ricePrice: r.rice_price,
              powerMw: r.power_mw,
              securityPct: r.security_pct,
              mentalHealth: r.mental_health,
              idealPct: r.ideal_pct,
              archetype: r.archetype,
              totalTerms: 1,
            });
          } else {
            existing.totalTerms += 1;
          }
        }
      }

      return apiJson(
        {
          onlineNow,
          myTag: toCitizenTag(ipHash),
          myRecord: recordMap.get(ipHash) ?? null,
          messages: msgs.map((m) => ({
            id: m.id,
            authorName: m.author_name,
            citizenTag: toCitizenTag(m.ip_hash),
            message: m.message,
            stance: m.stance,
            createdAt: m.created_at,
            agreeCount: agreeMap.get(m.id) ?? 0,
            disagreeCount: disagreeMap.get(m.id) ?? 0,
            myVote: myVoteMap.get(m.id) ?? null,
            record: m.ip_hash ? recordMap.get(m.ip_hash) ?? null : null,
          })),
        },
        { noStore: true }
      );
    }

    // LIVE TOWNHALL CHAT: POST new message (with edge IP cooldown anti-spam)
    if (url.pathname === '/api/chat' && request.method === 'POST') {
      const body = (await request.json().catch(() => ({}))) as {
        authorName?: string;
        message?: string;
        stance?: string;
      };
      const authorName = String(body.authorName || 'Citizen').trim().slice(0, 30);
      const message = String(body.message || '').trim().slice(0, 240);
      const allowedStances = ['general', 'reform', 'reality', 'humor'];
      const stance = allowedStances.includes(String(body.stance)) ? String(body.stance) : 'general';

      if (message.length < 2) {
        return apiJson({ error: 'Write a short message first.' }, { status: 400 });
      }

      const ipHash = await hashIp(clientIp);
      // Light 4-second anti-spam cooldown per IP
      const recentCutoff = new Date(Date.now() - 4000).toISOString();
      const recentRes = await fetch(
        `${SUPABASE_URL}/rest/v1/playbook_chat?select=id&ip_hash=eq.${ipHash}&created_at=gte.${encodeURIComponent(recentCutoff)}&limit=1`,
        { headers: sbHeaders }
      );
      const recentRows = (await recentRes.json().catch(() => [])) as { id: number }[];
      if (recentRows.length > 0) {
        return apiJson({ error: 'Easy! Wait a few seconds before posting again.' }, { status: 429 });
      }

      const insRes = await fetch(`${SUPABASE_URL}/rest/v1/playbook_chat`, {
        method: 'POST',
        headers: { ...sbHeaders, Prefer: 'return=representation' },
        body: JSON.stringify({
          author_name: authorName || 'Citizen',
          message,
          stance,
          ip_hash: ipHash,
        }),
      });
      if (!insRes.ok) {
        return apiJson({ error: 'Could not post right now. Try again.' }, { status: 500 });
      }
      const created = (await insRes.json().catch(() => [])) as {
        id: number;
        author_name: string;
        message: string;
        stance: 'general' | 'reform' | 'reality' | 'humor';
        created_at: string;
      }[];
      const row = created[0];
      return apiJson(
        {
          ok: true,
          message: row
            ? {
                id: row.id,
                authorName: row.author_name,
                citizenTag: toCitizenTag(ipHash),
                message: row.message,
                stance: row.stance,
                createdAt: row.created_at,
                agreeCount: 0,
                disagreeCount: 0,
                myVote: null,
              }
            : null,
        },
        { status: 201 }
      );
    }

    // LIVE TOWNHALL CHAT: POST Agree / Disagree vote (1 vote per IP per message, switchable!)
    if (url.pathname === '/api/chat/vote' && request.method === 'POST') {
      const body = (await request.json().catch(() => ({}))) as {
        messageId?: number;
        vote?: string;
      };
      const messageId = Number(body.messageId);
      const vote = body.vote === 'agree' ? 'agree' : body.vote === 'disagree' ? 'disagree' : null;
      if (!Number.isInteger(messageId) || messageId <= 0 || !vote) {
        return apiJson({ error: 'Invalid vote payload.' }, { status: 400 });
      }

      const ipHash = await hashIp(clientIp);
      const existingRes = await fetch(
        `${SUPABASE_URL}/rest/v1/playbook_chat_votes?select=id,vote&message_id=eq.${messageId}&ip_hash=eq.${ipHash}&limit=1`,
        { headers: sbHeaders }
      );
      const existing = (await existingRes.json().catch(() => [])) as { id: number; vote: string }[];

      if (existing.length > 0) {
        if (existing[0].vote !== vote) {
          await fetch(`${SUPABASE_URL}/rest/v1/playbook_chat_votes?id=eq.${existing[0].id}`, {
            method: 'PATCH',
            headers: sbHeaders,
            body: JSON.stringify({ vote }),
          });
        }
      } else {
        await fetch(`${SUPABASE_URL}/rest/v1/playbook_chat_votes`, {
          method: 'POST',
          headers: sbHeaders,
          body: JSON.stringify({ message_id: messageId, ip_hash: ipHash, vote }),
        });
      }

      // Return fresh exact counts for this message
      const allVotesRes = await fetch(
        `${SUPABASE_URL}/rest/v1/playbook_chat_votes?select=vote&message_id=eq.${messageId}`,
        { headers: sbHeaders }
      );
      const allVotes = (await allVotesRes.json().catch(() => [])) as { vote: 'agree' | 'disagree' }[];
      let agreeCount = 0;
      let disagreeCount = 0;
      for (const v of allVotes) {
        if (v.vote === 'agree') agreeCount++;
        else disagreeCount++;
      }

      return apiJson({ ok: true, messageId, agreeCount, disagreeCount, myVote: vote });
    }

    return env.ASSETS.fetch(request);
  },
};
