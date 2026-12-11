import * as THREE from 'three';
import {
  PORTFOLIO_DATA,
  type AchievementNote,
  type ShelfBookItem,
  type WallPosterItem,
} from '../data/portfolio';

function configureColorTexture(
  canvas: HTMLCanvasElement,
  anisotropy: number,
  repeatX = 1,
  repeatY = 1,
): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = anisotropy;
  if (repeatX !== 1 || repeatY !== 1) {
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(repeatX, repeatY);
  }
  tex.needsUpdate = true;
  return tex;
}

function configureDataTexture(
  canvas: HTMLCanvasElement,
  anisotropy: number,
  repeatX = 1,
  repeatY = 1,
): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.NoColorSpace;
  tex.anisotropy = anisotropy;
  if (repeatX !== 1 || repeatY !== 1) {
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(repeatX, repeatY);
  }
  tex.needsUpdate = true;
  return tex;
}

export function createWalnutTextures(anisotropy: number) {
  const w = 768;
  const h = 384;
  const colorCanvas = document.createElement('canvas');
  colorCanvas.width = w;
  colorCanvas.height = h;
  const ctx = colorCanvas.getContext('2d')!;

  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = w;
  bumpCanvas.height = h;
  const bCtx = bumpCanvas.getContext('2d')!;

  // Rich warm walnut (#744C2E -> rendered ~#9B704C under ACES studio illumination)
  ctx.fillStyle = '#754D2F';
  ctx.fillRect(0, 0, w, h);

  bCtx.fillStyle = '#808080';
  bCtx.fillRect(0, 0, w, h);

  const plankCount = 5;
  const plankH = h / plankCount;
  for (let p = 0; p < plankCount; p++) {
    const y0 = p * plankH;
    const toneShift = (p % 2 === 0 ? 1 : -1) * 5;
    ctx.fillStyle = `rgb(${117 + toneShift}, ${77 + Math.round(toneShift * 0.72)}, ${47 + Math.round(toneShift * 0.5)})`;
    ctx.fillRect(0, y0, w, plankH);

    // Subtle plank join line
    ctx.fillStyle = 'rgba(48, 28, 14, 0.28)';
    ctx.fillRect(0, y0, w, 1.6);

    // Natural walnut grain waves & subtle cathedral arcs
    for (let i = 0; i < 42; i++) {
      const fy = y0 + Math.random() * plankH;
      const alpha = 0.06 + Math.random() * 0.09;
      const warmHighlight = Math.random() > 0.48;
      ctx.strokeStyle = warmHighlight
        ? `rgba(155, 112, 76, ${alpha})`
        : `rgba(58, 34, 16, ${alpha})`;
      ctx.lineWidth = 0.9 + Math.random() * 1.6;
      ctx.beginPath();
      ctx.moveTo(0, fy);
      const waveAmp = 1.5 + Math.random() * 3.4;
      const waveFreq = 0.003 + Math.random() * 0.0045;
      const phase = Math.random() * 10;
      for (let x = 0; x <= w; x += 48) {
        ctx.lineTo(x, fy + Math.sin(x * waveFreq + phase) * waveAmp);
      }
      ctx.stroke();

      bCtx.strokeStyle = 'rgba(142, 142, 142, 0.12)';
      bCtx.lineWidth = 1;
      bCtx.beginPath();
      bCtx.moveTo(0, fy);
      for (let x = 0; x <= w; x += 64) {
        bCtx.lineTo(x, fy + Math.sin(x * waveFreq + phase) * waveAmp);
      }
      bCtx.stroke();
    }
  }

  return {
    map: configureColorTexture(colorCanvas, anisotropy, 1, 1),
    bumpMap: configureDataTexture(bumpCanvas, anisotropy, 1, 1),
  };
}

export function createFeltMatTextures(anisotropy: number) {
  const w = 1536;
  const h = 768;
  const colorCanvas = document.createElement('canvas');
  colorCanvas.width = w;
  colorCanvas.height = h;
  const ctx = colorCanvas.getContext('2d')!;

  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = w;
  bumpCanvas.height = h;
  const bCtx = bumpCanvas.getContext('2d')!;

  // Deep Charcoal-Slate (#242831) wool-felt working area with Topographic Contour design
  const baseGrad = ctx.createRadialGradient(w * 0.44, h * 0.46, 50, w * 0.5, h * 0.5, w * 0.75);
  baseGrad.addColorStop(0, '#252932');
  baseGrad.addColorStop(0.58, '#1E222A');
  baseGrad.addColorStop(1, '#171A21');
  ctx.fillStyle = baseGrad;
  ctx.fillRect(0, 0, w, h);

  bCtx.fillStyle = '#808080';
  bCtx.fillRect(0, 0, w, h);

  // Fine woven wool-felt micro-texture across desk mat surface
  for (let i = 0; i < 280; i++) {
    const x = Math.random() * w;
    const y = Math.random() * h;
    const len = 2 + Math.random() * 3.6;
    const angle = Math.random() * Math.PI;
    ctx.strokeStyle =
      Math.random() > 0.5
        ? 'rgba(233, 217, 191, 0.038)'
        : 'rgba(10, 12, 16, 0.16)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + Math.cos(angle) * len, y + Math.sin(angle) * len);
    ctx.stroke();

    const bShade = 122 + Math.floor(Math.random() * 14);
    bCtx.strokeStyle = `rgba(${bShade}, ${bShade}, ${bShade}, 0.15)`;
    bCtx.beginPath();
    bCtx.moveTo(x, y);
    bCtx.lineTo(x + Math.cos(angle) * len, y + Math.sin(angle) * len);
    bCtx.stroke();
  }

  // Smooth organic topographic contour lines across the desk mat (clip inside mat margin)
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(22, 22, w - 44, h - 44, 48);
  ctx.clip();

  const drawTopoCluster = (
    cx: number,
    cy: number,
    rings: number,
    stepR: number,
    stretchX: number,
    stretchY: number,
    rot: number,
    phase: number,
  ) => {
    const steps = 60;
    for (let rIdx = 1; rIdx <= rings; rIdx++) {
      const baseR = rIdx * stepR;
      const isIndex = rIdx % 3 === 0;
      ctx.strokeStyle = isIndex
        ? 'rgba(198, 161, 91, 0.28)'
        : 'rgba(233, 217, 191, 0.12)';
      ctx.lineWidth = isIndex ? 2.1 : 1.25;
      bCtx.strokeStyle = isIndex ? 'rgba(170, 170, 170, 0.35)' : 'rgba(148, 148, 148, 0.22)';
      bCtx.lineWidth = isIndex ? 2.0 : 1.2;

      ctx.beginPath();
      bCtx.beginPath();
      for (let s = 0; s <= steps; s++) {
        const a = (s / steps) * Math.PI * 2;
        const wobble =
          1 +
          0.16 * Math.sin(a * 2 + phase + rIdx * 0.14) +
          0.11 * Math.cos(a * 3 - phase * 0.8 + rIdx * 0.08) +
          0.06 * Math.sin(a * 5 + phase * 1.3);
        const lx = Math.cos(a) * baseR * stretchX * wobble;
        const ly = Math.sin(a) * baseR * stretchY * wobble;
        const px = cx + lx * Math.cos(rot) - ly * Math.sin(rot);
        const py = cy + lx * Math.sin(rot) + ly * Math.cos(rot);
        if (s === 0) {
          ctx.moveTo(px, py);
          bCtx.moveTo(px, py);
        } else {
          ctx.lineTo(px, py);
          bCtx.lineTo(px, py);
        }
      }
      ctx.closePath();
      bCtx.closePath();
      ctx.stroke();
      bCtx.stroke();
    }
  };

  // Multi-peak topographic terrain spanning left border, mouse wing, and lower edges
  drawTopoCluster(w * 0.14, h * 0.28, 10, 32, 1.35, 0.85, -0.25, 0.4);
  drawTopoCluster(w * 0.84, h * 0.34, 12, 30, 1.15, 0.92, 0.38, 1.7);
  drawTopoCluster(w * 0.54, h * 0.92, 11, 34, 1.55, 0.78, -0.12, 2.9);
  drawTopoCluster(w * 0.18, h * 0.88, 7, 28, 1.2, 0.8, 0.45, 4.1);
  ctx.restore();

  // Subtle embossed inner contour + warm champagne-brass stitched border
  ctx.save();
  ctx.strokeStyle = 'rgba(198, 161, 91, 0.46)';
  ctx.setLineDash([10, 8]);
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(64, 24);
  ctx.lineTo(w - 92, 24);
  ctx.quadraticCurveTo(w - 26, 24, w - 24, 92);
  ctx.lineTo(w - 24, h - 108);
  ctx.quadraticCurveTo(w - 24, h - 24, w - 108, h - 24);
  ctx.lineTo(74, h - 24);
  ctx.quadraticCurveTo(24, h - 24, 24, h - 76);
  ctx.lineTo(24, 68);
  ctx.quadraticCurveTo(24, 24, 64, 24);
  ctx.closePath();
  ctx.stroke();
  ctx.restore();

  // Minimal stitched charcoal-and-brass atelier badge in bottom-right corner
  ctx.fillStyle = '#181C23';
  ctx.strokeStyle = 'rgba(198, 161, 91, 0.6)';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.roundRect(w - 220, h - 72, 148, 32, 8);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = 'rgba(233, 217, 191, 0.92)';
  ctx.font = '600 13px "JetBrains Mono", monospace';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('SAKETH · ATELIER', w - 146, h - 56);

  return {
    map: configureColorTexture(colorCanvas, anisotropy, 1, 1),
    bumpMap: configureDataTexture(bumpCanvas, anisotropy, 1, 1),
  };
}

export function createCorkBoardTextures(anisotropy: number) {
  const size = 512;
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d')!;

  const b = document.createElement('canvas');
  b.width = size;
  b.height = size;
  const bCtx = b.getContext('2d')!;

  // Warm natural architectural corkboard
  ctx.fillStyle = '#C49A6C';
  ctx.fillRect(0, 0, size, size);
  bCtx.fillStyle = '#808080';
  bCtx.fillRect(0, 0, size, size);

  for (let i = 0; i < 750; i++) {
    const x = Math.random() * size;
    const y = Math.random() * size;
    const r = 1.0 + Math.random() * 2.0;
    const delta = (Math.random() - 0.5) * 18;
    ctx.fillStyle = `rgb(${Math.round(196 + delta)}, ${Math.round(154 + delta * 0.85)}, ${Math.round(108 + delta * 0.7)})`;
    ctx.fillRect(x, y, r, r);

    const bd = Math.round(128 + delta * 0.65);
    bCtx.fillStyle = `rgb(${bd},${bd},${bd})`;
    bCtx.fillRect(x, y, r, r);
  }

  return {
    map: configureColorTexture(c, anisotropy, 2, 1),
    bumpMap: configureDataTexture(b, anisotropy, 2, 1),
  };
}

export function createContactShadowTexture(): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const grad = ctx.createRadialGradient(
    size / 2,
    size / 2,
    size * 0.06,
    size / 2,
    size / 2,
    size * 0.5,
  );
  grad.addColorStop(0, 'rgba(8, 10, 14, 0.55)');
  grad.addColorStop(0.55, 'rgba(8, 10, 14, 0.22)');
  grad.addColorStop(1, 'rgba(8, 10, 14, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Draws the open physical notebook double-page spread with natural handwritten ink skills.
 */
function drawNotebookSpreadCanvas(
  canvas: HTMLCanvasElement,
  highlightPage: 'all' | 'left' | 'right' = 'all',
) {
  const w = 2048;
  const h = 1440;
  const ctx = canvas.getContext('2d')!;
  ctx.save();
  ctx.scale(canvas.width / w, canvas.height / h);

  // Warm ivory cotton paper (#E5D3B6) calibrated so handwriting reads crisply under studio lighting
  ctx.fillStyle = '#E5D3B6';
  ctx.fillRect(0, 0, w, h);

  // Subtle paper fibers
  for (let i = 0; i < 240; i++) {
    const x = Math.random() * w;
    const y = Math.random() * h;
    ctx.fillStyle = Math.random() > 0.5 ? 'rgba(140,120,94,0.14)' : 'rgba(255,255,255,0.22)';
    ctx.fillRect(x, y, 2, 1.5);
  }

  // Center spine shading
  const spineGrad = ctx.createLinearGradient(w / 2 - 48, 0, w / 2 + 48, 0);
  spineGrad.addColorStop(0, 'rgba(60, 45, 30, 0)');
  spineGrad.addColorStop(0.46, 'rgba(60, 45, 30, 0.16)');
  spineGrad.addColorStop(0.5, 'rgba(40, 28, 18, 0.36)');
  spineGrad.addColorStop(0.54, 'rgba(60, 45, 30, 0.16)');
  spineGrad.addColorStop(1, 'rgba(60, 45, 30, 0)');
  ctx.fillStyle = spineGrad;
  ctx.fillRect(w / 2 - 48, 0, 96, h);

  // Horizontal ruled lines across both pages (classic notebook slate-blue lines)
  ctx.strokeStyle = 'rgba(72, 96, 128, 0.22)';
  ctx.lineWidth = 1.6;
  const lineStep = 50;
  for (let y = 136; y < h - 46; y += lineStep) {
    ctx.beginPath();
    ctx.moveTo(42, y);
    ctx.lineTo(w / 2 - 20, y);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(w / 2 + 20, y);
    ctx.lineTo(w - 42, y);
    ctx.stroke();
  }

  // Classic red notebook margin rules
  ctx.strokeStyle = 'rgba(185, 28, 28, 0.44)';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(96, 36);
  ctx.lineTo(96, h - 36);
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(w / 2 + 80, 36);
  ctx.lineTo(w / 2 + 80, h - 36);
  ctx.stroke();

  // Page headers in classic black fountain-pen ink
  ctx.fillStyle = '#111827';
  ctx.strokeStyle = '#111827';
  ctx.lineWidth = 1.4;
  ctx.font = '700 62px "Caveat", cursive';
  ctx.fillText(PORTFOLIO_DATA.workspaceMeta.notebookLeftHeader, 118, 92);
  ctx.strokeText(PORTFOLIO_DATA.workspaceMeta.notebookLeftHeader, 118, 92);
  ctx.fillText(PORTFOLIO_DATA.workspaceMeta.notebookRightHeader, w / 2 + 102, 92);
  ctx.strokeText(PORTFOLIO_DATA.workspaceMeta.notebookRightHeader, w / 2 + 102, 92);

  // Hand-drawn underlines in classic blue and red pen ink
  ctx.strokeStyle = '#1E40AF';
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.moveTo(116, 106);
  ctx.quadraticCurveTo(360, 113, 620, 103);
  ctx.stroke();

  ctx.strokeStyle = '#B91C1C';
  ctx.beginPath();
  ctx.moveTo(w / 2 + 100, 106);
  ctx.quadraticCurveTo(w / 2 + 340, 113, w / 2 + 600, 103);
  ctx.stroke();

  // Page numbers
  ctx.fillStyle = '#334155';
  ctx.font = '700 34px "Caveat", cursive';
  ctx.fillText('p. 01', 42, h - 22);
  ctx.fillText('p. 02', w - 116, h - 22);

  const leftSkills = PORTFOLIO_DATA.skills.filter((s) => s.page === 'left');
  const rightSkills = PORTFOLIO_DATA.skills.filter((s) => s.page === 'right');

  const renderPageSkills = (
    groups: typeof leftSkills,
    startX: number,
    muted: boolean,
  ) => {
    let cursorY = 174;
    groups.forEach((group, gIdx) => {
      ctx.save();
      if (muted) ctx.globalAlpha = 0.36;

      // Section heading in classic black & blue ballpoint ink
      const headColor = gIdx % 2 === 0 ? '#111827' : '#1E40AF';
      ctx.fillStyle = headColor;
      ctx.strokeStyle = headColor;
      ctx.lineWidth = 1.3;
      ctx.font = '700 50px "Caveat", cursive';
      ctx.fillText(`${group.title}`, startX, cursorY);
      ctx.strokeText(`${group.title}`, startX, cursorY);

      // Hand-drawn margin arrow in classic red ink
      ctx.fillStyle = '#B91C1C';
      ctx.font = '700 42px "Caveat", cursive';
      ctx.fillText('→', startX - 50, cursorY);

      cursorY += 50;

      // Items in crisp black handwritten ink
      ctx.fillStyle = '#0F172A';
      ctx.strokeStyle = '#0F172A';
      ctx.lineWidth = 0.95;
      ctx.font = '700 46px "Caveat", cursive';
      const colWidth = 428;
      group.items.forEach((item, i) => {
        const col = i % 2;
        const row = Math.floor(i / 2);
        const ix = startX + 8 + col * colWidth;
        const iy = cursorY + row * 50;
        ctx.fillText(`• ${item}`, ix, iy);
        ctx.strokeText(`• ${item}`, ix, iy);
      });

      const rows = Math.ceil(group.items.length / 2);
      cursorY += rows * 50 + 46;
      ctx.restore();
    });
  };

  renderPageSkills(leftSkills, 118, highlightPage === 'right');
  renderPageSkills(rightSkills, w / 2 + 102, highlightPage === 'left');

  // Handwritten footnote
  ctx.fillStyle = '#1E293B';
  ctx.font = '700 34px "Caveat", cursive';
  ctx.fillText(PORTFOLIO_DATA.workspaceMeta.notebookFootnote, w / 2 + 106, h - 42);
  ctx.restore();
}

export function createNotebookPagesTexture(anisotropy: number) {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 720;
  drawNotebookSpreadCanvas(canvas, 'all');
  const tex = configureColorTexture(canvas, anisotropy, 1, 1);

  const refresh = (highlight: 'all' | 'left' | 'right' = 'all') => {
    drawNotebookSpreadCanvas(canvas, highlight);
    tex.needsUpdate = true;
  };

  if (
    typeof document !== 'undefined' &&
    'fonts' in document &&
    document.fonts.status !== 'loaded'
  ) {
    document.fonts.ready.then(() => {
      refresh('all');
    });
  }

  return { texture: tex, refresh };
}

function drawStickyNoteCanvas(
  canvas: HTMLCanvasElement,
  note: AchievementNote,
  isSelected: boolean,
) {
  const s = canvas.width;
  const scale = s / 512;
  const ctx = canvas.getContext('2d')!;
  ctx.save();
  ctx.scale(scale, scale);

  // Tactile cotton/craft paper base + subtle edge wear & translucent masking tape strip
  ctx.fillStyle = note.noteColor;
  ctx.fillRect(0, 0, 512, 512);

  // Warm paper fiber & subtle bottom curl shading
  const paperShade = ctx.createLinearGradient(0, 0, 0, 512);
  paperShade.addColorStop(0, 'rgba(0, 0, 0, 0.05)');
  paperShade.addColorStop(0.14, 'rgba(255, 255, 255, 0.08)');
  paperShade.addColorStop(0.75, 'rgba(0, 0, 0, 0.0)');
  paperShade.addColorStop(1, 'rgba(60, 40, 20, 0.08)');
  ctx.fillStyle = paperShade;
  ctx.fillRect(0, 0, 512, 512);

  // Subtle organic paper grain specks (seeded deterministically per title)
  let seed = note.title.length * 131 + note.year.length * 37;
  for (let i = 0; i < 420; i++) {
    seed = (seed * 16807) % 2147483647;
    const px = seed % 512;
    seed = (seed * 16807) % 2147483647;
    const py = seed % 512;
    ctx.fillStyle = i % 3 === 0 ? 'rgba(255,255,255,0.16)' : 'rgba(60,40,20,0.045)';
    ctx.fillRect(px, py, 2, 1.5);
  }

  // Translucent matte masking-tape tab at top center
  ctx.save();
  ctx.translate(256, 24);
  ctx.rotate(-0.04);
  ctx.fillStyle = 'rgba(245, 238, 220, 0.56)';
  ctx.fillRect(-68, -16, 136, 32);
  ctx.restore();

  if (isSelected) {
    ctx.strokeStyle = note.inkColor;
    ctx.lineWidth = 8;
    ctx.strokeRect(10, 10, 492, 492);
  }

  // Year & category header
  ctx.fillStyle = note.inkColor;
  ctx.globalAlpha = 0.92;
  ctx.font = '700 24px "JetBrains Mono", monospace';
  ctx.fillText(`${note.year} · ${note.category}`, 36, 102);
  ctx.globalAlpha = 1;

  // Handwritten main title
  ctx.fillStyle = '#111827';
  ctx.font = '700 54px "Caveat", cursive';
  const words = note.title.split(' ');
  let line = '';
  let ty = 172;
  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > 440 && line) {
      ctx.fillText(line, 36, ty);
      line = word;
      ty += 52;
    } else {
      line = test;
    }
  }
  if (line) ctx.fillText(line, 36, ty);

  // Subtitle
  ctx.fillStyle = note.inkColor;
  ctx.font = '700 36px "Caveat", cursive';
  ctx.fillText(note.subtitle, 36, ty + 54);

  // Readable details wrapped cleanly inside the note
  ctx.fillStyle = '#1E293B';
  ctx.globalAlpha = 0.92;
  ctx.font = '600 22px "Plus Jakarta Sans", sans-serif';
  const descWords = note.description.split(' ');
  let dLine = '';
  let dy = ty + 106;
  for (const w of descWords) {
    const test = dLine ? `${dLine} ${w}` : w;
    if (ctx.measureText(test).width > 440 && dLine) {
      ctx.fillText(dLine, 36, dy);
      dLine = w;
      dy += 31;
    } else {
      dLine = test;
    }
  }
  if (dLine && dy < 488) ctx.fillText(dLine, 36, dy);
  ctx.globalAlpha = 1;
  ctx.restore();
}

export function createStickyNoteTexture(
  note: AchievementNote,
  anisotropy: number,
) {
  const canvas = document.createElement('canvas');
  canvas.width = 768;
  canvas.height = 768;
  drawStickyNoteCanvas(canvas, note, false);
  const tex = configureColorTexture(canvas, anisotropy, 1, 1);

  const redraw = (selected: boolean) => {
    drawStickyNoteCanvas(canvas, note, selected);
    tex.needsUpdate = true;
  };

  if (
    typeof document !== 'undefined' &&
    'fonts' in document &&
    document.fonts.status !== 'loaded'
  ) {
    document.fonts.ready.then(() => redraw(false));
  }

  return { texture: tex, redraw };
}

export function createLinenFabricTextures(
  anisotropy: number,
  baseHex = '#D7D0C4',
) {
  const size = 256;
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d')!;

  const b = document.createElement('canvas');
  b.width = size;
  b.height = size;
  const bCtx = b.getContext('2d')!;

  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, size, size);
  bCtx.fillStyle = '#808080';
  bCtx.fillRect(0, 0, size, size);

  for (let i = 0; i < size; i += 4) {
    ctx.fillStyle = 'rgba(0,0,0,0.03)';
    ctx.fillRect(i, 0, 1, size);
    ctx.fillRect(0, i, size, 1);

    bCtx.fillStyle = 'rgba(165,165,165,0.22)';
    bCtx.fillRect(i, 0, 1, size);
    bCtx.fillRect(0, i, size, 1);
  }

  return {
    map: configureColorTexture(c, anisotropy, 4, 4),
    bumpMap: configureDataTexture(b, anisotropy, 4, 4),
  };
}

/**
 * Generates subtle matte architectural plaster textures for studio walls so they
 * respond naturally to directional and lamp bounce lighting without looking flat.
 */
export function createWallPlasterTextures(anisotropy: number) {
  const size = 512;
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d')!;

  const b = document.createElement('canvas');
  b.width = size;
  b.height = size;
  const bCtx = b.getContext('2d')!;

  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(0, 0, size, size);
  bCtx.fillStyle = '#808080';
  bCtx.fillRect(0, 0, size, size);

  for (let i = 0; i < 900; i++) {
    const x = Math.random() * size;
    const y = Math.random() * size;
    const r = 1.2 + Math.random() * 2.5;
    const alpha = 0.015 + Math.random() * 0.02;
    ctx.fillStyle = Math.random() > 0.5 ? `rgba(0,0,0,${alpha})` : `rgba(255,255,255,${alpha})`;
    ctx.fillRect(x, y, r, r);

    const bs = Math.round(118 + Math.random() * 20);
    bCtx.fillStyle = `rgb(${bs},${bs},${bs})`;
    bCtx.fillRect(x, y, r, r);
  }

  return {
    map: configureColorTexture(c, anisotropy, 4, 2),
    bumpMap: configureDataTexture(b, anisotropy, 4, 2),
  };
}

/**
 * Generates warm architectural wide-plank studio floor textures that contrast clearly
 * from the studio wall in both Light Mode and Dark Mode.
 */
export function createStudioFloorTextures(anisotropy: number) {
  const w = 512;
  const h = 512;
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d')!;

  const b = document.createElement('canvas');
  b.width = w;
  b.height = h;
  const bCtx = b.getContext('2d')!;

  ctx.fillStyle = '#F2ECE2';
  ctx.fillRect(0, 0, w, h);
  bCtx.fillStyle = '#8A8A8A';
  bCtx.fillRect(0, 0, w, h);

  const planks = 6;
  const pH = h / planks;
  for (let p = 0; p < planks; p++) {
    const y0 = p * pH;
    const tint = 228 + ((p * 11) % 22) - 11;
    ctx.fillStyle = `rgb(${tint}, ${tint - 6}, ${tint - 13})`;
    ctx.fillRect(0, y0, w, pH);

    // Richer, thicker plank grain & subtle cathedral rings
    for (let g = 0; g < 52; g++) {
      const gy = y0 + 5 + Math.random() * (pH - 10);
      const isDarkStreak = g % 3 !== 0;
      ctx.strokeStyle = isDarkStreak
        ? `rgba(42, 26, 14, ${0.065 + Math.random() * 0.085})`
        : `rgba(255, 246, 234, ${0.04 + Math.random() * 0.05})`;
      ctx.lineWidth = 1.4 + Math.random() * 1.8;
      ctx.beginPath();
      ctx.moveTo(0, gy);
      const wave = (Math.random() - 0.5) * 6;
      ctx.bezierCurveTo(
        w * 0.33,
        gy + wave,
        w * 0.66,
        gy - wave,
        w,
        gy + (Math.random() - 0.5) * 4,
      );
      ctx.stroke();

      bCtx.strokeStyle = 'rgba(110, 110, 110, 0.25)';
      bCtx.lineWidth = 1.4;
      bCtx.beginPath();
      bCtx.moveTo(0, gy);
      bCtx.lineTo(w, gy);
      bCtx.stroke();
    }

    // Thickened horizontal plank seam & recessed shadow groove
    ctx.fillStyle = 'rgba(28, 17, 9, 0.44)';
    ctx.fillRect(0, y0, w, 4.5);
    ctx.fillStyle = 'rgba(255, 250, 240, 0.16)';
    ctx.fillRect(0, y0 + 4.5, w, 1.5);

    bCtx.fillStyle = '#202020';
    bCtx.fillRect(0, y0, w, 5);

    // Thickened staggered cross joint between floorboards
    const jointX = ((p * 173 + 90) % (w - 80)) + 40;
    ctx.fillStyle = 'rgba(28, 17, 9, 0.40)';
    ctx.fillRect(jointX, y0, 4, pH);
    ctx.fillStyle = 'rgba(255, 250, 240, 0.14)';
    ctx.fillRect(jointX + 4, y0, 1.5, pH);

    bCtx.fillStyle = '#242424';
    bCtx.fillRect(jointX, y0, 4.5, pH);
  }

  return {
    map: configureColorTexture(c, anisotropy, 6, 4),
    bumpMap: configureDataTexture(b, anisotropy, 6, 4),
  };
}


/**
 * Generates a crisp stylized "S" monogram overlay for the ceramic coffee mug exterior.
 */
export function createMugMonogramTexture(anisotropy: number): THREE.CanvasTexture {
  const w = 512;
  const h = 384;
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d')!;

  const draw = () => {
    ctx.clearRect(0, 0, w, h);

    // Subtle circular espresso crest framing "S"
    ctx.strokeStyle = '#3B2314';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.arc(w / 2, h / 2, 108, 0, Math.PI * 2);
    ctx.stroke();

    ctx.strokeStyle = 'rgba(120, 74, 42, 0.45)';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(w / 2, h / 2, 94, 0, Math.PI * 2);
    ctx.stroke();

    ctx.fillStyle = '#24140B';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = '700 138px "Bricolage Grotesque", Georgia, serif';
    ctx.fillText('S', w / 2, h / 2 + 6);
  };

  draw();
  const tex = configureColorTexture(c, anisotropy, 1, 1);
  if (
    typeof document !== 'undefined' &&
    'fonts' in document &&
    document.fonts.status !== 'loaded'
  ) {
    document.fonts.ready.then(() => {
      draw();
      tex.needsUpdate = true;
    });
  }
  return tex;
}

/**
 * Generates crisp diamond/Y-patterned matte black rubber side-grip textures
 * matching the ergonomic wireless mouse in the reference image.
 */
export function createMouseGripTextures(anisotropy: number) {
  const size = 128;
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d')!;

  const b = document.createElement('canvas');
  b.width = size;
  b.height = size;
  const bCtx = b.getContext('2d')!;

  ctx.fillStyle = '#14171D';
  ctx.fillRect(0, 0, size, size);
  bCtx.fillStyle = '#707070';
  bCtx.fillRect(0, 0, size, size);

  const step = 16;
  ctx.strokeStyle = 'rgba(180, 192, 210, 0.035)';
  ctx.lineWidth = 1.4;
  bCtx.strokeStyle = '#C8C8C8';
  bCtx.lineWidth = 2.0;

  for (let row = 0; row < size / step + 1; row++) {
    for (let col = 0; col < size / step + 1; col++) {
      const cx = col * step + (row % 2 === 0 ? 0 : step / 2);
      const cy = row * step;
      // Subtle tri-spoke / Y micro-cell matching reference mouse grip
      [0, (Math.PI * 2) / 3, (Math.PI * 4) / 3].forEach((ang) => {
        const dx = Math.cos(ang) * 4.5;
        const dy = Math.sin(ang) * 4.5;
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.lineTo(cx + dx, cy + dy);
        ctx.stroke();

        bCtx.beginPath();
        bCtx.moveTo(cx, cy);
        bCtx.lineTo(cx + dx, cy + dy);
        bCtx.stroke();
      });
    }
  }

  return {
    map: configureColorTexture(c, anisotropy, 3, 2),
    bumpMap: configureDataTexture(b, anisotropy, 3, 2),
  };
}

/**
 * Generates a perforated matte-black steel mesh alpha + bump texture for a realistic
 * architectural wire-mesh wastebasket.
 */
export function createMeshBinTextures(anisotropy: number) {
  const size = 256;
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d')!;

  const a = document.createElement('canvas');
  a.width = size;
  a.height = size;
  const aCtx = a.getContext('2d')!;

  const b = document.createElement('canvas');
  b.width = size;
  b.height = size;
  const bCtx = b.getContext('2d')!;

  // Painted steel mesh base
  ctx.fillStyle = '#20242C';
  ctx.fillRect(0, 0, size, size);
  aCtx.fillStyle = '#FFFFFF';
  aCtx.fillRect(0, 0, size, size);
  bCtx.fillStyle = '#B8B8B8';
  bCtx.fillRect(0, 0, size, size);

  // Subtle brushed metal highlight lines
  ctx.fillStyle = 'rgba(255,255,255,0.035)';
  for (let y = 0; y < size; y += 8) {
    ctx.fillRect(0, y, size, 1);
  }

  // Staggered circular perforations cut cleanly via alphaMap
  const stepX = 16;
  const stepY = 14;
  for (let row = 0; row <= size / stepY; row++) {
    for (let col = 0; col <= size / stepX; col++) {
      const cx = col * stepX + (row % 2 === 0 ? 0 : stepX / 2);
      const cy = row * stepY;

      aCtx.fillStyle = '#000000';
      aCtx.beginPath();
      aCtx.arc(cx, cy, 4.3, 0, Math.PI * 2);
      aCtx.fill();

      bCtx.fillStyle = '#383838';
      bCtx.beginPath();
      bCtx.arc(cx, cy, 4.7, 0, Math.PI * 2);
      bCtx.fill();
    }
  }

  return {
    map: configureColorTexture(c, anisotropy, 6, 4),
    alphaMap: configureDataTexture(a, anisotropy, 6, 4),
    bumpMap: configureDataTexture(b, anisotropy, 6, 4),
  };
}


/**
 * Draws crisp 75% mechanical keyboard legends on Warm Ivory (#E9D9BF),
 * Graphite (#303B3B), and Burnt Terracotta (#C96F4D) keycaps aligned 1:1 with the 16u x 6-row 3D key grid.
 */
export function createKeyboardLegendTexture(anisotropy: number): THREE.CanvasTexture {
  const w = 1536;
  const h = 576;
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d')!;

  ctx.clearRect(0, 0, w, h);

  // Exact mapping to 16.0 units across 30.4 x 11.4 cm plane centered directly over 3D keycaps
  const uW = w / 16.0;
  const rowH = h / 6.0;
  const gap = 9;

  const drawKeyLegend = (
    gx: number,
    row: number,
    spanW: number,
    label: string,
    sub?: string,
    variant: 'ivory' | 'graphite' | 'terracotta' = 'ivory',
    centerLabel = false,
  ) => {
    const x = gx * uW + gap * 0.5;
    const y = row * rowH + gap * 0.5;
    const kw = spanW * uW - gap;
    const kh = rowH - gap;

    const bg =
      variant === 'terracotta'
        ? '#3E2726'
        : variant === 'graphite'
          ? '#13161C'
          : '#1F242D';
    const fg =
      variant === 'ivory' ? '#E2E7F0' : variant === 'terracotta' ? '#F3D7CE' : '#B7C1D1';
    const subCol =
      variant === 'ivory' ? '#8B96A8' : '#7C8799';

    ctx.fillStyle = bg;
    ctx.beginPath();
    ctx.roundRect(x, y, kw, kh, 12);
    ctx.fill();

    if (label === '—') {
      ctx.fillStyle = 'rgba(203, 213, 225, 0.24)';
      ctx.beginPath();
      ctx.roundRect(x + kw * 0.34, y + kh * 0.46, kw * 0.32, 5, 2.5);
      ctx.fill();
      return;
    }

    ctx.fillStyle = fg;
    ctx.font =
      label.length > 2
        ? '600 17px "Plus Jakarta Sans", system-ui, sans-serif'
        : '600 22px "Plus Jakarta Sans", system-ui, sans-serif';

    if (centerLabel) {
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(label, x + kw / 2, y + kh / 2);
      ctx.textAlign = 'left';
      ctx.textBaseline = 'top';
    } else {
      ctx.textAlign = 'left';
      ctx.textBaseline = 'top';
      if (label) {
        ctx.fillText(label, x + 11, y + 11);
      }
    }

    if (sub) {
      ctx.fillStyle = subCol;
      ctx.font = '600 14px "Plus Jakarta Sans", system-ui, sans-serif';
      ctx.fillText(sub, x + kw - ctx.measureText(sub).width - 10, y + kh - 24);
    }
  };

  // Row 0: Esc (terracotta) + F1..F12 + Del + PgUp (col 15..16 open for champagne-brass rotary dial)
  drawKeyLegend(0, 0, 1, 'Esc', undefined, 'terracotta', true);
  for (let i = 1; i <= 12; i++) {
    const varMod = (i >= 5 && i <= 8) ? 'graphite' : 'ivory';
    drawKeyLegend(i, 0, 1, `F${i}`, undefined, varMod);
  }
  drawKeyLegend(13, 0, 1, 'Del', undefined, 'graphite');
  drawKeyLegend(14, 0, 1, 'PgUp', undefined, 'graphite');

  // Row 1: ~, 1..0, -, =, Bksp (2u), Home
  const numRow: [string, string][] = [
    ['~', '`'], ['!', '1'], ['@', '2'], ['#', '3'], ['$', '4'],
    ['%', '5'], ['^', '6'], ['&', '7'], ['*', '8'], ['(', '9'],
    [')', '0'], ['_', '-'], ['+', '='],
  ];
  numRow.forEach(([top, bot], i) =>
    drawKeyLegend(i, 1, 1, top, bot, i === 0 ? 'graphite' : 'ivory'),
  );
  drawKeyLegend(13, 1, 2, '← Bksp', undefined, 'graphite');
  drawKeyLegend(15, 1, 1, 'Home', undefined, 'graphite');

  // Row 2: Tab (1.5u), Q..P, [, ], \ (1.5u), PgDn
  drawKeyLegend(0, 2, 1.5, 'Tab', undefined, 'graphite');
  ['Q', 'W', 'E', 'R', 'T', 'Y', 'U', 'I', 'O', 'P', '[', ']'].forEach((k, i) =>
    drawKeyLegend(1.5 + i, 2, 1, k, undefined, 'ivory'),
  );
  drawKeyLegend(13.5, 2, 1.5, '\\', '|', 'graphite');
  drawKeyLegend(15, 2, 1, 'PgDn', undefined, 'graphite');

  // Row 3: Caps (1.75u), A..L, ;, ', Enter (2.25u terracotta), End
  drawKeyLegend(0, 3, 1.75, 'Caps', undefined, 'graphite');
  ['A', 'S', 'D', 'F', 'G', 'H', 'J', 'K', 'L', ';', '\''].forEach((k, i) =>
    drawKeyLegend(1.75 + i, 3, 1, k, undefined, 'ivory'),
  );
  drawKeyLegend(12.75, 3, 2.25, 'Enter ↵', undefined, 'terracotta', true);
  drawKeyLegend(15, 3, 1, 'End', undefined, 'graphite');

  // Row 4: LShift (2.25u), Z..M, ,, ., /, RShift (1.75u), ▲, Fn
  drawKeyLegend(0, 4, 2.25, '⇧ Shift', undefined, 'graphite');
  ['Z', 'X', 'C', 'V', 'B', 'N', 'M', ',', '.', '/'].forEach((k, i) =>
    drawKeyLegend(2.25 + i, 4, 1, k, undefined, 'ivory'),
  );
  drawKeyLegend(12.25, 4, 1.75, 'Shift', undefined, 'graphite');
  drawKeyLegend(14, 4, 1, '▲', undefined, 'ivory', true);
  drawKeyLegend(15, 4, 1, 'Fn', undefined, 'graphite', true);

  // Row 5: Ctrl(1.25), Win(1.25), Alt(1.25), Space(6.25), Alt(1), Win(1), Ctrl(1), ◀(1), ▼(1), ▶(1)
  drawKeyLegend(0, 5, 1.25, 'Ctrl', undefined, 'graphite');
  drawKeyLegend(1.25, 5, 1.25, 'Cmd', undefined, 'graphite');
  drawKeyLegend(2.5, 5, 1.25, 'Alt', undefined, 'graphite');
  drawKeyLegend(3.75, 5, 6.25, '—', undefined, 'ivory', true);
  drawKeyLegend(10.0, 5, 1, 'Alt', undefined, 'graphite');
  drawKeyLegend(11.0, 5, 1, 'Cmd', undefined, 'graphite');
  drawKeyLegend(12.0, 5, 1, 'Ctrl', undefined, 'graphite');
  drawKeyLegend(13.0, 5, 1, '◀', undefined, 'ivory', true);
  drawKeyLegend(14.0, 5, 1, '▼', undefined, 'ivory', true);
  drawKeyLegend(15.0, 5, 1, '▶', undefined, 'ivory', true);

  return configureColorTexture(c, anisotropy, 1, 1);
}

/**
 * Generates the smooth violet-to-amber internal intake gradient illumination matching the PC tower reference.
 */
export function createCpuRgbStripTexture(anisotropy: number): THREE.CanvasTexture {
  const w = 512;
  const h = 256;
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d')!;

  const grad = ctx.createLinearGradient(0, 0, w, 0);
  grad.addColorStop(0.0, '#6D28D9');
  grad.addColorStop(0.28, '#8B5CF6');
  grad.addColorStop(0.48, '#A855F7');
  grad.addColorStop(0.65, '#EA580C');
  grad.addColorStop(0.85, '#F97316');
  grad.addColorStop(1.0, '#F59E0B');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);

  // Soft vertical falloff toward top and bottom edges
  const vGrad = ctx.createLinearGradient(0, 0, 0, h);
  vGrad.addColorStop(0.0, 'rgba(14, 16, 22, 0.36)');
  vGrad.addColorStop(0.18, 'rgba(14, 16, 22, 0.0)');
  vGrad.addColorStop(0.84, 'rgba(14, 16, 22, 0.0)');
  vGrad.addColorStop(1.0, 'rgba(14, 16, 22, 0.34)');
  ctx.fillStyle = vGrad;
  ctx.fillRect(0, 0, w, h);

  return configureColorTexture(c, anisotropy, 1, 1);
}

/**
 * Generates perforated dark steel mesh textures (map, alphaMap, bumpMap)
 * for the PC tower's front vertical intake and side panel ventilation grille.
 */
export function createPcVentMeshTextures(
  anisotropy: number,
  repeatX = 4,
  repeatY = 4,
) {
  const size = 256;
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d')!;

  const a = document.createElement('canvas');
  a.width = size;
  a.height = size;
  const aCtx = a.getContext('2d')!;

  const b = document.createElement('canvas');
  b.width = size;
  b.height = size;
  const bCtx = b.getContext('2d')!;

  ctx.fillStyle = '#1E2226';
  ctx.fillRect(0, 0, size, size);
  aCtx.fillStyle = '#FFFFFF';
  aCtx.fillRect(0, 0, size, size);
  bCtx.fillStyle = '#A8A8A8';
  bCtx.fillRect(0, 0, size, size);

  const step = 32;
  for (let row = 0; row <= size / step; row++) {
    for (let col = 0; col <= size / step; col++) {
      const cx = col * step + (row % 2 === 0 ? 0 : step / 2);
      const cy = row * step;

      aCtx.fillStyle = '#000000';
      aCtx.beginPath();
      aCtx.arc(cx, cy, 11.4, 0, Math.PI * 2);
      aCtx.fill();

      bCtx.fillStyle = '#242424';
      bCtx.beginPath();
      bCtx.arc(cx, cy, 11.8, 0, Math.PI * 2);
      bCtx.fill();
    }
  }

  return {
    map: configureColorTexture(c, anisotropy, repeatX, repeatY),
    alphaMap: configureDataTexture(a, anisotropy, repeatX, repeatY),
    bumpMap: configureDataTexture(b, anisotropy, repeatX, repeatY),
  };
}

/**
 * Generates natural speckled charcoal-grey mineral sand & gravel substrate for the potted cactus.
 */
export function createCactusSandTextures(anisotropy: number) {
  const size = 256;
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d')!;

  const b = document.createElement('canvas');
  b.width = size;
  b.height = size;
  const bCtx = b.getContext('2d')!;

  ctx.fillStyle = '#3B4046';
  ctx.fillRect(0, 0, size, size);
  bCtx.fillStyle = '#808080';
  bCtx.fillRect(0, 0, size, size);

  for (let i = 0; i < 1100; i++) {
    const x = Math.random() * size;
    const y = Math.random() * size;
    const s = 1.6 + Math.random() * 2.6;
    const roll = Math.random();
    if (roll < 0.35) {
      ctx.fillStyle = '#1E2226';
    } else if (roll < 0.72) {
      ctx.fillStyle = '#5B626A';
    } else {
      ctx.fillStyle = '#8D959D';
    }
    ctx.fillRect(x, y, s, s);

    const bs = Math.round(70 + Math.random() * 140);
    bCtx.fillStyle = `rgb(${bs}, ${bs}, ${bs})`;
    bCtx.fillRect(x, y, s, s);
  }

  return {
    map: configureColorTexture(c, anisotropy, 1, 1),
    bumpMap: configureDataTexture(b, anisotropy, 1, 1),
  };
}

/**
 * Generates rich botanical green cactus skin with vertical rib shading & natural stippling.
 */
export function createCactusSkinTexture(anisotropy: number, ribs = 8): THREE.CanvasTexture {
  const w = 512;
  const h = 256;
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d')!;

  ctx.fillStyle = '#3B663E';
  ctx.fillRect(0, 0, w, h);

  // Rib valley darkening and sage-green crest highlights aligned with parametric U ribs
  for (let x = 0; x < w; x++) {
    const theta = (x / w) * Math.PI * 2;
    const ridge = Math.pow(Math.abs(Math.cos((ribs * theta) / 2)), 1.7);
    const r = Math.round(38 + ridge * 46);
    const g = Math.round(72 + ridge * 62);
    const b = Math.round(41 + ridge * 40);
    ctx.fillStyle = `rgb(${r}, ${g}, ${b})`;
    ctx.fillRect(x, 0, 1, h);
  }

  // Subtle organic epidermal speckles
  for (let i = 0; i < 1600; i++) {
    const x = Math.random() * w;
    const y = Math.random() * h;
    ctx.fillStyle =
      Math.random() > 0.5 ? 'rgba(20, 42, 22, 0.14)' : 'rgba(130, 175, 118, 0.12)';
    ctx.fillRect(x, y, 1.5, 2.5);
  }

  return configureColorTexture(c, anisotropy, 1, 1);
}

/**
 * Generates a soft vertical fade texture for the subtle warm light cone under the desk lamp shade.
 */
export function createLampBeamTexture(): THREE.CanvasTexture {
  const w = 64;
  const h = 256;
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d')!;

  const grad = ctx.createLinearGradient(0, 0, 0, h);
  grad.addColorStop(0.0, 'rgba(255, 232, 180, 0.85)');
  grad.addColorStop(0.25, 'rgba(255, 218, 150, 0.36)');
  grad.addColorStop(0.7, 'rgba(255, 206, 130, 0.10)');
  grad.addColorStop(1.0, 'rgba(255, 200, 120, 0.0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}


/**
 * Generates clean 4-line matte-black silkscreened system specs printed directly
 * on the lower front matte-black fascia panel of the PC Tower (not on glass):
 * Ryzen 7 / 16GB RAM / 512GB Storage / 4GB RTX 2050 GPU.
 */
export function createCpuFrontBottomSpecsTexture(anisotropy: number): THREE.CanvasTexture {
  const w = 640;
  const h = 384;
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d')!;

  const draw = () => {
    ctx.clearRect(0, 0, w, h);

    // Matte deep-graphite panel backing with subtle champagne-brass pinstripe border
    ctx.fillStyle = '#263030';
    ctx.fillRect(0, 0, w, h);

    ctx.strokeStyle = 'rgba(198, 161, 91, 0.34)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.roundRect(14, 14, w - 28, h - 28, 14);
    ctx.stroke();

    const { systemSpecs } = PORTFOLIO_DATA;
    const lines = [
      systemSpecs.processor,
      systemSpecs.memory,
      systemSpecs.storage,
      systemSpecs.graphics,
    ];

    ctx.fillStyle = '#E9D9BF';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = '600 38px "JetBrains Mono", monospace';
    lines.forEach((line, idx) => {
      const y = 74 + idx * 78;
      ctx.fillText(line, w / 2, y);
    });
  };

  draw();
  const tex = configureColorTexture(c, anisotropy, 1, 1);
  if (
    typeof document !== 'undefined' &&
    'fonts' in document &&
    document.fonts.status !== 'loaded'
  ) {
    document.fonts.ready.then(() => {
      draw();
      tex.needsUpdate = true;
    });
  }
  return tex;
}

/**
 * Generates a brushed anodized hardware brand badge (CORSAIR) for the PC Tower fascia.
 */
export function createCpuBrandPlateTexture(anisotropy: number): THREE.CanvasTexture {
  const w = 512;
  const h = 144;
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d')!;

  const draw = () => {
    const grad = ctx.createLinearGradient(0, 0, w, h);
    grad.addColorStop(0, '#16191F');
    grad.addColorStop(0.5, '#1D222B');
    grad.addColorStop(1, '#12151B');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    // Subtle hairline brushed metallic trim
    ctx.strokeStyle = 'rgba(203, 213, 225, 0.22)';
    ctx.lineWidth = 2;
    ctx.strokeRect(4, 4, w - 8, h - 8);

    // Stylized geometric 3-sail emblem on left
    const sx = 64;
    const cy = h / 2 + 2;
    ctx.fillStyle = '#E2E8F0';
    [
      { dx: -16, hScale: 0.72 },
      { dx: 0, hScale: 1.0 },
      { dx: 16, hScale: 0.64 },
    ].forEach((sail) => {
      ctx.beginPath();
      ctx.moveTo(sx + sail.dx - 7, cy + 20 * sail.hScale);
      ctx.quadraticCurveTo(
        sx + sail.dx + 12,
        cy - 2 * sail.hScale,
        sx + sail.dx - 4,
        cy - 28 * sail.hScale,
      );
      ctx.quadraticCurveTo(
        sx + sail.dx + 2,
        cy,
        sx + sail.dx - 7,
        cy + 20 * sail.hScale,
      );
      ctx.closePath();
      ctx.fill();
    });

    // Crisp wide-tracked hardware brand wordmark
    const brandText = (PORTFOLIO_DATA.systemSpecs.brand || 'CORSAIR').toUpperCase();
    ctx.fillStyle = '#F1F5F9';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.font = '700 44px "Plus Jakarta Sans", system-ui, sans-serif';
    let drawX = 114;
    for (const ch of brandText) {
      ctx.fillText(ch, drawX, h / 2 + 2);
      drawX += ctx.measureText(ch).width + 8;
    }
  };

  draw();
  const tex = configureColorTexture(c, anisotropy, 1, 1);
  if (
    typeof document !== 'undefined' &&
    'fonts' in document &&
    document.fonts.status !== 'loaded'
  ) {
    document.fonts.ready.then(() => {
      draw();
      tex.needsUpdate = true;
    });
  }
  return tex;
}

/**
 * Generates the brushed dark-steel interior bottom plaque engraved with the bin message.
 */
export function createBinFloorMessageTexture(anisotropy: number): THREE.CanvasTexture {
  const size = 512;
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d')!;

  const draw = () => {
    const cx = size / 2;
    const cy = size / 2;

    const grad = ctx.createRadialGradient(cx, cy, 24, cx, cy, size * 0.5);
    grad.addColorStop(0, '#2C323D');
    grad.addColorStop(0.76, '#232832');
    grad.addColorStop(1, '#191D24');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);

    // Subtle concentric stamped inner ring matching dark steel bin interior
    ctx.strokeStyle = 'rgba(203, 213, 225, 0.18)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(cx, cy, 206, 0, Math.PI * 2);
    ctx.stroke();

    ctx.strokeStyle = 'rgba(15, 23, 42, 0.55)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(cx, cy, 210, 0, Math.PI * 2);
    ctx.stroke();

    // Word-wrap bin message crisply inside the circular base pan
    const rawMsg = PORTFOLIO_DATA.hud.binLabel || 'I usually make no mistakes';
    const words = rawMsg.split(/\s+/);
    const lines: string[] = [];
    let current = '';
    ctx.font = '700 36px "Plus Jakarta Sans", system-ui, sans-serif';
    for (const w of words) {
      const next = current ? `${current} ${w}` : w;
      if (ctx.measureText(next).width > 300 && current) {
        lines.push(current);
        current = w;
      } else {
        current = next;
      }
    }
    if (current) lines.push(current);

    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const lineHeight = 46;
    const startY = cy - ((lines.length - 1) * lineHeight) / 2;

    lines.forEach((line, idx) => {
      const ly = startY + idx * lineHeight;
      ctx.fillStyle = 'rgba(8, 10, 14, 0.72)';
      ctx.fillText(line, cx, ly + 2);
      ctx.fillStyle = '#E2E8F0';
      ctx.fillText(line, cx, ly);
    });
  };

  draw();
  const tex = configureColorTexture(c, anisotropy, 1, 1);
  if (
    typeof document !== 'undefined' &&
    'fonts' in document &&
    document.fonts.status !== 'loaded'
  ) {
    document.fonts.ready.then(() => {
      draw();
      tex.needsUpdate = true;
    });
  }
  return tex;
}

/**
 * Renders the desk photo frame artwork edge-to-edge with natural photo contrast
 * and a clean bottom caption scrim kept well clear of subjects and diploma.
 */
export function createPhotoFrameTexture(
  anisotropy: number,
  onLoaded?: () => void,
): THREE.CanvasTexture {
  const w = 512;
  const h = 640;
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d')!;

  let loadedImg: HTMLImageElement | null = null;

  const drawBottomCaption = () => {
    const scrimTop = h * 0.83;
    const scrim = ctx.createLinearGradient(0, scrimTop, 0, h);
    scrim.addColorStop(0, 'rgba(10, 12, 16, 0)');
    scrim.addColorStop(0.35, 'rgba(10, 12, 16, 0.72)');
    scrim.addColorStop(1, 'rgba(10, 12, 16, 0.92)');
    ctx.fillStyle = scrim;
    ctx.fillRect(0, scrimTop, w, h - scrimTop);

    ctx.textAlign = 'center';
    ctx.textBaseline = 'alphabetic';

    ctx.fillStyle = '#F8FAFC';
    ctx.font = '700 22px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.fillText(PORTFOLIO_DATA.photoFrame.title, w / 2, h - 42, w - 40);

    ctx.fillStyle = 'rgba(226, 232, 240, 0.88)';
    ctx.font = '500 14px "JetBrains Mono", monospace';
    ctx.fillText(PORTFOLIO_DATA.photoFrame.subtitle, w / 2, h - 18, w - 40);
  };

  const renderPhoto = () => {
    if (loadedImg && loadedImg.naturalWidth > 0 && loadedImg.naturalHeight > 0) {
      const imgAspect = loadedImg.naturalWidth / loadedImg.naturalHeight;
      const boxAspect = w / h;
      let sx = 0;
      let sy = 0;
      let sw = loadedImg.naturalWidth;
      let sh = loadedImg.naturalHeight;
      if (imgAspect > boxAspect) {
        sw = loadedImg.naturalHeight * boxAspect;
        sx = (loadedImg.naturalWidth - sw) / 2;
      } else {
        sh = loadedImg.naturalWidth / boxAspect;
        sy = (loadedImg.naturalHeight - sh) / 2;
      }
      ctx.drawImage(loadedImg, sx, sy, sw, sh, 0, 0, w, h);
    } else {
      const grad = ctx.createLinearGradient(0, 0, 0, h);
      grad.addColorStop(0, '#1B2230');
      grad.addColorStop(1, '#11151D');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);
    }
    drawBottomCaption();
  };

  renderPhoto();
  const tex = configureColorTexture(c, anisotropy, 1, 1);

  if (
    typeof document !== 'undefined' &&
    'fonts' in document &&
    document.fonts.status !== 'loaded'
  ) {
    document.fonts.ready.then(() => {
      renderPhoto();
      tex.needsUpdate = true;
    });
  }

  const src = PORTFOLIO_DATA.photoFrame.imageUrl;
  if (typeof Image !== 'undefined' && src) {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      loadedImg = img;
      renderPhoto();
      tex.needsUpdate = true;
      onLoaded?.();
    };
    img.src = src;
  }

  return tex;
}

/**
 * Renders the updated wall poster image edge-to-edge on the 3D sheet plane.
 */
export function createWallPosterTexture(
  poster: WallPosterItem,
  anisotropy: number,
  onLoaded?: () => void,
): THREE.CanvasTexture {
  const isLandscape = poster.orientation === 'landscape';
  const w = isLandscape ? 768 : 600;
  const h = isLandscape ? 604 : 856;
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d')!;

  let loadedImg: HTMLImageElement | null = null;

  const renderPoster = () => {
    ctx.fillStyle = '#181B22';
    ctx.fillRect(0, 0, w, h);

    if (loadedImg && loadedImg.naturalWidth > 0 && loadedImg.naturalHeight > 0) {
      const imgAspect = loadedImg.naturalWidth / loadedImg.naturalHeight;
      const boxAspect = w / h;
      let sx = 0;
      let sy = 0;
      let sw = loadedImg.naturalWidth;
      let sh = loadedImg.naturalHeight;
      if (imgAspect > boxAspect) {
        sw = loadedImg.naturalHeight * boxAspect;
        sx = (loadedImg.naturalWidth - sw) / 2;
      } else {
        sh = loadedImg.naturalWidth / boxAspect;
        sy = (loadedImg.naturalHeight - sh) / 2;
      }
      ctx.drawImage(loadedImg, sx, sy, sw, sh, 0, 0, w, h);
    } else {
      ctx.fillStyle = 'rgba(241, 245, 249, 0.85)';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.font = '700 32px "Plus Jakarta Sans", system-ui, sans-serif';
      ctx.fillText(poster.title, w / 2, h / 2, w - 64);
    }
  };

  renderPoster();
  const tex = configureColorTexture(c, anisotropy, 1, 1);

  if (typeof Image !== 'undefined' && poster.imageUrl) {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      loadedImg = img;
      renderPoster();
      tex.needsUpdate = true;
      onLoaded?.();
    };
    img.src = poster.imageUrl;
  }

  return tex;
}

/**
 * Generates crisp off-white drum sleeve textures for the 4-drum perpetual desk calendar:
 * Labels are placed at u = (1 - index / totalSlots) and rotated +90deg so when each
 * drum cylinder (axis Y) is rotated rotation.z = +PI/2 along the horizontal axle,
 * the active date reads upright left-to-right with yesterday above and tomorrow below.
 */
export function createCalendarDrumTexture(
  items: readonly string[],
  anisotropy: number,
  fontPx = 68,
): THREE.CanvasTexture {
  const w = 1024;
  const h = 256;
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d')!;

  // Warm matte ivory cardstock base matching desktop perpetual flip drum
  const grad = ctx.createLinearGradient(0, 0, 0, h);
  grad.addColorStop(0, '#EDE7DC');
  grad.addColorStop(0.12, '#FAF7F0');
  grad.addColorStop(0.88, '#F9F6EE');
  grad.addColorStop(1, '#E8E2D5');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);

  // Subtle paper fiber grain & clean bevel edge lines along drum rims
  for (let i = 0; i < 650; i++) {
    const gx = Math.random() * w;
    const gy = Math.random() * h;
    ctx.fillStyle = i % 2 === 0 ? 'rgba(130, 120, 105, 0.04)' : 'rgba(255, 255, 255, 0.06)';
    ctx.fillRect(gx, gy, 2, 1.5);
  }
  ctx.fillStyle = 'rgba(110, 102, 90, 0.24)';
  ctx.fillRect(0, 0, w, 4);
  ctx.fillRect(0, h - 4, w, 4);

  const n = items.length;
  items.forEach((label, idx) => {
    const u = (1 - idx / n + 1) % 1;
    const cx = u * w;

    // Draw upright in world +X/+Y once cylinder is rotated rotation.z = +PI/2
    const drawAt = (offsetX: number) => {
      ctx.save();
      ctx.translate(cx + offsetX, h / 2);
      ctx.rotate(Math.PI / 2);
      ctx.fillStyle = '#111317';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.font = `700 ${fontPx}px "Inter", "Plus Jakarta Sans", -apple-system, sans-serif`;
      ctx.fillText(label, 0, 0);
      ctx.restore();
    };

    drawAt(0);
    if (cx < 90) drawAt(w);
    if (cx > w - 90) drawAt(-w);
  });

  const tex = configureColorTexture(c, anisotropy, 1, 1);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  return tex;
}


/**
 * Generates warm natural European honey-oak grain textures matching the reference headphone stand.
 */
export function createNaturalOakTextures(anisotropy: number) {
  const w = 512;
  const h = 512;
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d')!;

  const b = document.createElement('canvas');
  b.width = w;
  b.height = h;
  const bCtx = b.getContext('2d')!;

  const baseGrad = ctx.createLinearGradient(0, 0, w, 0);
  baseGrad.addColorStop(0, '#C68548');
  baseGrad.addColorStop(0.5, '#D29456');
  baseGrad.addColorStop(1, '#BE7B40');
  ctx.fillStyle = baseGrad;
  ctx.fillRect(0, 0, w, h);

  bCtx.fillStyle = '#848484';
  bCtx.fillRect(0, 0, w, h);

  let s = 918273;
  const rand = () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };

  // Fine straight & subtly curved oak wood vessels and warm medullary flecks
  for (let i = 0; i < 160; i++) {
    const x = rand() * w;
    const isLight = rand() > 0.55;
    ctx.strokeStyle = isLight
      ? `rgba(232, 184, 130, ${0.12 + rand() * 0.14})`
      : `rgba(128, 74, 30, ${0.10 + rand() * 0.14})`;
    ctx.lineWidth = 0.8 + rand() * 2.0;
    ctx.beginPath();
    ctx.moveTo(x, 0);
    const sway = (rand() - 0.5) * 14;
    ctx.quadraticCurveTo(x + sway, h * 0.5, x + sway * 0.4, h);
    ctx.stroke();

    bCtx.strokeStyle = isLight ? 'rgba(155,155,155,0.22)' : 'rgba(98,98,98,0.28)';
    bCtx.lineWidth = 1.2;
    bCtx.beginPath();
    bCtx.moveTo(x, 0);
    bCtx.quadraticCurveTo(x + sway, h * 0.5, x + sway * 0.4, h);
    bCtx.stroke();
  }

  // Short oak grain pore flecks
  for (let i = 0; i < 650; i++) {
    const px = rand() * w;
    const py = rand() * h;
    const len = 4 + rand() * 14;
    ctx.fillStyle = 'rgba(110, 62, 24, 0.14)';
    ctx.fillRect(px, py, 1.2, len);
    bCtx.fillStyle = 'rgba(72, 72, 72, 0.35)';
    bCtx.fillRect(px, py, 1.2, len);
  }

  return {
    map: configureColorTexture(c, anisotropy, 1, 1),
    bumpMap: configureDataTexture(b, anisotropy, 1, 1),
  };
}

/**
 * Generates matte pebbled black leather grain textures for the earbuds charging case
 * and headphone ear cushions matching the reference photo.
 */
export function createPebbledLeatherTextures(anisotropy: number, repeatX = 3, repeatY = 3) {
  const size = 256;
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d')!;

  const b = document.createElement('canvas');
  b.width = size;
  b.height = size;
  const bCtx = b.getContext('2d')!;

  ctx.fillStyle = '#15171B';
  ctx.fillRect(0, 0, size, size);
  bCtx.fillStyle = '#484848';
  bCtx.fillRect(0, 0, size, size);

  let s = 447711;
  const rand = () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };

  for (let i = 0; i < 480; i++) {
    const px = rand() * size;
    const py = rand() * size;
    const rx = 1.6 + rand() * 2.4;
    const ry = 1.3 + rand() * 2.0;
    const ang = rand() * Math.PI;
    const shade = Math.round(24 + rand() * 16);

    ctx.save();
    ctx.translate(px, py);
    ctx.rotate(ang);
    ctx.fillStyle = `rgb(${shade}, ${shade + 2}, ${shade + 5})`;
    ctx.beginPath();
    ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    const bVal = Math.round(145 + rand() * 75);
    bCtx.save();
    bCtx.translate(px, py);
    bCtx.rotate(ang);
    bCtx.fillStyle = `rgb(${bVal}, ${bVal}, ${bVal})`;
    bCtx.beginPath();
    bCtx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
    bCtx.fill();
    bCtx.restore();
  }

  return {
    map: configureColorTexture(c, anisotropy, repeatX, repeatY),
    bumpMap: configureDataTexture(b, anisotropy, repeatX, repeatY),
  };
}

/**
 * Generates tactile bouclé / slub upholstery weave textures for the bed headboard & frame.
 */
export function createBoucleFabricTextures(anisotropy: number, baseHex = '#383F4B') {
  const size = 256;
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d')!;

  const b = document.createElement('canvas');
  b.width = size;
  b.height = size;
  const bCtx = b.getContext('2d')!;

  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, size, size);
  bCtx.fillStyle = '#7C7C7C';
  bCtx.fillRect(0, 0, size, size);

  let s = 314159;
  const rand = () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };

  for (let y = 0; y < size; y += 5) {
    for (let x = 0; x < size; x += 5) {
      const bright = rand() > 0.45;
      ctx.fillStyle = bright ? 'rgba(255,250,242,0.065)' : 'rgba(10,12,18,0.14)';
      ctx.beginPath();
      ctx.arc(x + rand() * 2, y + rand() * 2, 1.4 + rand() * 1.1, 0, Math.PI * 2);
      ctx.fill();

      const bv = bright ? 168 : 96;
      bCtx.fillStyle = `rgb(${bv},${bv},${bv})`;
      bCtx.beginPath();
      bCtx.arc(x, y, 1.5, 0, Math.PI * 2);
      bCtx.fill();
    }
  }

  return {
    map: configureColorTexture(c, anisotropy, 5, 4),
    bumpMap: configureDataTexture(b, anisotropy, 5, 4),
  };
}

/**
 * Generates herringbone / slubbed linen weave textures for the quilted duvet & throw blanket.
 */
export function createHerringboneLinenTextures(
  anisotropy: number,
  baseHex = '#B5AA9A',
  repeatX = 5,
  repeatY = 6,
) {
  const size = 256;
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d')!;

  const b = document.createElement('canvas');
  b.width = size;
  b.height = size;
  const bCtx = b.getContext('2d')!;

  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, size, size);
  bCtx.fillStyle = '#808080';
  bCtx.fillRect(0, 0, size, size);

  const colW = 16;
  for (let x = 0; x < size; x += colW) {
    const flip = (x / colW) % 2 === 0;
    for (let y = -16; y < size + 16; y += 6) {
      ctx.strokeStyle = flip ? 'rgba(255,252,245,0.08)' : 'rgba(30,24,18,0.08)';
      ctx.lineWidth = 2.0;
      ctx.beginPath();
      ctx.moveTo(x, flip ? y : y + 8);
      ctx.lineTo(x + colW, flip ? y + 8 : y);
      ctx.stroke();

      bCtx.strokeStyle = flip ? 'rgba(170,170,170,0.34)' : 'rgba(95,95,95,0.34)';
      bCtx.lineWidth = 2.0;
      bCtx.beginPath();
      bCtx.moveTo(x, flip ? y : y + 8);
      bCtx.lineTo(x + colW, flip ? y + 8 : y);
      bCtx.stroke();
    }
  }

  return {
    map: configureColorTexture(c, anisotropy, repeatX, repeatY),
    bumpMap: configureDataTexture(b, anisotropy, repeatX, repeatY),
  };
}

/**
 * Generates realistic warm light-brown crema & micro-bubbled coffee foam textures
 * (color + bumpMap) with soft roasted espresso ring and zero glossy glare.
 */
export function createCoffeeFoamTextures(anisotropy: number) {
  const size = 512;
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d')!;

  const b = document.createElement('canvas');
  b.width = size;
  b.height = size;
  const bCtx = b.getContext('2d')!;

  const cx = size / 2;
  const cy = size / 2;
  const maxR = size * 0.5;

  // Warm hazelnut / caramel light-brown frothed crema radial base
  const rad = ctx.createRadialGradient(cx - 18, cy - 16, 14, cx, cy, maxR);
  rad.addColorStop(0, '#CCA074');
  rad.addColorStop(0.55, '#BE8B5C');
  rad.addColorStop(0.84, '#9E683B');
  rad.addColorStop(0.95, '#6F4221');
  rad.addColorStop(1, '#583217');
  ctx.fillStyle = rad;
  ctx.fillRect(0, 0, size, size);

  bCtx.fillStyle = '#848484';
  bCtx.fillRect(0, 0, size, size);

  let seed = 88123;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };

  // Gentle organic crema swirl ribbons (warm tan & toasted caramel)
  for (let i = 0; i < 42; i++) {
    const angle = rand() * Math.PI * 2;
    const dist = rand() * maxR * 0.72;
    const sx = cx + Math.cos(angle) * dist;
    const sy = cy + Math.sin(angle) * dist;
    const rx = 18 + rand() * 48;
    const ry = 8 + rand() * 18;
    ctx.save();
    ctx.translate(sx, sy);
    ctx.rotate(angle + 0.8);
    ctx.fillStyle =
      i % 2 === 0
        ? `rgba(222, 186, 146, ${0.14 + rand() * 0.16})`
        : `rgba(130, 80, 42, ${0.12 + rand() * 0.14})`;
    ctx.beginPath();
    ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // Natural micro-foam froth grain across entire surface
  for (let i = 0; i < 850; i++) {
    const r = Math.sqrt(rand()) * maxR * 0.94;
    const theta = rand() * Math.PI * 2;
    const bx = cx + Math.cos(theta) * r;
    const by = cy + Math.sin(theta) * r;
    const bs = 1.6 + rand() * 2.4;
    const isLight = rand() > 0.35;

    ctx.fillStyle = isLight
      ? `rgba(228, 194, 156, ${0.22 + rand() * 0.22})`
      : `rgba(116, 70, 36, ${0.18 + rand() * 0.18})`;
    ctx.fillRect(bx, by, bs, bs);

    const bv = isLight ? 168 : 96;
    bCtx.fillStyle = `rgb(${bv},${bv},${bv})`;
    bCtx.fillRect(bx, by, bs, bs);
  }

  // Distinct clustered coffee foam bubbles with subtle caramel walls & darker pits
  for (let i = 0; i < 190; i++) {
    const clusterBias = rand() > 0.32 ? 0.38 + rand() * 0.52 : rand() * 0.38;
    const r = clusterBias * maxR;
    const theta = rand() * Math.PI * 2;
    const bx = cx + Math.cos(theta) * r;
    const by = cy + Math.sin(theta) * r;
    const radBubble = 2.0 + Math.pow(rand(), 2.1) * 7.5;

    // Warm creamy froth rim around bubble
    ctx.fillStyle = 'rgba(235, 206, 172, 0.56)';
    ctx.beginPath();
    ctx.arc(bx, by, radBubble + 1.0, 0, Math.PI * 2);
    ctx.fill();

    // Recessed warm amber-brown bubble center (matte, not glaring white)
    const pitGrad = ctx.createRadialGradient(
      bx - radBubble * 0.25,
      by - radBubble * 0.25,
      0.2,
      bx,
      by,
      radBubble,
    );
    pitGrad.addColorStop(0, '#9B653A');
    pitGrad.addColorStop(0.7, '#754624');
    pitGrad.addColorStop(1, '#B88456');
    ctx.fillStyle = pitGrad;
    ctx.beginPath();
    ctx.arc(bx, by, radBubble, 0, Math.PI * 2);
    ctx.fill();

    // Tiny soft warm highlight crescent on one rim (muted cream, not bright white)
    ctx.strokeStyle = 'rgba(240, 218, 190, 0.45)';
    ctx.lineWidth = 1.0;
    ctx.beginPath();
    ctx.arc(bx, by, radBubble * 0.85, Math.PI * 1.1, Math.PI * 1.75);
    ctx.stroke();

    // Matching tactile crater in bump map
    bCtx.fillStyle = '#E8E8E8';
    bCtx.beginPath();
    bCtx.arc(bx, by, radBubble + 1.1, 0, Math.PI * 2);
    bCtx.fill();
    bCtx.fillStyle = '#3A3A3A';
    bCtx.beginPath();
    bCtx.arc(bx, by, radBubble * 0.85, 0, Math.PI * 2);
    bCtx.fill();
  }

  return {
    map: configureColorTexture(c, anisotropy, 1, 1),
    bumpMap: configureDataTexture(b, anisotropy, 1, 1),
  };
}

function drawBookBadge(
  ctx: CanvasRenderingContext2D,
  kind: ShelfBookItem['badgeKind'],
  cx: number,
  cy: number,
  radius: number,
  color: string,
  accent: string,
) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineWidth = Math.max(2, radius * 0.14);

  switch (kind) {
    case 'eye': {
      ctx.beginPath();
      ctx.moveTo(-radius, 0);
      ctx.quadraticCurveTo(0, -radius * 0.72, radius, 0);
      ctx.quadraticCurveTo(0, radius * 0.72, -radius, 0);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(0, 0, radius * 0.3, 0, Math.PI * 2);
      ctx.fill();
      break;
    }
    case 'orbit': {
      ctx.beginPath();
      ctx.arc(0, 0, radius * 0.24, 0, Math.PI * 2);
      ctx.fill();
      [-0.52, 0.52].forEach((rot) => {
        ctx.save();
        ctx.rotate(rot);
        ctx.beginPath();
        ctx.ellipse(0, 0, radius, radius * 0.38, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      });
      break;
    }
    case 'comic': {
      ctx.fillStyle = accent;
      ctx.beginPath();
      const spikes = 10;
      for (let i = 0; i < spikes * 2; i++) {
        const ang = (i * Math.PI) / spikes;
        const r = i % 2 === 0 ? radius : radius * 0.56;
        const x = Math.cos(ang) * r;
        const y = Math.sin(ang) * r;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = color;
      ctx.stroke();
      break;
    }
    case 'grid': {
      const s = radius * 0.82;
      ctx.strokeRect(-s, -s, s * 2, s * 2);
      ctx.beginPath();
      ctx.moveTo(-s, 0);
      ctx.lineTo(s, 0);
      ctx.moveTo(0, -s);
      ctx.lineTo(0, s);
      ctx.stroke();
      break;
    }
    case 'leaf': {
      ctx.beginPath();
      ctx.moveTo(0, -radius);
      ctx.quadraticCurveTo(radius * 0.9, -radius * 0.1, 0, radius);
      ctx.quadraticCurveTo(-radius * 0.9, -radius * 0.1, 0, -radius);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(0, -radius * 0.7);
      ctx.lineTo(0, radius * 0.95);
      ctx.stroke();
      break;
    }
    case 'bolt': {
      ctx.fillStyle = accent;
      ctx.beginPath();
      ctx.moveTo(radius * 0.2, -radius);
      ctx.lineTo(-radius * 0.45, radius * 0.08);
      ctx.lineTo(radius * 0.04, radius * 0.08);
      ctx.lineTo(-radius * 0.22, radius);
      ctx.lineTo(radius * 0.5, -radius * 0.12);
      ctx.lineTo(0, -radius * 0.12);
      ctx.closePath();
      ctx.fill();
      break;
    }
    case 'waves': {
      for (let w = -1; w <= 1; w++) {
        const yOff = w * radius * 0.42;
        ctx.beginPath();
        ctx.moveTo(-radius * 0.85, yOff);
        ctx.bezierCurveTo(-radius * 0.3, yOff - radius * 0.25, radius * 0.3, yOff + radius * 0.25, radius * 0.85, yOff);
        ctx.stroke();
      }
      break;
    }
    case 'prism': {
      ctx.beginPath();
      ctx.moveTo(0, -radius * 0.92);
      ctx.lineTo(radius * 0.88, radius * 0.72);
      ctx.lineTo(-radius * 0.88, radius * 0.72);
      ctx.closePath();
      ctx.stroke();
      ctx.fillStyle = accent;
      ctx.beginPath();
      ctx.arc(0, radius * 0.18, radius * 0.26, 0, Math.PI * 2);
      ctx.fill();
      break;
    }
  }
  ctx.restore();
}

/**
 * Generates expressive illustrative spine, full front cover, and warm paper edge
 * textures for each curated book on the wall shelf.
 */
export function createBookSpineAndCoverTextures(
  book: ShelfBookItem,
  anisotropy: number,
  onLoaded?: () => void,
) {
  // 1) Spine Texture (256 x 1024)
  const sw = 256;
  const sh = 1024;
  const sc = document.createElement('canvas');
  sc.width = sw;
  sc.height = sh;
  const sctx = sc.getContext('2d')!;

  // 2) Full Original Front Cover Texture (512 x 768)
  const cw = 512;
  const ch = 768;
  const cc = document.createElement('canvas');
  cc.width = cw;
  cc.height = ch;
  const cctx = cc.getContext('2d')!;

  let loadedImg: HTMLImageElement | null = null;

  const drawAll = () => {
    // --- SPINE ---
    const sGrad = sctx.createLinearGradient(0, 0, sw, 0);
    sGrad.addColorStop(0, 'rgba(0,0,0,0.18)');
    sGrad.addColorStop(0.16, 'rgba(255,255,255,0.06)');
    sGrad.addColorStop(0.84, 'rgba(255,255,255,0.0)');
    sGrad.addColorStop(1, 'rgba(0,0,0,0.20)');
    sctx.fillStyle = book.spineBg;
    sctx.fillRect(0, 0, sw, sh);
    sctx.fillStyle = sGrad;
    sctx.fillRect(0, 0, sw, sh);

    // Subtle hinge crease lines
    sctx.fillStyle = 'rgba(0,0,0,0.16)';
    sctx.fillRect(14, 0, 3, sh);
    sctx.fillRect(sw - 17, 0, 3, sh);

    if (book.spineStyle === 'bordered') {
      sctx.strokeStyle = book.accent;
      sctx.lineWidth = 7;
      sctx.strokeRect(20, 22, sw - 40, sh - 44);
    } else if (book.spineStyle === 'band') {
      sctx.fillStyle = book.accent;
      sctx.fillRect(28, 175, sw - 56, 635);
    } else if (book.spineStyle === 'boxed') {
      sctx.fillStyle = book.accent;
      sctx.beginPath();
      sctx.roundRect(34, 240, sw - 68, 575, 22);
      sctx.fill();
    }

    // Author header at top of spine
    sctx.fillStyle = book.ink;
    sctx.textAlign = 'center';
    sctx.textBaseline = 'middle';
    const authorLines = book.author.split(' ');
    sctx.font = '700 24px "Playfair Display", Georgia, serif';
    if (authorLines.length >= 2) {
      sctx.fillText(authorLines.slice(0, Math.ceil(authorLines.length / 2)).join(' '), sw / 2, 74, sw - 48);
      sctx.fillText(authorLines.slice(Math.ceil(authorLines.length / 2)).join(' '), sw / 2, 106, sw - 48);
    } else {
      sctx.fillText(book.author, sw / 2, 90, sw - 48);
    }

    // Vertical main spine title
    sctx.save();
    sctx.translate(sw / 2, 505);
    sctx.rotate(Math.PI / 2);
    sctx.fillStyle = book.spineStyle === 'band' ? '#111827' : book.ink;
    sctx.font =
      book.genre === 'Manga' || book.genre === 'Self-Help'
        ? '800 48px "Plus Jakarta Sans", system-ui, sans-serif'
        : '700 44px "Playfair Display", Georgia, serif';
    sctx.textAlign = 'center';
    sctx.textBaseline = 'middle';
    sctx.fillText(book.title, 0, 0, 585);
    sctx.restore();

    // Small genre tag + bottom emblem
    sctx.fillStyle = book.ink;
    sctx.font = '700 18px "JetBrains Mono", monospace';
    sctx.fillText(book.genre.toUpperCase(), sw / 2, 855, sw - 46);

    drawBookBadge(
      sctx,
      book.badgeKind,
      sw / 2,
      934,
      32,
      book.ink,
      book.accent,
    );

    // --- FRONT COVER ---
    cctx.fillStyle = book.coverBg;
    cctx.fillRect(0, 0, cw, ch);

    if (loadedImg && loadedImg.naturalWidth > 0 && loadedImg.naturalHeight > 0) {
      // Aspect-cover draw so original cover fills edge-to-edge cleanly without stretching
      const iw = loadedImg.naturalWidth;
      const ih = loadedImg.naturalHeight;
      const scale = Math.max(cw / iw, ch / ih);
      const dw = iw * scale;
      const dh = ih * scale;
      const dx = (cw - dw) / 2;
      const dy = (ch - dh) / 2;
      cctx.drawImage(loadedImg, dx, dy, dw, dh);
    } else {
      // Crisp fallback cover while image loads
      cctx.strokeStyle = book.accent;
      cctx.lineWidth = 6;
      cctx.strokeRect(30, 30, cw - 60, ch - 60);

      const words = book.title.split(' ');
      const line1 = words.length > 1 ? words.slice(0, Math.ceil(words.length / 2)).join(' ') : book.title;
      const line2 = words.length > 1 ? words.slice(Math.ceil(words.length / 2)).join(' ') : '';

      cctx.fillStyle = book.ink;
      cctx.textAlign = 'left';
      cctx.textBaseline = 'top';
      cctx.font = '800 50px "Plus Jakarta Sans", system-ui, sans-serif';
      cctx.fillText(line1, 48, 120, cw - 96);
      if (line2) {
        cctx.fillText(line2, 48, 180, cw - 96);
      }

      cctx.font = '600 24px "Plus Jakarta Sans", system-ui, sans-serif';
      cctx.fillText(book.subtitle, 48, line2 ? 252 : 194, cw - 96);

      cctx.fillStyle = book.ink;
      cctx.fillRect(46, ch - 112, cw - 92, 56);
      cctx.fillStyle = book.coverBg;
      cctx.font = '700 24px "Plus Jakarta Sans", system-ui, sans-serif';
      cctx.textAlign = 'left';
      cctx.textBaseline = 'middle';
      cctx.fillText(book.author.toUpperCase(), 66, ch - 84, cw - 130);
    }

    // Subtle physical hardcover spine hinge groove along left edge
    const crease = cctx.createLinearGradient(0, 0, 22, 0);
    crease.addColorStop(0, 'rgba(0,0,0,0.28)');
    crease.addColorStop(0.45, 'rgba(255,255,255,0.10)');
    crease.addColorStop(1, 'rgba(0,0,0,0)');
    cctx.fillStyle = crease;
    cctx.fillRect(0, 0, 22, ch);
  };

  drawAll();
  const spineTex = configureColorTexture(sc, anisotropy, 1, 1);
  const coverTex = configureColorTexture(cc, anisotropy, 1, 1);

  if (
    typeof document !== 'undefined' &&
    'fonts' in document &&
    document.fonts.status !== 'loaded'
  ) {
    document.fonts.ready.then(() => {
      drawAll();
      spineTex.needsUpdate = true;
      coverTex.needsUpdate = true;
    });
  }

  if (typeof Image !== 'undefined' && book.coverImageUrl) {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      loadedImg = img;
      drawAll();
      coverTex.needsUpdate = true;
      onLoaded?.();
    };
    img.src = book.coverImageUrl;
  }

  // 3) Warm Cream Stacked Paper Edges Texture (256 x 256)
  const pc = document.createElement('canvas');
  pc.width = 256;
  pc.height = 256;
  const pctx = pc.getContext('2d')!;
  pctx.fillStyle = '#EFE9DA';
  pctx.fillRect(0, 0, 256, 256);
  for (let y = 0; y < 256; y += 4) {
    pctx.fillStyle = y % 8 === 0 ? 'rgba(130, 114, 92, 0.14)' : 'rgba(255, 255, 255, 0.25)';
    pctx.fillRect(0, y, 256, 1.5);
  }
  const pagesTex = configureColorTexture(pc, anisotropy, 1, 1);

  return { spineTex, coverTex, pagesTex };
}


