// "Biryani DNA" share card, drawn on a canvas at 1080×1350 (a 4:5 portrait
// that Instagram and WhatsApp show uncropped). The region mix weighs a
// cooked video three times as much as one you only watched.

import { getRegionTheme } from '../data/regionThemes';
import { averageProfile, FLAVOUR_AXES } from './flavourProfile';

const W = 1080;
const H = 1350;
const C = {
  bg: '#181512',
  panel: '#24211E',
  line: '#352F29',
  cream: '#FFF8ED',
  muted: '#B5AA9D',
  saffron: '#E58A22',
};

export function computeDna(cookedVideos, watchedVideos) {
  const weights = new Map();
  const cookedIds = new Set(cookedVideos.map((v) => v.id));
  const add = (v, w) => {
    const region = v.region && v.region !== 'Other' ? v.region : 'Other';
    weights.set(region, (weights.get(region) || 0) + w);
  };
  cookedVideos.forEach((v) => add(v, 3));
  watchedVideos.filter((v) => !cookedIds.has(v.id)).forEach((v) => add(v, 1));
  const total = [...weights.values()].reduce((a, b) => a + b, 0);
  if (!total) return null;

  const mix = [...weights.entries()]
    .map(([region, w]) => ({ region, share: w / total }))
    .sort((a, b) => b.share - a.share);
  const sample = [...cookedVideos, ...watchedVideos.filter((v) => !cookedIds.has(v.id))];
  const proteins = new Map();
  sample.forEach((v) => v.protein && proteins.set(v.protein, (proteins.get(v.protein) || 0) + 1));
  const favouriteProtein = [...proteins.entries()].sort((a, b) => b[1] - a[1])[0]?.[0] || '';
  const profile = averageProfile(sample);
  const leans = FLAVOUR_AXES.map((a) => ({ ...a, v: profile[a.key] }))
    .sort((a, b) => b.v - a.v)
    .slice(0, 2)
    .map((a) => a.label.toLowerCase());

  return { mix, profile, favouriteProtein, leans, cooked: cookedVideos.length, watched: sample.length };
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function colourAt(mix, t) {
  let acc = 0;
  for (const m of mix) {
    acc += m.share;
    if (t <= acc + 1e-9) return getRegionTheme(m.region).accentDark;
  }
  return C.saffron;
}

function drawHelix(ctx, mix, x0, y0, width, height) {
  const turns = 3;
  const rungs = 42;
  const mid = y0 + height / 2;
  const amp = height / 2 - 10;
  // Rungs coloured by the region mix, left to right
  for (let i = 0; i <= rungs; i += 1) {
    const t = i / rungs;
    const x = x0 + t * width;
    const phase = t * turns * Math.PI * 2;
    const ya = mid + Math.sin(phase) * amp;
    const yb = mid - Math.sin(phase) * amp;
    ctx.strokeStyle = colourAt(mix, t);
    ctx.globalAlpha = 0.35 + 0.65 * Math.abs(Math.cos(phase));
    ctx.lineWidth = 6;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(x, ya);
    ctx.lineTo(x, yb);
    ctx.stroke();
  }
  ctx.globalAlpha = 1;
  // Two strands
  [1, -1].forEach((dir) => {
    ctx.strokeStyle = dir === 1 ? C.saffron : C.cream;
    ctx.lineWidth = 5;
    ctx.beginPath();
    for (let i = 0; i <= 200; i += 1) {
      const t = i / 200;
      const x = x0 + t * width;
      const y = mid + dir * Math.sin(t * turns * Math.PI * 2) * amp;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
  });
}

function drawRadar(ctx, profile, cx, cy, r) {
  const n = FLAVOUR_AXES.length;
  const pt = (i, v) => {
    const a = -Math.PI / 2 + (i * 2 * Math.PI) / n;
    return [cx + Math.cos(a) * r * (v / 5), cy + Math.sin(a) * r * (v / 5)];
  };
  ctx.strokeStyle = C.line;
  ctx.lineWidth = 2;
  for (let ring = 1; ring <= 5; ring += 1) {
    ctx.beginPath();
    for (let i = 0; i < n; i += 1) {
      const [x, y] = pt(i, ring);
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.closePath();
    ctx.stroke();
  }
  ctx.beginPath();
  FLAVOUR_AXES.forEach((a, i) => {
    const [x, y] = pt(i, profile[a.key]);
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  });
  ctx.closePath();
  ctx.fillStyle = 'rgba(229,138,34,0.35)';
  ctx.fill();
  ctx.strokeStyle = C.saffron;
  ctx.lineWidth = 4;
  ctx.stroke();
  ctx.fillStyle = C.muted;
  ctx.font = '600 26px "Playfair Display", serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  FLAVOUR_AXES.forEach((a, i) => {
    const [x, y] = pt(i, 6.4);
    ctx.fillText(a.label, x, y);
  });
}

export async function renderDnaCard(dna, rank) {
  try {
    await Promise.all([
      document.fonts?.load('700 80px "Playfair Display"'),
      document.fonts?.load('600 28px "Playfair Display"'),
      document.fonts?.load('700 28px "Playfair Display"'),
    ]);
  } catch {
    // Fall back to system fonts
  }

  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = C.bg;
  ctx.fillRect(0, 0, W, H);

  // Header
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = C.saffron;
  ctx.font = '700 28px "Playfair Display", serif';
  ctx.fillText('B I R Y A N I V E R S E', 80, 120);
  ctx.fillStyle = C.cream;
  ctx.font = '700 96px "Playfair Display", serif';
  ctx.fillText('My Biryani Taste', 80, 225);
  ctx.fillStyle = C.muted;
  ctx.font = '600 32px "Playfair Display", serif';
  const regionCount = dna.mix.filter((m) => m.region !== 'Other').length;
  const statLine = dna.cooked
    ? `${rank} · ${dna.cooked} cooked · ${regionCount} ${regionCount === 1 ? 'region' : 'regions'}`
    : `${rank} · ${dna.watched} watched`;
  ctx.fillText(statLine, 80, 280);

  drawHelix(ctx, dna.mix, 80, 320, W - 160, 150);

  // Region mix
  const top = dna.mix.slice(0, 5);
  const barY = 530;
  let x = 80;
  const barW = W - 160;
  roundRect(ctx, 80, barY, barW, 44, 22);
  ctx.save();
  ctx.clip();
  dna.mix.forEach((m) => {
    const w = m.share * barW;
    ctx.fillStyle = getRegionTheme(m.region).accentDark;
    ctx.fillRect(x, barY, w + 1, 44);
    x += w;
  });
  ctx.restore();

  ctx.font = '600 34px "Playfair Display", serif';
  top.forEach((m, i) => {
    const y = 640 + i * 58;
    ctx.fillStyle = getRegionTheme(m.region).accentDark;
    ctx.beginPath();
    ctx.arc(96, y - 11, 13, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = C.cream;
    ctx.textAlign = 'left';
    ctx.fillText(m.region === 'Other' ? 'Other styles' : m.region, 126, y);
    ctx.textAlign = 'right';
    ctx.fillStyle = C.muted;
    ctx.fillText(`${Math.round(m.share * 100)}%`, 520, y);
  });

  // Flavour fingerprint
  drawRadar(ctx, dna.profile, 800, 835, 145);

  // Signature panel
  roundRect(ctx, 80, 1040, W - 160, 150, 28);
  ctx.fillStyle = C.panel;
  ctx.fill();
  ctx.textAlign = 'left';
  ctx.fillStyle = C.muted;
  ctx.font = '600 26px "Playfair Display", serif';
  ctx.fillText('I LIKE IT', 120, 1095);
  ctx.fillText('FAVOURITE', 600, 1095);
  ctx.fillStyle = C.cream;
  ctx.font = '700 44px "Playfair Display", serif';
  const lean = dna.leans.join(' & ');
  ctx.fillText(lean.charAt(0).toUpperCase() + lean.slice(1), 120, 1155);
  ctx.fillText(dna.favouriteProtein.split(' / ')[0] || 'Every kind', 600, 1155);

  ctx.textAlign = 'center';
  ctx.fillStyle = C.saffron;
  ctx.font = '700 30px "Playfair Display", serif';
  ctx.fillText('Make yours at biryaniverse.shop', W / 2, 1270);

  return new Promise((resolve) => canvas.toBlob((blob) => resolve(blob), 'image/png'));
}
