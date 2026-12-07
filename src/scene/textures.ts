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
  const w = 1024;
  const h = 512;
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
    for (let i = 0; i < 74; i++) {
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
  for (let i = 0; i < 4200; i++) {
    const x = Math.random() * w;
    const y = Math.random() * h;
    const len = 2 + Math.random() * 3.6;
    const angle = Math.random() * Math.PI;
    ctx.strokeStyle =
      Math.random() > 0.5
        ? 'rgba(233, 217, 191, 0.035)'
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
    const steps = 110;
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

  for (let i = 0; i < 2400; i++) {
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

export function createMonitorScreenTexture(
  anisotropy: number,
  isDark: boolean,
): THREE.CanvasTexture {
  const w = 1440;
  const h = 640;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;

  const bg = isDark ? '#0D1117' : '#F8FAFC';
  const panel = isDark ? '#161B22' : '#FFFFFF';
  const border = isDark ? '#262D38' : '#E2E8F0';
  const textMain = isDark ? '#E6EDF3' : '#0F172A';
  const textMuted = isDark ? '#8B949E' : '#64748B';
  const accentBlue = isDark ? '#58A6FF' : '#2563EB';
  const accentAmber = isDark ? '#F59E0B' : '#D97706';
  const accentGreen = isDark ? '#3FB950' : '#059669';

  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  // Top bar
  ctx.fillStyle = panel;
  ctx.fillRect(0, 0, w, 46);
  ctx.strokeStyle = border;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(0, 46);
  ctx.lineTo(w, 46);
  ctx.stroke();

  // Window controls
  ['#EF4444', '#F59E0B', '#10B981'].forEach((col, i) => {
    ctx.fillStyle = col;
    ctx.beginPath();
    ctx.arc(28 + i * 20, 23, 5.5, 0, Math.PI * 2);
    ctx.fill();
  });

  ctx.fillStyle = textMuted;
  ctx.font = '500 16px "JetBrains Mono", monospace';
  ctx.fillText('workspace / multi-agent-orchestrator.ts', 110, 28);

  // Left sidebar (Explorer)
  ctx.fillStyle = panel;
  ctx.fillRect(0, 46, 260, h - 46);
  ctx.strokeStyle = border;
  ctx.beginPath();
  ctx.moveTo(260, 46);
  ctx.lineTo(260, h);
  ctx.stroke();

  const files = [
    'src/agents/planner.ts',
    'src/agents/executor.ts',
    'src/retrieval/faissIndex.ts',
    'src/pipelines/resumeAts.ts',
    'src/api/fastapiRouter.py',
    'src/ui/telemetryGraph.tsx',
  ];
  ctx.font = '500 15px "JetBrains Mono", monospace';
  files.forEach((f, idx) => {
    const y = 94 + idx * 38;
    if (idx === 0) {
      ctx.fillStyle = isDark ? 'rgba(88,166,255,0.12)' : 'rgba(37,99,235,0.08)';
      ctx.fillRect(14, y - 22, 232, 32);
      ctx.fillStyle = accentBlue;
    } else {
      ctx.fillStyle = textMuted;
    }
    ctx.fillText(f, 26, y);
  });

  // Center Code Pane
  const codeLines = [
    { num: '01', text: 'import { StateGraph, END } from "@langchain/langgraph";', col: accentBlue },
    { num: '02', text: 'import { querySemanticIndex } from "../retrieval/faissIndex";', col: accentBlue },
    { num: '03', text: '', col: textMain },
    { num: '04', text: 'export async function routeCustomerQuery(query: string) {', col: textMain },
    { num: '05', text: '  const context = await querySemanticIndex(query, { topK: 5 });', col: textMain },
    { num: '06', text: '  const plan = await plannerAgent.decompose({ query, context });', col: accentAmber },
    { num: '07', text: '  const result = await executorPool.runParallel(plan.steps);', col: accentGreen },
    { num: '08', text: '  return verifyGroundedResponse(result, context.citations);', col: textMain },
    { num: '09', text: '}', col: textMain },
    { num: '10', text: '', col: textMain },
    { num: '11', text: 'const pipeline = new StateGraph({ channels: AgentChannels })', col: textMain },
    { num: '12', text: '  .addNode("retrieve", semanticRetriever)', col: accentBlue },
    { num: '13', text: '  .addNode("reason", plannerAgent)', col: accentAmber },
    { num: '14', text: '  .addNode("synthesize", responseBuilder)', col: accentGreen },
    { num: '15', text: '  .addEdge("retrieve", "reason");', col: textMuted },
  ];

  ctx.font = '400 16px "JetBrains Mono", monospace';
  codeLines.forEach((line, idx) => {
    const y = 98 + idx * 33;
    ctx.fillStyle = textMuted;
    ctx.fillText(line.num, 290, y);
    ctx.fillStyle = line.col;
    ctx.fillText(line.text, 336, y);
  });

  // Right Architecture Diagram Panel
  ctx.fillStyle = panel;
  ctx.fillRect(980, 46, w - 980, h - 46);
  ctx.strokeStyle = border;
  ctx.beginPath();
  ctx.moveTo(980, 46);
  ctx.lineTo(980, h);
  ctx.stroke();

  ctx.fillStyle = textMain;
  ctx.font = '600 18px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('Agent Execution Graph', 1016, 94);

  const nodes = [
    { x: 1120, y: 155, label: 'Query Ingress', color: accentBlue },
    { x: 1035, y: 295, label: 'FAISS Retrieval', color: accentGreen },
    { x: 1225, y: 295, label: 'Planner Agent', color: accentAmber },
    { x: 1120, y: 445, label: 'Grounded Synthesis', color: accentBlue },
  ];

  // Edges
  ctx.strokeStyle = border;
  ctx.lineWidth = 2.5;
  const drawEdge = (a: typeof nodes[0], b: typeof nodes[0]) => {
    ctx.beginPath();
    ctx.moveTo(a.x + 85, a.y + 26);
    ctx.lineTo(b.x + 85, b.y + 26);
    ctx.stroke();
  };
  drawEdge(nodes[0], nodes[1]);
  drawEdge(nodes[0], nodes[2]);
  drawEdge(nodes[1], nodes[3]);
  drawEdge(nodes[2], nodes[3]);

  nodes.forEach((n) => {
    ctx.fillStyle = bg;
    ctx.strokeStyle = n.color;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(n.x, n.y, 170, 52, 10);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = textMain;
    ctx.font = '600 15px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(n.label, n.x + 18, n.y + 32);
  });

  return configureColorTexture(canvas, anisotropy, 1, 1);
}

/**
 * Draws the open physical notebook double-page spread with natural handwritten ink skills.
 */
export function drawNotebookSpreadCanvas(
  canvas: HTMLCanvasElement,
  highlightPage: 'all' | 'left' | 'right' = 'all',
) {
  const w = canvas.width;
  const h = canvas.height;
  const ctx = canvas.getContext('2d')!;

  // Warm ivory cotton paper (#E5D3B6) calibrated so handwriting reads crisply under studio lighting
  ctx.fillStyle = '#E5D3B6';
  ctx.fillRect(0, 0, w, h);

  // Subtle paper fibers
  for (let i = 0; i < 4000; i++) {
    const x = Math.random() * w;
    const y = Math.random() * h;
    ctx.fillStyle = Math.random() > 0.5 ? 'rgba(140,120,94,0.14)' : 'rgba(255,255,255,0.22)';
    ctx.fillRect(x, y, 2, 1);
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
}

export function createNotebookPagesTexture(anisotropy: number) {
  const canvas = document.createElement('canvas');
  canvas.width = 2048;
  canvas.height = 1440;
  drawNotebookSpreadCanvas(canvas, 'all');
  const tex = configureColorTexture(canvas, anisotropy, 1, 1);

  const refresh = (highlight: 'all' | 'left' | 'right' = 'all') => {
    drawNotebookSpreadCanvas(canvas, highlight);
    tex.needsUpdate = true;
  };

  if (typeof document !== 'undefined' && 'fonts' in document) {
    document.fonts.ready.then(() => {
      refresh('all');
    });
  }

  return { texture: tex, refresh };
}

export function drawStickyNoteCanvas(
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

  if (typeof document !== 'undefined' && 'fonts' in document) {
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

  for (let i = 0; i < 3600; i++) {
    const x = Math.random() * size;
    const y = Math.random() * size;
    const r = 1 + Math.random() * 2.5;
    const alpha = 0.014 + Math.random() * 0.02;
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
 * Generates veined tropical botanical leaf texture for a realistic indoor studio plant.
 */
export function createPlantLeafTexture(anisotropy: number): THREE.CanvasTexture {
  const w = 256;
  const h = 512;
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d')!;

  const baseGrad = ctx.createLinearGradient(0, 0, 0, h);
  baseGrad.addColorStop(0, '#276738');
  baseGrad.addColorStop(0.55, '#347E47');
  baseGrad.addColorStop(1, '#4C9B5C');
  ctx.fillStyle = baseGrad;
  ctx.fillRect(0, 0, w, h);

  // Subtle leaf blade brightness gradient toward edges
  const edgeGrad = ctx.createLinearGradient(0, 0, w, 0);
  edgeGrad.addColorStop(0, 'rgba(18, 52, 28, 0.25)');
  edgeGrad.addColorStop(0.5, 'rgba(130, 200, 120, 0.14)');
  edgeGrad.addColorStop(1, 'rgba(18, 52, 28, 0.25)');
  ctx.fillStyle = edgeGrad;
  ctx.fillRect(0, 0, w, h);

  // Central midrib vein
  ctx.strokeStyle = 'rgba(186, 224, 152, 0.72)';
  ctx.lineWidth = 6;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(w / 2, h - 10);
  ctx.lineTo(w / 2, 22);
  ctx.stroke();

  // Paired lateral veins
  ctx.strokeStyle = 'rgba(176, 218, 144, 0.44)';
  ctx.lineWidth = 2.6;
  for (let y = 74; y < h - 46; y += 34) {
    const spread = Math.sin((y / h) * Math.PI) * 102;
    ctx.beginPath();
    ctx.moveTo(w / 2, y);
    ctx.quadraticCurveTo(w / 2 - spread * 0.55, y - 14, w / 2 - spread, y - 34);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(w / 2, y);
    ctx.quadraticCurveTo(w / 2 + spread * 0.55, y - 14, w / 2 + spread, y - 34);
    ctx.stroke();
  }

  return configureColorTexture(c, anisotropy, 1, 1);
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
  if (typeof document !== 'undefined' && 'fonts' in document) {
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
 * Generates a subtle ruled-paper texture for discarded notebook scraps inside the recycle bin.
 */
export function createPaperScrapTexture(anisotropy: number): THREE.CanvasTexture {
  const size = 256;
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#F5F0E5';
  ctx.fillRect(0, 0, size, size);
  ctx.strokeStyle = 'rgba(59, 130, 246, 0.25)';
  ctx.lineWidth = 1.5;
  for (let y = 24; y < size; y += 22) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(size, y);
    ctx.stroke();
  }
  ctx.strokeStyle = 'rgba(220, 38, 38, 0.28)';
  ctx.beginPath();
  ctx.moveTo(34, 0);
  ctx.lineTo(34, size);
  ctx.stroke();
  return configureColorTexture(c, anisotropy, 1, 1);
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

  for (let i = 0; i < 4200; i++) {
    const x = Math.random() * size;
    const y = Math.random() * size;
    const r = 0.8 + Math.random() * 2.2;
    const roll = Math.random();
    if (roll < 0.35) {
      ctx.fillStyle = '#1E2226';
    } else if (roll < 0.72) {
      ctx.fillStyle = '#5B626A';
    } else {
      ctx.fillStyle = '#8D959D';
    }
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();

    const bs = Math.round(70 + Math.random() * 140);
    bCtx.fillStyle = `rgb(${bs}, ${bs}, ${bs})`;
    bCtx.beginPath();
    bCtx.arc(x, y, r, 0, Math.PI * 2);
    bCtx.fill();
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
 * Generates rich vertical walnut grain texture for studio wood accents.
 */
export function createWalnutSlatTexture(anisotropy: number): THREE.CanvasTexture {
  const w = 128;
  const h = 512;
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d')!;

  ctx.fillStyle = '#6E482C';
  ctx.fillRect(0, 0, w, h);

  for (let i = 0; i < 42; i++) {
    const x = Math.random() * w;
    ctx.strokeStyle =
      Math.random() > 0.45 ? 'rgba(155, 112, 76, 0.22)' : 'rgba(42, 24, 12, 0.25)';
    ctx.lineWidth = 1 + Math.random() * 1.6;
    ctx.beginPath();
    ctx.moveTo(x, 0);
    const drift = (Math.random() - 0.5) * 8;
    ctx.quadraticCurveTo(x + drift, h * 0.5, x + drift * 0.4, h);
    ctx.stroke();
  }

  return configureColorTexture(c, anisotropy, 1, 1);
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
  if (typeof document !== 'undefined' && 'fonts' in document) {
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
  if (typeof document !== 'undefined' && 'fonts' in document) {
    document.fonts.ready.then(() => {
      draw();
      tex.needsUpdate = true;
    });
  }
  return tex;
}

/**
 * Generates high-detail Iron-Spider / Advanced Suit Spider-Man textures:
 * - crimsonWebMap & crimsonBumpMap: sculpted deep crimson carbon-hex weave with embossed web-lines
 * - blueWeaveMap: rich cobalt-navy tactical suit texture
 * - plinthMap: detailed cracked stone & web circular collector pedestal base
 */
export function createSpiderManSuitTextures(anisotropy: number) {
  const size = 512;

  // 1. Crimson webbed suit + subtle raised web bump map
  const redC = document.createElement('canvas');
  redC.width = size;
  redC.height = size;
  const rCtx = redC.getContext('2d')!;

  const redB = document.createElement('canvas');
  redB.width = size;
  redB.height = size;
  const rbCtx = redB.getContext('2d')!;

  const redGrad = rCtx.createLinearGradient(0, 0, 0, size);
  redGrad.addColorStop(0, '#C91D24');
  redGrad.addColorStop(0.5, '#AF161E');
  redGrad.addColorStop(1, '#841016');
  rCtx.fillStyle = redGrad;
  rCtx.fillRect(0, 0, size, size);

  rbCtx.fillStyle = '#909090';
  rbCtx.fillRect(0, 0, size, size);

  // Fine athletic carbon-honeycomb micro-weave
  for (let y = 0; y < size; y += 6) {
    for (let x = 0; x < size; x += 6) {
      if (((x + y) / 6) % 2 === 0) {
        rCtx.fillStyle = 'rgba(28, 4, 6, 0.14)';
        rCtx.fillRect(x, y, 3, 3);
        rbCtx.fillStyle = '#B8B8B8';
        rbCtx.fillRect(x, y, 3, 3);
      }
    }
  }

  // Crisp dark charcoal-black web-lines with subtle recessed bump groove
  const drawWebs = (ctx: CanvasRenderingContext2D, stroke: string, lineWidth: number) => {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = lineWidth;
    const cx = size * 0.5;
    const cy = size * 0.44;
    const spokes = 16;
    for (let i = 0; i < spokes; i++) {
      const ang = (i / spokes) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(cx + Math.cos(ang) * size * 0.9, cy + Math.sin(ang) * size * 0.9);
      ctx.stroke();
    }
    for (let ring = 34; ring < size * 0.85; ring += 34) {
      ctx.beginPath();
      for (let i = 0; i <= spokes; i++) {
        const a0 = ((i % spokes) / spokes) * Math.PI * 2;
        const a1 = (((i + 1) % spokes) / spokes) * Math.PI * 2;
        const aMid = a0 + (Math.PI * 2) / (spokes * 2);
        const p0x = cx + Math.cos(a0) * ring;
        const p0y = cy + Math.sin(a0) * ring;
        const p1x = cx + Math.cos(a1) * ring;
        const p1y = cy + Math.sin(a1) * ring;
        const ctrlX = cx + Math.cos(aMid) * (ring * 0.85);
        const ctrlY = cy + Math.sin(aMid) * (ring * 0.85);
        if (i === 0) ctx.moveTo(p0x, p0y);
        ctx.quadraticCurveTo(ctrlX, ctrlY, p1x, p1y);
      }
      ctx.stroke();
    }
  };

  drawWebs(rCtx, 'rgba(18, 5, 7, 0.82)', 2.4);
  drawWebs(rbCtx, '#2C2C2C', 2.8);

  // 2. Cobalt Blue Tactical Weave Texture
  const blueC = document.createElement('canvas');
  blueC.width = 256;
  blueC.height = 256;
  const bCtx = blueC.getContext('2d')!;
  const blueGrad = bCtx.createLinearGradient(0, 0, 0, 256);
  blueGrad.addColorStop(0, '#1D4ED8');
  blueGrad.addColorStop(0.5, '#1842B6');
  blueGrad.addColorStop(1, '#152C7A');
  bCtx.fillStyle = blueGrad;
  bCtx.fillRect(0, 0, 256, 256);

  bCtx.fillStyle = 'rgba(8, 18, 46, 0.20)';
  for (let y = 0; y < 256; y += 5) {
    for (let x = 0; x < 256; x += 5) {
      if (((x + y) / 5) % 2 === 0) {
        bCtx.fillRect(x, y, 2.5, 2.5);
      }
    }
  }
  bCtx.strokeStyle = 'rgba(147, 197, 253, 0.14)';
  bCtx.lineWidth = 1.6;
  for (let y = 24; y < 256; y += 48) {
    bCtx.beginPath();
    bCtx.moveTo(0, y);
    bCtx.lineTo(256, y);
    bCtx.stroke();
  }

  // 3. Detailed Carved Stone & Web Collector Plinth Texture
  const plinthC = document.createElement('canvas');
  plinthC.width = 512;
  plinthC.height = 512;
  const pCtx = plinthC.getContext('2d')!;
  const stoneGrad = pCtx.createRadialGradient(256, 256, 18, 256, 256, 256);
  stoneGrad.addColorStop(0, '#747E8B');
  stoneGrad.addColorStop(0.7, '#525C6A');
  stoneGrad.addColorStop(1, '#333C49');
  pCtx.fillStyle = stoneGrad;
  pCtx.fillRect(0, 0, 512, 512);

  for (let i = 0; i < 2400; i++) {
    const sx = Math.random() * 512;
    const sy = Math.random() * 512;
    pCtx.fillStyle = Math.random() > 0.45 ? 'rgba(255,255,255,0.07)' : 'rgba(15,23,42,0.16)';
    pCtx.fillRect(sx, sy, 2, 2);
  }

  pCtx.strokeStyle = 'rgba(186, 198, 214, 0.45)';
  pCtx.lineWidth = 2.2;
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    pCtx.beginPath();
    pCtx.moveTo(256, 256);
    pCtx.lineTo(256 + Math.cos(a) * 242, 256 + Math.sin(a) * 242);
    pCtx.stroke();
  }
  [64, 120, 178, 232].forEach((r) => {
    pCtx.beginPath();
    pCtx.arc(256, 256, r, 0, Math.PI * 2);
    pCtx.stroke();
  });

  return {
    crimsonWebMap: configureColorTexture(redC, anisotropy, 1, 1),
    crimsonBumpMap: configureDataTexture(redB, anisotropy, 1, 1),
    blueWeaveMap: configureColorTexture(blueC, anisotropy, 2, 2),
    plinthMap: configureColorTexture(plinthC, anisotropy, 1, 1),
  };
}

/**
 * Generates the desk photo frame artwork texture with minimal clean white padding
 * inside the black border frame.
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

  // Minimal slim white mat padding inside the black frame
  const pad = 12;
  const innerW = w - pad * 2;
  const innerH = h - pad * 2;

  const drawMatBorder = () => {
    ctx.strokeStyle = 'rgba(24, 24, 28, 0.24)';
    ctx.lineWidth = 2;
    ctx.strokeRect(pad - 1, pad - 1, innerW + 2, innerH + 2);
  };

  const drawFallback = () => {
    ctx.fillStyle = '#F7F5F0';
    ctx.fillRect(0, 0, w, h);

    // Rich warm sunset / mountain photography aesthetic filling frame cleanly
    const artGrad = ctx.createLinearGradient(pad, pad, pad, pad + innerH);
    artGrad.addColorStop(0, '#1B2838');
    artGrad.addColorStop(0.55, '#4A3F55');
    artGrad.addColorStop(0.84, '#C97B4B');
    artGrad.addColorStop(1, '#2B2129');
    ctx.fillStyle = artGrad;
    ctx.fillRect(pad, pad, innerW, innerH);

    ctx.fillStyle = 'rgba(253, 224, 172, 0.90)';
    ctx.beginPath();
    ctx.arc(w * 0.5, pad + innerH * 0.42, 74, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = 'rgba(30, 34, 48, 0.62)';
    ctx.beginPath();
    ctx.moveTo(pad, pad + innerH * 0.72);
    ctx.quadraticCurveTo(w * 0.36, pad + innerH * 0.58, w * 0.62, pad + innerH * 0.68);
    ctx.quadraticCurveTo(w * 0.82, pad + innerH * 0.74, pad + innerW, pad + innerH * 0.64);
    ctx.lineTo(pad + innerW, pad + innerH);
    ctx.lineTo(pad, pad + innerH);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#14171F';
    ctx.beginPath();
    ctx.moveTo(pad, pad + innerH * 0.82);
    ctx.quadraticCurveTo(w * 0.45, pad + innerH * 0.74, pad + innerW, pad + innerH * 0.80);
    ctx.lineTo(pad + innerW, pad + innerH);
    ctx.lineTo(pad, pad + innerH);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = 'rgba(248, 242, 232, 0.94)';
    ctx.textAlign = 'center';
    ctx.font = '700 30px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.fillText('PRANAY SAKETH', w / 2, pad + innerH - 58);

    ctx.fillStyle = 'rgba(248, 242, 232, 0.75)';
    ctx.font = '500 17px "JetBrains Mono", monospace';
    ctx.fillText(PORTFOLIO_DATA.photoFrame.subtitle, w / 2, pad + innerH - 26);

    drawMatBorder();
  };

  drawFallback();
  const tex = configureColorTexture(c, anisotropy, 1, 1);

  const src = PORTFOLIO_DATA.photoFrame.imageUrl;
  if (typeof Image !== 'undefined' && src) {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      ctx.fillStyle = '#F7F5F0';
      ctx.fillRect(0, 0, w, h);

      const imgAspect = img.width / Math.max(1, img.height);
      const boxAspect = innerW / innerH;
      let sx = 0;
      let sy = 0;
      let sw = img.width;
      let sh = img.height;
      if (imgAspect > boxAspect) {
        sw = img.height * boxAspect;
        sx = (img.width - sw) / 2;
      } else {
        sh = img.width / boxAspect;
        sy = (img.height - sh) / 2;
      }

      ctx.save();
      ctx.beginPath();
      ctx.rect(pad, pad, innerW, innerH);
      ctx.clip();
      ctx.drawImage(img, sx, sy, sw, sh, pad, pad, innerW, innerH);
      ctx.restore();

      drawMatBorder();
      tex.needsUpdate = true;
      onLoaded?.();
    };
    img.src = src;
  }

  return tex;
}

/**
 * Generates realistically artistic cotton-rag wall poster prints matching the
 * warm painterly gallery aesthetic (botanical gouache, William Morris tapestry,
 * ceramic stoneware still-life, archival serif print, and bold studio collage)
 * with subtle paper fibers, optional imageUrl override, and discreet heart counter.
 */
export function createWallPosterTexture(
  poster: WallPosterItem,
  initialLikes: number,
  initialLiked: boolean,
  anisotropy: number,
  onLoaded?: () => void,
) {
  const isLandscape = poster.orientation === 'landscape';
  const w = isLandscape ? 768 : 600;
  const h = isLandscape ? 604 : 856;
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d')!;

  let loadedImg: HTMLImageElement | null = null;
  let currentLikes = initialLikes;
  let currentLiked = initialLiked;

  const drawCottonPaperTexture = (seedBase: number, strength = 1) => {
    let s = seedBase;
    const rand = () => {
      s = (s * 16807) % 2147483647;
      return (s - 1) / 2147483646;
    };

    // Fine organic rag paper grain & short pulp fibers
    for (let i = 0; i < 2400; i++) {
      const px = rand() * w;
      const py = rand() * h;
      ctx.fillStyle =
        rand() > 0.5
          ? `rgba(255, 252, 245, ${0.18 * strength})`
          : `rgba(88, 72, 54, ${0.06 * strength})`;
      ctx.fillRect(px, py, 2 + rand() * 1.5, 2);
    }
    ctx.lineWidth = 1;
    for (let i = 0; i < 180; i++) {
      const fx = rand() * w;
      const fy = rand() * h;
      const ang = rand() * Math.PI * 2;
      ctx.strokeStyle = `rgba(110, 90, 68, ${0.06 * strength})`;
      ctx.beginPath();
      ctx.moveTo(fx, fy);
      ctx.lineTo(fx + Math.cos(ang) * 9, fy + Math.sin(ang) * 9);
      ctx.stroke();
    }

    // Subtle soft paper edge vignette + crisp fine paper perimeter hairline
    const vig = ctx.createRadialGradient(w * 0.5, h * 0.5, w * 0.25, w * 0.5, h * 0.5, Math.max(w, h) * 0.72);
    vig.addColorStop(0, 'rgba(0,0,0,0)');
    vig.addColorStop(1, 'rgba(54, 42, 28, 0.14)');
    ctx.fillStyle = vig;
    ctx.fillRect(0, 0, w, h);

    ctx.strokeStyle = 'rgba(82, 68, 52, 0.26)';
    ctx.lineWidth = 3;
    ctx.strokeRect(1.5, 1.5, w - 3, h - 3);
  };

  const drawWatercolorWash = (cx: number, cy: number, rx: number, ry: number, color: string, alpha: number) => {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(1, ry / Math.max(1, rx));
    const g = ctx.createRadialGradient(0, 0, rx * 0.1, 0, 0, rx);
    g.addColorStop(0, color);
    g.addColorStop(0.7, color);
    g.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.globalAlpha = alpha;
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(0, 0, rx, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  };

  const drawHeartIcon = (cx: number, cy: number, size: number, filled: boolean, color: string) => {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.beginPath();
    const topCurveHeight = size * 0.3;
    ctx.moveTo(0, topCurveHeight);
    ctx.bezierCurveTo(0, 0, -size / 2, 0, -size / 2, topCurveHeight);
    ctx.bezierCurveTo(-size / 2, (size + topCurveHeight) / 2, 0, (size + topCurveHeight) / 1.15, 0, size);
    ctx.bezierCurveTo(0, (size + topCurveHeight) / 1.15, size / 2, (size + topCurveHeight) / 2, size / 2, topCurveHeight);
    ctx.bezierCurveTo(size / 2, 0, 0, 0, 0, topCurveHeight);
    ctx.closePath();
    if (filled) {
      ctx.fillStyle = color;
      ctx.fill();
    } else {
      ctx.strokeStyle = color;
      ctx.lineWidth = 2.4;
      ctx.stroke();
    }
    ctx.restore();
  };

  const drawLeaf = (x: number, y: number, len: number, wid: number, angle: number, color: string) => {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(wid, -len * 0.45, 0, -len);
    ctx.quadraticCurveTo(-wid, -len * 0.45, 0, 0);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  };

  const renderPoster = (likes: number, liked: boolean) => {
    currentLikes = likes;
    currentLiked = liked;
    const { bg, accent, ink, muted } = poster.palette;

    // Tactile cotton-rag archival poster stock (borderless full bleed with soft margin mat inside paper)
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);

    if (loadedImg) {
      const m = 18;
      const pw = w - m * 2;
      const ph = h - m * 2;
      const imgAspect = loadedImg.width / Math.max(1, loadedImg.height);
      const boxAspect = pw / ph;
      let sx = 0;
      let sy = 0;
      let sw = loadedImg.width;
      let sh = loadedImg.height;
      if (imgAspect > boxAspect) {
        sw = loadedImg.height * boxAspect;
        sx = (loadedImg.width - sw) / 2;
      } else {
        sh = loadedImg.width / boxAspect;
        sy = (loadedImg.height - sh) / 2;
      }
      ctx.drawImage(loadedImg, sx, sy, sw, sh, m, m, pw, ph);
      drawCottonPaperTexture(409, 0.45);
    } else if (poster.id === 'poster-citrus-botanical') {
      // Rich painterly watercolor & gouache citrus still life with warm sunlight contrast
      drawWatercolorWash(w * 0.48, h * 0.50, 320, 240, '#E8C594', 0.62);
      drawWatercolorWash(w * 0.24, h * 0.64, 210, 150, '#DDA362', 0.45);
      drawWatercolorWash(w * 0.74, h * 0.36, 200, 170, '#9FB798', 0.42);
      drawWatercolorWash(w * 0.50, h * 0.22, 180, 120, '#F5DAA6', 0.48);

      // Deep warm tabletop grounding shadow under pitcher
      ctx.fillStyle = 'rgba(138, 108, 76, 0.22)';
      ctx.fillRect(0, h * 0.80, w, h * 0.20);
      drawWatercolorWash(w * 0.53, h * 0.83, 185, 28, '#5E3D22', 0.46);

      // Crisp wooden stems rising from pitcher
      const branches: [number, number, number, number][] = [
        [w * 0.47, h * 0.54, w * 0.21, h * 0.22],
        [w * 0.49, h * 0.53, w * 0.40, h * 0.14],
        [w * 0.51, h * 0.54, w * 0.63, h * 0.16],
        [w * 0.52, h * 0.55, w * 0.80, h * 0.27],
      ];
      ctx.strokeStyle = '#3B3019';
      ctx.lineCap = 'round';
      branches.forEach(([x0, y0, x1, y1]) => {
        ctx.lineWidth = 4.8;
        ctx.beginPath();
        ctx.moveTo(x0, y0);
        ctx.quadraticCurveTo((x0 + x1) * 0.5 + 16, (y0 + y1) * 0.5 - 12, x1, y1);
        ctx.stroke();
      });

      // Rich layered emerald & olive leaves with sunlit highlights
      const leafPalette = ['#234427', '#356139', '#4A7B46', '#1A341E', '#628E52'];
      const leafCoords: [number, number, number, number][] = [
        [0.31, 0.35, -0.72, 58], [0.27, 0.27, -1.15, 52], [0.20, 0.23, -0.42, 48],
        [0.41, 0.23, -0.22, 60], [0.46, 0.17, 0.36, 54], [0.38, 0.35, 0.52, 50],
        [0.57, 0.21, 0.26, 58], [0.65, 0.19, 0.86, 54], [0.61, 0.33, -0.52, 50],
        [0.72, 0.30, 0.96, 56], [0.78, 0.25, 0.44, 48], [0.69, 0.42, 1.12, 46],
        [0.50, 0.38, -0.15, 52], [0.24, 0.44, -0.95, 44],
      ];
      leafCoords.forEach(([lx, ly, ang, len], idx) => {
        drawLeaf(w * lx, h * ly, len, len * 0.28, ang, leafPalette[idx % leafPalette.length]);
      });

      // Vibrant sun-ripened blood-orange & mandarin fruits with crisp warm highlights
      const fruits: [number, number, number][] = [
        [0.28, 0.41, 24], [0.37, 0.32, 26], [0.47, 0.26, 22],
        [0.57, 0.27, 25], [0.68, 0.35, 25], [0.74, 0.45, 21],
      ];
      fruits.forEach(([fx, fy, r]) => {
        const fg = ctx.createRadialGradient(w * fx - 7, h * fy - 7, 3, w * fx, h * fy, r);
        fg.addColorStop(0, '#FFD269');
        fg.addColorStop(0.35, '#F07E1E');
        fg.addColorStop(0.8, '#C84C0E');
        fg.addColorStop(1, '#8C2D08');
        ctx.fillStyle = fg;
        ctx.beginPath();
        ctx.arc(w * fx, h * fy, r, 0, Math.PI * 2);
        ctx.fill();
      });

      // Terracotta glazed pitcher with sculptural rim & studio light highlight
      ctx.strokeStyle = '#9E4C1B';
      ctx.lineWidth = 15;
      ctx.beginPath();
      ctx.arc(w * 0.588, h * 0.67, 46, -0.9, 1.25);
      ctx.stroke();

      const potGrad = ctx.createLinearGradient(w * 0.39, h * 0.54, w * 0.61, h * 0.84);
      potGrad.addColorStop(0, '#E69851');
      potGrad.addColorStop(0.45, '#C46224');
      potGrad.addColorStop(0.85, '#8F3C12');
      potGrad.addColorStop(1, '#5D240A');
      ctx.fillStyle = potGrad;
      ctx.beginPath();
      ctx.moveTo(w * 0.442, h * 0.53);
      ctx.lineTo(w * 0.558, h * 0.53);
      ctx.quadraticCurveTo(w * 0.625, h * 0.68, w * 0.568, h * 0.84);
      ctx.lineTo(w * 0.432, h * 0.84);
      ctx.quadraticCurveTo(w * 0.375, h * 0.68, w * 0.442, h * 0.53);
      ctx.closePath();
      ctx.fill();

      // Glazed ceramic highlight stripe on pitcher left shoulder
      ctx.fillStyle = 'rgba(255, 232, 198, 0.32)';
      ctx.beginPath();
      ctx.ellipse(w * 0.455, h * 0.67, 8, 42, -0.12, 0, Math.PI * 2);
      ctx.fill();

      drawCottonPaperTexture(101, 0.85);
    } else if (poster.id === 'poster-sage-florals') {
      // Rich matte cream border over warm deep oat field with vibrant botanical blossoms
      ctx.fillStyle = '#F2ECE1';
      ctx.fillRect(0, 0, w, h);

      const fieldGrad = ctx.createLinearGradient(42, 46, 42, h - 46);
      fieldGrad.addColorStop(0, '#DDD3C3');
      fieldGrad.addColorStop(0.65, '#CFC2AE');
      fieldGrad.addColorStop(1, '#BEA991');
      ctx.fillStyle = fieldGrad;
      ctx.fillRect(42, 46, w - 84, h - 92);

      // Golden meadow grass blades along bottom
      ctx.strokeStyle = '#8F7A5D';
      ctx.lineWidth = 3.2;
      ctx.lineCap = 'round';
      for (let i = 0; i < 18; i++) {
        const bx = 68 + i * 27;
        const bh = 165 + ((i * 53) % 190);
        ctx.beginPath();
        ctx.moveTo(bx, h - 48);
        ctx.quadraticCurveTo(bx + (i % 2 === 0 ? -18 : 22), h - 48 - bh * 0.55, bx + (i % 3 === 0 ? 28 : -22), h - 48 - bh);
        ctx.stroke();
      }

      // Lush deep-emerald & forest wildflower stems + scalloped gouache petals & ochre buds
      const stems: [number, number, number, number][] = [
        [0.24, 0.34, 0.29, 0.92], [0.36, 0.21, 0.38, 0.92],
        [0.50, 0.15, 0.49, 0.92], [0.64, 0.23, 0.60, 0.92],
        [0.75, 0.35, 0.72, 0.92], [0.31, 0.48, 0.34, 0.92],
        [0.56, 0.41, 0.54, 0.92], [0.43, 0.59, 0.45, 0.92],
        [0.68, 0.55, 0.66, 0.92], [0.22, 0.63, 0.26, 0.92],
      ];
      stems.forEach(([fx, fy, bx, by], idx) => {
        ctx.strokeStyle = '#24462F';
        ctx.lineWidth = 3.6;
        ctx.beginPath();
        ctx.moveTo(w * bx, h * by);
        ctx.quadraticCurveTo(w * ((bx + fx) * 0.5 + (idx % 2 === 0 ? -0.04 : 0.04)), h * ((by + fy) * 0.5), w * fx, h * fy);
        ctx.stroke();

        ctx.save();
        ctx.translate(w * fx, h * fy);
        ctx.rotate((idx % 3 - 1) * 0.22);
        ctx.fillStyle = idx % 3 === 0 ? '#163824' : idx % 3 === 1 ? '#28583B' : '#9C5A2C';
        for (let p = -2; p <= 2; p++) {
          ctx.beginPath();
          ctx.ellipse(p * 7.0, -10 - Math.abs(p) * -1.5, 7.0, 17, p * 0.22, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.fillStyle = '#E0AF4E';
        ctx.beginPath();
        ctx.arc(0, 2, 5.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();

        drawLeaf(w * ((bx + fx) * 0.5), h * ((by + fy) * 0.58), 28, 7.5, 0.65, '#2E5B3E');
        drawLeaf(w * ((bx + fx) * 0.5), h * ((by + fy) * 0.72), 25, 6.5, -0.7, '#3D704F');
      });

      drawCottonPaperTexture(202, 0.85);
    } else if (poster.id === 'poster-morris-willow') {
      // Deep heritage William Morris willow tapestry over warm cream mat
      ctx.fillStyle = '#F5EFE4';
      ctx.fillRect(0, 0, w, h);

      const mx = 48;
      const my = 46;
      const mw = w - 96;
      const mh = h - 216;
      const tapGrad = ctx.createLinearGradient(mx, my, mx, my + mh);
      tapGrad.addColorStop(0, '#3D4F40');
      tapGrad.addColorStop(1, '#2B3A2E');
      ctx.fillStyle = tapGrad;
      ctx.fillRect(mx, my, mw, mh);

      ctx.save();
      ctx.beginPath();
      ctx.rect(mx, my, mw, mh);
      ctx.clip();

      for (let row = 0; row < 11; row++) {
        const yBase = my + row * (mh / 9.5);
        ctx.strokeStyle = '#A88A56';
        ctx.lineWidth = 3.2;
        ctx.beginPath();
        ctx.moveTo(mx - 20, yBase);
        for (let x = mx; x <= mx + mw + 30; x += 48) {
          ctx.quadraticCurveTo(x + 24, yBase + (row % 2 === 0 ? -34 : 34), x + 48, yBase);
        }
        ctx.stroke();

        for (let col = 0; col < 10; col++) {
          const lx = mx + 24 + col * 52 + (row % 2) * 22;
          const ly = yBase + Math.sin(col * 0.9) * 18;
          drawLeaf(
            lx,
            ly,
            46,
            10.5,
            (col + row) * 0.45 - 0.8,
            (col + row) % 3 === 0 ? '#C9AE7A' : '#85A383',
          );
          drawLeaf(lx + 10, ly + 8, 38, 8.5, (col + row) * 0.45 + 0.5, '#59745B');
        }
      }
      ctx.restore();

      ctx.strokeStyle = '#9C7F4D';
      ctx.lineWidth = 2.5;
      ctx.strokeRect(mx, my, mw, mh);

      ctx.fillStyle = '#1F2421';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.font = '600 33px Georgia, "Times New Roman", serif';
      ctx.fillText('WILLOW ARCHIVE', w / 2, h - 118);

      ctx.fillStyle = '#6E6252';
      ctx.font = '500 16px Georgia, "Times New Roman", serif';
      ctx.fillText('HERITAGE BOTANICAL EDITION · NO. 03', w / 2, h - 78);

      drawCottonPaperTexture(303, 0.85);
    } else if (poster.id === 'poster-ceramic-stilllife') {
      // High-contrast gallery stoneware vessels, warm sunlit plaster dunes & ink branches
      const bgGrad = ctx.createLinearGradient(0, 0, w, h);
      bgGrad.addColorStop(0, '#F4EBDD');
      bgGrad.addColorStop(0.6, '#E2D4C0');
      bgGrad.addColorStop(1, '#CBB89E');
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, w, h);

      // Warm terracotta & sand horizon arch
      ctx.fillStyle = 'rgba(181, 134, 96, 0.34)';
      ctx.beginPath();
      ctx.moveTo(0, h * 0.72);
      ctx.quadraticCurveTo(w * 0.28, h * 0.48, w * 0.58, h * 0.66);
      ctx.quadraticCurveTo(w * 0.84, h * 0.42, w, h * 0.60);
      ctx.lineTo(w, h);
      ctx.lineTo(0, h);
      ctx.closePath();
      ctx.fill();

      // Tabletop foreground contrast
      ctx.fillStyle = '#D5C5AE';
      ctx.fillRect(0, h * 0.77, w, h * 0.23);
      ctx.fillStyle = 'rgba(72, 56, 40, 0.14)';
      ctx.fillRect(0, h * 0.77, w, 3);

      // Crisp directional vase shadows
      drawWatercolorWash(w * 0.60, h * 0.79, 135, 19, '#48392B', 0.44);
      drawWatercolorWash(w * 0.26, h * 0.80, 62, 12, '#48392B', 0.36);

      // Dark espresso botanical twigs emerging from vase
      ctx.strokeStyle = '#241D17';
      ctx.lineCap = 'round';
      [
        [w * 0.48, h * 0.55, w * 0.32, h * 0.20],
        [w * 0.49, h * 0.55, w * 0.47, h * 0.12],
        [w * 0.50, h * 0.55, w * 0.66, h * 0.18],
      ].forEach(([x0, y0, x1, y1], idx) => {
        ctx.lineWidth = 3.2;
        ctx.beginPath();
        ctx.moveTo(x0, y0);
        ctx.quadraticCurveTo((x0 + x1) * 0.5 + (idx - 1) * 26, (y0 + y1) * 0.5, x1, y1);
        ctx.stroke();
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.moveTo((x0 + x1) * 0.5, (y0 + y1) * 0.48);
        ctx.lineTo(x1 + (idx === 0 ? -36 : 38), y1 + 36);
        ctx.stroke();

        // Warm ochre/cream blossom buds on twigs
        ctx.fillStyle = '#D98645';
        ctx.beginPath();
        ctx.arc(x1, y1, 5.5, 0, Math.PI * 2);
        ctx.fill();
      });

      const drawVessel = (vx: number, vy: number, rx: number, ry: number, warmTone: boolean) => {
        const vg = ctx.createRadialGradient(vx - rx * 0.35, vy - ry * 0.28, rx * 0.10, vx, vy, Math.max(rx, ry));
        if (warmTone) {
          vg.addColorStop(0, '#F0DFCB');
          vg.addColorStop(0.45, '#BA7C54');
          vg.addColorStop(1, '#5F3722');
        } else {
          vg.addColorStop(0, '#F4EFE7');
          vg.addColorStop(0.55, '#ACA293');
          vg.addColorStop(1, '#585046');
        }
        ctx.fillStyle = vg;
        ctx.beginPath();
        ctx.ellipse(vx, vy, rx, ry, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = warmTone ? '#5C3520' : '#4E463D';
        ctx.fillRect(vx - rx * 0.28, vy - ry - 14, rx * 0.56, 18);
      };
      drawVessel(w * 0.49, h * 0.67, 58, 68, true);
      drawVessel(w * 0.23, h * 0.74, 25, 29, false);

      drawCottonPaperTexture(404, 0.85);
    } else if (poster.id === 'poster-editorial-quote') {
      // Rich archival letterpress contrast: forest-emerald serif ink over warm champagne & taupe panels
      ctx.fillStyle = '#F7F2E8';
      ctx.fillRect(0, 0, w, h);

      ctx.fillStyle = '#C9B59F';
      ctx.fillRect(w * 0.16, 40, w * 0.68, h - 80);

      ctx.fillStyle = '#EDE4D6';
      ctx.fillRect(w * 0.21, 66, w * 0.58, h - 132);

      ctx.strokeStyle = '#9D7B4D';
      ctx.lineWidth = 2.4;
      ctx.strokeRect(w * 0.23, 80, w * 0.54, h - 160);

      ctx.fillStyle = '#153422';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.font = '600 96px Georgia, "Times New Roman", serif';

      const drawTrackedLine = (txt: string, yPos: number, tracking: number) => {
        const chars = txt.split('');
        const totalW =
          chars.reduce((acc, ch) => acc + ctx.measureText(ch).width, 0) +
          tracking * (chars.length - 1);
        let curX = w / 2 - totalW / 2;
        chars.forEach((ch) => {
          const cw = ctx.measureText(ch).width;
          ctx.fillText(ch, curX + cw / 2, yPos);
          curX += cw + tracking;
        });
      };

      drawTrackedLine('GOOD', h * 0.25, 24);
      drawTrackedLine('VIBES', h * 0.50, 22);
      drawTrackedLine('ONLY', h * 0.75, 26);

      drawCottonPaperTexture(505, 0.8);
    } else {
      // Luminous saffron-ochre, deep crimson & emerald gallery collage portrait
      ctx.fillStyle = '#F5EFE3';
      ctx.fillRect(0, 0, w, h);

      const px = 50;
      const py = 54;
      const pw = w - 100;
      const ph = h - 108;

      const ochreGrad = ctx.createLinearGradient(px, py, px, py + ph);
      ochreGrad.addColorStop(0, '#F0B63A');
      ochreGrad.addColorStop(0.55, '#DF961F');
      ochreGrad.addColorStop(1, '#BA6E12');
      ctx.fillStyle = ochreGrad;
      ctx.fillRect(px, py, pw, ph);

      ctx.save();
      ctx.beginPath();
      ctx.rect(px, py, pw, ph);
      ctx.clip();

      // Glowing golden halo wash behind figure
      drawWatercolorWash(w * 0.48, h * 0.42, 160, 160, '#FFE38E', 0.48);

      // Rich vermilion-crimson striped coat silhouette
      ctx.fillStyle = '#BC2F16';
      ctx.beginPath();
      ctx.moveTo(w * 0.25, py + ph);
      ctx.quadraticCurveTo(w * 0.34, h * 0.55, w * 0.54, h * 0.53);
      ctx.quadraticCurveTo(w * 0.69, h * 0.66, w * 0.75, py + ph);
      ctx.closePath();
      ctx.fill();

      ctx.strokeStyle = 'rgba(255, 241, 214, 0.78)';
      ctx.lineWidth = 4.5;
      for (let s = -4; s <= 5; s++) {
        ctx.beginPath();
        ctx.moveTo(w * 0.52 + s * 18, h * 0.56);
        ctx.lineTo(w * 0.48 + s * 24, py + ph);
        ctx.stroke();
      }

      ctx.fillStyle = '#E3D7C7';
      ctx.beginPath();
      ctx.ellipse(w * 0.44, h * 0.43, 58, 76, -0.06, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillRect(w * 0.44, h * 0.47, 36, 68);

      ctx.fillStyle = '#124227';
      ctx.beginPath();
      ctx.ellipse(w * 0.52, h * 0.36, 78, 56, 0.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(w * 0.66, h * 0.38, 36, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(w * 0.62, h * 0.42);
      ctx.quadraticCurveTo(w * 0.69, h * 0.54, w * 0.63, h * 0.66);
      ctx.lineWidth = 16;
      ctx.strokeStyle = '#124227';
      ctx.stroke();

      ctx.fillStyle = '#EC3D25';
      ctx.beginPath();
      ctx.arc(w * 0.38, h * 0.41, 18, 0, Math.PI * 2);
      ctx.arc(w * 0.44, h * 0.41, 16, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#9E1414';
      ctx.beginPath();
      ctx.ellipse(w * 0.365, h * 0.475, 11, 5, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.restore();
      drawCottonPaperTexture(606, 0.85);
    }

    // Discreet fine-art gallery stamp in bottom-right corner (blends organically with paper)
    const badgeW = 94;
    const badgeH = 34;
    const bx = w - badgeW - 22;
    const by = h - badgeH - 18;
    ctx.fillStyle = liked ? 'rgba(225, 29, 72, 0.92)' : 'rgba(28, 25, 23, 0.72)';
    ctx.beginPath();
    ctx.roundRect(bx, by, badgeW, badgeH, 17);
    ctx.fill();

    drawHeartIcon(bx + 24, by + 8, 18, liked, liked ? '#FFFFFF' : '#FDA4AF');

    ctx.fillStyle = '#FAF8F4';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.font = '700 17px "JetBrains Mono", monospace';
    ctx.fillText(String(likes), bx + 44, by + badgeH / 2 + 1);
  };

  renderPoster(initialLikes, initialLiked);
  const tex = configureColorTexture(c, anisotropy, 1, 1);

  if (typeof document !== 'undefined' && 'fonts' in document) {
    document.fonts.ready.then(() => {
      renderPoster(currentLikes, currentLiked);
      tex.needsUpdate = true;
    });
  }

  if (typeof Image !== 'undefined' && poster.imageUrl) {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      loadedImg = img;
      renderPoster(currentLikes, currentLiked);
      tex.needsUpdate = true;
      onLoaded?.();
    };
    img.src = poster.imageUrl;
  }

  const redraw = (likes: number, liked: boolean) => {
    renderPoster(likes, liked);
    tex.needsUpdate = true;
  };

  return { texture: tex, redraw };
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
 * Generates satin matte-black earcup face texture with tonal triangular emblem
 * and machined silver perforated acoustic/mic vent dot matching reference headphones.
 */
export function createBoatHeadphoneCapTexture(anisotropy: number) {
  const s = 512;
  const c = document.createElement('canvas');
  c.width = s;
  c.height = s;
  const ctx = c.getContext('2d')!;

  const cx = s / 2;
  const cy = s / 2;

  // Satin matte obsidian base with subtle radial micro-finish
  const bg = ctx.createRadialGradient(cx - 48, cy - 52, 24, cx, cy, s * 0.52);
  bg.addColorStop(0, '#272A30');
  bg.addColorStop(0.55, '#1B1D22');
  bg.addColorStop(1, '#121418');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, s, s);

  // Subtle concentric machined chamfer ring
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.05)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(cx, cy, s * 0.44, 0, Math.PI * 2);
  ctx.stroke();

  // Signature tonal geometric triangular boat emblem in center (glossy dark contrast)
  ctx.save();
  ctx.translate(cx, cy + 6);
  ctx.fillStyle = '#090A0C';
  // Tall right sail triangle
  ctx.beginPath();
  ctx.moveTo(46, -54);
  ctx.lineTo(18, 22);
  ctx.lineTo(-22, -2);
  ctx.closePath();
  ctx.fill();
  // Lower hull trapezoidal wedge
  ctx.beginPath();
  ctx.moveTo(-48, 28);
  ctx.lineTo(44, 28);
  ctx.lineTo(20, 56);
  ctx.lineTo(-30, 56);
  ctx.closePath();
  ctx.fill();
  // Left triangular cutout wing
  ctx.beginPath();
  ctx.moveTo(-48, -14);
  ctx.lineTo(-10, 14);
  ctx.lineTo(-46, 18);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  // Machined silver perforated acoustic vent / mic ring at upper-right perimeter
  const vx = cx + 92;
  const vy = cy - 92;
  ctx.fillStyle = '#B8BEC6';
  ctx.beginPath();
  ctx.arc(vx, vy, 26, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = '#6E747E';
  ctx.lineWidth = 3.5;
  ctx.stroke();

  ctx.fillStyle = '#E6EAF0';
  ctx.beginPath();
  ctx.arc(vx, vy, 20, 0, Math.PI * 2);
  ctx.fill();

  // Perforated micro-dot grille inside vent
  ctx.fillStyle = '#20242A';
  for (let gx = -12; gx <= 12; gx += 6) {
    for (let gy = -12; gy <= 12; gy += 6) {
      if (gx * gx + gy * gy <= 144) {
        ctx.beginPath();
        ctx.arc(vx + gx, vy + gy, 1.8, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  return configureColorTexture(c, anisotropy, 1, 1);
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

  for (let i = 0; i < 1400; i++) {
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
  for (let i = 0; i < 2400; i++) {
    const r = Math.sqrt(rand()) * maxR * 0.94;
    const theta = rand() * Math.PI * 2;
    const bx = cx + Math.cos(theta) * r;
    const by = cy + Math.sin(theta) * r;
    const br = 0.8 + rand() * 2.1;
    const isLight = rand() > 0.35;

    ctx.fillStyle = isLight
      ? `rgba(228, 194, 156, ${0.18 + rand() * 0.22})`
      : `rgba(116, 70, 36, ${0.16 + rand() * 0.18})`;
    ctx.beginPath();
    ctx.arc(bx, by, br, 0, Math.PI * 2);
    ctx.fill();

    const bv = isLight ? 168 : 96;
    bCtx.fillStyle = `rgb(${bv},${bv},${bv})`;
    bCtx.beginPath();
    bCtx.arc(bx, by, br, 0, Math.PI * 2);
    bCtx.fill();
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

  if (typeof document !== 'undefined' && 'fonts' in document) {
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


