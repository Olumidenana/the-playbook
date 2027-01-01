export type TileType = 'go' | 'sector' | 'news' | 'playbook' | 'tribunal' | 'summit' | 'grid-collapse';

export type SectorStatus = 'unclaimed' | 'reformed' | 'patched' | 'exploited' | 'godfather';

export interface TermEra {
  minTurn: number;
  label: string;
  subtitle: string;
}

export interface IdealNigeriaTargets {
  fuel: number; // e.g. 700 (₦/L, start 1050)
  rice: number; // e.g. 65000 (₦, start 98000)
  powerMw: number; // e.g. 8500 (MW, start 4200)
  security: number; // e.g. 78 (%, start 52)
}

export const DEFAULT_IDEAL_TARGETS: IdealNigeriaTargets = {
  fuel: 750,
  rice: 68000,
  powerMw: 8000,
  security: 75,
};

export interface SliderVerdict {
  label: string;
  tone: 'bad' | 'warn' | 'good' | 'bold';
  score: number; // 0..100 ambition score
}

export interface IdealNigeriaEvaluation {
  badge: string;
  comment: string;
  tone: 'bad' | 'warn' | 'focus' | 'bold' | 'miracle';
  overallScore: number;
  fuel: SliderVerdict;
  rice: SliderVerdict;
  power: SliderVerdict;
  security: SliderVerdict;
}

/**
 * Evaluates EACH Ideal Nigeria slider individually and overall — including negative/poor ratings
 * ("5,000 MW in 4 years is poor!"), single-pillar focus ("Power-First Vision"), bold, and miracle targets.
 */
export function evaluateIdealNigeriaTargets(targets: IdealNigeriaTargets): IdealNigeriaEvaluation {
  // Fuel (start ₦1,050/L -> range ₦500..₦1,000)
  const fuelScore = Math.round(Math.max(0, Math.min(100, ((1000 - targets.fuel) / 500) * 100)));
  const fuel: SliderVerdict =
    targets.fuel >= 950
      ? { label: 'Poor · Bare Minimum', tone: 'bad', score: fuelScore }
      : targets.fuel >= 850
        ? { label: 'Weak · Still Painful', tone: 'warn', score: fuelScore }
        : targets.fuel >= 700
          ? { label: 'Decent Target', tone: 'good', score: fuelScore }
          : { label: targets.fuel <= 550 ? 'Miracle Price!' : 'Bold Drop!', tone: 'bold', score: fuelScore };

  // Food & Agric / 50kg Rice (start ₦98k -> range ₦45k..₦95k)
  const riceScore = Math.round(Math.max(0, Math.min(100, ((95000 - targets.rice) / 50000) * 100)));
  const rice: SliderVerdict =
    targets.rice >= 90000
      ? { label: 'Sad · Families Starve', tone: 'bad', score: riceScore }
      : targets.rice >= 75000
        ? { label: 'Timid Relief', tone: 'warn', score: riceScore }
        : targets.rice >= 60000
          ? { label: 'Solid Agric Goal', tone: 'good', score: riceScore }
          : { label: targets.rice <= 50000 ? 'Miracle Harvest!' : 'Bold Food Drop!', tone: 'bold', score: riceScore };

  // Power & Education / Grid MW (start 4,200 MW -> range 5,000..12,000 MW)
  const powerScore = Math.round(Math.max(0, Math.min(100, ((targets.powerMw - 5000) / 7000) * 100)));
  const power: SliderVerdict =
    targets.powerMw <= 5500
      ? { label: 'Poor · Still Blackout', tone: 'bad', score: powerScore }
      : targets.powerMw <= 7000
        ? { label: 'Underwhelming', tone: 'warn', score: powerScore }
        : targets.powerMw <= 9000
          ? { label: 'Industrial Push', tone: 'good', score: powerScore }
          : { label: targets.powerMw >= 11000 ? '24/7 Revolution!' : 'Bold Power Vision!', tone: 'bold', score: powerScore };

  // Safety ↑ (start 52% -> range 60%..100%)
  const secScore = Math.round(Math.max(0, Math.min(100, ((targets.security - 60) / 40) * 100)));
  const security: SliderVerdict =
    targets.security <= 60
      ? { label: 'Unsafe · Embarrassing', tone: 'bad', score: secScore }
      : targets.security <= 70
        ? { label: 'Barely Safer', tone: 'warn', score: secScore }
        : targets.security <= 85
          ? { label: 'Strong Security', tone: 'good', score: secScore }
          : { label: targets.security >= 95 ? 'Total Peace Goal!' : 'Zero-Tolerance!', tone: 'bold', score: secScore };

  const overallScore = Math.round((fuelScore + riceScore + powerScore + secScore) / 4);
  const badCount = [fuel, rice, power, security].filter((x) => x.tone === 'bad').length;
  const maxPillar = Math.max(fuelScore, riceScore, powerScore, secScore);
  const minPillar = Math.min(fuelScore, riceScore, powerScore, secScore);

  let badge = '⚖️ BALANCED REFORM PLAN';
  let comment = 'A steady, measured plan across all 4 pillars — now show the workings under pressure.';
  let tone: IdealNigeriaEvaluation['tone'] = 'focus';

  if (overallScore < 26 || badCount >= 3) {
    badge = '😴 LOW BAR · "SHOW WORKINGS!"';
    comment = 'My brother, leaving power around 5k MW or safety at 60% after 4 years is poor. Voters expect real change.';
    tone = 'bad';
  } else if (overallScore >= 78 && minPillar >= 60) {
    badge = '🔥 MIRACLE PROMISE (HARD MODE)';
    comment = 'Transforming every sector at once in 4 years? Ambitious! The Senate, FX, and budget will test you hard.';
    tone = 'miracle';
  } else if (maxPillar >= 70 && maxPillar - minPillar >= 35) {
    if (powerScore === maxPillar) {
      badge = '⚡ POWER-FIRST VISION';
      comment = 'Smart bet: steady electricity unlocks local manufacturing, education, and jobs across Nigeria.';
    } else if (riceScore === maxPillar) {
      badge = '🍚 FOOD & AGRIC-FIRST VISION';
      comment = 'Feed the nation first — cheaper food lowers household stress and calms inflation fast.';
    } else if (secScore === maxPillar) {
      badge = '🛡️ SAFETY-FIRST VISION';
      comment = 'Secure farms, highways, and cities first so farmers, investors, and families can breathe.';
    } else {
      badge = '⛽ FUEL & TRANSPORT-FIRST VISION';
      comment = 'Slash transport costs first to relieve commuters and small businesses nationwide.';
    }
    tone = 'focus';
  } else if (overallScore >= 58) {
    badge = '⚡ BOLD REFORM AGENDA';
    comment = 'Serious targets that will actually transform Nigerian households — expect pushback from entrenched cabals.';
    tone = 'bold';
  } else if (overallScore < 42 || badCount >= 1) {
    badge = '⚠️ TIMID · NOT ENOUGH';
    comment = 'Safe, modest promises won’t fix deep structural pain. Push at least one pillar higher if you want legacy.';
    tone = 'warn';
  }

  return { badge, comment, tone, overallScore, fuel, rice, power, security };
}

/** Computes 0..100% how close the player currently is to THEIR OWN custom Ideal Nigeria figures */
export function computeIdealNigeriaProgress(
  targets: IdealNigeriaTargets,
  cur: { fuel: number; rice: number; powerMw: number; security: number }
): { overallPct: number; metCount: number } {
  const fuelRatio =
    targets.fuel >= 1050
      ? 1
      : Math.max(0, Math.min(1, (1050 - cur.fuel) / Math.max(1, 1050 - targets.fuel)));
  const riceRatio =
    targets.rice >= 98000
      ? 1
      : Math.max(0, Math.min(1, (98000 - cur.rice) / Math.max(1, 98000 - targets.rice)));
  const powerRatio =
    targets.powerMw <= 4200
      ? 1
      : Math.max(0, Math.min(1, (cur.powerMw - 4200) / Math.max(1, targets.powerMw - 4200)));
  const secRatio =
    targets.security <= 52
      ? 1
      : Math.max(0, Math.min(1, (cur.security - 52) / Math.max(1, targets.security - 52)));

  const metCount =
    (cur.fuel <= targets.fuel ? 1 : 0) +
    (cur.rice <= targets.rice ? 1 : 0) +
    (cur.powerMw >= targets.powerMw ? 1 : 0) +
    (cur.security >= targets.security ? 1 : 0);

  return {
    overallPct: Math.round(((fuelRatio + riceRatio + powerRatio + secRatio) / 4) * 100),
    metCount,
  };
}

export interface TenurePromise {
  id: 'food' | 'power' | 'security' | 'everything';
  shortLabel: string;
  title: string;
  targetText: string;
  checkMet: (stats: {
    fuel: number;
    rice: number;
    dollar: number;
    powerMw: number;
    security: number;
    peace: number;
  }) => boolean;
  progressText: (stats: {
    fuel: number;
    rice: number;
    dollar: number;
    powerMw: number;
    security: number;
    peace: number;
  }) => string;
}

export const TENURE_PROMISES: TenurePromise[] = [
  {
    id: 'food',
    shortLabel: '🍚 Food & Fuel',
    title: 'Affordable Food & Fuel',
    targetText: 'Rice < ₦75k & Fuel < ₦850/L',
    checkMet: (s) => s.rice <= 75000 && s.fuel <= 850,
    progressText: (s) => `Rice ₦${(s.rice / 1000).toFixed(0)}k / ₦75k · Fuel ₦${s.fuel}`,
  },
  {
    id: 'power',
    shortLabel: '⚡ 24/7 Power',
    title: 'Stable Power & Naira',
    targetText: 'Grid ≥ 7,500 MW & ₦/$ ≤ 1,250',
    checkMet: (s) => s.powerMw >= 7500 && s.dollar <= 1250,
    progressText: (s) => `${s.powerMw.toLocaleString()} MW · ₦${s.dollar}/$`,
  },
  {
    id: 'security',
    shortLabel: '🛡️ End Insecurity',
    title: 'Safe Highways, Farms & Cities',
    targetText: 'Security ≥ 78% & Peace ≥ 70%',
    checkMet: (s) => s.security >= 78 && s.peace >= 70,
    progressText: (s) => `Security ${s.security}% / 78% · Peace ${s.peace}%`,
  },
  {
    id: 'everything',
    shortLabel: '🇳🇬 Fix Everything!',
    title: 'Fix Everything In 1 Term (Hard Mode)',
    targetText: 'Rice < ₦75k · Grid ≥ 7.5k MW · Security ≥ 75%',
    checkMet: (s) => s.rice <= 75000 && s.powerMw >= 7500 && s.security >= 75 && s.dollar <= 1250,
    progressText: (s) =>
      `Rice ₦${(s.rice / 1000).toFixed(0)}k · ${s.powerMw}MW · Sec ${s.security}%`,
  },
];

export function formatTenureQuarter(turn: number, termNumber: 1 | 2): string {
  const clamped = Math.max(1, Math.min(16, turn));
  const yearOffset = termNumber === 2 ? 4 : 0;
  const year = yearOffset + Math.floor((clamped - 1) / 4) + 1;
  const quarter = ((clamped - 1) % 4) + 1;
  return `YEAR ${year} · Q${quarter}`;
}

export const TERM_ERAS: TermEra[] = [
  { minTurn: 1, label: 'YEAR 1 · SUBSIDY & FX SHOCK', subtitle: 'Fuel subsidy gone overnight; Naira floats.' },
  { minTurn: 5, label: 'YEAR 2 · BAND-A & GRID COLLAPSES', subtitle: '₦225/kWh tariff hike meets 18-hour blackouts.' },
  { minTurn: 9, label: 'YEAR 3 · BUDGET PADDING & PROTESTS', subtitle: '₦70k minimum wage vs ₦105k bag of rice.' },
  { minTurn: 13, label: 'YEAR 4 · ELECTION-YEAR HEAT', subtitle: 'Voters check your Day-1 Promise receipts.' },
];

export function getCurrentEra(turn: number): TermEra {
  let era = TERM_ERAS[0];
  for (const e of TERM_ERAS) {
    if (turn >= e.minTurn) era = e;
  }
  return era;
}

export interface ColorSetDef {
  name: string;
  colorHex: string;
  tileIds: number[];
}

export const COLOR_SETS: ColorSetDef[] = [
  { name: 'Power & Oil', colorHex: '#92400E', tileIds: [1, 3, 4] },
  { name: 'Trade & Transit', colorHex: '#0284C7', tileIds: [5, 6, 7] },
  { name: 'Finance, FX & Debt', colorHex: '#DB2777', tileIds: [9, 10, 12, 13] },
  { name: 'Media & Street', colorHex: '#EA580C', tileIds: [14, 15] },
  { name: 'Defence & Law', colorHex: '#DC2626', tileIds: [17, 18, 20, 21] },
  { name: 'States & Cabals', colorHex: '#CA8A04', tileIds: [22, 23] },
  { name: 'People, Food & Future', colorHex: '#16A34A', tileIds: [25, 26, 28, 29] },
];

export interface PresidentialCandidate {
  id: 'reformer' | 'technocrat' | 'populist';
  name: string;
  role: string;
  avatarUrl: string;
  tagline: string;
  startingTreasury: number;
  startingHope: number;
  startingMental: number;
  startingCabal: number;
  perk: string;
}

export const CANDIDATES: PresidentialCandidate[] = [
  {
    id: 'reformer',
    name: 'Tunde Adeyemi',
    role: 'The Reformer',
    avatarUrl: './art/candidate-reformer.jpg',
    tagline: '“Fix the institutions — even if the cabals fight back.”',
    startingTreasury: 78,
    startingHope: 74,
    startingMental: 70,
    startingCabal: 44,
    perk: 'High Street Hope (+6%), tougher Senate resistance.',
  },
  {
    id: 'technocrat',
    name: 'Dr. Amina Bello',
    role: 'The Economist',
    avatarUrl: './art/candidate-technocrat.jpg',
    tagline: '“Numbers don’t lie. Stabilize the Naira, power, and production.”',
    startingTreasury: 88,
    startingHope: 66,
    startingMental: 66,
    startingCabal: 54,
    perk: 'Strongest Treasury (+₦8T) & balanced Senate respect.',
  },
  {
    id: 'populist',
    name: 'Chief Chidi Okafor',
    role: 'The Political Insider',
    avatarUrl: './art/candidate-populist.jpg',
    tagline: '“You can’t govern Nigeria if the Senate locks you out on Day 1.”',
    startingTreasury: 80,
    startingHope: 64,
    startingMental: 64,
    startingCabal: 68,
    perk: 'Strong Senate & Governors Shield (+13% Cabal Grip).',
  },
];

export const CITIZEN_VOICES: Record<'reform' | 'palliative' | 'playbook', string[]> = {
  reform: [
    'Lagos Danfo Conductor: "Wait o, fuel just dropped?! Oga enter front seat, today na holiday!"',
    'Enugu Doctor: "Hold on, let me pause my IELTS registration first — this President might actually be cooking!"',
    'Kano Trader: "Wallahi the big men are sweating in Abuja, that’s how you know the policy is working 😂"',
    'Abuja Corper: "First time NEPA stayed on for 14 hours straight — I almost forgot how to start my gen!"',
  ],
  palliative: [
    'Mushin Auntie: "This 5kg rice fit only cook one Sunday Jollof — abeg what are we eating Monday to Saturday?!"',
    'PH Bolt Driver: "They patched the road for TV cameras; one heavy rain and we are back to off-road swimming 💀"',
    'Ibadan Graduate: "Another committee to investigate the previous committee? Nigeria na pure Netflix series."',
    'Your Uncle on WhatsApp: "Good afternoon Mr. President, abeg send urgent ₦20k, palliative never reach our street."',
  ],
  playbook: [
    'Berger Commuter: "₦2,500 to Island?! At this point I’m buying a bicycle and a helmet, my head dey pound."',
    'X Trend #1: "We are arguing about tribe on Twitter while bread just quietly climbed to ₦2,200 💀"',
    'Yaba Tech Bro: "NEPA took light right as my client said ‘are you there?’ — my mental health is on Band E."',
    'Onitsha Trader: "Every Monday a new levy, every Friday a new excuse. Honestly, I just laugh now so I won’t cry."',
  ],
};

export interface MoveEffect {
  treasury: number; // in ₦ Trillions
  hope: number; // -100..100
  mentalHealth: number; // -100..100
  cabalGrip: number; // -100..100 (if cabalGrip drops to 0, elites try to impeach you!)
  headline: string;
}

export interface TileChoice {
  kind: 'reform' | 'palliative' | 'playbook';
  label: string;
  desc: string;
  costLabel: string;
  effect: MoveEffect;
}

export interface BoardTile {
  id: number;
  name: string;
  shortName: string;
  tinyName?: string; // Ultra-crisp 1-word label for 390px phones
  emoji: string;
  deedTag?: string;
  type: TileType;
  colorHex: string; // Monopoly color band
  sectorGroup?: string;
  dilemma?: string;
  choices?: [TileChoice, TileChoice, TileChoice];
}

export interface LiveMacroSnapshot {
  treasury: number;
  fuelPrice: number;
  ricePrice: number;
  dollarRate: number;
  powerMw: number;
  security: number;
  cabalGrip: number;
  mentalHealth: number;
}

export interface DeckCard {
  id: string;
  deck: 'news' | 'playbook';
  title: string;
  body: string;
  choices: [TileChoice, TileChoice];
}

/**
 * 32-Tile Nigerian Presidential Monopoly Board (9x9 perimeter ring):
 * 0 = Bottom-Right (GO / INAUGURATION)
 * 1..7 = Bottom Row (Right -> Left)
 * 8 = Bottom-Left (SENATE TRIBUNAL)
 * 9..15 = Left Column (Bottom -> Top)
 * 16 = Top-Left (GLOBAL SUMMIT)
 * 17..23 = Top Row (Left -> Right)
 * 24 = Top-Right (NATIONAL GRID COLLAPSE -> GO TO TRIBUNAL)
 * 25..31 = Right Column (Top -> Bottom)
 */
export const BOARD_TILES: BoardTile[] = [
  {
    id: 0,
    name: 'INAUGURATION (GO)',
    shortName: 'ASO ROCK GO',
    tinyName: 'GO',
    emoji: '🦅',
    type: 'go',
    colorHex: '#10B981',
  },
  {
    id: 1,
    name: 'NNPC & Fuel Subsidy',
    shortName: 'NNPC OIL',
    tinyName: 'OIL',
    emoji: '⛽',
    type: 'sector',
    colorHex: '#92400E',
    sectorGroup: 'Power & Oil',
    dilemma: 'Fuel queues stretch 3km across Lagos & Kano. Oil marketers are demanding trillions in subsidy arrears.',
    choices: [
      {
        kind: 'reform',
        label: 'End Subsidy Now & Fund CNG Transit',
        desc: 'Painful pump shock immediately, but stops ₦14T oil-cabal leakage long term.',
        costLabel: '-₦14T · -14 Cabal',
        effect: { treasury: -14, hope: -4, mentalHealth: +6, cabalGrip: -14, headline: '⛽ Subsidy gone — pump queues clear, but commuters feel immediate pinch.' },
      },
      {
        kind: 'palliative',
        label: 'Cap Pump Price at ₦650 via Emergency Credit',
        desc: 'Protects commuters and food transport immediately while buying time for refineries.',
        costLabel: '-₦18T · +6 Hope',
        effect: { treasury: -18, hope: +8, mentalHealth: +4, cabalGrip: +4, headline: '⛽ Families cheer ₦650 fuel — economists warn debt servicing just spiked.' },
      },
      {
        kind: 'playbook',
        label: 'Gradual Deregulation + Petroleum Stabilization Levy',
        desc: 'Raises immediate federal revenue to pay state allocations without borrowing.',
        costLabel: '+₦12T · -16 Mental',
        effect: { treasury: +12, hope: -10, mentalHealth: -14, cabalGrip: +12, headline: '😤 New fuel levies steady federal coffers while transport fares jump.' },
      },
    ],
  },
  {
    id: 2,
    name: 'THE PLAYBOOK',
    shortName: 'PLAYBOOK',
    tinyName: 'DECK',
    emoji: '🃏',
    type: 'playbook',
    colorHex: '#6366F1',
  },
  {
    id: 3,
    name: 'National Grid (NEPA)',
    shortName: 'NEPA GRID',
    tinyName: 'GRID',
    emoji: '⚡',
    type: 'sector',
    colorHex: '#92400E',
    sectorGroup: 'Power & Oil',
    dilemma: 'The National Grid just collapsed again. Generator importers are lobbying hard against state solar mini-grids.',
    choices: [
      {
        kind: 'reform',
        label: 'Break Grid Monopoly Into State Solar Grids',
        desc: 'Expensive upfront and angers DisCo owners, but decentralizes power permanently.',
        costLabel: '-₦16T · +14 Mental',
        effect: { treasury: -16, hope: +10, mentalHealth: +14, cabalGrip: -12, headline: '💡 12 states launch independent power grids — DisCo lobby furious!' },
      },
      {
        kind: 'palliative',
        label: 'Prioritize Band-A Commercial & Industrial Feeders',
        desc: 'Keeps factories, banks, and hospitals running 20 hours/day to protect GDP.',
        costLabel: '-₦6T · -6 Mental',
        effect: { treasury: -6, hope: -3, mentalHealth: -6, cabalGrip: +8, headline: '⚡ Factories stay lit on Band-A while residential streets endure blackouts.' },
      },
      {
        kind: 'playbook',
        label: 'Full Cost-Reflective Tariff to Fund DisCos',
        desc: 'Ends power subsidies overnight so DisCos can pay gas suppliers directly.',
        costLabel: '+₦10T · -14 Mental',
        effect: { treasury: +10, hope: -11, mentalHealth: -14, cabalGrip: +10, headline: '😡 Monthly electricity bills triple — households switch back to generators.' },
      },
    ],
  },
  {
    id: 4,
    name: 'Gas Pipelines & DisCos',
    shortName: 'GAS / DISCO',
    tinyName: 'GAS',
    emoji: '🛢️',
    type: 'sector',
    colorHex: '#92400E',
    sectorGroup: 'Power & Oil',
    dilemma: 'Power plants owe gas producers ₦3 Trillion while pipeline vandalism starves turbines of supply.',
    choices: [
      {
        kind: 'reform',
        label: 'Clear Audited Gas Debt + Drone Pipeline Watch',
        desc: 'Pay verified gas invoices directly and monitor lines digitally to stabilize turbines.',
        costLabel: '-₦12T · +11 Power',
        effect: { treasury: -12, hope: +9, mentalHealth: +10, cabalGrip: -10, headline: '🛢️ Gas supply climbs — turbine output rises across 8 states!' },
      },
      {
        kind: 'palliative',
        label: 'Force Partial Debt Swap With Promissory Notes',
        desc: 'Keeps gas flowing for 6 months while pushing the bigger bill to next year.',
        costLabel: '-₦6T · Buys Time',
        effect: { treasury: -6, hope: +1, mentalHealth: -2, cabalGrip: +3, headline: '📄 Gas suppliers accept temporary notes — tension simmers.' },
      },
      {
        kind: 'playbook',
        label: 'Outsource Pipeline Guarding to Political Warlords',
        desc: 'Hands multi-billion security contracts to loyal strongmen with zero audits.',
        costLabel: '-₦8T · +15 Cabal',
        effect: { treasury: -8, hope: -7, mentalHealth: -8, cabalGrip: +15, headline: '💸 Secret pipeline contract sparks outrage while vandalism flickers on.' },
      },
    ],
  },
  {
    id: 5,
    name: 'Apapa & Lagos Ports',
    shortName: 'APAPA PORT',
    tinyName: 'PORT',
    emoji: '🚢',
    type: 'sector',
    colorHex: '#0284C7',
    sectorGroup: 'Trade & Transit',
    dilemma: 'Containers are stuck for 45 days. Customs syndicates and port middlemen split billions daily.',
    choices: [
      {
        kind: 'reform',
        label: 'Automate Port Clearance 100%',
        desc: 'Single digital window, open Eastern ports too. Middlemen revolt.',
        costLabel: '-₦10T · +10 Hope',
        effect: { treasury: -10, hope: +10, mentalHealth: +8, cabalGrip: -12, headline: '🚢 Port clearance drops from 45 days to 72 hours!' },
      },
      {
        kind: 'palliative',
        label: 'Set Up Presidential Taskforce',
        desc: 'Looks tough on TV for 2 weeks; bribes just move to a new gate.',
        costLabel: '-₦5T · -2 Mental',
        effect: { treasury: -5, hope: +2, mentalHealth: -2, cabalGrip: +4, headline: '📋 New Port Taskforce inaugurated amid skeptical sighs.' },
      },
      {
        kind: 'playbook',
        label: 'Raise Import Duties + Keep Syndicate',
        desc: 'Squeeze importers & markets for quick revenue; food prices soar.',
        costLabel: '+₦14T · -12 Mental',
        effect: { treasury: +14, hope: -10, mentalHealth: -12, cabalGrip: +12, headline: '🛒 Market prices jump 35% as port levies hit traders.' },
      },
    ],
  },
  {
    id: 6,
    name: 'Mile 2 & Expressways',
    shortName: 'EXPRESSWAY',
    tinyName: 'ROAD',
    emoji: '🛣️',
    type: 'sector',
    colorHex: '#0284C7',
    sectorGroup: 'Trade & Transit',
    dilemma: 'Commuters lose 4 hours daily to potholes and agbero tolling. Contractors demand 200% variation fees.',
    choices: [
      {
        kind: 'reform',
        label: 'Open-Bid Concrete Roads + Rail',
        desc: 'Publish every contractor price online; ban illegal road levies.',
        costLabel: '-₦15T · +12 Mental',
        effect: { treasury: -15, hope: +11, mentalHealth: +12, cabalGrip: -10, headline: '🚆 Commute times slashed — public transparency hailed.' },
      },
      {
        kind: 'palliative',
        label: 'Patch Potholes Before Election',
        desc: 'Quick asphalt before rainy season washes it away.',
        costLabel: '-₦7T · +3 Hope',
        effect: { treasury: -7, hope: +3, mentalHealth: 0, cabalGrip: +3, headline: '🚧 Fresh asphalt laid on main avenues ahead of campaigns.' },
      },
      {
        kind: 'playbook',
        label: 'Award ₦10T Single-Source Deal',
        desc: 'Pay your political financier to build a toll highway citizens can’t afford.',
        costLabel: '+₦8T · -10 Mental',
        effect: { treasury: +8, hope: -10, mentalHealth: -10, cabalGrip: +15, headline: '💸 Toll-gate backlash erupts as commuters feel trapped.' },
      },
    ],
  },
  {
    id: 7,
    name: 'Rail & Aviation',
    shortName: 'RAIL & AIR',
    tinyName: 'RAIL',
    emoji: '🚆',
    type: 'sector',
    colorHex: '#0284C7',
    sectorGroup: 'Trade & Transit',
    dilemma: 'Domestic flights cost half a monthly salary, cargo trains sit idle, and foreign airlines demand trapped ticket dollars.',
    choices: [
      {
        kind: 'reform',
        label: 'Open Rail Cargo + Publish Airline FX Repayments',
        desc: 'Cut food-haulage costs via rail and restore international flight competition.',
        costLabel: '-₦13T · +11 Hope',
        effect: { treasury: -13, hope: +11, mentalHealth: +10, cabalGrip: -8, headline: '🚆 Freight trains link farms to ports; ticket prices cool slightly!' },
      },
      {
        kind: 'palliative',
        label: 'Launch Flashy VIP Airport Terminal Wing',
        desc: 'Great ribbon-cutting photos while ordinary travelers queue in heat.',
        costLabel: '-₦8T · +1 Hope',
        effect: { treasury: -8, hope: +1, mentalHealth: -3, cabalGrip: +5, headline: '✈️ New VIP lounge opens; delays on economy routes remain brutal.' },
      },
      {
        kind: 'playbook',
        label: 'Float a Mystery "National Carrier" Deal',
        desc: 'Burn billions repainting leased planes for crony photo ops.',
        costLabel: '-₦11T · +12 Cabal',
        effect: { treasury: -11, hope: -10, mentalHealth: -11, cabalGrip: +12, headline: '🛩️ Viral video exposes repainted plane — citizens erupt in jokes!' },
      },
    ],
  },
  {
    id: 8,
    name: 'SENATE TRIBUNAL',
    shortName: 'TRIBUNAL',
    tinyName: 'COURT',
    emoji: '⚖️',
    type: 'tribunal',
    colorHex: '#EF4444',
  },
  {
    id: 9,
    name: 'CBN & Naira Vault',
    shortName: 'CBN VAULT',
    tinyName: 'CBN',
    emoji: '🏦',
    type: 'sector',
    colorHex: '#DB2777',
    sectorGroup: 'Finance, FX & Debt',
    dilemma: 'The Naira is swinging wildly. Politicians are demanding cheap preferential dollars from the CBN window.',
    choices: [
      {
        kind: 'reform',
        label: 'Float FX Transparently & End Preferential Windows',
        desc: 'Closes elite arbitrage permanently, though Naira swings sharply in the short run.',
        costLabel: '-₦12T · +10 Mental',
        effect: { treasury: -12, hope: +6, mentalHealth: +8, cabalGrip: -14, headline: '🏦 VIP FX loophole closed — Naira wobbles before finding real footing.' },
      },
      {
        kind: 'palliative',
        label: 'Defend the Naira With Foreign Reserves',
        desc: 'Keeps imported goods and school fees affordable right now while reserves hold.',
        costLabel: '-₦16T · +5 Hope',
        effect: { treasury: -16, hope: +6, mentalHealth: +3, cabalGrip: +4, headline: '💵 CBN defends the Naira — importers relieved, reserves thin out.' },
      },
      {
        kind: 'playbook',
        label: 'Expand CBN Ways & Means + Crack Down on Speculators',
        desc: 'Funds urgent federal salaries immediately while tightening street FX apps.',
        costLabel: '+₦18T · -15 Mental',
        effect: { treasury: +18, hope: -11, mentalHealth: -15, cabalGrip: +12, headline: '📉 Salaries paid on time, but liquidity surge pushes inflation to 38%.' },
      },
    ],
  },
  {
    id: 10,
    name: 'Debt & IMF Desk',
    shortName: 'DEBT / IMF',
    tinyName: 'DEBT',
    emoji: '📉',
    type: 'sector',
    colorHex: '#DB2777',
    sectorGroup: 'Finance, FX & Debt',
    dilemma: 'Debt servicing now swallows over 70% of federal revenue. A $2.5B Eurobond coupon falls due this quarter.',
    choices: [
      {
        kind: 'reform',
        label: 'Renegotiate Terms + Cap New Foreign Borrowing',
        desc: 'Freeze prestige loans, publish every debt contract, cut waste to pay real obligations.',
        costLabel: '-₦10T · +10 Trust',
        effect: { treasury: -10, hope: +9, mentalHealth: +8, cabalGrip: -10, headline: '📉 Transparent debt calendar boosts ratings & trims waste!' },
      },
      {
        kind: 'palliative',
        label: 'Issue New High-Interest Eurobond to Roll Over Old Debt',
        desc: 'Avoids default today — kicks an even bigger interest bill to the next term.',
        costLabel: '+₦12T · Heavy Interest',
        effect: { treasury: +12, hope: -3, mentalHealth: -4, cabalGrip: +6, headline: '💳 Bond oversubscribed, though interest eats even more of future budgets.' },
      },
      {
        kind: 'playbook',
        label: 'Accept Harsh IMF Austerity + Quietly Fund VIP Perks',
        desc: 'Tell citizens to tighten belts while your cabinet keeps tax-free allowances.',
        costLabel: '+₦15T · -15 Mental',
        effect: { treasury: +15, hope: -14, mentalHealth: -15, cabalGrip: +12, headline: '😡 Citizens mock "tighten belts" speech as foreign loan cash lands.' },
      },
    ],
  },
  {
    id: 11,
    name: 'BREAKING NEWS!',
    shortName: 'BREAKING',
    tinyName: 'NEWS',
    emoji: '📡',
    type: 'news',
    colorHex: '#F59E0B',
  },
  {
    id: 12,
    name: 'FIRS & Tax House',
    shortName: 'FIRS TAX',
    tinyName: 'TAX',
    emoji: '🧾',
    type: 'sector',
    colorHex: '#DB2777',
    sectorGroup: 'Finance, FX & Debt',
    dilemma: 'Treasury needs revenue. Billionaire monopolies evade taxes while small shops face 12 overlapping levies.',
    choices: [
      {
        kind: 'reform',
        label: 'Tax Monopolies, Cut SME Levies',
        desc: 'Automate corporate tax & protect small businesses under ₦50M.',
        costLabel: '+₦8T · -12 Cabal',
        effect: { treasury: +8, hope: +11, mentalHealth: +9, cabalGrip: -12, headline: '🧾 Small businesses breathe as multiple levies are scrapped!' },
      },
      {
        kind: 'palliative',
        label: 'Announce ₦50k SME Grants',
        desc: 'Portal crashes on Day 1; 5% get paid for photo ops.',
        costLabel: '-₦8T · +2 Hope',
        effect: { treasury: -8, hope: +2, mentalHealth: -3, cabalGrip: +4, headline: '💻 Grant portal crashes — millions refresh in frustration.' },
      },
      {
        kind: 'playbook',
        label: 'Cybersecurity & Bank Transfer Levy',
        desc: 'Auto-deduct from every citizen’s POS & bank transfer silently.',
        costLabel: '+₦16T · -14 Mental',
        effect: { treasury: +16, hope: -14, mentalHealth: -14, cabalGrip: +10, headline: '🏦 Citizens furious over surprise deductions on bank alerts.' },
      },
    ],
  },
  {
    id: 13,
    name: 'Foreign Policy & FX Reserves',
    shortName: 'FOREIGN FX',
    tinyName: 'FX',
    emoji: '🌍',
    type: 'sector',
    colorHex: '#DB2777',
    sectorGroup: 'Finance, FX & Debt',
    dilemma: 'OPEC wants to cut Nigeria’s crude quota while foreign partners offer infrastructure loans tied to strict trade terms.',
    choices: [
      {
        kind: 'reform',
        label: 'Boost Export Manufacturing & Renegotiate Trade Terms',
        desc: 'Diversify beyond raw crude so FX reserves grow from real value-added exports.',
        costLabel: '-₦9T · +10 Hope',
        effect: { treasury: -9, hope: +10, mentalHealth: +9, cabalGrip: -8, headline: '🌍 Non-oil exports climb; global trade partners respect firmer terms!' },
      },
      {
        kind: 'palliative',
        label: 'Take Tied Bilateral Loan for Quick FX Buffer',
        desc: 'Stabilizes dollar supply immediately, locks future oil barrels as collateral.',
        costLabel: '+₦11T · -3 Hope',
        effect: { treasury: +11, hope: -2, mentalHealth: -3, cabalGrip: +5, headline: '🤝 Emergency FX swap eases pressure — critics question long-term collateral.' },
      },
      {
        kind: 'playbook',
        label: 'Impose Sudden Import Bans Without Local Capacity',
        desc: 'Protects headlines on TV while spare parts and raw materials vanish.',
        costLabel: '+₦5T · -12 Mental',
        effect: { treasury: +5, hope: -11, mentalHealth: -12, cabalGrip: +10, headline: '📦 Empty shelves hit factories after abrupt border import ban.' },
      },
    ],
  },
  {
    id: 14,
    name: 'X / Media Trend Desk',
    shortName: 'MEDIA DESK',
    tinyName: 'MEDIA',
    emoji: '📱',
    type: 'sector',
    colorHex: '#EA580C',
    sectorGroup: 'Media & Street',
    dilemma: 'A hashtag exposing hospital conditions is trending #1 nationwide. Your media aides have two laptops ready.',
    choices: [
      {
        kind: 'reform',
        label: 'Go Live Unscripted + Fix It',
        desc: 'Hold an open town hall, admit the gap, publish weekly milestones.',
        costLabel: '-₦6T · +12 Mental',
        effect: { treasury: -6, hope: +12, mentalHealth: +12, cabalGrip: -8, headline: '🎙️ Unscripted presidential town hall shocks cynical youth!' },
      },
      {
        kind: 'palliative',
        label: 'Hire Celebrity Influencers',
        desc: 'Pay lifestyle skits to trend #EverythingIsFine all weekend.',
        costLabel: '-₦5T · -5 Mental',
        effect: { treasury: -5, hope: -3, mentalHealth: -5, cabalGrip: +5, headline: '📱 Citizens spot paid PR blitz — trust erodes further.' },
      },
      {
        kind: 'playbook',
        label: 'Bot Farm + Tribal Distraction',
        desc: 'Flood timelines with a bitter North-vs-South argument so nobody talks about hospitals.',
        costLabel: '-₦3T · -18 Mental',
        effect: { treasury: -3, hope: -10, mentalHealth: -18, cabalGrip: +14, headline: '🔥 Toxic tribal war hijacks timelines; citizens feel exhausted.' },
      },
    ],
  },
  {
    id: 15,
    name: 'Lagos & Kano Markets',
    shortName: 'MARKETS',
    tinyName: 'FOOD',
    emoji: '🛒',
    type: 'sector',
    colorHex: '#EA580C',
    sectorGroup: 'Media & Street',
    dilemma: 'A bag of rice just hit ₦105,000. Farmers can’t reach farms due to insecurity and middlemen hoard grain.',
    choices: [
      {
        kind: 'reform',
        label: 'Secure Farms + Rural Cold Storage',
        desc: 'Protect farming corridors and connect farmers directly to city markets.',
        costLabel: '-₦14T · +14 Mental',
        effect: { treasury: -14, hope: +13, mentalHealth: +14, cabalGrip: -8, headline: '🌾 Food supply surges as farming corridors reopen!' },
      },
      {
        kind: 'palliative',
        label: 'Share 5kg Rice Sacks at Stadiums',
        desc: 'Stampedes at distribution gates, but TV cameras get smiling clips.',
        costLabel: '-₦10T · -6 Mental',
        effect: { treasury: -10, hope: +2, mentalHealth: -6, cabalGrip: +6, headline: '🍚 Desperate crowds scramble for 5kg rice bags.' },
      },
      {
        kind: 'playbook',
        label: 'Import Duty Waiver for Cronies',
        desc: 'Hand exclusive food import licenses to 3 loyal billionaires.',
        costLabel: '+₦9T · -12 Mental',
        effect: { treasury: +9, hope: -10, mentalHealth: -12, cabalGrip: +15, headline: '📉 Local farmers crushed while crony monopolies cash out.' },
      },
    ],
  },
  {
    id: 16,
    name: 'GLOBAL SUMMIT',
    shortName: 'SUMMIT TRIP',
    tinyName: 'TRIP',
    emoji: '✈️',
    type: 'summit',
    colorHex: '#38BDF8',
  },
  {
    id: 17,
    name: 'Police & Street Security',
    shortName: 'POLICE HQ',
    tinyName: 'COPS',
    emoji: '🚨',
    type: 'sector',
    colorHex: '#DC2626',
    sectorGroup: 'Defence & Law',
    dilemma: 'Citizens fear both kidnappers and extortion checkpoints. Officers earn ₦65k/month and sleep in decaying barracks.',
    choices: [
      {
        kind: 'reform',
        label: 'Double Officer Pay + Bodycams',
        desc: 'Fund welfare properly, enforce strict bodycam accountability & state policing.',
        costLabel: '-₦15T · +14 Mental',
        effect: { treasury: -15, hope: +13, mentalHealth: +14, cabalGrip: -10, headline: '🛡️ Extortion drops sharply as police welfare & bodycams launch!' },
      },
      {
        kind: 'palliative',
        label: 'Rename Squad & Issue Press Memo',
        desc: 'Rebrand the unit name without changing pay or oversight.',
        costLabel: '-₦3T · -5 Mental',
        effect: { treasury: -3, hope: -4, mentalHealth: -5, cabalGrip: +4, headline: '🚨 Same checkpoints, new vests — street anxiety lingers.' },
      },
      {
        kind: 'playbook',
        label: 'Crack Down on Youth Protests',
        desc: 'Use security votes to silence dissent and lock down city centers.',
        costLabel: '-₦4T · -18 Mental',
        effect: { treasury: -4, hope: -16, mentalHealth: -18, cabalGrip: +16, headline: '🚨 Fear spreads across cities; young people lose faith in change.' },
      },
    ],
  },
  {
    id: 18,
    name: 'Defence & Military Budget',
    shortName: 'DEFENCE',
    tinyName: 'ARMY',
    emoji: '🪖',
    type: 'sector',
    colorHex: '#DC2626',
    sectorGroup: 'Defence & Law',
    dilemma: 'Service chiefs request ₦9T for urgent arms procurement & troop welfare while auditors flag secret off-book contracts.',
    choices: [
      {
        kind: 'reform',
        label: 'Direct Troop Pay + Local Drone Manufacturing',
        desc: 'Audit arms middlemen, pay soldiers directly, invest in locally built tech surveillance.',
        costLabel: '-₦13T · +14 Safety',
        effect: { treasury: -13, hope: +12, mentalHealth: +12, cabalGrip: -12, headline: '🪖 Troop morale jumps & transparent local drones cut ambush losses!' },
      },
      {
        kind: 'palliative',
        label: 'Approve Half the Request Without Opening Old Ledgers',
        desc: 'Keeps commanders cooperative without exposing prior classified spending.',
        costLabel: '-₦7T · Slight Calm',
        effect: { treasury: -7, hope: +1, mentalHealth: -2, cabalGrip: +5, headline: '🫡 Defence budget passes quietly; equipment gaps linger on borders.' },
      },
      {
        kind: 'playbook',
        label: 'Sign Secret Classified Arms Deal Via Middlemen',
        desc: 'Fast political backing from security elites, zero public audit or accountability.',
        costLabel: '-₦12T · +16 Cabal',
        effect: { treasury: -12, hope: -10, mentalHealth: -11, cabalGrip: +16, headline: '🤐 Classified procurement sparks rumors of ghost jets and kickbacks.' },
      },
    ],
  },
  {
    id: 19,
    name: 'THE PLAYBOOK',
    shortName: 'PLAYBOOK',
    tinyName: 'DECK',
    emoji: '🃏',
    type: 'playbook',
    colorHex: '#6366F1',
  },
  {
    id: 20,
    name: 'EFCC & Anti-Graft',
    shortName: 'EFCC DESK',
    tinyName: 'EFCC',
    emoji: '🔍',
    type: 'sector',
    colorHex: '#DC2626',
    sectorGroup: 'Defence & Law',
    dilemma: 'A leaked audit catches your own campaign financier diverting ₦80 Billion from a healthcare fund.',
    choices: [
      {
        kind: 'reform',
        label: 'Let EFCC Prosecute Your Own Ally Publicly',
        desc: 'Proves nobody is untouchable, though your party coalition threatens to fracture.',
        costLabel: '+₦6T · -18 Cabal',
        effect: { treasury: +6, hope: +15, mentalHealth: +12, cabalGrip: -18, headline: '⚖️ Historic shock: President’s own ally arraigned — party elders furious!' },
      },
      {
        kind: 'palliative',
        label: 'Quietly Recover Half the Funds & Accept Resignation',
        desc: 'Recovers money fast without triggering a messy Senate crisis.',
        costLabel: '₦0 · -7 Mental',
        effect: { treasury: +3, hope: -5, mentalHealth: -6, cabalGrip: +5, headline: '😒 Minister resigns "on health grounds" — citizens suspect a soft landing.' },
      },
      {
        kind: 'playbook',
        label: 'Refer Case to Internal Party Committee',
        desc: 'Protects your parliamentary majority so key national bills don’t get blocked.',
        costLabel: '+₦10T · -16 Mental',
        effect: { treasury: +8, hope: -14, mentalHealth: -15, cabalGrip: +16, headline: '🤐 Audit stalls in committee; citizens whisper "nothing ever changes."' },
      },
    ],
  },
  {
    id: 21,
    name: 'INEC & Judiciary',
    shortName: 'INEC / LAW',
    tinyName: 'LAW',
    emoji: '⚖️',
    type: 'sector',
    colorHex: '#DC2626',
    sectorGroup: 'Defence & Law',
    dilemma: 'Court backlogs stretch 5 years, investors distrust contracts, and lawmakers want to block mandatory live result uploads.',
    choices: [
      {
        kind: 'reform',
        label: 'Digitize Courts + Protect Financial Autonomy',
        desc: 'Stop judges begging governors for funds and lock in transparent digital rulings.',
        costLabel: '-₦8T · +12 Hope',
        effect: { treasury: -8, hope: +12, mentalHealth: +11, cabalGrip: -13, headline: '⚖️ Independent courts & e-filing boost investor and citizen trust!' },
      },
      {
        kind: 'palliative',
        label: 'Add 20 Judges Without Fixing Procedure',
        desc: 'Modest speedup in Abuja while state cases stay buried in paper files.',
        costLabel: '-₦4T · +2 Hope',
        effect: { treasury: -4, hope: +2, mentalHealth: -1, cabalGrip: +3, headline: '📁 New courts commissioned; commercial backlogs barely budge.' },
      },
      {
        kind: 'playbook',
        label: 'Appoint Loyalists to Key Election Tribunals',
        desc: 'Protects your party’s court edges at the cost of public democracy trust.',
        costLabel: '+₦2T · -16 Mental',
        effect: { treasury: +2, hope: -15, mentalHealth: -16, cabalGrip: +16, headline: '😤 Controversial court verdicts trigger street cynicism and protests.' },
      },
    ],
  },
  {
    id: 22,
    name: 'Governors’ Forum',
    shortName: 'GOVERNORS',
    tinyName: 'GOVS',
    emoji: '🏛️',
    type: 'sector',
    colorHex: '#CA8A04',
    sectorGroup: 'States & Cabals',
    dilemma: '36 Governors want double FAAC allocation with zero local government autonomy before they back your bills.',
    choices: [
      {
        kind: 'reform',
        label: 'Direct LGA Funding + Open Ledger',
        desc: 'Send funds directly to 774 LGAs with public dashboards.',
        costLabel: '-₦8T · -15 Cabal',
        effect: { treasury: -8, hope: +13, mentalHealth: +10, cabalGrip: -15, headline: '🏛️ Grassroots celebrate direct LGA funding — governors furious!' },
      },
      {
        kind: 'palliative',
        label: 'Split Difference Behind Closed Doors',
        desc: 'Give them half what they asked to keep Senate quiet.',
        costLabel: '-₦12T · -3 Mental',
        effect: { treasury: -12, hope: -2, mentalHealth: -3, cabalGrip: +8, headline: '🤝 Quiet Abuja compromise averts governor standoff.' },
      },
      {
        kind: 'playbook',
        label: 'Buy Loyalty With Security Votes',
        desc: 'Release unaccounted billions to every governor who delivers votes.',
        costLabel: '-₦16T · +20 Cabal',
        effect: { treasury: -16, hope: -12, mentalHealth: -12, cabalGrip: +20, headline: '💰 Unaudited billions flow to states; rural clinics stay empty.' },
      },
    ],
  },
  {
    id: 23,
    name: 'National Assembly',
    shortName: 'NASS',
    tinyName: 'NASS',
    emoji: '📜',
    type: 'sector',
    colorHex: '#CA8A04',
    sectorGroup: 'States & Cabals',
    dilemma: 'Lawmakers inserted ₦120B for luxury SUVs into your Education & Mental Health Budget.',
    choices: [
      {
        kind: 'reform',
        label: 'Veto the SUVs & Publish the Budget Line by Line',
        desc: 'Defends taxpayers openly, risking a months-long budget shutdown by lawmakers.',
        costLabel: '+₦8T · -16 Cabal',
        effect: { treasury: +8, hope: +14, mentalHealth: +11, cabalGrip: -16, headline: '📜 President vetoes SUVs — citizens cheer as NASS threatens shutdown!' },
      },
      {
        kind: 'palliative',
        label: 'Negotiate Locally Assembled Vehicles & Pass Fast',
        desc: 'Cuts cost in half so the national budget takes effect on Monday morning.',
        costLabel: '-₦6T · -4 Mental',
        effect: { treasury: -6, hope: -2, mentalHealth: -3, cabalGrip: +6, headline: '🚘 Compromise budget passes on time with local fleet deal.' },
      },
      {
        kind: 'playbook',
        label: 'Sign Full Budget to Secure Emergency Security Bills',
        desc: 'Gives lawmakers their fleet in exchange for passing your economic reforms.',
        costLabel: '-₦14T · -14 Mental',
        effect: { treasury: -14, hope: -13, mentalHealth: -14, cabalGrip: +18, headline: '😤 Outrage as lawmakers’ convoy rolls past underfunded clinics.' },
      },
    ],
  },
  {
    id: 24,
    name: 'GRID COLLAPSE!',
    shortName: 'BLACKOUT!',
    tinyName: 'DARK',
    emoji: '💥',
    type: 'grid-collapse',
    colorHex: '#F97316',
  },
  {
    id: 25,
    name: 'ASUU & Universities',
    shortName: 'ASUU / UNI',
    tinyName: 'UNI',
    emoji: '🎓',
    type: 'sector',
    colorHex: '#16A34A',
    sectorGroup: 'People, Food & Future',
    dilemma: 'Public universities have been shut for 4 months. Students are losing years and slipping into depression.',
    choices: [
      {
        kind: 'reform',
        label: 'Fund Research + End Strikes Permanently',
        desc: 'Honor lecturer pay, modernize labs, ban foreign school junkets for officials.',
        costLabel: '-₦14T · +15 Mental',
        effect: { treasury: -14, hope: +14, mentalHealth: +15, cabalGrip: -8, headline: '🎓 Campuses reopen with upgraded labs — youth hope surges!' },
      },
      {
        kind: 'palliative',
        label: 'Loan Scheme Without Fixing Campuses',
        desc: 'Announce student loans while lecturers still threaten another strike.',
        costLabel: '-₦6T · +1 Hope',
        effect: { treasury: -6, hope: +1, mentalHealth: -2, cabalGrip: +4, headline: '🎓 Students debate loan terms while hostels lack water.' },
      },
      {
        kind: 'playbook',
        label: '"No Work, No Pay" + Court Order',
        desc: 'Crush the union in court while officials’ kids graduate abroad.',
        costLabel: '+₦4T · -15 Mental',
        effect: { treasury: +4, hope: -13, mentalHealth: -15, cabalGrip: +10, headline: '✈️ "Japa" searches hit record high among Nigerian students.' },
      },
    ],
  },
  {
    id: 26,
    name: 'Agro Belt & Grain Reserves',
    shortName: 'AGRO BELT',
    tinyName: 'AGRO',
    emoji: '🌾',
    type: 'sector',
    colorHex: '#16A34A',
    sectorGroup: 'People, Food & Future',
    dilemma: 'Post-harvest losses wipe out 40% of crops while farmers pay protection levies just to plant maize and rice.',
    choices: [
      {
        kind: 'reform',
        label: 'Solar Grain Silos + Rural Farm Rangers',
        desc: 'Protect harvest corridors and give cooperatives cheap local storage to slash food inflation.',
        costLabel: '-₦12T · +14 Food',
        effect: { treasury: -12, hope: +13, mentalHealth: +13, cabalGrip: -7, headline: '🌾 Harvest losses tumble as rural storage and farm patrols launch!' },
      },
      {
        kind: 'palliative',
        label: 'Distribute Subsidized Fertilizer Bags',
        desc: 'Looks popular at planting rallies, though middlemen divert a big slice.',
        costLabel: '-₦7T · +3 Hope',
        effect: { treasury: -7, hope: +3, mentalHealth: -1, cabalGrip: +4, headline: '🚜 Fertilizer photos hit news; real farm yields rise only modestly.' },
      },
      {
        kind: 'playbook',
        label: 'Cancel Farm Support & Favor Cheap Imports',
        desc: 'Fast headline drop in prices now, wipes out local farmers for years.',
        costLabel: '+₦4T · -11 Hope',
        effect: { treasury: +4, hope: -9, mentalHealth: -10, cabalGrip: +10, headline: '📉 Local rice mills shutter as foreign grain floods city ports.' },
      },
    ],
  },
  {
    id: 27,
    name: 'BREAKING NEWS!',
    shortName: 'BREAKING',
    tinyName: 'NEWS',
    emoji: '📡',
    type: 'news',
    colorHex: '#F59E0B',
  },
  {
    id: 28,
    name: 'General Hospitals',
    shortName: 'HOSPITALS',
    tinyName: 'HOSP',
    emoji: '🏥',
    type: 'sector',
    colorHex: '#16A34A',
    sectorGroup: 'People, Food & Future',
    dilemma: '60% of young doctors are leaving for the UK & Canada. Mental health clinics barely exist in most states.',
    choices: [
      {
        kind: 'reform',
        label: 'Triple Health Pay + Free Mental Clinics',
        desc: 'Fund primary care & mental wellness in every LGA; ban medical tourism for officials.',
        costLabel: '-₦15T · +18 Mental',
        effect: { treasury: -15, hope: +14, mentalHealth: +18, cabalGrip: -10, headline: '🏥 Doctors return home as 774 community clinics open!' },
      },
      {
        kind: 'palliative',
        label: 'Build 1 Flagship Hospital in Abuja',
        desc: 'Great ribbon-cutting photos, zero help for rural citizens.',
        costLabel: '-₦9T · +2 Hope',
        effect: { treasury: -9, hope: +2, mentalHealth: -3, cabalGrip: +5, headline: '✂️ President commissions VIP Abuja hospital wing.' },
      },
      {
        kind: 'playbook',
        label: 'Pass Law Blocking Doctors Leaving',
        desc: 'Try to trap doctors by force instead of fixing pay or equipment.',
        costLabel: '+₦2T · -14 Mental',
        effect: { treasury: +2, hope: -12, mentalHealth: -14, cabalGrip: +8, headline: '🩺 Medical workers furious — burnout & departures accelerate.' },
      },
    ],
  },
  {
    id: 29,
    name: 'Tech & Youth Economy',
    shortName: 'YOUTH TECH',
    tinyName: 'TECH',
    emoji: '💻',
    type: 'sector',
    colorHex: '#16A34A',
    sectorGroup: 'People, Food & Future',
    dilemma: 'Young builders earn dollars remotely but face laptop harassment, erratic power, and sudden fintech freezes.',
    choices: [
      {
        kind: 'reform',
        label: 'Protect Digital Builders + Fibre Grid',
        desc: 'End laptop profiling, clear fintech rules, invest in nationwide broadband.',
        costLabel: '-₦10T · +14 Mental',
        effect: { treasury: -10, hope: +14, mentalHealth: +14, cabalGrip: -6, headline: '💻 Youth tech exports boom — remote workers feel seen!' },
      },
      {
        kind: 'palliative',
        label: 'Host Aso Rock Youth Summit',
        desc: 'Hashtags, jollof rice, and selfies — zero policy changes.',
        costLabel: '-₦4T · -2 Mental',
        effect: { treasury: -4, hope: +1, mentalHealth: -2, cabalGrip: +4, headline: '📸 Youth summit trends for 1 day; nothing changes on Monday.' },
      },
      {
        kind: 'playbook',
        label: 'Tax Remote Dollars at 30%',
        desc: 'Freeze accounts to force FX conversion at artificial rates.',
        costLabel: '+₦14T · -16 Mental',
        effect: { treasury: +14, hope: -15, mentalHealth: -16, cabalGrip: +10, headline: '💻 Tech talents relocate abroad en masse after account freezes.' },
      },
    ],
  },
  {
    id: 30,
    name: 'THE PLAYBOOK',
    shortName: 'PLAYBOOK',
    tinyName: 'DECK',
    emoji: '🃏',
    type: 'playbook',
    colorHex: '#6366F1',
  },
  {
    id: 31,
    name: 'ELECTION WAR CHEST',
    shortName: 'BALLOT EVE',
    tinyName: 'VOTE',
    emoji: '🗳️',
    type: 'sector',
    colorHex: '#7C3AED',
    sectorGroup: 'Aso Rock Endgame',
    dilemma: 'Polls show your re-election is razor-close. Your chief strategist slides a secret folder across the mahogany desk.',
    choices: [
      {
        kind: 'reform',
        label: 'Mandate Real-Time Electronic Results',
        desc: 'Protect INEC independence and let citizens’ real verdict stand.',
        costLabel: '-₦6T · +16 Hope',
        effect: { treasury: -6, hope: +16, mentalHealth: +14, cabalGrip: -18, headline: '🗳️ Transparent electronic results restore faith in the ballot!' },
      },
      {
        kind: 'palliative',
        label: 'Last-Week ₦25k Citizen Transfer',
        desc: 'Empty the treasury 48 hours before voting day to sway tired minds.',
        costLabel: '-₦18T · +4 Hope',
        effect: { treasury: -18, hope: +4, mentalHealth: -6, cabalGrip: +8, headline: '💸 Election-week alerts hit phones — voters feel conflicted.' },
      },
      {
        kind: 'playbook',
        label: 'Deploy "Voter Fatigue" Suppression',
        desc: 'Spread fear, delay logistics in strongholds, make 60% stay home.',
        costLabel: '-₦5T · -22 Mental',
        effect: { treasury: -5, hope: -20, mentalHealth: -22, cabalGrip: +20, headline: '🌑 Exhausted citizens stay indoors as apathy wins the day.' },
      },
    ],
  },
];

export const BREAKING_NEWS_CARDS: DeckCard[] = [
  {
    id: 'news-1',
    deck: 'news',
    title: '📡 BREAKING: Viral Voice Note Leaks!',
    body: 'A 90-second WhatsApp audio claiming food prices will triple next week is sweeping every family group chat.',
    choices: [
      {
        kind: 'reform',
        label: 'Publish Live Commodity Data',
        desc: 'Calm panic transparently with verified supply numbers.',
        costLabel: '-₦2T · +8 Mental',
        effect: { treasury: -2, hope: +6, mentalHealth: +8, cabalGrip: -3, headline: '📊 Transparent briefing cools WhatsApp panic.' },
      },
      {
        kind: 'playbook',
        label: 'Let Panic Distract From Budget',
        desc: 'Say nothing — anxious citizens stop asking about the Senate SUVs.',
        costLabel: '₦0 · -12 Mental',
        effect: { treasury: 0, hope: -8, mentalHealth: -12, cabalGrip: +8, headline: '😰 Panic buying drains families while headlines move on.' },
      },
    ],
  },
  {
    id: 'news-2',
    deck: 'news',
    title: '🪖 BREAKING: Soja & Highway Security Alert!',
    body: 'Troops complain of delayed allowances while highway kidnappings spike across two key northern & southern corridors.',
    choices: [
      {
        kind: 'reform',
        label: 'Pay Frontline Allowances Directly + Tech Tracking',
        desc: 'Bypass middlemen so every soldier & officer gets paid on time with modern surveillance.',
        costLabel: '-₦10T · +12 Security',
        effect: { treasury: -10, hope: +10, mentalHealth: +10, cabalGrip: -10, headline: '🪖 Frontline morale jumps as direct soldier pay clears — highways calm down!' },
      },
      {
        kind: 'playbook',
        label: 'Deploy Heavy Roadblocks & Curfews Across Cities',
        desc: 'Fast visible show of force, though commuters face delays and extortion complaints.',
        costLabel: '-₦4T · -10 Mental',
        effect: { treasury: -4, hope: -8, mentalHealth: -10, cabalGrip: +10, headline: '🚧 Heavy checkpoints slow cities down; street tension rises.' },
      },
    ],
  },
  {
    id: 'news-3',
    deck: 'news',
    title: '✈️ BREAKING: Record Japa & Diaspora Squeeze',
    body: 'Doctors, engineers, and young graduates are queuing at embassies while families abroad feel crushed by "black tax."',
    choices: [
      {
        kind: 'reform',
        label: 'Launch Audited Diaspora Bond & Local Pay Relief',
        desc: 'Give Nigerians abroad a transparent way to invest home while easing local SME taxes.',
        costLabel: '+₦10T · +6 Hope',
        effect: { treasury: +10, hope: +8, mentalHealth: +7, cabalGrip: -5, headline: '🌍 Diaspora investors back audited home infrastructure!' },
      },
      {
        kind: 'playbook',
        label: 'Blame Citizens Abroad for "Bad PR"',
        desc: 'Attack critics abroad on state TV to rally loyalists at home.',
        costLabel: '₦0 · -10 Mental',
        effect: { treasury: 0, hope: -7, mentalHealth: -10, cabalGrip: +7, headline: '📺 State TV feud divides families at home and abroad.' },
      },
    ],
  },
  {
    id: 'news-4',
    deck: 'news',
    title: '📡 BREAKING: Telecom Data Tariff Hike!',
    body: 'Telecoms threaten to shut down weak towers unless call & data rates jump 50% immediately. Students and remote workers are furious.',
    choices: [
      {
        kind: 'reform',
        label: 'Cut Right-of-Way Fees + Cap Tariff Hike at 15%',
        desc: 'Remove state extortion on fiber cables so networks expand without crushing young earners.',
        costLabel: '-₦5T · +9 Hope',
        effect: { treasury: -5, hope: +9, mentalHealth: +8, cabalGrip: -6, headline: '📶 Fiber rollouts speed up with smaller data tariff jump!' },
      },
      {
        kind: 'palliative',
        label: 'Approve Full 50% Hike With "Free Sunday SMS"',
        desc: 'Protect telecom tax revenue while offering a weak token concession.',
        costLabel: '+₦6T · -8 Mental',
        effect: { treasury: +6, hope: -6, mentalHealth: -8, cabalGrip: +4, headline: '📱 Data costs spike; Twitter calls Sunday SMS a slap in the face.' },
      },
    ],
  },
  {
    id: 'news-5',
    deck: 'news',
    title: '🌊 BREAKING: Benue & Lokoja Farm Belt Floods!',
    body: 'Severe flooding has washed out rice & yam farms across four states and trapped supply trucks along the Lokoja corridor.',
    choices: [
      {
        kind: 'reform',
        label: 'Release Strategic Grain Reserves + Emergency Bailey Bridges',
        desc: 'Move directly through audited NGOs & engineers to keep food moving before prices spike.',
        costLabel: '-₦9T · +10 Hope',
        effect: { treasury: -9, hope: +10, mentalHealth: +10, cabalGrip: -4, headline: '🌾 Grain reserves and emergency bridges keep market prices steadier!' },
      },
      {
        kind: 'playbook',
        label: 'Route Flood Money Through "State Liaisons"',
        desc: 'Fast political goodwill with governors, even if half the relief bags disappear.',
        costLabel: '-₦7T · +9 Cabal',
        effect: { treasury: -7, hope: -7, mentalHealth: -9, cabalGrip: +9, headline: '📦 Viral photos show flood relief rice stamped with campaign stickers.' },
      },
    ],
  },
  {
    id: 'news-6',
    deck: 'news',
    title: '🩺 BREAKING: Resident Doctors Issue Strike Notice!',
    body: 'General hospitals across the federation face a shutdown over unpaid hazard allowances and broken equipment.',
    choices: [
      {
        kind: 'reform',
        label: 'Clear Hazard Arrears & Audit Teaching Hospital Power',
        desc: 'Costly upfront, but keeps maternity wards, ERs, and young doctors inside Nigeria.',
        costLabel: '-₦11T · +11 Mental',
        effect: { treasury: -11, hope: +10, mentalHealth: +11, cabalGrip: -6, headline: '🏥 Doctors suspend strike as hazard arrears & solar backups land!' },
      },
      {
        kind: 'playbook',
        label: 'Enforce "No Work, No Pay" + Threaten Sackings',
        desc: 'Hold the treasury line hard and dare striking doctors to resign.',
        costLabel: '₦0 · -14 Mental',
        effect: { treasury: 0, hope: -11, mentalHealth: -14, cabalGrip: +8, headline: '🚨 Emergency wards turn families away; more doctors book flights out.' },
      },
    ],
  },
  {
    id: 'news-7',
    deck: 'news',
    title: '💱 BREAKING: Parallel Market Dollar Spike!',
    body: 'A sudden import rush sends bureau de change rates flying ₦180 in 48 hours. School fees and spare parts dealers pause sales.',
    choices: [
      {
        kind: 'reform',
        label: 'Publish Transparent FX Backlog Clearing Schedule',
        desc: 'Kill insider arbitrage rumors and restore investor confidence with hard numbers.',
        costLabel: '-₦8T · +9 Hope',
        effect: { treasury: -8, hope: +9, mentalHealth: +8, cabalGrip: -8, headline: '💱 Dollar panic eases as transparent FX calendar restores trust.' },
      },
      {
        kind: 'palliative',
        label: 'Ban FX Apps & Raid Street BDCs',
        desc: 'Looks tough on the evening news, pushes trading underground at worse rates.',
        costLabel: '-₦2T · -9 Hope',
        effect: { treasury: -2, hope: -9, mentalHealth: -8, cabalGrip: +6, headline: '📵 Fintech raids trigger confusion; underground dollar stays high.' },
      },
    ],
  },
];

export const PLAYBOOK_CARDS: DeckCard[] = [
  {
    id: 'pb-1',
    deck: 'playbook',
    title: '🃏 THE PLAYBOOK: "Emotional Exhaustion"',
    body: 'Your spin doctor smiles: "Sir, if citizens are too tired from daily survival, they won’t organize or vote. Shall we drop a 3-day controversy?"',
    choices: [
      {
        kind: 'playbook',
        label: 'Run the Distraction Playbook',
        desc: 'Gain instant elite control while draining public mental clarity.',
        costLabel: '+14 Cabal · -15 Mental',
        effect: { treasury: -2, hope: -10, mentalHealth: -15, cabalGrip: +14, headline: '🎭 Manufactured drama consumes timelines for 72 hours.' },
      },
      {
        kind: 'reform',
        label: 'Tear Up the Folder & Reject It',
        desc: 'Refuse psychological manipulation. Your strategist warns you’ll look weak.',
        costLabel: '-8 Cabal · +10 Mental',
        effect: { treasury: 0, hope: +8, mentalHealth: +10, cabalGrip: -8, headline: '🧭 Aso Rock refuses spin war — citizens sense rare honesty.' },
      },
    ],
  },
  {
    id: 'pb-2',
    deck: 'playbook',
    title: '🃏 THE PLAYBOOK: "Stomach Infrastructure"',
    body: 'A party godfather offers to deliver 3 states instantly if you divert ₦12T from mental health & schools into branded rice bags.',
    choices: [
      {
        kind: 'playbook',
        label: 'Sign the Rice Deal',
        desc: 'Secure the godfather’s loyalty at the cost of long-term dignity.',
        costLabel: '-₦12T · +16 Cabal',
        effect: { treasury: -12, hope: -6, mentalHealth: -12, cabalGrip: +16, headline: '🍚 Branded campaign bags flood streets; clinics stay dry.' },
      },
      {
        kind: 'reform',
        label: 'Keep the ₦12T in Schools & Clinics',
        desc: 'Risk losing the godfather’s states to protect the future.',
        costLabel: '-10 Cabal · +10 Mental',
        effect: { treasury: 0, hope: +9, mentalHealth: +10, cabalGrip: -10, headline: '🏥 Health & school funds protected despite godfather threats.' },
      },
    ],
  },
  {
    id: 'pb-3',
    deck: 'playbook',
    title: '🃏 THE PLAYBOOK: "Committee of 48 Wise Men"',
    body: 'A fierce corruption scandal hits your cabinet. Your chief of staff whispers: "Announce a blue-ribbon probe committee — nobody reads the report in 6 months."',
    choices: [
      {
        kind: 'playbook',
        label: 'Form the 48-Member Committee',
        desc: 'Buy silence and protect your loyalist minister while paying allowances.',
        costLabel: '-₦4T · +10 Cabal',
        effect: { treasury: -4, hope: -8, mentalHealth: -9, cabalGrip: +10, headline: '📁 Probe committee inaugurated with fanfare; insiders exhale.' },
      },
      {
        kind: 'reform',
        label: 'Suspend the Minister & Publish Audit in 14 Days',
        desc: 'Shock the political class and prove rules apply at the very top.',
        costLabel: '-11 Cabal · +12 Hope',
        effect: { treasury: +3, hope: +12, mentalHealth: +11, cabalGrip: -11, headline: '⚖️ Instant suspension shocks Abuja — public trust jumps!' },
      },
    ],
  },
  {
    id: 'pb-4',
    deck: 'playbook',
    title: '🃏 THE PLAYBOOK: "Midnight Fuel Announcement"',
    body: 'Your aides suggest quietly hiking pump prices at 2 AM during a big football match so citizens wake up shocked and too tired to march.',
    choices: [
      {
        kind: 'playbook',
        label: 'Approve the 2 AM Hike',
        desc: 'Instant fiscal savings for the budget, brutal trust shock in the morning.',
        costLabel: '+₦9T · -14 Mental',
        effect: { treasury: +9, hope: -13, mentalHealth: -14, cabalGrip: +8, headline: '⛽ Filling stations lock gates overnight; queues stretch 3 km by dawn.' },
      },
      {
        kind: 'reform',
        label: 'Hold a Live Townhall & Roll Out CNG Buses First',
        desc: 'Slower savings, transparent communication, softer blow to commuters.',
        costLabel: '-₦6T · +9 Mental',
        effect: { treasury: -6, hope: +9, mentalHealth: +9, cabalGrip: -5, headline: '🚌 Live townhall + CNG transit buffer softens commuter shock.' },
      },
    ],
  },
  {
    id: 'pb-5',
    deck: 'playbook',
    title: '🃏 THE PLAYBOOK: "The Ghost Worker Ledger"',
    body: 'A young IT auditor hands you a USB drive exposing 42,000 fake civil service salaries draining the treasury — half linked to powerful godfathers.',
    choices: [
      {
        kind: 'reform',
        label: 'Freeze Fake Accounts & Publish the Sum Saved',
        desc: 'Stop the bleed permanently — prepare for furious sabotage calls tonight.',
        costLabel: '+₦14T · -10 Cabal',
        effect: { treasury: +14, hope: +10, mentalHealth: +8, cabalGrip: -10, headline: '💻 Ghost payroll frozen — ₦14T saved for real public services!' },
      },
      {
        kind: 'playbook',
        label: 'Lock the USB in the Drawer',
        desc: 'Keep elite allies calm and avoid leaks that might embarrass your party.',
        costLabel: '-₦6T · +12 Cabal',
        effect: { treasury: -6, hope: -7, mentalHealth: -9, cabalGrip: +12, headline: '🤐 Ghost payroll quietly continues; real workers still wait for pay.' },
      },
    ],
  },
];

/** Tracks the player's latest decision on a given board sector so re-visits evolve instead of repeating */
export interface SectorRecord {
  turn: number;
  choiceLabel: string;
  kind: 'reform' | 'palliative' | 'playbook';
  revision: number; // 1 = initial policy, 2+ = amended / reviewed
}

/** Generates a tailored follow-up / amendment card when a player re-lands on a sector they already ruled on */
export function buildSectorFollowUp(
  tile: BoardTile,
  prev: SectorRecord
): { badge: string; dilemma: string; choices: [TileChoice, TileChoice, TileChoice] } {
  const nextRev = prev.revision + 1;

  if (prev.kind === 'reform') {
    return {
      badge: `POLICY REVIEW · v${nextRev}`,
      dilemma: `Your Turn ${prev.turn} order (“${prev.choiceLabel}”) is now live inside ${tile.name}. Early results are showing — and pushback from entrenched players just arrived on your desk. How do you amend it?`,
      choices: [
        {
          kind: 'reform',
          label: 'Double Down & Scale Phase 2',
          desc: `Push ${tile.shortName} reform deeper nationwide. Bigger long-term impact, heavier short-term Treasury & Senate pushback.`,
          costLabel: '-₦8T · Big Gains · -Cabal',
          effect: {
            treasury: -8,
            hope: +9,
            mentalHealth: +8,
            cabalGrip: -7,
            headline: `📈 ${tile.shortName} Phase 2 signed — reform deepens despite loud Abuja pushback!`,
          },
        },
        {
          kind: 'palliative',
          label: 'Amend & Soften Transition Pain',
          desc: 'Keep the reform backbone alive, but grant phased grace periods to ease public anger and calm lawmakers.',
          costLabel: '-₦4T · +Hope · Steady',
          effect: {
            treasury: -4,
            hope: +5,
            mentalHealth: +6,
            cabalGrip: +4,
            headline: `⚖️ Amended ${tile.shortName} timelines cool tension while keeping core rules intact.`,
          },
        },
        {
          kind: 'playbook',
          label: 'Quietly Water It Down for Elite Peace',
          desc: 'Reverse the strictest oversight clauses behind closed doors so governors and lobbyists stop fighting you.',
          costLabel: '+₦5T · +Cabal · -Peace',
          effect: {
            treasury: +5,
            hope: -8,
            mentalHealth: -9,
            cabalGrip: +11,
            headline: `🤫 ${tile.shortName} reform quietly watered down — insiders celebrate, citizens feel betrayed.`,
          },
        },
      ],
    };
  }

  if (prev.kind === 'palliative') {
    return {
      badge: `PATCH EXPIRED · v${nextRev}`,
      dilemma: `The temporary fix you signed on Turn ${prev.turn} (“${prev.choiceLabel}”) for ${tile.name} is wearing thin. Costs are creeping back up — time to amend it properly or patch again.`,
      choices: [
        {
          kind: 'reform',
          label: 'Convert Patch Into Real Structural Reform',
          desc: `Finally tackle the root bottleneck in ${tile.shortName} instead of handing out another short-term bandage.`,
          costLabel: '-₦9T · Real Fix · +Peace',
          effect: {
            treasury: -9,
            hope: +10,
            mentalHealth: +9,
            cabalGrip: -8,
            headline: `🛠️ ${tile.shortName} upgraded from temporary patch to full structural overhaul!`,
          },
        },
        {
          kind: 'palliative',
          label: 'Renew Another 6-Month Bandage',
          desc: 'Keep crowds calm a little longer without fighting the hard battle — though the leak stays open.',
          costLabel: '-₦5T · Buys Time',
          effect: {
            treasury: -5,
            hope: +1,
            mentalHealth: -2,
            cabalGrip: +2,
            headline: `🩹 Another temporary ${tile.shortName} palliative signed — prices only pause briefly.`,
          },
        },
        {
          kind: 'playbook',
          label: 'Slash the Relief & Pocket the Savings',
          desc: 'End the subsidy quietly overnight to save cash, letting market shock hit ordinary households.',
          costLabel: '+₦6T · -Hope · -Peace',
          effect: {
            treasury: +6,
            hope: -10,
            mentalHealth: -11,
            cabalGrip: +7,
            headline: `⚠️ ${tile.shortName} relief scrapped abruptly; households absorb the sudden jump.`,
          },
        },
      ],
    };
  }

  // prev.kind === 'playbook'
  return {
    badge: `FALLOUT REVIEW · v${nextRev}`,
    dilemma: `Since your Turn ${prev.turn} decision (“${prev.choiceLabel}”) at ${tile.name}, leaked memos and public frustration have piled up. Will you amend your past mistake or dig in?`,
    choices: [
      {
        kind: 'reform',
        label: 'Publicly Amend Course & Open Independent Audit',
        desc: 'Admit the earlier call hurt Nigeria, reverse it transparently, and rebuild citizen trust — expect fierce elite backlash.',
        costLabel: '-₦7T · Huge Trust Bounce',
        effect: {
          treasury: -7,
          hope: +12,
          mentalHealth: +12,
          cabalGrip: -10,
          headline: `🧭 Stunning U-turn! President publicly amends ${tile.shortName} policy & launches live audit!`,
        },
      },
      {
        kind: 'palliative',
        label: 'Quietly Tweak & Drop Small Cushion Funds',
        desc: 'Avoid admitting fault on camera, but ease the worst leaks and drop modest relief for affected citizens.',
        costLabel: '-₦5T · Partial Calm',
        effect: {
          treasury: -5,
          hope: +3,
          mentalHealth: +3,
          cabalGrip: -2,
          headline: `📄 ${tile.shortName} rules quietly adjusted — citizens remain skeptical but tension eases.`,
        },
      },
      {
        kind: 'playbook',
        label: 'Double Down & Tighten Control',
        desc: 'Defend the earlier move aggressively on state TV and reward loyalists defending your record.',
        costLabel: '+₦3T · +Cabal · -Peace',
        effect: {
          treasury: +3,
          hope: -11,
          mentalHealth: -13,
          cabalGrip: +12,
          headline: `🔥 Aso Rock doubles down on ${tile.shortName} — elites lock ranks as street trust sinks.`,
        },
      },
    ],
  };
}

/**
 * Picks a state-driven real-life crisis based on Nigeria's live economy & security metrics
 * so landing on Defence, FX, Debt, Oil, or Food reacts to what is actually happening in the country!
 */
export function resolveDynamicSectorScenario(
  tile: BoardTile,
  macro: LiveMacroSnapshot
): { contextTag: string | null; dilemma: string; choices: [TileChoice, TileChoice, TileChoice] } {
  const fallback = {
    contextTag: null,
    dilemma: tile.dilemma ?? '',
    choices: tile.choices!,
  };

  // NNPC OIL (id 1) reacts to painful pump prices (>= ₦1,100/L)
  if (tile.id === 1 && macro.fuelPrice >= 1100) {
    return {
      contextTag: `PUMP FIRE · ₦${macro.fuelPrice.toLocaleString()}/L`,
      dilemma: `Filling stations locked gates and switched boards to ₦${macro.fuelPrice.toLocaleString()}/L overnight! Danfo fares just doubled, office workers are trekking, and every WhatsApp group is blaming Aso Rock.`,
      choices: [
        {
          kind: 'reform',
          label: 'Audit NNPC Depots & Fast-Track CNG Buses',
          desc: 'Open local refining bottlenecks, publish landing costs live, and cushion commuters on major routes.',
          costLabel: '-₦11T · Pump Cools',
          effect: { treasury: -11, hope: +11, mentalHealth: +10, cabalGrip: -11, headline: '⛽ Live depot audit shakes fuel marketers — CNG buses roll into rush hour!' },
        },
        {
          kind: 'palliative',
          label: 'Drop Temporary Pump Relief From Reserves',
          desc: 'Brings quick smiles at the station this week, though the debt clock speeds up quietly.',
          costLabel: '-₦13T · Quick Relief',
          effect: { treasury: -13, hope: +7, mentalHealth: +5, cabalGrip: +4, headline: '⛽ Queues shorten and commuters breathe — Treasury feels the squeeze.' },
        },
        {
          kind: 'playbook',
          label: 'Blame "Hoarders" & Hike Depot Levies',
          desc: 'Tough cameras at one filling station while extra revenue quietly lands in Abuja coffers.',
          costLabel: '+₦9T · Street Boils',
          effect: { treasury: +9, hope: -11, mentalHealth: -13, cabalGrip: +10, headline: '😤 One station sealed for TV; black-market kegs hit ₦1,800/L!' },
        },
      ],
    };
  }

  // NEPA GRID (id 3) reacts to weak generation (<= 4,300 MW)
  if (tile.id === 3 && macro.powerMw <= 4300) {
    return {
      contextTag: `DARKNESS ALERT · ${(macro.powerMw / 1000).toFixed(1)}k MW`,
      dilemma: `The grid is crawling at ${(macro.powerMw / 1000).toFixed(1)}k MW — barbers, tailors, and hospitals are running gen until their ears ring! The Power Minister swears "give me one more ribbon-cutting."`,
      choices: [
        {
          kind: 'reform',
          label: 'Fund State Solar & Estate Mini-Grids Now',
          desc: 'Bypass the fragile single wire so cities & markets generate their own steady light.',
          costLabel: '-₦12T · Power Jumps',
          effect: { treasury: -12, hope: +12, mentalHealth: +13, cabalGrip: -9, headline: '☀️ Independent solar mini-grids light up markets — generator sellers panic!' },
        },
        {
          kind: 'palliative',
          label: 'Keep "Band A" Lit & Ration Everyone Else',
          desc: 'Saves banks and VIP districts from blackout while side streets sleep in heat.',
          costLabel: '-₦5T · Split Streets',
          effect: { treasury: -5, hope: -4, mentalHealth: -6, cabalGrip: +6, headline: '⚡ Band A glows while neighbors drag extension cords across the fence.' },
        },
        {
          kind: 'playbook',
          label: 'Hike Meter Tariffs & Blame "Rain & Birds"',
          desc: 'DisCos collect bigger bills immediately while citizens keep buying petrol for gen.',
          costLabel: '+₦8T · Zero Mercy',
          effect: { treasury: +8, hope: -12, mentalHealth: -14, cabalGrip: +10, headline: '🔌 Prepaid tokens vanish twice as fast — Twitter trends #NEPAIsAScam!' },
        },
      ],
    };
  }

  // GAS / DISCO (id 4) reacts to weak power OR tight treasury
  if (tile.id === 4 && (macro.powerMw <= 4600 || macro.treasury <= 62)) {
    return {
      contextTag: `VALVE THREAT · ${(macro.powerMw / 1000).toFixed(1)}k MW`,
      dilemma: `Gas suppliers just threatened to shut the valves over unpaid arrears, while DisCos cry "let us bill homes harder or the whole country stays dark tonight!"`,
      choices: [
        {
          kind: 'reform',
          label: 'Audit Metered Bills & Pay Verified Gas Only',
          desc: 'Stop paying ghost invoices and meter every customer properly so real power gets funded.',
          costLabel: '-₦9T · Real Light',
          effect: { treasury: -9, hope: +10, mentalHealth: +10, cabalGrip: -10, headline: '🛢️ Ghost gas bills slashed — real turbines hum back to life!' },
        },
        {
          kind: 'palliative',
          label: 'Sign 90-Day Truce With IOUs & Promises',
          desc: 'Keeps gas humming till next quarter, kicking the real showdown down the road.',
          costLabel: '-₦5T · Buys Time',
          effect: { treasury: -5, hope: +1, mentalHealth: -2, cabalGrip: +3, headline: '🤝 Emergency truce keeps lights flickering — for now.' },
        },
        {
          kind: 'playbook',
          label: 'Hand Pipeline Deal to a Loud Godfather',
          desc: 'Zero tender, massive payout — guarantees silence inside Abuja while leaks stay open.',
          costLabel: '-₦9T · +14 Cabal',
          effect: { treasury: -9, hope: -9, mentalHealth: -10, cabalGrip: +14, headline: '💸 New "consultant" cashes out; your bedside fan still shuts off at 2 AM.' },
        },
      ],
    };
  }

  // CBN VAULT (id 9) reacts to hot dollar (>= ₦1,600) OR tight cash (<= ₦58T)
  if (tile.id === 9 && (macro.dollarRate >= 1600 || macro.treasury <= 58)) {
    return {
      contextTag: `NAIRA HEAT · ₦${macro.dollarRate.toLocaleString()}/$`,
      dilemma: `Dollar just hit ₦${macro.dollarRate.toLocaleString()}! Wuse BDC phones won't stop ringing, spare parts jumped overnight, and diaspora parents are begging CBN to open the window.`,
      choices: [
        {
          kind: 'reform',
          label: 'One Transparent FX Rate + Export Incentives',
          desc: 'Kill the insider discount window so connected politicians stop flipping dollars for free.',
          costLabel: '-₦8T · Trust Rises',
          effect: { treasury: -8, hope: +9, mentalHealth: +9, cabalGrip: -12, headline: '🏦 Insider FX arbitrage ends — honest exporters celebrate a fair field!' },
        },
        {
          kind: 'palliative',
          label: 'Burn Reserves to Calm the Street This Month',
          desc: 'Cools prices fast for importers & travelers while quietly shrinking the rainy-day buffer.',
          costLabel: '-₦12T · Thin Cushion',
          effect: { treasury: -12, hope: +6, mentalHealth: +4, cabalGrip: +4, headline: '💵 Quick dollar drop wins headlines — economists eye shrinking reserves.' },
        },
        {
          kind: 'playbook',
          label: 'Raid Fintech Apps & Print Emergency Naira',
          desc: 'Pays urgent government bills by Friday while market women reprice everything by Monday.',
          costLabel: '+₦14T · Price Shock',
          effect: { treasury: +14, hope: -12, mentalHealth: -14, cabalGrip: +11, headline: '📉 Cash hits Abuja desks; bread & pure water quietly jump before sunset.' },
        },
      ],
    };
  }

  // DEFENCE (id 18) reacts to low Safety vs. low Treasury
  if (tile.id === 18) {
    if (macro.security < 58) {
      return {
        contextTag: `LIVE ALERT · SAFETY ${macro.security}%`,
        dilemma: `With national safety down to ${macro.security}%, frontline troops report an ambush near a vital farm-to-city highway and demand delayed hazard pay & modern night-vision drones.`,
        choices: [
          {
            kind: 'reform',
            label: 'Pay Frontline Arrears Directly + Buy Surveillance Drones',
            desc: 'Bypass middlemen so every soldier gets paid and borders get real-time intel.',
            costLabel: '-₦11T · +14 Safety',
            effect: { treasury: -11, hope: +13, mentalHealth: +13, cabalGrip: -9, headline: '🪖 Direct troop pay clears & highway patrols push bandits back!' },
          },
          {
            kind: 'palliative',
            label: 'Emergency Joint Checkpoint Surge Only',
            desc: 'Visible patrol trucks in major cities, though rural flashpoints stay vulnerable.',
            costLabel: '-₦6T · +3 Safety',
            effect: { treasury: -6, hope: +1, mentalHealth: -2, cabalGrip: +4, headline: '🚧 Urban checkpoints ease jitters briefly; highways remain tense.' },
          },
          {
            kind: 'playbook',
            label: 'Award Unaudited ₦10T Emergency Arms Contract',
            desc: 'Fast cash released under "national security" stamp with zero parliamentary review.',
            costLabel: '-₦10T · +15 Cabal',
            effect: { treasury: -10, hope: -9, mentalHealth: -11, cabalGrip: +15, headline: '💸 Secret arms deal triggers whistleblowers while soldiers still wait!' },
          },
        ],
      };
    }
    return fallback;
  }

  // FOREIGN FX (id 13) reacts to Dollar > ₦1,620
  if (tile.id === 13 && macro.dollarRate >= 1620) {
    return {
      contextTag: `FX SQUEEZE · ₦${macro.dollarRate.toLocaleString()}/$`,
      dilemma: `With the dollar at ₦${macro.dollarRate.toLocaleString()}, foreign airlines threaten to suspend Lagos & Abuja routes unless $850M in trapped ticket funds is cleared this week.`,
      choices: [
        {
          kind: 'reform',
          label: 'Publish Transparent FX Backlog Clearing Schedule',
          desc: 'Pay verified airlines in installments to protect flight links and investor confidence.',
          costLabel: '-₦9T · FX Cools',
          effect: { treasury: -9, hope: +9, mentalHealth: +8, cabalGrip: -8, headline: '✈️ Airlines keep routes open after transparent FX clearing schedule!' },
        },
        {
          kind: 'palliative',
          label: 'Tap Reserves to Settle Biggest Carriers First',
          desc: 'Halts flight exits right now while smaller manufacturers wait longer.',
          costLabel: '-₦12T · Thin Reserves',
          effect: { treasury: -12, hope: +3, mentalHealth: +1, cabalGrip: +3, headline: '💵 Major airlines pacified — manufacturers groan over scarce FX.' },
        },
        {
          kind: 'playbook',
          label: 'Threaten Reciprocal Landing Bans on State TV',
          desc: 'Tough patriotic speech — drives airfares higher as carriers cut seats anyway.',
          costLabel: '+₦2T · -13 Peace',
          effect: { treasury: +2, hope: -11, mentalHealth: -13, cabalGrip: +9, headline: '🛫 Return ticket prices double as diplomatic spat scares airlines off!' },
        },
      ],
    };
  }

  // DEBT / IMF (id 10) reacts to low Treasury
  if (tile.id === 10 && macro.treasury <= 55) {
    return {
      contextTag: `CASH CRUNCH · ₦${macro.treasury}T LEFT`,
      dilemma: `Federal reserves are squeezed to ₦${macro.treasury}T right as an emergency Eurobond coupon arrives. Lenders offer rescue funds — only if you slash subsidies & waste.`,
      choices: [
        {
          kind: 'reform',
          label: 'Cut Cabinet Convoy & Agency Waste to Meet Coupon',
          desc: 'Protect Nigeria’s credit rating using real domestic discipline instead of new debt.',
          costLabel: '-₦5T · High Trust',
          effect: { treasury: -5, hope: +11, mentalHealth: +10, cabalGrip: -11, headline: '📉 Markets applaud rare Aso Rock belt-tightening — default avoided!' },
        },
        {
          kind: 'palliative',
          label: 'Take Short-Term Bridge Loan at 11% Interest',
          desc: 'Clears this month’s coupon smoothly while adding heavy interest next year.',
          costLabel: '+₦10T · High Cost',
          effect: { treasury: +10, hope: -2, mentalHealth: -3, cabalGrip: +5, headline: '🏦 Bridge loan buys breathing room; debt clock ticks faster.' },
        },
        {
          kind: 'playbook',
          label: 'Print Emergency Liquidity & Delay Health Releases',
          desc: 'Keep the lights on in Abuja offices while clinics and schools take the silent hit.',
          costLabel: '+₦14T · Inflation Jump',
          effect: { treasury: +14, hope: -12, mentalHealth: -13, cabalGrip: +10, headline: '📉 Silent hospital cuts spark anger as inflation heats up!' },
        },
      ],
    };
  }

  // AGRO BELT (id 26) or MARKETS (id 15) react to high Rice price (>= ₦102k)
  if ((tile.id === 26 || tile.id === 15) && macro.ricePrice >= 102000) {
    return {
      contextTag: `FOOD ALERT · ₦${(macro.ricePrice / 1000).toFixed(0)}k RICE`,
      dilemma: `Rice just crossed ₦${(macro.ricePrice / 1000).toFixed(0)},000 per bag! Traders blame hoarding, diesel transport costs, and armed attacks driving farmers off their land.`,
      choices: [
        {
          kind: 'reform',
          label: 'Open Strategic Grain Reserves + Secure Farm Roads',
          desc: 'Flood markets transparently through verified cooperatives and escort food trucks.',
          costLabel: '-₦11T · Rice Drops',
          effect: { treasury: -11, hope: +13, mentalHealth: +14, cabalGrip: -7, headline: '🍚 Strategic grain releases cool market panic across 20 states!' },
        },
        {
          kind: 'palliative',
          label: 'Set Price Controls & Raid Local Markets',
          desc: 'Looks decisive on TV, causes stalls to lock up and sell secretly at higher prices.',
          costLabel: '-₦4T · Shortages',
          effect: { treasury: -4, hope: -5, mentalHealth: -7, cabalGrip: +5, headline: '🛒 Market raids trigger empty stalls; underground prices stay stubborn.' },
        },
        {
          kind: 'playbook',
          label: 'Hand Duty-Free Import Quota to 3 Friendly Magnates',
          desc: 'Quick PR drop in city rice prices while squeezing local Nigerian farmers out.',
          costLabel: '+₦6T · +12 Cabal',
          effect: { treasury: +6, hope: -8, mentalHealth: -9, cabalGrip: +12, headline: '🌾 Local farmers protest as crony importers corner the food trade.' },
        },
      ],
    };
  }

  return fallback;
}

/** Maps board tile index (0..31) to its (row, col) in a 9x9 Monopoly grid (1-indexed CSS Grid) */
export function getTileGridPos(index: number): { row: number; col: number } {
  if (index <= 8) return { row: 9, col: 9 - index }; // Bottom: right -> left
  if (index <= 16) return { row: 9 - (index - 8), col: 1 }; // Left: bottom -> top
  if (index <= 24) return { row: 1, col: 1 + (index - 16) }; // Top: left -> right
  return { row: 1 + (index - 24), col: 9 }; // Right: top -> bottom
}
