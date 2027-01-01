export interface ScorecardPayload {
  candidateName: string;
  grade: string;
  electionResult: string;
  archetypeTitle: string;
  archetypeBadge: string;
  fuelPrice: number;
  ricePrice: number;
  dollarRate: number;
  powerMw: number;
  mentalHealth: number;
  politicalRealityScore: number;
  familyImpact: string;
  blindSpot: string;
  reforms: number;
  palliatives: number;
  playbooks: number;
}

/**
 * Generates and downloads a crisp 1080x1350 viral PNG Presidential Scorecard
 * showing how the player's decisions impacted Nigeria's real economy, their family, and citizens at large.
 */
export function downloadPresidentialScorecard(data: ScorecardPayload) {
  const canvas = document.createElement('canvas');
  canvas.width = 1080;
  canvas.height = 1350;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  // Luxury Aso Rock Dark Emerald & Brass Frame
  const bg = ctx.createLinearGradient(0, 0, 0, 1350);
  bg.addColorStop(0, '#071B14');
  bg.addColorStop(1, '#040D0A');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 1080, 1350);

  // Outer Gold Trim Border
  ctx.strokeStyle = '#C9A253';
  ctx.lineWidth = 8;
  ctx.strokeRect(36, 36, 1008, 1278);

  // Header Badge + Giant Presidential Grade Stamp
  ctx.fillStyle = '#E6C57A';
  ctx.font = '700 26px Oswald, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('THE PLAYBOOK · IF YOU WERE PRESIDENT OF NIGERIA', 540, 104);

  ctx.fillStyle = '#FFFFFF';
  ctx.font = '900 54px Oswald, sans-serif';
  ctx.fillText(data.archetypeTitle, 540, 178);

  ctx.fillStyle = '#10B981';
  ctx.font = '700 24px Plus Jakarta Sans, sans-serif';
  ctx.fillText(`${data.candidateName}  ·  GRADE: ${data.grade}  ·  ${data.electionResult}`, 540, 228);

  // Corner Rubber Stamp Grade Seal
  ctx.save();
  ctx.translate(925, 145);
  ctx.rotate(0.18);
  ctx.strokeStyle = data.grade.startsWith('A') || data.grade === 'S' ? '#10B981' : data.grade.startsWith('F') || data.grade.startsWith('D') ? '#F43F5E' : '#F59E0B';
  ctx.lineWidth = 6;
  ctx.strokeRect(-72, -52, 144, 104);
  ctx.fillStyle = ctx.strokeStyle;
  ctx.font = '900 62px Oswald, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(data.grade, 0, 22);
  ctx.restore();

  // Divider
  ctx.strokeStyle = 'rgba(201, 162, 83, 0.45)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(90, 276);
  ctx.lineTo(990, 276);
  ctx.stroke();

  // Real Nigerian Economic Reality Grid (2x2)
  const metrics = [
    { label: 'FUEL PUMP PRICE', val: `₦${data.fuelPrice.toLocaleString()}/L`, sub: 'Started at ₦1,050/L' },
    { label: '50KG BAG OF RICE', val: `₦${data.ricePrice.toLocaleString()}`, sub: 'Started at ₦98,000' },
    { label: 'DOLLAR EXCHANGE', val: `₦${data.dollarRate.toLocaleString()}/$`, sub: 'Started at ₦1,580/$' },
    { label: 'NATIONAL POWER GRID', val: `${data.powerMw.toLocaleString()} MW`, sub: 'Started at 4,200 MW' },
  ];

  metrics.forEach((m, idx) => {
    const col = idx % 2;
    const row = Math.floor(idx / 2);
    const x = 90 + col * 465;
    const y = 315 + row * 195;

    ctx.fillStyle = 'rgba(255, 255, 255, 0.05)';
    ctx.beginPath();
    ctx.roundRect(x, y, 435, 165, 22);
    ctx.fill();
    ctx.strokeStyle = 'rgba(201, 162, 83, 0.35)';
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.textAlign = 'left';
    ctx.fillStyle = '#94A3B8';
    ctx.font = '700 22px Oswald, sans-serif';
    ctx.fillText(m.label, x + 28, y + 48);

    ctx.fillStyle = '#F8FAFC';
    ctx.font = '900 48px Oswald, sans-serif';
    ctx.fillText(m.val, x + 28, y + 108);

    ctx.fillStyle = '#CBD5E1';
    ctx.font = '500 20px Plus Jakarta Sans, sans-serif';
    ctx.fillText(m.sub, x + 28, y + 142);
  });

  // Citizen Mental Peace & Family Impact Box
  ctx.fillStyle = 'rgba(16, 185, 129, 0.1)';
  ctx.beginPath();
  ctx.roundRect(90, 735, 900, 235, 24);
  ctx.fill();
  ctx.strokeStyle = '#10B981';
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.textAlign = 'left';
  ctx.fillStyle = '#34D399';
  ctx.font = '700 24px Oswald, sans-serif';
  ctx.fillText(
    `POLITICAL REALITY: ${data.politicalRealityScore}%  ·  CITIZEN PEACE: ${data.mentalHealth}%`,
    122,
    788
  );

  // Word-wrap family impact + blind spot
  ctx.fillStyle = '#F1F5F9';
  ctx.font = '600 25px Plus Jakarta Sans, sans-serif';
  const combinedText = `${data.familyImpact} Blind spot: ${data.blindSpot}`;
  const words = combinedText.split(' ');
  let line = '';
  let ly = 838;
  for (const w of words) {
    const test = line + w + ' ';
    if (ctx.measureText(test).width > 830) {
      ctx.fillText(line.trim(), 122, ly);
      line = w + ' ';
      ly += 36;
    } else {
      line = test;
    }
  }
  if (line.trim()) ctx.fillText(line.trim(), 122, ly);

  // Term Decisions Breakdown
  const pills = [
    { label: `${data.reforms} REFORMS`, color: '#10B981' },
    { label: `${data.palliatives} PALLIATIVES`, color: '#F59E0B' },
    { label: `${data.playbooks} PLAYBOOK MOVES`, color: '#F43F5E' },
  ];
  pills.forEach((p, i) => {
    const px = 90 + i * 310;
    ctx.fillStyle = 'rgba(255,255,255,0.06)';
    ctx.beginPath();
    ctx.roundRect(px, 1005, 280, 92, 18);
    ctx.fill();
    ctx.strokeStyle = p.color;
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.fillStyle = p.color;
    ctx.textAlign = 'center';
    ctx.font = '800 26px Oswald, sans-serif';
    ctx.fillText(p.label, px + 140, 1061);
  });

  // Footer CTA
  ctx.textAlign = 'center';
  ctx.fillStyle = '#E6C57A';
  ctx.font = '700 28px Plus Jakarta Sans, sans-serif';
  ctx.fillText('Think running Nigeria is easy? Try 1 term in Aso Rock.', 540, 1185);

  ctx.fillStyle = '#94A3B8';
  ctx.font = '600 22px Plus Jakarta Sans, sans-serif';
  ctx.fillText('ASO ROCK PLAYBOOK · IF YOU WERE PRESIDENT', 540, 1235);

  const link = document.createElement('a');
  link.download = `aso-rock-scorecard-${Date.now()}.png`;
  link.href = canvas.toDataURL('image/png');
  link.click();
}
