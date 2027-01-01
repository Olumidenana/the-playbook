import { useEffect, useState } from 'react';
import {
  Brain,
  Briefcase,
  Building2,
  Coins,
  Crown,
  Download,
  Flame,
  Fuel,
  Gavel,
  Globe,
  GraduationCap,
  HeartPulse,
  Landmark,
  Laptop,
  Newspaper,
  Plane,
  Radio,
  Receipt,
  RotateCcw,
  Scale,
  Share2,
  Shield,
  ShieldAlert,
  Ship,
  ShoppingBag,
  Sparkles,
  Swords,
  TrainFront,
  TrendingDown,
  Trophy,
  Vote,
  Wheat,
  Zap,
  Waypoints,
} from 'lucide-react';
import {
  BOARD_TILES,
  BREAKING_NEWS_CARDS,
  CANDIDATES,
  CITIZEN_VOICES,
  COLOR_SETS,
  DEFAULT_IDEAL_TARGETS,
  PLAYBOOK_CARDS,
  BoardTile,
  DeckCard,
  IdealNigeriaTargets,
  PresidentialCandidate,
  SectorRecord,
  SectorStatus,
  TileChoice,
  buildSectorFollowUp,
  computeIdealNigeriaProgress,
  evaluateIdealNigeriaTargets,
  formatTenureQuarter,
  getCurrentEra,
  getTileGridPos,
  resolveDynamicSectorScenario,
} from './data/boardData';
import { AnnualBudgetModal } from './components/AnnualBudgetModal';
import { BudgetPaddingModal } from './components/BudgetPaddingModal';
import { CitizenPulseCanvas } from './components/CitizenPulseCanvas';
import {
  CustomPresidentAvatar,
  CustomPresidentConfig,
  HAIR_STYLES,
  OUTFIT_COLORS,
  SKIN_TONES,
} from './components/CustomPresidentAvatar';
import { LiveCallEvent, LiveCallModal } from './components/LiveCallModal';
import { PhysicalDice } from './components/PhysicalDice';
import { ReElectionCampaignModal } from './components/ReElectionCampaignModal';
import { TownhallChatDrawer } from './components/TownhallChatDrawer';
import { downloadPresidentialScorecard } from './components/ScorecardDownload';
import { playDiceRoll, playStamp, playTokenHop } from './engine/sound';
import {
  LeaderboardEntry,
  PlaybookLiveStats,
  fetchLeaderboard,
  fetchPlaybookStats,
  logPlayerCompletion,
  logPlayerStart,
  sendActiveHeartbeat,
} from './engine/telemetry';
import { playBetrayalSting } from './engine/voiceEngine';

const LIVE_CALLS: LiveCallEvent[] = [
  {
    id: 'call-mummy',
    callerName: 'MUMMY CALLING...',
    callerSub: 'Private Family Line · Lagos',
    voiceProfile: 'mummy',
    accentBg: 'bg-emerald-800',
    spokenLine:
      'Hello? My child, is it true rice is now one hundred thousand Naira? Even your uncle that never greets me called me for urgent 2k today! Please check what you people are signing in Abuja!',
    choices: [
      {
        kind: 'reform',
        label: 'Cut Cabinet Waste & Subsidize Food Transport',
        desc: 'Immediate family relief, costs treasury & angers ministers.',
        costLabel: '💰 -₦8T · 🍚 Rice ↓ · 🧠 Peace ↑',
        effect: { treasury: -8, hope: +9, mentalHealth: +10, cabalGrip: -8, headline: '📞 After Mummy’s call, President slashes cabinet convoy costs!' },
      },
      {
        kind: 'playbook',
        label: 'Tell Her "Give Us 2 More Years" & Hang Up',
        desc: 'Protect treasury & cabinet perks while households absorb the pain.',
        costLabel: '💰 ₦0 · 🧠 Peace ↓↓ · 🏛️ Senate Happy',
        effect: { treasury: 0, hope: -10, mentalHealth: -12, cabalGrip: +8, headline: '📞 Citizens feel Aso Rock is completely detached from daily pain.' },
      },
    ],
  },
  {
    id: 'call-senate',
    callerName: 'SENATE PRESIDENT',
    callerSub: 'Encrypted Line · National Assembly',
    voiceProfile: 'senator',
    accentBg: 'bg-rose-900',
    spokenLine:
      'Mister President, I am calling you as a friend. Drop that budget audit tonight, or we summon your Finance Minister live on television tomorrow morning. What is your answer?',
    choices: [
      {
        kind: 'reform',
        label: 'Refuse & Go Live on National TV First',
        desc: 'Expose the padding to Nigerians before they ambush you.',
        costLabel: '🧠 Peace ↑ · 🏛️ Senate Furious (-14%)',
        effect: { treasury: +5, hope: +12, mentalHealth: +10, cabalGrip: -14, headline: '📺 President exposes budget padding live — Senate erupts!' },
      },
      {
        kind: 'playbook',
        label: 'Quietly Drop Audit & Release ₦10T',
        desc: 'Buy instant peace in the Senate while citizens foot the bill.',
        costLabel: '💰 -₦10T · 🏛️ Senate Happy (+16%) · 🧠 Peace ↓',
        effect: { treasury: -10, hope: -9, mentalHealth: -11, cabalGrip: +16, headline: '🤝 Midnight Senate truce passes quietly; citizens suspect a deal.' },
      },
    ],
  },
  {
    id: 'call-spin',
    callerName: 'CHIEF SPIN DOCTOR',
    callerSub: 'Aso Rock Media War Room',
    voiceProfile: 'spindoctor',
    accentBg: 'bg-indigo-900',
    spokenLine:
      'Sir, the protest hashtag is trending number one across Nigeria right now! Give me the green light and we drop a tribal distraction in ten minutes. Yes or no?',
    choices: [
      {
        kind: 'reform',
        label: 'Say NO — Address Protesters Directly',
        desc: 'Face real anger honestly without poisoning the country.',
        costLabel: '🧠 Peace ↑ · 🏛️ Cabal Uneasy',
        effect: { treasury: -4, hope: +10, mentalHealth: +11, cabalGrip: -6, headline: '🎙️ President cancels spin war and meets youth leaders live.' },
      },
      {
        kind: 'playbook',
        label: 'Green-Light the Distraction Campaign',
        desc: 'Kill the protest trend in 2 hours while dividing the street.',
        costLabel: '🏛️ Cabal +14% · 🧠 Peace ↓↓ (-16%)',
        effect: { treasury: -3, hope: -11, mentalHealth: -16, cabalGrip: +14, headline: '🔥 Viral distraction splits timelines; citizens burn out.' },
      },
    ],
  },
];

const PLOT_TWISTS = [
  {
    title: '🐍 BREAKING: MYSTERIOUS SNAKE SWALLOWS ₦4T!',
    body: 'An agency accountant swears a spiritual python swallowed the missing funds. Treasury -₦4T, Twitter in tears laughing!',
    treasury: -4,
    hope: -5,
    mental: -4,
  },
  {
    title: '🎤 LIVE HOT-MIC MOMENT ON NTA!',
    body: 'You forgot to mute your mic and sighed “Abeg who send me this work?” — Nigerians actually LOVE the honesty! Hope +7%, Peace +5%!',
    treasury: 0,
    hope: +7,
    mental: +5,
  },
  {
    title: '🎭 LIVE SENATE FAINTING DRAMA!',
    body: 'A senior official dramatically collapsed in his chair the exact second auditors opened the spreadsheet. Citizens laugh through the stress (-4% Peace).',
    treasury: -2,
    hope: -3,
    mental: -4,
  },
  {
    title: '⚡ NEPA TIMING COMEDY!',
    body: 'The National Grid collapsed 4 minutes after the Power Minister cut a ribbon promising “24-hour light forever.” Peace -6%!',
    treasury: 0,
    hope: -5,
    mental: -6,
  },
];

const MAX_TURNS = 16; // 4 Full Years (Q1–Q4 per year!)

interface DecisionLog {
  turn: number;
  tileName: string;
  choiceLabel: string;
  kind: 'reform' | 'palliative' | 'playbook';
}

function clamp(v: number, min = 0, max = 100) {
  return Math.max(min, Math.min(max, v));
}

function renderTileIcon(id: number, className = 'h-3.5 w-3.5 sm:h-4 sm:w-4') {
  switch (id) {
    case 0: return <Crown className={className} />;
    case 1: return <Fuel className={className} />;
    case 2:
    case 19:
    case 30: return <Flame className={className} />;
    case 3: return <Zap className={className} />;
    case 4: return <Flame className={className} />;
    case 5: return <Ship className={className} />;
    case 6: return <Waypoints className={className} />;
    case 7: return <TrainFront className={className} />;
    case 8: return <Scale className={className} />;
    case 9: return <Landmark className={className} />;
    case 10: return <TrendingDown className={className} />;
    case 11:
    case 27: return <Radio className={className} />;
    case 12: return <Receipt className={className} />;
    case 13: return <Globe className={className} />;
    case 14: return <Newspaper className={className} />;
    case 15: return <ShoppingBag className={className} />;
    case 16: return <Plane className={className} />;
    case 17: return <Shield className={className} />;
    case 18: return <Swords className={className} />;
    case 20: return <Scale className={className} />;
    case 21: return <Gavel className={className} />;
    case 22: return <Building2 className={className} />;
    case 23: return <Landmark className={className} />;
    case 24: return <Zap className={className} />;
    case 25: return <GraduationCap className={className} />;
    case 26: return <Wheat className={className} />;
    case 28: return <HeartPulse className={className} />;
    case 29: return <Laptop className={className} />;
    case 31: return <Vote className={className} />;
    default: return <Landmark className={className} />;
  }
}

const DEED_VALUE: Record<number, string> = {
  1: '₦14T', 3: '₦16T', 4: '₦12T', 5: '₦10T', 6: '₦15T', 7: '₦13T',
  9: '₦12T', 10: '₦10T', 12: '₦8T', 13: '₦9T', 14: '₦6T', 15: '₦14T',
  17: '₦15T', 18: '₦13T', 20: '₦10T', 21: '₦8T', 22: '₦12T', 23: '₦14T',
  25: '₦14T', 26: '₦12T', 28: '₦15T', 29: '₦10T', 31: '₦18T',
};

/** Deterministic shuffle of the 3 choices per turn so the "good" option is never always on top! */
function getShuffledChoices<T>(choices: readonly T[], seed: number): T[] {
  const arr = [...choices];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = (seed * 7 + i * 3) % (i + 1);
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export default function App() {
  const [builderMode, setBuilderMode] = useState<'preset' | 'custom'>('preset');
  const [selectedCandidate, setSelectedCandidate] = useState<PresidentialCandidate>(CANDIDATES[0]);
  const [idealTargets, setIdealTargets] = useState<IdealNigeriaTargets>(DEFAULT_IDEAL_TARGETS);
  const [customConfig, setCustomConfig] = useState<CustomPresidentConfig>({
    name: '',
    skinTone: SKIN_TONES[1].hex,
    hair: 'afro',
    outfitColor: OUTFIT_COLORS[0].hex,
    backgroundId: 'reformer',
  });
  const [playerCallsign, setPlayerCallsign] = useState<string>(() => {
    try {
      return window.localStorage.getItem('the_playbook_callsign') || '';
    } catch {
      return '';
    }
  });
  const [started, setStarted] = useState(false);
  const [termNumber, setTermNumber] = useState<1 | 2>(1);
  const [showReElection, setShowReElection] = useState(false);
  const [electionResult, setElectionResult] = useState<string>('TERM 1 COMPLETE');
  const [turn, setTurn] = useState(1);
  const [tokenPos, setTokenPos] = useState(0);
  const [godfatherPos, setGodfatherPos] = useState(16);
  const [inspectedTile, setInspectedTile] = useState<BoardTile | null>(null);
  const [rolling, setRolling] = useState(false);
  const [diceTumbling, setDiceTumbling] = useState(false);
  const [rollNonce, setRollNonce] = useState(0);
  const [dice, setDice] = useState<[number, number]>([3, 4]);

  // Core Presidential & REAL Current Nigerian Economic Reality
  const [treasury, setTreasury] = useState(80);
  const [hope, setHope] = useState(68);
  const [mentalHealth, setMentalHealth] = useState(66);
  const [cabalGrip, setCabalGrip] = useState(55);

  const [fuelPrice, setFuelPrice] = useState(1050); // ₦/L
  const [ricePrice, setRicePrice] = useState(98000); // ₦ per 50kg bag
  const [dollarRate, setDollarRate] = useState(1580); // ₦/$
  const [powerMw, setPowerMw] = useState(4200); // National Grid MW
  const [security, setSecurity] = useState(52); // National Security Index (0..100%)

  const [sectorStatus, setSectorStatus] = useState<Record<number, SectorStatus>>({});
  const [sectorHistory, setSectorHistory] = useState<Record<number, SectorRecord>>({});
  const [seenCardIds, setSeenCardIds] = useState<string[]>([]);
  const [usedCallIds, setUsedCallIds] = useState<string[]>([]);
  const [usedAuditIds, setUsedAuditIds] = useState<number[]>([]);
  const [lastRollSummary, setLastRollSummary] = useState<string | null>(null);
  const [hopTrailIds, setHopTrailIds] = useState<number[]>([]);
  const [headline, setHeadline] = useState('Sworn in at Eagle Square — tap ROLL to govern Nigeria.');
  const [citizenVoice, setCitizenVoice] = useState(
    'Your Family Group Chat: "Fuel is ₦1,050/L and rice is ₦98,000. Let’s see what you actually do as President."'
  );
  const [shockNonce, setShockNonce] = useState(0);
  const [lastKind, setLastKind] = useState<'reform' | 'palliative' | 'playbook' | null>(null);
  const [logs, setLogs] = useState<DecisionLog[]>([]);

  // Active modals
  const [activeTile, setActiveTile] = useState<BoardTile | null>(null);
  const [activeDeckCard, setActiveDeckCard] = useState<DeckCard | null>(null);
  const [activeCall, setActiveCall] = useState<LiveCallEvent | null>(null);
  const [activeBudgetAudit, setActiveBudgetAudit] = useState<0 | 1 | null>(null);
  const [activeAnnualBudget, setActiveAnnualBudget] = useState<string | null>(null);
  const [leaders, setLeaders] = useState<LeaderboardEntry[]>([]);
  const [twistBanner, setTwistBanner] = useState<string | null>(null);
  const [impactToast, setImpactToast] = useState<string | null>(null);
  const [liveStats, setLiveStats] = useState<PlaybookLiveStats>({
    playingNow: 1,
    totalVisitors: 0,
    totalRegistered: 0,
    totalCompleted: 0,
  });
  const [specialNotice, setSpecialNotice] = useState<{ title: string; body: string; cta: string } | null>(null);
  const [gameOverReason, setGameOverReason] = useState<string | null>(null);
  const [selfMirrorPick, setSelfMirrorPick] = useState<string | null>(null);
  const [claimContact, setClaimContact] = useState('');
  const [claimName, setClaimName] = useState('');
  const [claimSaved, setClaimSaved] = useState(false);
  const [copiedChallenge, setCopiedChallenge] = useState(false);
  const [rivalChallenge, setRivalChallenge] = useState<{
    grade: string;
    fuel: number;
    rice: number;
    peace: number;
  } | null>(null);

  // Detect "?rival=GRADE|FUEL|RICE|PEACE" friend challenge link & fetch live registered player count!
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const raw = params.get('rival');
    if (raw) {
      const [grade, f, r, p] = raw.split('|');
      if (grade && f && r && p) {
        setRivalChallenge({ grade, fuel: Number(f), rice: Number(r), peace: Number(p) });
      }
    }
    // Record this visitor immediately in playbook_presence (even before tapping TAKE OATH!)
    void sendActiveHeartbeat(true).then(() => fetchPlaybookStats().then(setLiveStats));
    void fetchLeaderboard().then(setLeaders);
    const poll = window.setInterval(() => {
      void sendActiveHeartbeat(false).then(() => fetchPlaybookStats().then(setLiveStats));
    }, 25000);
    return () => window.clearInterval(poll);
  }, []);

  const currentEra = getCurrentEra(turn);

  const activeMonopolies = COLOR_SETS.map((set) => {
    const statuses = set.tileIds.map((id) => sectorStatus[id]);
    if (statuses.every((s) => s === 'reformed')) return { ...set, mode: 'reformed' as const };
    if (statuses.every((s) => s === 'exploited' || s === 'godfather')) return { ...set, mode: 'exploited' as const };
    return null;
  }).filter((m): m is NonNullable<typeof m> => Boolean(m));

  const activePlayerName =
    builderMode === 'custom'
      ? customConfig.name.trim() || playerCallsign.trim() || 'Citizen President'
      : playerCallsign.trim()
        ? `${playerCallsign.trim()} (${selectedCandidate.name.split(' ')[0]})`
        : selectedCandidate.name;

  const renderPresidentAvatar = (className = 'h-full w-full') =>
    builderMode === 'custom' ? (
      <CustomPresidentAvatar config={customConfig} className={className} />
    ) : (
      <img
        src={selectedCandidate.avatarUrl}
        alt={selectedCandidate.name}
        className={`${className} object-cover object-[50%_20%]`}
      />
    );

  const startWithActiveCharacter = () => {
    const baseCand =
      builderMode === 'custom'
        ? CANDIDATES.find((c) => c.id === customConfig.backgroundId) ?? CANDIDATES[0]
        : selectedCandidate;
    const displayName = activePlayerName;

    setTurn(1);
    setTermNumber(1);
    setShowReElection(false);
    setElectionResult('TERM 1 COMPLETE');
    setTokenPos(0);
    setGodfatherPos(16);
    setInspectedTile(null);
    setRolling(false);
    setDiceTumbling(false);
    setRollNonce(0);
    setTreasury(baseCand.startingTreasury);
    setHope(baseCand.startingHope);
    setMentalHealth(baseCand.startingMental);
    setCabalGrip(baseCand.startingCabal);
    setFuelPrice(1050);
    setRicePrice(98000);
    setDollarRate(1580);
    setPowerMw(4200);
    setSecurity(52);
    setSectorStatus({});
    setSectorHistory({});
    setSeenCardIds([]);
    setUsedCallIds([]);
    setUsedAuditIds([]);
    setLastRollSummary(null);
    setHopTrailIds([]);
    setHeadline(`${displayName} sworn in at Eagle Square — tap ROLL to govern Nigeria.`);
    setCitizenVoice(
      'Your Family Group Chat: "Fuel is ₦1,050/L and rice is ₦98,000. Let’s see if your policies actually reach our table."'
    );
    setShockNonce(0);
    setLastKind(null);
    setLogs([]);
    setActiveTile(null);
    setActiveDeckCard(null);
    setSpecialNotice(null);
    setGameOverReason(null);
    setSelfMirrorPick(null);
    setClaimContact('');
    setClaimName('');
    setClaimSaved(false);
    setImpactToast(null);
    setStarted(true);
    // Log player registration live to Supabase!
    void logPlayerStart(displayName, builderMode).then(() =>
      fetchPlaybookStats().then(setLiveStats)
    );
  };

  const resetGame = () => {
    setStarted(false);
  };

  const advanceGodfatherTurn = (currentStatuses: Record<number, SectorStatus>) => {
    const gStep = 2 + Math.floor(Math.random() * 5);
    const nextG = (godfatherPos + gStep) % BOARD_TILES.length;
    setGodfatherPos(nextG);
    const gTile = BOARD_TILES[nextG];
    if (gTile.type === 'sector' && (!currentStatuses[gTile.id] || currentStatuses[gTile.id] === 'unclaimed')) {
      setSectorStatus((prev) => ({ ...prev, [gTile.id]: 'godfather' }));
      setMentalHealth((m) => clamp(m - 3));
      setRicePrice((r) => Math.min(165000, r + 3500));
      setHeadline(`CABAL ALERT: The Godfather quietly captured ${gTile.name} — street prices creep up!`);
    }
  };

  const checkEndOfTerm = (nextTurn: number, nextTreasury: number, nextCabal: number) => {
    if (nextCabal <= 5) {
      setElectionResult('IMPEACHED BY SENATE');
      setGameOverReason('IMPEACHED BY THE SENATE & CABAL — You fought entrenched interests without building political cover.');
      return true;
    }
    if (nextTreasury <= 0) {
      setElectionResult('TREASURY BANKRUPT');
      setGameOverReason('TREASURY BANKRUPT — Federal accounts ran dry and salaries froze before Election Day.');
      return true;
    }
    if (nextTurn > MAX_TURNS) {
      if (termNumber === 1) {
        // End of Term 1 -> Trigger Re-Election Campaign Night!
        setShowReElection(true);
        return true;
      }
      const { overallPct } = computeIdealNigeriaProgress(idealTargets, {
        fuel: fuelPrice,
        rice: ricePrice,
        powerMw,
        security,
      });
      setElectionResult(`2-TERM LEGACY (8 YRS) · ${overallPct}% OF IDEAL NIGERIA`);
      setGameOverReason('8-YEAR TWO-TERM LEGACY COMPLETE — History has recorded your impact on Nigeria.');
      return true;
    }
    return false;
  };

  const handleRollDice = () => {
    if (rolling || activeTile || activeDeckCard || specialNotice || gameOverReason) return;
    setRolling(true);
    setDiceTumbling(true);
    playDiceRoll();

    // Fair standard 6-sided dice (previous * 5 bug prevented 6 from ever rolling!)
    const d1 = 1 + Math.floor(Math.random() * 6);
    const d2 = 1 + Math.floor(Math.random() * 6);
    const steps = d1 + d2;
    const isDoubles = d1 === d2;

    // Trigger 3D cube spin directly to the rolled faces
    setDice([d1, d2]);
    setRollNonce((n) => n + 1);
    setLastRollSummary(null);
    setHopTrailIds([]);

    // Wait for the 0.94s 3D tumble + bounce settle to finish
    setTimeout(() => {
      setDiceTumbling(false);
      setLastRollSummary(
        `Rolled ${d1} + ${d2} = ${steps}${isDoubles ? ' (DOUBLES!)' : ''} · Counting...`
      );

      // Brief pause so player reads the landed dice before the token hops
      setTimeout(() => {
        let step = 0;
        let cur = tokenPos;
        const trail: number[] = [];

        const hopTimer = setInterval(() => {
          step++;
          cur = (cur + 1) % BOARD_TILES.length;
          trail.push(cur);
          setHopTrailIds([...trail]);
          setTokenPos(cur);
          setLastRollSummary(`STEP ${step} / ${steps} → ${BOARD_TILES[cur].shortName}`);
          playTokenHop(step);

          if (cur === 0 && step < steps) {
            setTreasury((t) => t + 18);
            setHeadline('Passed ASO ROCK GO! +₦18T Federal Allocation cleared into Treasury.');
          }

          if (step >= steps) {
            clearInterval(hopTimer);
            const landed = BOARD_TILES[cur];
            setLastRollSummary(
              `Rolled ${d1} + ${d2} = ${steps}${isDoubles ? ' (DOUBLES!)' : ''} → ${landed.shortName}`
            );
            // 450ms landing beat so the player clearly sees where the token stopped before the modal opens
            setTimeout(() => {
              setRolling(false);
              resolveLanding(landed);
            }, 450);
          }
        }, 185);
      }, 220);
    }, 950);
  };

  const drawUnseenCard = (deck: DeckCard[]): DeckCard => {
    const unseen = deck.filter((c) => !seenCardIds.includes(c.id));
    const pool = unseen.length > 0 ? unseen : deck;
    const picked = pool[Math.floor(Math.random() * pool.length)];
    setSeenCardIds((prev) =>
      unseen.length > 0 ? [...prev, picked.id] : [picked.id]
    );
    return picked;
  };

  const resolveLanding = (tile: BoardTile) => {
    if (tile.type === 'sector') {
      setActiveTile(tile);
      return;
    }
    if (tile.type === 'news') {
      setActiveDeckCard(drawUnseenCard(BREAKING_NEWS_CARDS));
      return;
    }
    if (tile.type === 'playbook') {
      setActiveDeckCard(drawUnseenCard(PLAYBOOK_CARDS));
      return;
    }
    if (tile.type === 'go') {
      setTreasury((t) => t + 20);
      setHeadline('Federal Allocation Day! +₦20T cleared into Aso Rock Treasury.');
      setSpecialNotice({
        title: 'FEDERAL ALLOCATION DAY',
        body: 'Oil & tax remittances cleared into Aso Rock (+₦20T). Governors are already calling for their share.',
        cta: 'Continue Ruling',
      });
      return;
    }
    if (tile.type === 'summit') {
      setHope((h) => clamp(h - 6));
      setMentalHealth((m) => clamp(m - 4));
      setDollarRate((d) => Math.min(2400, d + 35));
      setHeadline('Global Summit Trip — Cabinet rests abroad while local inflation bites.');
      setCitizenVoice('Your Sister on WhatsApp: "Another 40-man foreign trip while we’re paying ₦1,100 for fuel?"');
      setSpecialNotice({
        title: 'GLOBAL SUMMIT TRIP',
        body: 'You escaped domestic heat for a week. Public Hope dipped (-6%) and the Naira slipped +₦35/$ while you were away.',
        cta: 'Fly Back to Abuja',
      });
      return;
    }
    if (tile.type === 'tribunal') {
      setCabalGrip((c) => clamp(c - 8));
      setTreasury((t) => Math.max(0, t - 6));
      setHeadline('Senate Hearing! Lawmakers grilled your ministers and delayed budget release.');
      setSpecialNotice({
        title: 'LIVE SENATE HEARING',
        body: 'Angry lawmakers dragged your cabinet into a televised hearing. Legal lobbying and concessions cost ₦6T and -8% Senate Backing.',
        cta: 'Exit Senate Chamber',
      });
      return;
    }
    if (tile.type === 'grid-collapse') {
      setMentalHealth((m) => clamp(m - 10));
      setHope((h) => clamp(h - 8));
      setPowerMw((mw) => Math.max(1200, mw - 1100));
      setTokenPos(8);
      setHeadline('NATIONAL GRID COLLAPSE! 18-hour blackout triggers emergency Senate hearing.');
      setCitizenVoice('Your Mom: "No light since yesterday. Freezer food is spoiling and fuel for gen just finished."');
      setSpecialNotice({
        title: 'NATIONAL GRID COLLAPSE!',
        body: 'The entire country went dark for 18 hours. Power dropped -1,100 MW, Citizen Peace -10%, and the Senate summoned you.',
        cta: 'Face the Senate',
      });
    }
  };

  const applyChoice = (choice: TileChoice, tileName: string, sectorId?: number) => {
    playStamp(choice.kind);

    const wasGodfather = sectorId !== undefined && sectorStatus[sectorId] === 'godfather';
    const godfatherTax = wasGodfather && choice.kind !== 'reform' ? -4 : 0;
    const monopolyMentalBonus =
      activeMonopolies.filter((m) => m.mode === 'reformed').length * 3 -
      activeMonopolies.filter((m) => m.mode === 'exploited').length * 3;

    const nextTreasury = Math.max(0, treasury + choice.effect.treasury + godfatherTax);
    const nextHope = clamp(hope + choice.effect.hope);
    const nextMental = clamp(mentalHealth + choice.effect.mentalHealth + monopolyMentalBonus);
    const nextCabal = clamp(cabalGrip + choice.effect.cabalGrip);
    const nextTurn = turn + 1;

    // Move REAL Nigerian Economic & Security Reality based on your exact policy choice!
    const fuelDelta = choice.kind === 'reform' ? -75 : choice.kind === 'palliative' ? +25 : +115;
    const riceDelta = choice.kind === 'reform' ? -8500 : choice.kind === 'palliative' ? +2500 : +11500;
    const secDelta = choice.kind === 'reform' ? +6 : choice.kind === 'palliative' ? -2 : -7;
    const nextFuel = Math.max(580, Math.min(1950, fuelPrice + fuelDelta));
    const nextRice = Math.max(48000, Math.min(185000, ricePrice + riceDelta));

    setSecurity((s) => clamp(s + secDelta));

    if (choice.kind === 'reform') {
      setFuelPrice(nextFuel);
      setRicePrice(nextRice);
      setDollarRate((d) => Math.max(850, d - 95));
      setPowerMw((mw) => Math.min(14000, mw + 950));
    } else if (choice.kind === 'palliative') {
      setFuelPrice(nextFuel);
      setRicePrice(nextRice);
      setDollarRate((d) => Math.min(2300, d + 40));
      setPowerMw((mw) => Math.max(2400, mw - 120));
    } else {
      setFuelPrice(nextFuel);
      setRicePrice(nextRice);
      setDollarRate((d) => Math.min(2650, d + 125));
      setPowerMw((mw) => Math.max(1500, mw - 420));
    }

    // Juicy post-signature delta banner so players feel the exact consequence AFTER committing!
    const fmt = (n: number, unit = '') => `${n >= 0 ? '+' : ''}${n}${unit}`;
    setImpactToast(
      `SIGNED! ⛽ Fuel ${fmt(fuelDelta)} · 🍚 Rice ${riceDelta >= 0 ? '+' : '-'}₦${(Math.abs(riceDelta) / 1000).toFixed(1)}k · 🛡️ Sec ${fmt(secDelta, '%')} · 🧠 Peace ${fmt(choice.effect.mentalHealth, '%')}`
    );
    setTimeout(() => setImpactToast(null), 3200);

    setTreasury(nextTreasury);
    setHope(nextHope);
    setMentalHealth(nextMental);
    setCabalGrip(nextCabal);
    setHeadline(choice.effect.headline);
    const voices = CITIZEN_VOICES[choice.kind];
    setCitizenVoice(voices[turn % voices.length]);
    setLastKind(choice.kind);
    setShockNonce((n) => n + 1);

    const updatedStatuses = { ...sectorStatus };
    if (sectorId !== undefined) {
      updatedStatuses[sectorId] =
        choice.kind === 'reform' ? 'reformed' : choice.kind === 'palliative' ? 'patched' : 'exploited';
      setSectorStatus(updatedStatuses);
      setSectorHistory((prev) => ({
        ...prev,
        [sectorId]: {
          turn,
          choiceLabel: choice.label,
          kind: choice.kind,
          revision: (prev[sectorId]?.revision ?? 0) + 1,
        },
      }));
    }

    setLogs((prev) => [...prev, { turn, tileName, choiceLabel: choice.label, kind: choice.kind }]);
    setActiveTile(null);
    setActiveDeckCard(null);
    setActiveCall(null);
    setTwistBanner(null);
    setTurn(nextTurn);

    if (!checkEndOfTerm(nextTurn, nextTreasury, nextCabal)) {
      setTimeout(() => {
        advanceGodfatherTurn(updatedStatuses);
        // Annual National Budget stays anchored to real fiscal years (Year 2 & Year 4 only).
        // Calls & Budget Audits now fire unpredictably from live dice/pressure conditions!
        if (nextTurn === 5) {
          setActiveAnnualBudget(`YEAR ${termNumber === 2 ? 6 : 2}`);
          return;
        }
        if (nextTurn === 12) {
          setActiveAnnualBudget(`YEAR ${termNumber === 2 ? 8 : 4}`);
          return;
        }

        const isDoubles = dice[0] === dice[1];
        const unusedCalls = LIVE_CALLS.filter((c) => !usedCallIds.includes(c.id));
        const unusedAudits = ([0, 1] as const).filter((id) => !usedAuditIds.includes(id));

        const callChance =
          (ricePrice >= 102000 || fuelPrice >= 1120 || nextCabal <= 35 || nextMental <= 48 ? 0.34 : 0.17) +
          (isDoubles ? 0.18 : 0);
        const auditChance =
          (nextTreasury <= 48 || isDoubles ? 0.28 : 0.14);

        const rollEvent = Math.random();
        if (nextTurn >= 3 && unusedCalls.length > 0 && rollEvent < callChance) {
          // Pick a context-aware call when possible (Mummy if prices hurt, Senate if cabal low)
          const picked =
            (ricePrice >= 102000 || fuelPrice >= 1100) && unusedCalls.find((c) => c.id === 'call-mummy')
              ? unusedCalls.find((c) => c.id === 'call-mummy')!
              : nextCabal <= 42 && unusedCalls.find((c) => c.id === 'call-senate')
                ? unusedCalls.find((c) => c.id === 'call-senate')!
                : unusedCalls[Math.floor(Math.random() * unusedCalls.length)];
          setUsedCallIds((prev) => [...prev, picked.id]);
          setActiveCall(picked);
        } else if (nextTurn >= 4 && unusedAudits.length > 0 && rollEvent < callChance + auditChance) {
          const pickedAudit = unusedAudits[Math.floor(Math.random() * unusedAudits.length)];
          setUsedAuditIds((prev) => [...prev, pickedAudit]);
          setActiveBudgetAudit(pickedAudit);
        } else if (Math.random() < 0.28) {
          // Unpredictable Nigerian Political Plot Twist!
          const twist = PLOT_TWISTS[Math.floor(Math.random() * PLOT_TWISTS.length)];
          playBetrayalSting();
          setTreasury((t) => Math.max(0, t + twist.treasury));
          setHope((h) => clamp(h + twist.hope));
          setMentalHealth((m) => clamp(m + twist.mental));
          setTwistBanner(`${twist.title} — ${twist.body}`);
          setTimeout(() => setTwistBanner(null), 5500);
        }
      }, 380);
    }
  };

  const dismissSpecial = () => {
    setSpecialNotice(null);
    const nextTurn = turn + 1;
    setTurn(nextTurn);
    if (!checkEndOfTerm(nextTurn, treasury, cabalGrip)) {
      setTimeout(() => advanceGodfatherTurn(sectorStatus), 300);
    }
  };

  const reformCount = logs.filter((l) => l.kind === 'reform').length;
  const playbookCount = logs.filter((l) => l.kind === 'playbook').length;
  const palliativeCount = logs.filter((l) => l.kind === 'palliative').length;

  /** Reveals how well they understood political trade-offs, where their stress limit snapped, and what to do next */
  const getDeepDiagnosis = () => {
    const firstCrack = logs.find((l) => l.kind === 'playbook' || l.kind === 'palliative');
    const politicalRealityScore = clamp(
      Math.round(
        (treasury > 15 ? 25 : 8) +
          (cabalGrip > 15 ? 25 : 8) +
          (mentalHealth >= 55 ? 25 : 10) +
          (ricePrice <= 95000 ? 25 : 10)
      ),
      18,
      96
    );

    const blindSpot =
      treasury <= 15
        ? 'You underestimated how fast unbudgeted reforms & subsidies drain federal reserves.'
        : cabalGrip <= 20
          ? 'You fought Senators, Governors & oil cabals all at once without building a political coalition.'
          : playbookCount >= 3
            ? 'Under pressure, you reached for fear, levies & distractions — the exact playbook citizens hate.'
            : palliativeCount >= 3
              ? 'You leaned on short-term handouts that feel good for 48 hours but never fix inflation or power.'
              : 'You balanced hard trade-offs, but saw how slow real structural change feels to impatient households.';

    const mentalLimit = firstCrack
      ? `Your pressure limit showed on Turn ${firstCrack.turn} (${firstCrack.tileName}), when you chose “${firstCrack.choiceLabel}” instead of absorbing the harder reform hit.`
      : 'You held your nerve without folding into dirty politics — even as the system pushed back hard.';

    const actionSteps = [
      'Track local power, not just Aso Rock: hold your State Governor, Senator & LGA Chairman accountable for FAAC allocations.',
      'Protect your mental health from outrage-bait: step back from viral tribal distractions designed to exhaust citizens into apathy.',
      'Learn the real math before Election Day: ask every candidate HOW they will fund power, food security, and FX — not just slogans.',
    ];

    // THE BALLOT MIRROR: Reveals which real-life political governing style / voter camp your OWN performance matched!
    const ballotMirror =
      playbookCount >= reformCount && playbookCount >= 3
        ? {
            camp: 'THE ESTABLISHMENT / STATUS-QUO PLAYBOOK',
            irony:
              'Plot twist: you might fiercely criticize "the system" on social media — yet when real pressure hit your desk, you governed using the exact coalition deals, levies, and survival tactics of an Establishment incumbent. Maybe the leader you hate most is closer to how you’d govern than you thought.',
          }
        : reformCount >= 4 && cabalGrip > 15
          ? {
              camp: 'THE DISRUPTOR / INSTITUTIONAL REFORMER',
              irony:
                'Your actions matched an anti-establishment reformer willing to take heat from cabals to fix long-term institutions — though you also felt why voters grow impatient while reforms take time.',
            }
          : palliativeCount >= reformCount
            ? {
                camp: 'THE POPULIST / COALITION COMPROMISER',
                irony:
                  'You leaned toward immediate street relief, subsidies, and keeping political peace — the exact populist instinct that wins loud rallies even when long-term debt quietly piles up.',
              }
            : {
                camp: 'THE EXHAUSTED UNDECIDED / SILENT BOYCOTT',
                irony:
                  'Caught between angry lawmakers, tight funds, and stressed households, your term mirrored the exact burnout that makes millions of Nigerians tempted to stay home on Election Day.',
              };

    return { politicalRealityScore, blindSpot, mentalLimit, actionSteps, ballotMirror };
  };

  const diagnosis = getDeepDiagnosis();

  const computeGrade = () => {
    const { overallPct } = computeIdealNigeriaProgress(idealTargets, {
      fuel: fuelPrice,
      rice: ricePrice,
      powerMw,
      security,
    });
    const ricePts =
      ricePrice <= 65000 ? 28 : ricePrice <= 75000 ? 22 : ricePrice <= 90000 ? 14 : ricePrice <= 98000 ? 8 : 2;
    const fuelPts = fuelPrice <= 700 ? 14 : fuelPrice <= 850 ? 10 : fuelPrice <= 1000 ? 6 : 2;
    const peacePts = mentalHealth * 0.28;
    const realityPts = diagnosis.politicalRealityScore * 0.22;
    const goalPts = overallPct * 0.14;
    const ousted = cabalGrip <= 5 || treasury <= 0;

    // Reformers who fixed prices & citizen peace shouldn't be stamped 'F' just for angering cabals —
    // apply a fair -14 political survival penalty and cap at B+ instead!
    const rawScore = ricePts + fuelPts + peacePts + realityPts + goalPts - (ousted ? 14 : 0);

    if (ousted) {
      if (rawScore >= 66) return 'B+';
      if (rawScore >= 56) return 'B';
      if (rawScore >= 46) return 'C+';
      if (rawScore >= 36) return 'C';
      if (rawScore >= 26) return 'D-';
      return 'F';
    }

    if (rawScore >= 86) return 'S';
    if (rawScore >= 76) return 'A';
    if (rawScore >= 65) return 'B+';
    if (rawScore >= 54) return 'C';
    if (rawScore >= 42) return 'D-';
    return 'F';
  };
  const finalGrade = computeGrade();

  const buildShareText = () => {
    const base = `${window.location.origin}${window.location.pathname}`;
    const url = `${base}?rival=${encodeURIComponent(`${finalGrade}|${fuelPrice}|${ricePrice}|${mentalHealth}`)}`;
    return {
      url,
      text: `I just ruled Nigeria in THE PLAYBOOK — Grade: ${finalGrade} | Fuel: ₦${fuelPrice}/L | Rice: ₦${ricePrice.toLocaleString()} | Citizen Peace: ${mentalHealth}%. Think running Nigeria is easy? Beat my term: ${url}`,
    };
  };

  // Log completed term once when gameOverReason appears!
  useEffect(() => {
    if (!gameOverReason) return;
    const { overallPct } = computeIdealNigeriaProgress(idealTargets, {
      fuel: fuelPrice,
      rice: ricePrice,
      powerMw,
      security,
    });
    void logPlayerCompletion({
      playerName: activePlayerName,
      candidateMode: builderMode,
      finalGrade,
      fuelPrice,
      ricePrice,
      powerMw,
      securityPct: security,
      mentalHealth,
      idealPct: overallPct,
      archetype: getArchetype().title,
    }).then(() => {
      void fetchPlaybookStats().then(setLiveStats);
      void fetchLeaderboard().then(setLeaders);
    });
  }, [gameOverReason]);

  const handleCopyChallenge = () => {
    const { text } = buildShareText();
    void navigator.clipboard?.writeText(text);
    setCopiedChallenge(true);
    setTimeout(() => setCopiedChallenge(false), 3000);
  };

  const handleShareWhatsApp = () => {
    const { text } = buildShareText();
    window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, '_blank', 'noopener,noreferrer');
  };

  const handleShareX = () => {
    const { text } = buildShareText();
    window.open(`https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}`, '_blank', 'noopener,noreferrer');
  };

  const getArchetype = () => {
    if (playbookCount >= reformCount && playbookCount >= 3) {
      return {
        title: 'THE ACCIDENTAL GODFATHER',
        badge: 'ENTERED AS A SAINT, LEFT WITH THE PLAYBOOK',
        summary: 'You promised change at Eagle Square, then discovered how addictive distractions, levies, and Senate deals are — while households ran on pure vibes and anxiety.',
        familyImpact: `Under your term, a bag of rice hit ₦${ricePrice.toLocaleString()} and fuel hit ₦${fuelPrice}/L. Even your own family group chat muted you.`,
      };
    }
    if (reformCount >= 4) {
      return {
        title: 'THE LONE REFORMER',
        badge: 'FIXED THE COUNTRY, LOST EVERY OWAMBE INVITE',
        summary: 'You actually fought oil cabals and budget padding to drop prices and boost power — and the Senate hasn’t invited you to a single party since.',
        familyImpact: `Your reforms brought rice to ₦${ricePrice.toLocaleString()}, fuel to ₦${fuelPrice}/L, and power to ${powerMw.toLocaleString()} MW — families can finally sleep without generator smoke.`,
      };
    }
    if (palliativeCount >= reformCount) {
      return {
        title: 'THE COMMITTEE CHAIRMAN',
        badge: '4 COMMITTEES TO INVESTIGATE THE FIRST COMMITTEE',
        summary: 'You handed out quick relief, ribbon-cuttings, and press statements while inflation quietly did push-ups in the background.',
        familyImpact: `5kg rice bags calmed the street for 48 hours, but rice ended at ₦${ricePrice.toLocaleString()} and your uncle is still asking for urgent ₦20k.`,
      };
    }
    return {
      title: 'THE VIBES & INSHALLAH PRESIDENT',
      badge: 'BALANCING SENATE, CABALS & TWITTER AT ONCE',
      summary: 'You survived Aso Rock by improvising between angry lawmakers, empty coffers, and viral X trends — now you know why politics isn’t easy.',
      familyImpact: `Fuel settled at ₦${fuelPrice}/L and rice at ₦${ricePrice.toLocaleString()}. Families survived on pure resilience and humor.`,
    };
  };

  // LAUNCH SCREEN WITH 3D AFRO-TOON PRESIDENTIAL CANDIDATE PICKER
  if (!started) {
    return (
      <div className="tabletop-bg flex min-h-screen flex-col items-center justify-center px-4 py-6">
        <div className="monopoly-board-surface w-full max-w-3xl rounded-2xl p-5 sm:p-8">
          <div className="text-center">
            <div className="mx-auto mb-2.5 inline-flex items-center gap-2 rounded-full border-2 border-[#1D2B24] bg-[#0B291E] px-4 py-1 text-[10px] font-bold tracking-[0.22em] text-[#E6C57A] uppercase">
              <Crown className="h-3.5 w-3.5" /> If You Were President of Nigeria
            </div>
            <h1 className="font-monopoly text-4xl font-bold tracking-wider text-[#111D18] uppercase sm:text-5xl">
              THE PLAYBOOK
            </h1>
            <p className="font-editorial mt-1 text-sm italic text-[#364940] sm:text-base">
              “Everyone says Nigerian politics is easy — until you sit at the desk.”
            </p>
            <p className="mx-auto mt-2 max-w-xl text-xs leading-relaxed font-medium text-[#2A3B33] sm:text-sm">
              <strong>4 Real Years (16 Quarters) → Re-Election Campaign → Optional Term 2.</strong> Set your Day-1 Promise for Nigeria and see if you keep it under real pressure.
            </p>
            <div className="mt-2 inline-flex items-center gap-2 rounded-full border border-emerald-700/25 bg-emerald-50 px-3 py-1 text-[11px] font-bold text-emerald-950">
              <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-500" />
              <span>
                {liveStats.playingNow.toLocaleString()} Online · {liveStats.totalVisitors.toLocaleString()} Visitors · {liveStats.totalRegistered.toLocaleString()} Players · {liveStats.totalCompleted.toLocaleString()} Terms
              </span>
            </div>

            {/* Clear 3-Part Outline of What THE PLAYBOOK Reveals */}
            <div className="mt-4 grid grid-cols-1 gap-2 text-left text-[11px] sm:grid-cols-3">
              <div className="rounded-xl border border-[#1D2E25]/20 bg-white/80 p-2.5">
                <div className="font-monopoly text-[11px] font-bold tracking-wider text-[#0B291E] uppercase">
                  1. Political Reality
                </div>
                <p className="mt-0.5 leading-snug text-[#34463D]">
                  Reveals how little we know about federal funds, Senate hearings, cabals & why not everyone agrees.
                </p>
              </div>
              <div className="rounded-xl border border-[#1D2E25]/20 bg-white/80 p-2.5">
                <div className="font-monopoly text-[11px] font-bold tracking-wider text-[#8C5E14] uppercase">
                  2. Limit & Mental Health
                </div>
                <p className="mt-0.5 leading-snug text-[#34463D]">
                  Pinpoints your stress limit under pressure and shows how policy shocks hit 200 citizens’ mental peace.
                </p>
              </div>
              <div className="rounded-xl border border-[#1D2E25]/20 bg-white/80 p-2.5">
                <div className="font-monopoly text-[11px] font-bold tracking-wider text-emerald-900 uppercase">
                  3. Impact & Next Steps
                </div>
                <p className="mt-0.5 leading-snug text-[#34463D]">
                  Shows how your choices hit your family & Nigerians at large — and what we actually need to do next.
                </p>
              </div>
            </div>
          </div>

          {/* STEP 1: DESIGN YOUR OWN IDEAL NIGERIA TARGETS BEFORE PICKING YOUR CANDIDATE! */}
          {(() => {
            const evalResult = evaluateIdealNigeriaTargets(idealTargets);
            const badgeStyle =
              evalResult.tone === 'bad'
                ? 'bg-rose-700 text-white'
                : evalResult.tone === 'warn'
                  ? 'bg-amber-600 text-white'
                  : evalResult.tone === 'miracle'
                    ? 'bg-gradient-to-r from-amber-500 to-rose-600 text-white'
                    : evalResult.tone === 'bold'
                      ? 'bg-emerald-700 text-[#F3D792]'
                      : 'bg-[#0B291E] text-[#F3D792]';
            const labelColor = (tone: 'bad' | 'warn' | 'good' | 'bold') =>
              tone === 'bad'
                ? 'text-rose-700'
                : tone === 'warn'
                  ? 'text-amber-700'
                  : tone === 'bold'
                    ? 'text-emerald-800'
                    : 'text-sky-800';

            return (
              <div className="mt-4 rounded-xl border-2 border-[#0B291E]/35 bg-white/90 p-3.5 text-left shadow-sm">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-monopoly text-xs font-bold tracking-wider text-[#0B291E] uppercase">
                    STEP 1 · DESIGN YOUR IDEAL NIGERIA (YOUR 4-YEAR PROMISE)
                  </span>
                  <span className={`rounded px-2 py-0.5 font-monopoly text-[10px] font-bold uppercase ${badgeStyle}`}>
                    {evalResult.badge}
                  </span>
                </div>
                <p
                  className={`mt-1 text-[11px] font-semibold ${
                    evalResult.tone === 'bad' ? 'text-rose-800' : 'text-[#3A4D44]'
                  }`}
                >
                  {evalResult.comment}
                </p>
                <div className="mt-2.5 grid grid-cols-2 gap-3 text-[11px] sm:grid-cols-4">
                  <div>
                    <div className="flex justify-between font-bold text-[#14201A]">
                      <span>⛽ Fuel Goal</span>
                      <span className="font-monopoly text-emerald-800">₦{idealTargets.fuel}/L</span>
                    </div>
                    <input
                      type="range"
                      min={500}
                      max={1000}
                      step={50}
                      value={idealTargets.fuel}
                      onChange={(e) => setIdealTargets((p) => ({ ...p, fuel: Number(e.target.value) }))}
                      className="mt-1 h-1.5 w-full cursor-pointer accent-emerald-700"
                    />
                    <div className={`mt-0.5 text-[9.5px] font-bold ${labelColor(evalResult.fuel.tone)}`}>
                      {evalResult.fuel.label}
                    </div>
                  </div>
                  <div>
                    <div className="flex justify-between font-bold text-[#14201A]">
                      <span>🍚 Food &amp; Agric</span>
                      <span className="font-monopoly text-emerald-800">₦{(idealTargets.rice / 1000).toFixed(0)}k</span>
                    </div>
                    <input
                      type="range"
                      min={45000}
                      max={95000}
                      step={5000}
                      value={idealTargets.rice}
                      onChange={(e) => setIdealTargets((p) => ({ ...p, rice: Number(e.target.value) }))}
                      className="mt-1 h-1.5 w-full cursor-pointer accent-amber-600"
                    />
                    <div className={`mt-0.5 text-[9.5px] font-bold ${labelColor(evalResult.rice.tone)}`}>
                      {evalResult.rice.label}
                    </div>
                  </div>
                  <div>
                    <div className="flex justify-between font-bold text-[#14201A]">
                      <span>⚡ Power &amp; Edu</span>
                      <span className="font-monopoly text-emerald-800">{(idealTargets.powerMw / 1000).toFixed(1)}k MW</span>
                    </div>
                    <input
                      type="range"
                      min={5000}
                      max={12000}
                      step={500}
                      value={idealTargets.powerMw}
                      onChange={(e) => setIdealTargets((p) => ({ ...p, powerMw: Number(e.target.value) }))}
                      className="mt-1 h-1.5 w-full cursor-pointer accent-sky-600"
                    />
                    <div className={`mt-0.5 text-[9.5px] font-bold ${labelColor(evalResult.power.tone)}`}>
                      {evalResult.power.label}
                    </div>
                  </div>
                  <div>
                    <div className="flex justify-between font-bold text-[#14201A]">
                      <span>🛡️ Safety ↑</span>
                      <span className="font-monopoly text-emerald-800">{idealTargets.security}%</span>
                    </div>
                    <input
                      type="range"
                      min={60}
                      max={100}
                      step={5}
                      value={idealTargets.security}
                      onChange={(e) => setIdealTargets((p) => ({ ...p, security: Number(e.target.value) }))}
                      className="mt-1 h-1.5 w-full cursor-pointer accent-emerald-700"
                    />
                    <div className={`mt-0.5 text-[9.5px] font-bold ${labelColor(evalResult.security.tone)}`}>
                      {evalResult.security.label}
                    </div>
                  </div>
                </div>
              </div>
            );
          })()}

          {/* STEP 2: PICK PRESET vs MAKE YOUR OWN PRESIDENT TOGGLE */}
          <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
            <span className="font-monopoly text-[11px] font-bold tracking-wider text-[#34463D] uppercase">
              STEP 2 · WHO CAN DELIVER IT?
            </span>
            <button
              onClick={() => setBuilderMode('preset')}
              className={`font-monopoly cursor-pointer rounded-xl border-2 px-4 py-2 text-xs font-bold tracking-wider uppercase transition ${
                builderMode === 'preset'
                  ? 'border-[#0B291E] bg-[#0B291E] text-[#F3D792]'
                  : 'border-[#2B3D34]/35 bg-white/80 text-[#23332B] hover:bg-white'
              }`}
            >
              Pick a Candidate
            </button>
            <button
              onClick={() => setBuilderMode('custom')}
              className={`font-monopoly cursor-pointer rounded-xl border-2 px-4 py-2 text-xs font-bold tracking-wider uppercase transition ${
                builderMode === 'custom'
                  ? 'border-[#0B291E] bg-[#0B291E] text-[#F3D792]'
                  : 'border-[#2B3D34]/35 bg-white/80 text-[#23332B] hover:bg-white'
              }`}
            >
              ✨ Make Your Own President
            </button>
          </div>

          {builderMode === 'preset' ? (
            /* 3D Afro-Toon Candidate Picker */
            <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
              {CANDIDATES.map((cand) => {
                const active = selectedCandidate.id === cand.id;
                return (
                  <button
                    key={cand.id}
                    onClick={() => setSelectedCandidate(cand)}
                    className={`group flex cursor-pointer flex-col overflow-hidden rounded-xl border-2 text-left transition ${
                      active
                        ? 'border-[#0B291E] bg-[#0B291E] text-white shadow-xl ring-2 ring-[#D99B26]'
                        : 'border-[#2B3D34]/40 bg-white/85 text-[#14201A] hover:border-[#0B291E]'
                    }`}
                  >
                    <div className="relative aspect-[4/3] w-full overflow-hidden bg-gradient-to-br from-[#0F3527] via-[#0B261C] to-[#1A2A22] sm:aspect-auto sm:h-40">
                      <img
                        src={cand.avatarUrl}
                        alt={cand.name}
                        loading="eager"
                        decoding="sync"
                        className="h-full w-full object-cover object-[50%_20%] transition duration-300 group-hover:scale-105"
                      />
                      <span className="font-monopoly absolute bottom-2 left-2 rounded bg-black/75 px-2 py-0.5 text-[10px] font-bold tracking-wider text-[#F3D792] uppercase">
                        {cand.role}
                      </span>
                    </div>
                    <div className="p-3">
                      <div className="font-monopoly text-base font-bold tracking-wide uppercase">
                        {cand.name}
                      </div>
                      <p className={`mt-0.5 text-[11px] italic ${active ? 'text-emerald-200' : 'text-[#44584E]'}`}>
                        {cand.tagline}
                      </p>
                      <p className={`mt-1.5 text-[10px] font-bold ${active ? 'text-[#F3D792]' : 'text-emerald-800'}`}>
                        {cand.perk}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          ) : (
            /* CUSTOM PRESIDENT CHARACTER CREATOR */
            <div className="mt-4 grid grid-cols-1 items-center gap-4 rounded-2xl border-2 border-[#1D2E25]/30 bg-white/90 p-4 text-left sm:grid-cols-12">
              <div className="flex flex-col items-center sm:col-span-4">
                <div className="h-36 w-36 overflow-hidden rounded-2xl border-4 border-[#0B291E] shadow-lg ring-2 ring-[#D99B26]">
                  <CustomPresidentAvatar config={customConfig} />
                </div>
                <input
                  type="text"
                  maxLength={22}
                  value={customConfig.name}
                  onChange={(e) => setCustomConfig((p) => ({ ...p, name: e.target.value }))}
                  placeholder="Enter your name"
                  className="mt-2.5 w-full rounded-lg border-2 border-[#1D2E25]/30 bg-[#FAFBF7] px-2.5 py-1.5 text-center font-monopoly text-sm font-bold text-[#111D18] uppercase focus:border-[#0B291E] focus:outline-none"
                />
              </div>

              <div className="space-y-2.5 text-[11px] sm:col-span-8">
                <div>
                  <div className="font-monopoly text-[10px] font-bold tracking-wider text-[#34463D] uppercase">
                    Skin Tone
                  </div>
                  <div className="mt-1 flex gap-2">
                    {SKIN_TONES.map((st) => (
                      <button
                        key={st.hex}
                        onClick={() => setCustomConfig((p) => ({ ...p, skinTone: st.hex }))}
                        style={{ backgroundColor: st.hex }}
                        className={`h-7 w-7 cursor-pointer rounded-full border-2 transition ${
                          customConfig.skinTone === st.hex
                            ? 'scale-110 border-[#0B291E] ring-2 ring-[#D99B26]'
                            : 'border-white shadow'
                        }`}
                        title={st.label}
                      />
                    ))}
                  </div>
                </div>

                <div>
                  <div className="font-monopoly text-[10px] font-bold tracking-wider text-[#34463D] uppercase">
                    Hair / Traditional Cap
                  </div>
                  <div className="mt-1 flex flex-wrap gap-1.5">
                    {HAIR_STYLES.map((h) => (
                      <button
                        key={h.id}
                        onClick={() => setCustomConfig((p) => ({ ...p, hair: h.id }))}
                        className={`cursor-pointer rounded-lg border px-2.5 py-1 text-[11px] font-bold transition ${
                          customConfig.hair === h.id
                            ? 'border-[#0B291E] bg-[#0B291E] text-[#F3D792]'
                            : 'border-[#CBD5CE] bg-white text-[#23332B] hover:bg-[#ECF3E8]'
                        }`}
                      >
                        {h.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <div className="font-monopoly text-[10px] font-bold tracking-wider text-[#34463D] uppercase">
                    Presidential Outfit Color
                  </div>
                  <div className="mt-1 flex gap-2">
                    {OUTFIT_COLORS.map((oc) => (
                      <button
                        key={oc.hex}
                        onClick={() => setCustomConfig((p) => ({ ...p, outfitColor: oc.hex }))}
                        style={{ backgroundColor: oc.hex }}
                        className={`h-7 w-7 cursor-pointer rounded-full border-2 transition ${
                          customConfig.outfitColor === oc.hex
                            ? 'scale-110 border-[#0B291E] ring-2 ring-[#D99B26]'
                            : 'border-slate-300 shadow'
                        }`}
                        title={oc.label}
                      />
                    ))}
                  </div>
                </div>

                <div>
                  <div className="font-monopoly text-[10px] font-bold tracking-wider text-[#34463D] uppercase">
                    Starting Strength
                  </div>
                  <div className="mt-1 flex flex-wrap gap-1.5">
                    {CANDIDATES.map((bg) => (
                      <button
                        key={bg.id}
                        onClick={() => setCustomConfig((p) => ({ ...p, backgroundId: bg.id }))}
                        className={`cursor-pointer rounded-lg border px-2.5 py-1 text-[11px] font-bold transition ${
                          customConfig.backgroundId === bg.id
                            ? 'border-[#0B291E] bg-[#0B291E] text-[#F3D792]'
                            : 'border-[#CBD5CE] bg-white text-[#23332B] hover:bg-[#ECF3E8]'
                        }`}
                      >
                        {bg.role}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* STEP 3: CREATE YOUR UNIQUE USERNAME (Shows on Leaderboard & Live Townhall Chat!) */}
          <div className="mt-4 rounded-xl border-2 border-[#B8924A]/65 bg-[#FFFDF5] p-3.5 text-left shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-1.5">
              <span className="font-monopoly text-xs font-bold tracking-wider text-[#0B291E] uppercase">
                STEP 3 · CREATE YOUR USERNAME (NO PASSWORD)
              </span>
              <span className="rounded bg-[#0B291E]/10 px-2 py-0.5 text-[10px] font-bold text-[#0B291E]">
                Shows on Leaderboard &amp; Townhall
              </span>
            </div>
            <div className="mt-2 flex flex-col gap-2 sm:flex-row sm:items-center">
              <input
                type="text"
                maxLength={20}
                value={builderMode === 'custom' ? customConfig.name : playerCallsign}
                onChange={(e) => {
                  const v = e.target.value;
                  if (builderMode === 'custom') {
                    setCustomConfig((p) => ({ ...p, name: v }));
                  }
                  setPlayerCallsign(v);
                  try {
                    window.localStorage.setItem('the_playbook_callsign', v);
                  } catch {
                    // ignore storage errors
                  }
                }}
                placeholder="Type your username or @handle (e.g. Kola, @Ade)"
                className="flex-1 rounded-xl border-2 border-[#1D2E25]/30 bg-white px-3 py-2.5 text-xs font-bold text-[#111D18] focus:border-[#0B291E] focus:outline-none"
              />
              <button
                onClick={startWithActiveCharacter}
                className="font-monopoly cursor-pointer rounded-xl border-2 border-[#0D2118] bg-[#0B291E] px-5 py-3 text-sm font-bold tracking-[0.12em] text-[#F3D792] uppercase shadow-[0_4px_0_#071711] transition hover:bg-[#113A2B] active:translate-y-[2px] sm:text-base"
              >
                TAKE OATH AS {activePlayerName} →
              </button>
            </div>
            {!playerCallsign.trim() && builderMode === 'preset' && (
              <p className="mt-1.5 text-[10.5px] font-semibold text-amber-800">
                Tip: Add your username so you don’t appear as another generic “{selectedCandidate.name}” on the leaderboard!
              </p>
            )}
          </div>

          {/* LIVE NATIONAL LEADERBOARD (Top Presidents Today) */}
          {leaders.length > 0 && (
            <div className="mt-4 rounded-xl border border-[#1D2E25]/25 bg-white/85 p-3 text-left">
              <div className="font-monopoly flex items-center gap-1.5 text-[11px] font-bold tracking-wider text-[#0B291E] uppercase">
                <Trophy className="h-3.5 w-3.5 text-amber-600" /> Top Presidents in Nigeria (Live)
              </div>
              <div className="mt-1.5 space-y-1 text-[11px]">
                {leaders.map((row, i) => (
                  <div
                    key={`${row.citizen_tag || row.player_name}-${i}`}
                    className="flex items-center justify-between gap-2 rounded-lg bg-[#F3F7F0] px-2.5 py-1 font-semibold"
                  >
                    <span className="flex items-center gap-1.5">
                      <span>
                        #{i + 1} <strong>{row.player_name}</strong>
                      </span>
                      {row.citizen_tag && (
                        <span className="rounded bg-[#0B291E]/10 px-1 py-0.5 font-mono text-[9px] font-bold text-[#0B291E]">
                          {row.citizen_tag}
                        </span>
                      )}
                    </span>
                    <span className="font-monopoly text-xs text-emerald-900">
                      Grade {row.final_grade || '—'} · 🍚 ₦{row.rice_price ? `${(row.rice_price / 1000).toFixed(0)}k` : '—'} · 🧠 {row.mental_health ?? '—'}%
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
        <TownhallChatDrawer defaultAuthorName={activePlayerName} />
      </div>
    );
  }

  const archetype = getArchetype();
  const isGodfatherOwned = activeTile ? sectorStatus[activeTile.id] === 'godfather' : false;

  return (
    <div className="tabletop-bg min-h-screen px-2 py-2.5 sm:px-4 sm:py-4">
      <div className="mx-auto max-w-[900px]">
        {/* Top Real Nigerian Economic Reality & Candidate Bar */}
        <header className="mb-2.5 rounded-xl border border-[#B8924A]/50 bg-[#0A1D16]/95 px-3 py-2 text-slate-100 shadow-lg">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <div className="h-9 w-9 overflow-hidden rounded-lg border-2 border-[#E6C57A]">
                {renderPresidentAvatar()}
              </div>
              <div>
                <div className="font-monopoly text-sm font-bold tracking-widest text-[#F5DE9E] uppercase">
                  PRES. {activePlayerName}
                </div>
                <div className="text-[10px] font-semibold text-emerald-300">
                  TERM {termNumber} · {formatTenureQuarter(turn, termNumber)} · {currentEra.label}
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-1.5 text-[10px] font-bold sm:text-[11px]">
              <span className="flex items-center gap-1 rounded-md border border-emerald-400/40 bg-emerald-950/90 px-2 py-1 text-emerald-300" title="Currently playing right now">
                <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-400" /> {liveStats.playingNow} Live
              </span>
              <span className="flex items-center gap-1 rounded-md border border-emerald-500/30 bg-emerald-950/80 px-2 py-1 text-emerald-300">
                <Coins className="h-3 w-3" /> ₦{treasury}T
              </span>
              <span className="flex items-center gap-1 rounded-md border border-amber-500/30 bg-amber-950/80 px-2 py-1 text-amber-300">
                <Brain className="h-3 w-3" /> Peace {mentalHealth}%
              </span>
              <span className="flex items-center gap-1 rounded-md border border-rose-500/30 bg-rose-950/80 px-2 py-1 text-rose-300">
                <ShieldAlert className="h-3 w-3" /> Senate {cabalGrip}%
              </span>
              <button
                onClick={resetGame}
                title="Change Candidate / Restart"
                className="cursor-pointer rounded-md border border-white/15 bg-white/5 p-1.5 text-slate-300 hover:bg-white/15"
              >
                <RotateCcw className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>

          {/* RIVAL FRIEND CHALLENGE BANNER (When opened via a friend's share link!) */}
          {rivalChallenge && (
            <div className="mb-2 flex items-center justify-between gap-2 rounded-lg border border-amber-400/50 bg-amber-500/15 px-3 py-1.5 text-[11px] font-bold text-amber-200">
              <span className="flex items-center gap-1.5">
                <Trophy className="h-3.5 w-3.5 text-amber-400" />
                BEAT YOUR FRIEND’S TERM (Grade {rivalChallenge.grade}): Fuel ₦{rivalChallenge.fuel} · Rice ₦{(rivalChallenge.rice / 1000).toFixed(0)}k · Peace {rivalChallenge.peace}%
              </span>
            </div>
          )}

          {/* JUICY POST-SIGNATURE IMPACT DELTA TOAST */}
          {impactToast && (
            <div className="mb-2 rounded-lg border border-emerald-400/60 bg-emerald-950/90 px-3 py-1.5 text-center text-[11px] font-extrabold text-emerald-200 shadow-lg">
              {impactToast}
            </div>
          )}

          {/* UNPREDICTABLE PLOT TWIST ALERT */}
          {twistBanner && (
            <div className="mb-2 animate-pulse rounded-lg border border-rose-400 bg-rose-600/25 px-3 py-1.5 text-[11px] font-extrabold text-rose-100">
              {twistBanner}
            </div>
          )}

          {/* CLEAR VISUAL 4-YEAR TERM PROGRESS BAR + LIVE DISTANCE & ESTIMATED YEARS TO YOUR IDEAL NIGERIA */}
          {(() => {
            const goalProg = computeIdealNigeriaProgress(idealTargets, {
              fuel: fuelPrice,
              rice: ricePrice,
              powerMw,
              security,
            });
            const quartersElapsed = Math.max(1, turn - 1);
            const pctPerQuarter = goalProg.overallPct / quartersElapsed;
            const estYearsText =
              goalProg.overallPct >= 100
                ? '✅ IDEAL NIGERIA ACHIEVED!'
                : turn === 1
                  ? '⏱️ Est. Pace: 4.0 Yrs'
                  : pctPerQuarter >= 6
                    ? `⏱️ On Pace: ~${Math.max(1, Math.round((100 - goalProg.overallPct) / pctPerQuarter / 4 * 10) / 10)} Yrs Left`
                    : pctPerQuarter >= 2
                      ? `⏱️ Slow Pace: ~${Math.min(25, Math.round((100 - goalProg.overallPct) / pctPerQuarter / 4))} Yrs To Goal`
                      : '⏱️ Stalled / Moving Backwards (25+ Yrs)';

            return (
              <div className="mt-2 border-t border-white/10 pt-2">
                <div className="mb-1 flex flex-wrap items-center justify-between gap-1 text-[9px] font-bold tracking-wider uppercase">
                  <span className="text-emerald-300">
                    🎯 IDEAL NIGERIA: <strong>{goalProg.overallPct}%</strong> ({goalProg.metCount}/4) ·{' '}
                    <span className="text-amber-300">{estYearsText}</span>
                  </span>
                  <span className="text-[#F5DE9E]">
                    {Math.max(0, MAX_TURNS - turn + 1)} Qtrs Left → 🗳️ {termNumber === 1 ? 'Campaign Night' : 'Legacy Verdict'}
                  </span>
                </div>
                <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/10">
                  <div
                    style={{ width: `${Math.max(6, goalProg.overallPct)}%` }}
                    className="h-full rounded-full bg-gradient-to-r from-amber-400 via-emerald-400 to-emerald-300 transition-all duration-500"
                  />
                </div>
                <div className="mt-1 flex flex-wrap justify-between gap-1 text-[8.5px] text-slate-400">
                  <span>Goals: ⛽ ₦{idealTargets.fuel} · 🍚 ₦{(idealTargets.rice / 1000).toFixed(0)}k · ⚡ {(idealTargets.powerMw / 1000).toFixed(1)}kMW · 🛡️ {idealTargets.security}% Safe</span>
                  <span className="hidden sm:inline">6 Zones Live · Agric, Edu &amp; Health Active</span>
                </div>
              </div>
            );
          })()}

          {/* REAL CURRENT NIGERIAN ECONOMY & SECURITY STRIP (Live realities every Nigerian feels!) */}
          <div className="mt-2 grid grid-cols-5 gap-1 border-t border-white/10 pt-2 text-center text-[9px] sm:gap-1.5 sm:text-[11px]">
            <div className="rounded-lg bg-black/35 px-1 py-1">
              <div className="text-[8px] font-semibold text-slate-400 sm:text-[9px]">FUEL</div>
              <div className={`font-monopoly text-[11px] font-bold sm:text-sm ${fuelPrice <= 950 ? 'text-emerald-400' : fuelPrice >= 1200 ? 'text-rose-400' : 'text-amber-300'}`}>
                ₦{fuelPrice.toLocaleString()}
              </div>
            </div>
            <div className="rounded-lg bg-black/35 px-1 py-1">
              <div className="text-[8px] font-semibold text-slate-400 sm:text-[9px]">RICE</div>
              <div className={`font-monopoly text-[11px] font-bold sm:text-sm ${ricePrice <= 85000 ? 'text-emerald-400' : ricePrice >= 115000 ? 'text-rose-400' : 'text-amber-300'}`}>
                ₦{(ricePrice / 1000).toFixed(0)}k
              </div>
            </div>
            <div className="rounded-lg bg-black/35 px-1 py-1">
              <div className="text-[8px] font-semibold text-slate-400 sm:text-[9px]">FX /$</div>
              <div className={`font-monopoly text-[11px] font-bold sm:text-sm ${dollarRate <= 1400 ? 'text-emerald-400' : dollarRate >= 1750 ? 'text-rose-400' : 'text-amber-300'}`}>
                ₦{dollarRate.toLocaleString()}
              </div>
            </div>
            <div className="rounded-lg bg-black/35 px-1 py-1">
              <div className="text-[8px] font-semibold text-slate-400 sm:text-[9px]">POWER</div>
              <div className={`font-monopoly text-[11px] font-bold sm:text-sm ${powerMw >= 5500 ? 'text-emerald-400' : powerMw <= 3200 ? 'text-rose-400' : 'text-sky-300'}`}>
                {(powerMw / 1000).toFixed(1)}kMW
              </div>
            </div>
            <div className="rounded-lg bg-black/35 px-1 py-1" title="Higher % = Safer highways, farms & cities">
              <div className="text-[8px] font-semibold text-slate-400 sm:text-[9px]">SAFETY ↑</div>
              <div className={`font-monopoly text-[11px] font-bold sm:text-sm ${security >= 68 ? 'text-emerald-400' : security <= 40 ? 'text-rose-400' : 'text-amber-300'}`}>
                {security}%
              </div>
            </div>
          </div>
        </header>

        {/* LUXURY 9×9 TABLETOP BOARD (Fits full desktop viewport cleanly + crisp 390px mobile!) */}
        <div className="monopoly-board-surface mx-auto grid aspect-square w-full grid-cols-9 grid-rows-9 gap-[1.5px] rounded-xl p-1 sm:max-w-[min(780px,calc(100vh-190px))] sm:gap-[2.5px] sm:p-2">
          {BOARD_TILES.map((tile) => {
            const { row, col } = getTileGridPos(tile.id);
            const isPresidentHere = tokenPos === tile.id;
            const isGodfatherHere = godfatherPos === tile.id;
            const isTrailHere = hopTrailIds.includes(tile.id) && !isPresidentHere;
            const hasToken = isPresidentHere || isGodfatherHere;
            const status = sectorStatus[tile.id] ?? 'unclaimed';
            const revision = sectorHistory[tile.id]?.revision ?? 0;
            const isCorner = tile.id % 8 === 0;
            const deedPrice = DEED_VALUE[tile.id];

            return (
              <button
                type="button"
                key={tile.id}
                onClick={() => setInspectedTile(tile)}
                title={`Tap to inspect ${tile.name}`}
                style={{ gridRow: row, gridColumn: col }}
                className={`monopoly-tile-paper relative flex cursor-pointer flex-col justify-between overflow-hidden rounded-[3px] border-[1px] text-left transition-all hover:z-10 hover:brightness-95 sm:rounded-[4px] sm:border-[1.5px] ${
                  isPresidentHere
                    ? 'z-20 border-[#B8924A] bg-[#FFFBEB] ring-2 ring-[#F59E0B] shadow-lg'
                    : isTrailHere
                      ? 'z-10 border-[#D99B26] ring-1 ring-[#F59E0B]/70 shadow-[inset_0_0_0_2px_rgba(245,158,11,0.35)]'
                      : isCorner
                        ? 'border-[#1C2C24] bg-[#E8F0E3]'
                        : 'border-[#2B3D34]'
                }`}
              >
                {tile.type === 'sector' ? (
                  <div
                    style={{ backgroundColor: tile.colorHex }}
                    className="flex h-2.5 w-full shrink-0 items-center justify-center gap-0.5 border-b border-[#1C2C24] px-0.5 sm:h-3"
                  >
                    {status === 'reformed' && <span className="h-1.5 w-1.5 rounded-[2px] border border-black/50 bg-emerald-300 sm:h-2 sm:w-2" />}
                    {status === 'patched' && <span className="h-1.5 w-1.5 rounded-[2px] border border-black/50 bg-amber-300 sm:h-2 sm:w-2" />}
                    {(status === 'exploited' || status === 'godfather') && (
                      <span className="h-1.5 w-1.5 rounded-[2px] border border-black/60 bg-rose-500 sm:h-2 sm:w-2" />
                    )}
                    {revision >= 2 && (
                      <span className="hidden rounded bg-black/55 px-0.5 text-[6px] font-black leading-none text-[#F5DE9E] sm:inline">
                        v{revision}
                      </span>
                    )}
                  </div>
                ) : (
                  <div style={{ backgroundColor: tile.colorHex }} className="h-1.5 w-full shrink-0 opacity-85" />
                )}

                <div className="flex min-h-0 flex-1 flex-col items-center justify-center px-[1px] py-[1px] text-center text-[#13201A]">
                  {hasToken ? (
                    <div className="flex items-center justify-center gap-0.5">
                      {isPresidentHere && (
                        <div className="animate-token-hop h-[15px] w-[15px] shrink-0 overflow-hidden rounded-full border border-[#16231C] shadow ring-1 ring-[#F5DE9E] sm:h-[22px] sm:w-[22px] sm:border-[1.5px]">
                          {renderPresidentAvatar()}
                        </div>
                      )}
                      {isGodfatherHere && (
                        <div
                          title="The Cabal Godfather"
                          className="flex h-[13px] w-[13px] shrink-0 items-center justify-center rounded-full border border-white bg-gradient-to-br from-[#991B1B] to-[#450A0A] text-white shadow sm:h-[18px] sm:w-[18px]"
                        >
                          <Briefcase className="h-2 w-2 sm:h-2.5 sm:w-2.5" />
                        </div>
                      )}
                    </div>
                  ) : (
                    <div className="opacity-85">{renderTileIcon(tile.id, 'h-2.5 w-2.5 sm:h-3.5 sm:w-3.5')}</div>
                  )}
                  <span className="font-monopoly mt-[1px] line-clamp-1 text-[5.5px] font-bold leading-none uppercase sm:text-[6.5px]">
                    {hasToken ? (tile.tinyName ?? tile.shortName) : (
                      <>
                        <span className="sm:hidden">{tile.tinyName ?? tile.shortName}</span>
                        <span className="hidden sm:inline">{tile.shortName}</span>
                      </>
                    )}
                  </span>
                </div>

                {deedPrice ? (
                  <div className="hidden border-t border-black/10 bg-black/[0.03] py-[1px] text-center text-[6.5px] font-extrabold text-[#33463D] sm:block">
                    {deedPrice}
                  </div>
                ) : isCorner ? (
                  <div className="bg-[#12261E] py-[1px] text-center text-[5px] font-bold tracking-wider text-[#F3D792] uppercase sm:text-[6.5px]">
                    {tile.id === 0 ? '+₦20T' : tile.id === 8 ? 'SENATE' : tile.id === 16 ? 'SUMMIT' : 'CRISIS'}
                  </div>
                ) : (
                  <div className="hidden py-[1px] text-center text-[6px] font-bold text-[#4B5E54] uppercase sm:block">
                    EVENT
                  </div>
                )}
              </button>
            );
          })}

          {/* CENTER WAR ROOM */}
          <div className="relative col-start-2 col-end-9 row-start-2 row-end-9 flex flex-col justify-between gap-1.5 overflow-hidden rounded-lg border-2 border-[#23362C] bg-[#E8F1E4]/95 p-2 sm:gap-2 sm:p-3">
            <div className="flex items-center justify-between gap-2 border-b border-[#1E3329]/15 pb-1">
              <span className="rounded bg-[#0B291E] px-1.5 py-0.5 font-monopoly text-[9px] font-bold tracking-wider text-[#F3D792] uppercase sm:text-[10px]">
                {currentEra.label}
              </span>
              <div className="flex items-center gap-1 text-[9px] font-bold text-[#2E4238]">
                <span className="text-emerald-900">You</span>
                <span>vs</span>
                <span className="inline-flex items-center gap-0.5 text-rose-700">
                  <Briefcase className="h-3 w-3" /> Cabal
                </span>
              </div>
            </div>

            {activeMonopolies.length > 0 && (
              <div className="flex flex-wrap gap-1">
                {activeMonopolies.map((m) => (
                  <span
                    key={m.name}
                    style={{ borderColor: m.colorHex }}
                    className={`rounded border-l-4 px-1.5 py-0.5 text-[9px] font-extrabold uppercase ${
                      m.mode === 'reformed' ? 'bg-emerald-100 text-emerald-900' : 'bg-rose-100 text-rose-900'
                    }`}
                  >
                    {m.name} ({m.mode === 'reformed' ? '+3 Peace/turn' : '-3 Peace/turn'})
                  </span>
                ))}
              </div>
            )}

            <CitizenPulseCanvas
              mentalHealth={mentalHealth}
              hope={hope}
              shockNonce={shockNonce}
              lastKind={lastKind}
            />

            <div className="hidden grid-cols-1 gap-1 sm:grid sm:grid-cols-2">
              <div className="rounded-lg border border-[#1D2E25]/20 bg-white/85 px-2.5 py-1.5 text-[10px] leading-snug text-[#16241D] shadow-sm">
                <div className="font-monopoly text-[9px] font-bold tracking-wider text-amber-800 uppercase">
                  Aso Rock Wire
                </div>
                <div className="font-semibold">{headline}</div>
              </div>
              <div className="rounded-lg border border-[#1D2E25]/20 bg-[#FFFDF7] px-2.5 py-1.5 text-[10px] leading-snug text-[#273830] shadow-sm">
                <div className="font-monopoly text-[9px] font-bold tracking-wider text-emerald-800 uppercase">
                  Family & Street Impact
                </div>
                <div className="italic">{citizenVoice}</div>
              </div>
            </div>

            {lastRollSummary && (
              <div className="rounded-md border border-[#B8924A]/50 bg-[#0B291E]/95 px-2 py-0.5 text-center font-monopoly text-[9px] font-bold tracking-wider text-[#F5DE9E] uppercase sm:text-[10px]">
                {lastRollSummary}
              </div>
            )}

            <div className="relative z-10 flex items-center justify-between gap-2 overflow-visible rounded-xl border-2 border-[#1D2E25] bg-[#0B291E] px-2 py-2 shadow-md sm:gap-2.5 sm:px-3 sm:py-2.5">
              <div className="flex items-center gap-2 overflow-visible sm:gap-2.5">
                <PhysicalDice value={dice[0]} tumbling={diceTumbling} rollNonce={rollNonce} variant={0} />
                <PhysicalDice value={dice[1]} tumbling={diceTumbling} rollNonce={rollNonce} variant={1} />
                <div
                  className={`font-monopoly flex h-7 min-w-[28px] items-center justify-center rounded-md border border-[#B8924A]/50 bg-[#133B2C] px-1.5 text-xs font-bold text-[#F5DE9E] transition-all sm:h-8 sm:min-w-[32px] sm:text-sm ${
                    diceTumbling ? 'scale-90 opacity-40' : 'scale-100 opacity-100'
                  }`}
                  title="Total dice roll"
                >
                  {diceTumbling ? '…' : dice[0] + dice[1]}
                </div>
              </div>

              <button
                onClick={handleRollDice}
                disabled={
                  rolling ||
                  Boolean(
                    activeTile ||
                      activeDeckCard ||
                      activeCall ||
                      activeBudgetAudit !== null ||
                      activeAnnualBudget ||
                      showReElection ||
                      specialNotice ||
                      gameOverReason
                  )
                }
                className="font-monopoly flex-1 cursor-pointer rounded-lg border-2 border-[#F5DE9E] bg-gradient-to-b from-[#E5BC64] to-[#B8862D] px-2 py-2 text-center text-xs font-bold tracking-[0.08em] text-[#111D18] uppercase shadow-[0_3px_0_#6B4C12] transition hover:brightness-105 active:translate-y-[2px] disabled:cursor-not-allowed disabled:opacity-45 sm:px-3 sm:py-2.5 sm:text-base"
              >
                {diceTumbling ? 'ROLLING...' : rolling ? 'MOVING...' : 'ROLL'}
              </button>
            </div>
          </div>
        </div>

        {/* MOBILE-ONLY CLEAN NEWS & STREET IMPACT DRAWER BELOW THE BOARD (Zero overlap on 390px phones!) */}
        <div className="mt-2.5 grid grid-cols-1 gap-2 sm:hidden">
          <div className="rounded-xl border border-[#B8924A]/40 bg-[#0A1D16]/95 px-3 py-2 text-xs leading-snug text-slate-100 shadow">
            <div className="font-monopoly text-[10px] font-bold tracking-wider text-[#F5DE9E] uppercase">
              Aso Rock Wire
            </div>
            <div className="mt-0.5 font-semibold">{headline}</div>
          </div>
          <div className="rounded-xl border border-emerald-500/30 bg-[#0A1D16]/95 px-3 py-2 text-xs leading-snug text-emerald-100 shadow">
            <div className="font-monopoly text-[10px] font-bold tracking-wider text-emerald-400 uppercase">
              Family & Street Impact
            </div>
            <div className="mt-0.5 italic">{citizenVoice}</div>
          </div>
        </div>
      </div>

      {/* TAP-TO-INSPECT MINISTRY POPOVER */}
      {inspectedTile && !activeTile && !activeDeckCard && (
        <div
          className="fixed inset-0 z-40 flex items-center justify-center bg-black/55 p-4 backdrop-blur-[2px]"
          onClick={() => setInspectedTile(null)}
        >
          <div
            className="w-full max-w-xs overflow-hidden rounded-2xl border-2 border-[#B8924A] bg-[#FAFBF7] text-[#13201A] shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div
              style={{ backgroundColor: inspectedTile.colorHex }}
              className="px-4 py-2.5 text-center text-white"
            >
              <div className="font-monopoly text-[9px] font-bold tracking-[0.2em] uppercase opacity-90">
                {inspectedTile.sectorGroup ?? inspectedTile.type.toUpperCase()}
              </div>
              <div className="font-monopoly mt-0.5 text-lg font-bold tracking-wide uppercase">
                {inspectedTile.name}
              </div>
            </div>
            <div className="space-y-2 p-4 text-xs">
              {inspectedTile.type === 'sector' ? (
                <>
                  <div className="flex items-center justify-between gap-2 rounded-lg bg-stone-100 px-3 py-1.5">
                    <span className="font-semibold text-stone-600">Status</span>
                    <span className="font-monopoly font-bold uppercase text-[#111D18]">
                      {(sectorStatus[inspectedTile.id] ?? 'unclaimed')}
                      {sectorHistory[inspectedTile.id]?.revision
                        ? ` · v${sectorHistory[inspectedTile.id].revision}`
                        : ''}
                    </span>
                  </div>
                  {sectorHistory[inspectedTile.id] ? (
                    <div className="rounded-lg border border-amber-300 bg-amber-50 px-3 py-2 text-[11px] text-amber-950">
                      <div className="font-monopoly text-[9px] font-bold uppercase text-amber-800">
                        Last Ruling (Turn {sectorHistory[inspectedTile.id].turn})
                      </div>
                      <div className="mt-0.5 font-semibold">
                        “{sectorHistory[inspectedTile.id].choiceLabel}”
                      </div>
                    </div>
                  ) : (
                    <p className="leading-snug text-stone-600">
                      {inspectedTile.dilemma}
                    </p>
                  )}
                  <p className="text-[10px] font-medium text-emerald-800">
                    Land here on a roll to sign or amend policy under live economic pressure.
                  </p>
                </>
              ) : (
                <p className="leading-snug text-stone-700">
                  {inspectedTile.type === 'go'
                    ? 'Passing or landing clears Federal Allocation (+₦18T–₦20T) into the Treasury.'
                    : inspectedTile.type === 'tribunal'
                      ? 'Senate Hearing summons — lawmakers grill your cabinet (-₦6T, -8% Senate Backing).'
                      : inspectedTile.type === 'summit'
                        ? 'Global Summit Trip abroad while local inflation bites (-6% Hope, +₦35/$ FX).'
                        : inspectedTile.type === 'grid-collapse'
                          ? 'National Grid Collapse drops Power -1,100 MW and sends you straight to the Senate.'
                          : 'Draws a fresh card from the expanded, no-repeat event deck.'}
                </p>
              )}
              <button
                type="button"
                onClick={() => setInspectedTile(null)}
                className="font-monopoly mt-2 w-full cursor-pointer rounded-lg bg-[#0B291E] py-2 text-xs font-bold tracking-widest text-[#F5DE9E] uppercase hover:bg-[#143B2C]"
              >
                Close Desk
              </button>
            </div>
          </div>
        </div>
      )}

      {/* SECTOR DECISION MODAL (Day-1 / Live Crisis Scenario OR Dynamic Follow-Up Amendment!) */}
      {activeTile && activeTile.choices && (() => {
        const priorRecord = sectorHistory[activeTile.id];
        const followUp = priorRecord ? buildSectorFollowUp(activeTile, priorRecord) : null;
        const dynamicScenario = !followUp
          ? resolveDynamicSectorScenario(activeTile, {
              treasury,
              fuelPrice,
              ricePrice,
              dollarRate,
              powerMw,
              security,
              cabalGrip,
              mentalHealth,
            })
          : null;
        const modalBadge = followUp
          ? `${followUp.badge} · ${activeTile.sectorGroup}`
          : dynamicScenario?.contextTag
            ? `${dynamicScenario.contextTag} · ${activeTile.sectorGroup}`
            : `PRESIDENTIAL DECISION · ${activeTile.sectorGroup}`;
        const modalDilemma = followUp
          ? followUp.dilemma
          : (dynamicScenario?.dilemma ?? activeTile.dilemma);
        const modalChoices = followUp
          ? followUp.choices
          : (dynamicScenario?.choices ?? activeTile.choices);
        const shuffleSeed = turn + activeTile.id + (priorRecord?.revision ?? 0) * 7;

        return (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm">
            <div className="max-h-[92vh] w-full max-w-md overflow-y-auto rounded-2xl border-[3px] border-[#1A2921] bg-[#FAFBF7] text-[#13201A] shadow-2xl">
              <div
                style={{ backgroundColor: activeTile.colorHex }}
                className="border-b-[3px] border-[#1A2921] px-5 py-3 text-center text-white"
              >
                <div className="font-monopoly text-[10px] font-bold tracking-[0.22em] uppercase opacity-90">
                  {modalBadge}
                </div>
                <div className="font-monopoly mt-0.5 text-2xl font-bold tracking-wide uppercase">
                  {activeTile.name}
                </div>
              </div>

              <div className="p-5">
                {priorRecord && (
                  <div className="mb-3 rounded-lg border border-amber-400/70 bg-amber-50 px-3 py-2 text-[11px] text-amber-950">
                    <div className="font-monopoly text-[9px] font-bold tracking-wider text-amber-800 uppercase">
                      Your Last Decision (Turn {priorRecord.turn} · v{priorRecord.revision})
                    </div>
                    <div className="mt-0.5 font-bold">“{priorRecord.choiceLabel}”</div>
                  </div>
                )}

                {dynamicScenario?.contextTag && (
                  <div className="mb-3 rounded-lg border border-rose-300 bg-rose-50 px-3 py-1.5 text-[11px] font-bold text-rose-900">
                    Triggered by live Nigeria conditions — {dynamicScenario.contextTag}
                  </div>
                )}

                {isGodfatherOwned && (
                  <div className="mb-3 flex items-center gap-2 rounded-lg border border-rose-300 bg-rose-50 px-3 py-2 text-[11px] font-bold text-rose-900">
                    <Briefcase className="h-4 w-4 shrink-0 text-rose-700" />
                    THE CABAL CONTROLS THIS SECTOR! Reform to break their grip, or pay -₦4T Cabal Rent.
                  </div>
                )}

                <p className="text-sm leading-snug font-bold text-[#16241D]">{modalDilemma}</p>
                <p className="mt-1 text-[11px] font-semibold text-[#5A6D64]">
                  {priorRecord
                    ? 'Amend your past order, double down, or pivot — every revision updates Nigeria.'
                    : 'No hindsight, no spoilers — sign the order you genuinely believe is right.'}
                </p>

                <div className="mt-3.5 flex flex-col gap-2.5">
                  {getShuffledChoices(modalChoices, shuffleSeed).map((ch, idx) => (
                    <button
                      key={ch.label}
                      onClick={() => applyChoice(ch, activeTile.name, activeTile.id)}
                      className="group cursor-pointer rounded-xl border-2 border-[#1D2E25]/35 bg-white p-3 text-left shadow-sm transition hover:border-[#0B291E] hover:bg-[#EDF4EA] active:scale-[0.98]"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-monopoly text-sm font-bold tracking-wide text-[#111D18] uppercase">
                          {String.fromCharCode(65 + idx)}. {ch.label}
                        </span>
                      </div>
                      <p className="mt-1 text-xs leading-snug text-[#3A4D44]">{ch.desc}</p>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        );
      })()}

      {/* BREAKING NEWS & PLAYBOOK MODAL */}
      {activeDeckCard && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md overflow-hidden rounded-2xl border-[3px] border-[#1A2921] bg-[#FAFBF7] text-[#13201A] shadow-2xl">
            <div
              className={`border-b-[3px] border-[#1A2921] px-5 py-3.5 text-center text-white ${
                activeDeckCard.deck === 'news' ? 'bg-[#D97706]' : 'bg-[#4338CA]'
              }`}
            >
              <div className="font-monopoly text-[10px] font-bold tracking-[0.22em] uppercase opacity-90">
                {activeDeckCard.deck === 'news' ? 'BREAKING NEWS' : 'CLASSIFIED · ASO ROCK PLAYBOOK'}
              </div>
              <div className="font-monopoly mt-0.5 text-xl font-bold tracking-wide uppercase">
                {activeDeckCard.title}
              </div>
            </div>
            <div className="p-5">
              <p className="text-sm leading-relaxed font-medium text-[#24342C]">{activeDeckCard.body}</p>
              <div className="mt-4 flex flex-col gap-2.5">
                {getShuffledChoices(activeDeckCard.choices, turn).map((ch, idx) => (
                  <button
                    key={ch.label}
                    onClick={() => applyChoice(ch, activeDeckCard.title)}
                    className="cursor-pointer rounded-xl border-2 border-[#1D2E25]/35 bg-white p-3 text-left transition hover:border-[#0B291E] hover:bg-[#ECF3E8]"
                  >
                    <div className="font-monopoly text-sm font-bold uppercase text-[#111D18]">
                      {String.fromCharCode(65 + idx)}. {ch.label}
                    </div>
                    <p className="mt-1 text-xs text-[#3A4D44]">{ch.desc}</p>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* SPECIAL NOTICE MODAL */}
      {specialNotice && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm">
          <div className="w-full max-w-sm rounded-2xl border-[3px] border-[#1A2921] bg-[#FAFBF7] p-6 text-center text-[#13201A] shadow-2xl">
            <h2 className="font-monopoly text-xl font-bold tracking-wide uppercase">{specialNotice.title}</h2>
            <p className="mt-2 text-sm leading-relaxed text-[#34463D]">{specialNotice.body}</p>
            <button
              onClick={dismissSpecial}
              className="font-monopoly mt-5 w-full cursor-pointer rounded-xl border-2 border-[#0D2118] bg-[#0B291E] py-2.5 text-sm font-bold tracking-widest text-[#F3D792] uppercase hover:bg-[#123A2B]"
            >
              {specialNotice.cta}
            </button>
          </div>
        </div>
      )}

      {/* TACTILE MINI-GAME 1: SLASH THE BUDGET PADDING (14s RED-PEN AUDIT!) */}
      {activeBudgetAudit !== null && !gameOverReason && (
        <BudgetPaddingModal
          roundIndex={activeBudgetAudit}
          onComplete={(res) => {
            setActiveBudgetAudit(null);
            setTreasury((t) => Math.max(0, t + res.treasuryDelta));
            setHope((h) => clamp(h + res.hopeDelta));
            setMentalHealth((m) => clamp(m + res.mentalDelta));
            setCabalGrip((c) => clamp(c + res.cabalDelta));
            setHeadline(res.headline);
            setImpactToast(res.headline);
            setTimeout(() => setImpactToast(null), 3600);
          }}
        />
      )}

      {/* TACTILE MINI-GAME 2: ANNUAL ₦100T NATIONAL BUDGET SLIDERS */}
      {activeAnnualBudget && !gameOverReason && (
        <AnnualBudgetModal
          yearLabel={activeAnnualBudget}
          onLockBudget={({ food, power, security: sec, senate }) => {
            setActiveAnnualBudget(null);
            // Apply real trade-off consequences from their exact ₦100T split!
            const riceShift = food >= 30 ? -7000 : food <= 15 ? +8000 : 0;
            const fuelShift = food >= 30 ? -60 : food <= 15 ? +70 : 0;
            const powerShift = power >= 30 ? +1100 : power <= 15 ? -700 : 0;
            const secShift = sec >= 30 ? +10 : sec <= 15 ? -9 : 0;
            const cabalShift = senate >= 30 ? +12 : senate <= 15 ? -14 : 0;

            setRicePrice((r) => Math.max(48000, Math.min(185000, r + riceShift)));
            setFuelPrice((f) => Math.max(580, Math.min(1950, f + fuelShift)));
            setPowerMw((mw) => Math.max(1500, Math.min(14000, mw + powerShift)));
            setSecurity((s) => clamp(s + secShift));
            setCabalGrip((c) => clamp(c + cabalShift));

            const msg = `💰 ${activeAnnualBudget} BUDGET LOCKED! Food ₦${food}T · Power ₦${power}T · Sec ₦${sec}T · Senate ₦${senate}T`;
            setHeadline(msg);
            setImpactToast(msg);
            setTimeout(() => setImpactToast(null), 3600);
          }}
        />
      )}

      {/* LIVE SPOKEN INCOMING PHONE CALL MODAL */}
      {activeCall && !gameOverReason && (
        <LiveCallModal
          call={activeCall}
          onResolve={(ch) => applyChoice(ch, activeCall.callerName)}
        />
      )}

      {/* END OF TERM 1: RE-ELECTION CAMPAIGN NIGHT MODAL */}
      {showReElection && !gameOverReason && (
        <ReElectionCampaignModal
          playerName={activePlayerName}
          targets={idealTargets}
          fuelPrice={fuelPrice}
          ricePrice={ricePrice}
          dollarRate={dollarRate}
          powerMw={powerMw}
          security={security}
          mentalHealth={mentalHealth}
          hope={hope}
          cabalGrip={cabalGrip}
          treasury={treasury}
          onStartTerm2={(strategy) => {
            if (strategy === 'palliative') setTreasury((t) => Math.max(0, t - 15));
            if (strategy === 'playbook') setMentalHealth((m) => clamp(m - 12));
            setShowReElection(false);
            setTermNumber(2);
            setTurn(1);
            setHeadline(`🏆 RE-ELECTED! Pres. ${activePlayerName} sworn in for Term 2 (Years 5–8)!`);
          }}
          onFinishGame={(statusText, strategy) => {
            if (strategy === 'palliative') setTreasury((t) => Math.max(0, t - 15));
            if (strategy === 'playbook') setMentalHealth((m) => clamp(m - 12));
            setShowReElection(false);
            setElectionResult(statusText);
            setGameOverReason(`ELECTION RESULT: ${statusText}`);
          }}
        />
      )}

      {/* END-OF-TERM SCORECARD & MIRROR MODAL */}
      {gameOverReason && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4 backdrop-blur-md">
          <div className="max-h-[92vh] w-full max-w-lg overflow-y-auto rounded-2xl border-[3px] border-[#B8924A] bg-[#FAFBF7] p-6 text-[#13201A] shadow-2xl">
            <div className="flex items-center gap-1.5 font-monopoly text-xs font-bold tracking-[0.2em] text-amber-800 uppercase">
              <Sparkles className="h-4 w-4" /> FINAL PRESIDENTIAL VERDICT
            </div>
            <p className="mt-1 text-xs font-semibold text-[#4B5E54]">{gameOverReason}</p>

            <div className="mt-4 rounded-xl border-2 border-[#1A2921] bg-[#0B291E] p-4 text-white">
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="h-14 w-14 overflow-hidden rounded-xl border-2 border-[#E6C57A]">
                    {renderPresidentAvatar()}
                  </div>
                  <div>
                    <div className="font-monopoly text-[10px] font-bold tracking-widest text-[#F3D792]">
                      {archetype.badge}
                    </div>
                    <h2 className="font-monopoly text-2xl font-bold tracking-wide">{archetype.title}</h2>
                  </div>
                </div>
                <div
                  className={`flex h-14 w-14 shrink-0 rotate-6 flex-col items-center justify-center rounded-xl border-2 font-monopoly shadow-lg ${
                    finalGrade === 'S' || finalGrade === 'A'
                      ? 'border-emerald-400 bg-emerald-500/20 text-emerald-300'
                      : finalGrade === 'F' || finalGrade === 'D-'
                        ? 'border-rose-400 bg-rose-500/20 text-rose-300'
                        : 'border-amber-400 bg-amber-500/20 text-amber-300'
                  }`}
                >
                  <span className="text-[8px] tracking-widest uppercase">GRADE</span>
                  <span className="text-2xl font-black leading-none">{finalGrade}</span>
                </div>
              </div>
              <p className="mt-2 text-xs leading-relaxed text-slate-200">{archetype.summary}</p>

              {/* Final Real Economic Standard of Living */}
              <div className="mt-3 grid grid-cols-4 gap-1.5 text-center text-[10px]">
                <div className="rounded bg-black/35 p-1.5">
                  <div className="text-slate-400">FUEL</div>
                  <div className="font-monopoly text-xs font-bold text-amber-300">₦{fuelPrice}</div>
                </div>
                <div className="rounded bg-black/35 p-1.5">
                  <div className="text-slate-400">RICE</div>
                  <div className="font-monopoly text-xs font-bold text-amber-300">₦{(ricePrice / 1000).toFixed(0)}k</div>
                </div>
                <div className="rounded bg-black/35 p-1.5">
                  <div className="text-slate-400">DOLLAR</div>
                  <div className="font-monopoly text-xs font-bold text-amber-300">₦{dollarRate}</div>
                </div>
                <div className="rounded bg-black/35 p-1.5">
                  <div className="text-slate-400">POWER</div>
                  <div className="font-monopoly text-xs font-bold text-emerald-300">{powerMw}MW</div>
                </div>
              </div>

              <p className="mt-3 rounded-lg bg-white/10 p-2.5 text-[11px] leading-relaxed text-emerald-100">
                <strong>Impact on Your Family & Nigerians:</strong> {archetype.familyImpact}
              </p>
            </div>

            {/* 3-PART REVELATION: POLITICAL LITERACY, MENTAL LIMIT & WHAT TO DO NEXT */}
            <div className="mt-4 space-y-2.5">
              <div className="rounded-xl border-2 border-[#0B291E] bg-[#0B291E] p-3.5 text-white">
                <div className="font-monopoly text-[10px] font-bold tracking-[0.2em] text-[#F3D792] uppercase">
                  🪞 THE BALLOT MIRROR · WHO YOUR OWN DECISIONS MATCH
                </div>
                <div className="font-monopoly mt-0.5 text-base font-bold tracking-wide text-emerald-300 uppercase">
                  {diagnosis.ballotMirror.camp}
                </div>
                <p className="mt-1 text-xs leading-relaxed text-slate-200">
                  {diagnosis.ballotMirror.irony}
                </p>
              </div>

              <div className="rounded-xl border-2 border-[#1A2921]/20 bg-white p-3.5">
                <div className="flex items-center justify-between">
                  <span className="font-monopoly text-xs font-bold tracking-wider text-[#0B291E] uppercase">
                    1. Political Reality Check
                  </span>
                  <span className="rounded bg-[#0B291E] px-2 py-0.5 font-monopoly text-xs font-bold text-[#F3D792]">
                    {diagnosis.politicalRealityScore}% Mastery
                  </span>
                </div>
                <p className="mt-1 text-xs leading-relaxed text-[#2F4037]">
                  <strong>Your Blind Spot:</strong> {diagnosis.blindSpot}
                </p>
              </div>

              <div className="rounded-xl border-2 border-amber-700/25 bg-[#FFFDF7] p-3.5">
                <div className="font-monopoly text-xs font-bold tracking-wider text-[#8C5E14] uppercase">
                  2. Your Stress Limit & Mental Health Mirror
                </div>
                <p className="mt-1 text-xs leading-relaxed text-[#2F4037]">{diagnosis.mentalLimit}</p>
                <div className="mt-2 grid grid-cols-2 gap-1.5 text-[11px]">
                  {[
                    'Cost of food & transport',
                    'Power & daily work stress',
                    'Distrust in leadership',
                    'Staying hopeful & building',
                  ].map((opt) => (
                    <button
                      key={opt}
                      onClick={() => setSelfMirrorPick(opt)}
                      className={`cursor-pointer rounded-lg border px-2 py-1.5 text-left font-bold transition ${
                        selfMirrorPick === opt
                          ? 'border-[#0B291E] bg-[#0B291E] text-[#F3D792]'
                          : 'border-[#CBD5CE] bg-white text-[#23332B] hover:bg-[#ECF3E8]'
                      }`}
                    >
                      {opt}
                    </button>
                  ))}
                </div>
              </div>

              <div className="rounded-xl border-2 border-emerald-700/30 bg-emerald-50/80 p-3.5">
                <div className="font-monopoly text-xs font-bold tracking-wider text-emerald-950 uppercase">
                  3. What We Actually Need To Do Next
                </div>
                <ul className="mt-1.5 space-y-1 text-[11px] leading-snug text-emerald-950">
                  {diagnosis.actionSteps.map((step) => (
                    <li key={step} className="flex items-start gap-1.5">
                      <span className="font-black text-emerald-700">→</span>
                      <span>{step}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {/* OPT-IN LEADERBOARD & EARLY ACCESS LEAD CAPTURE (Zero Wall, Real Verified Users!) */}
            <div className="mt-4 rounded-xl border-2 border-[#B8924A] bg-[#FFFDF5] p-3.5">
              <div className="font-monopoly flex items-center gap-1.5 text-xs font-bold tracking-wider text-[#0B291E] uppercase">
                <Trophy className="h-4 w-4 text-amber-600" /> Claim Your Spot on the Live National Leaderboard
              </div>
              <p className="mt-0.5 text-[11px] text-[#3A4D44]">
                Enter your name &amp; Email (or @X handle) to rank publicly and get early access to our next Nigeria game!
              </p>
              {claimSaved ? (
                <div className="mt-2 rounded-lg bg-emerald-100 px-3 py-2 text-xs font-bold text-emerald-950">
                  ✅ Claimed! You’re locked in on the National Leaderboard &amp; Early Access list.
                </div>
              ) : (
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (!claimContact.trim()) return;
                    setClaimSaved(true);
                    const { overallPct } = computeIdealNigeriaProgress(idealTargets, {
                      fuel: fuelPrice,
                      rice: ricePrice,
                      powerMw,
                      security,
                    });
                    void logPlayerCompletion({
                      playerName: claimName.trim() || activePlayerName,
                      candidateMode: builderMode,
                      finalGrade,
                      fuelPrice,
                      ricePrice,
                      powerMw,
                      securityPct: security,
                      mentalHealth,
                      idealPct: overallPct,
                      archetype: archetype.title,
                      contact: claimContact.trim(),
                      isClaim: true,
                    }).then(() => fetchLeaderboard().then(setLeaders));
                  }}
                  className="mt-2 flex flex-col gap-2 sm:flex-row"
                >
                  <input
                    type="text"
                    maxLength={28}
                    value={claimName}
                    onChange={(e) => setClaimName(e.target.value)}
                    placeholder={`Display name (${activePlayerName})`}
                    className="rounded-lg border border-[#CBD5CE] bg-white px-2.5 py-2 text-xs font-semibold text-[#111D18] focus:border-[#0B291E] focus:outline-none sm:w-40"
                  />
                  <input
                    type="text"
                    required
                    maxLength={70}
                    value={claimContact}
                    onChange={(e) => setClaimContact(e.target.value)}
                    placeholder="Email or @X handle (kept private)"
                    className="flex-1 rounded-lg border border-[#CBD5CE] bg-white px-2.5 py-2 text-xs font-semibold text-[#111D18] focus:border-[#0B291E] focus:outline-none"
                  />
                  <button
                    type="submit"
                    className="font-monopoly cursor-pointer rounded-lg bg-[#0B291E] px-3.5 py-2 text-xs font-bold tracking-wider text-[#F3D792] uppercase hover:bg-[#133C2C]"
                  >
                    CLAIM →
                  </button>
                </form>
              )}
            </div>

            <div className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-2">
              <button
                onClick={() =>
                  downloadPresidentialScorecard({
                    candidateName: activePlayerName,
                    grade: finalGrade,
                    electionResult,
                    archetypeTitle: archetype.title,
                    archetypeBadge: archetype.badge,
                    fuelPrice,
                    ricePrice,
                    dollarRate,
                    powerMw,
                    mentalHealth,
                    politicalRealityScore: diagnosis.politicalRealityScore,
                    familyImpact: archetype.familyImpact,
                    blindSpot: diagnosis.blindSpot,
                    reforms: reformCount,
                    palliatives: palliativeCount,
                    playbooks: playbookCount,
                  })
                }
                className="font-monopoly flex cursor-pointer items-center justify-center gap-1.5 rounded-xl border-2 border-[#B8924A] bg-[#F3D792] py-2.5 text-sm font-bold tracking-wider text-[#111D18] uppercase hover:brightness-105"
              >
                <Download className="h-4 w-4" /> Download PNG Card
              </button>
              <button
                onClick={handleCopyChallenge}
                className="font-monopoly flex cursor-pointer items-center justify-center gap-1.5 rounded-xl border-2 border-[#1D2E25] bg-white py-2.5 text-sm font-bold tracking-wider text-[#111D18] uppercase hover:bg-[#ECF3E8]"
              >
                <Share2 className="h-4 w-4" /> {copiedChallenge ? 'Challenge Copied!' : 'Copy Challenge Link'}
              </button>
            </div>
            <div className="mt-2 grid grid-cols-2 gap-2">
              <button
                onClick={handleShareWhatsApp}
                className="font-monopoly cursor-pointer rounded-xl border-2 border-emerald-700 bg-emerald-600 py-2.5 text-xs font-bold tracking-wider text-white uppercase hover:bg-emerald-500"
              >
                💬 Share on WhatsApp
              </button>
              <button
                onClick={handleShareX}
                className="font-monopoly cursor-pointer rounded-xl border-2 border-slate-900 bg-slate-900 py-2.5 text-xs font-bold tracking-wider text-white uppercase hover:bg-slate-800"
              >
                𝕏 Post Score on X
              </button>
            </div>
            <button
              onClick={resetGame}
              className="font-monopoly mt-2 w-full cursor-pointer rounded-xl border-2 border-[#0D2118] bg-[#0B291E] py-2.5 text-xs font-bold tracking-[0.15em] text-[#F3D792] uppercase hover:bg-[#133C2C]"
            >
              PLAY ANOTHER TERM →
            </button>
          </div>
        </div>
      )}
      <TownhallChatDrawer defaultAuthorName={activePlayerName} />
    </div>
  );
}
