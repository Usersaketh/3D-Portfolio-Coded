import * as THREE from 'three';
import {
  PORTFOLIO_DATA,
  type AchievementNote,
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

  ctx.fillStyle = note.noteColor;
  ctx.fillRect(0, 0, 512, 512);

  // Subtle adhesive top band
  ctx.fillStyle = 'rgba(0, 0, 0, 0.04)';
  ctx.fillRect(0, 0, 512, 60);

  if (isSelected) {
    ctx.strokeStyle = note.inkColor;
    ctx.lineWidth = 10;
    ctx.strokeRect(8, 8, 496, 496);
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

  ctx.fillStyle = '#2B3233';
  ctx.fillRect(0, 0, size, size);
  bCtx.fillStyle = '#707070';
  bCtx.fillRect(0, 0, size, size);

  const step = 16;
  ctx.strokeStyle = 'rgba(240, 229, 210, 0.045)';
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
        ? '#C96F4D'
        : variant === 'graphite'
          ? '#303B3B'
          : '#E9D9BF';
    const fg =
      variant === 'ivory' ? '#202B2B' : '#E9D9BF';
    const subCol =
      variant === 'ivory' ? '#9B4D32' : '#C6A15B';

    ctx.fillStyle = bg;
    ctx.beginPath();
    ctx.roundRect(x, y, kw, kh, 12);
    ctx.fill();

    if (label === '—') {
      ctx.fillStyle = 'rgba(52, 60, 61, 0.32)';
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
 * Generates the bottom floor label inside the empty trash bin: "I never make mistakes"
 */
export function createBinBottomTextTexture(anisotropy: number): THREE.CanvasTexture {
  const size = 512;
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d')!;

  const draw = () => {
    ctx.fillStyle = '#141922';
    ctx.fillRect(0, 0, size, size);

    // Subtle metallic concentric ring
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.28)';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(size / 2, size / 2, size * 0.42, 0, Math.PI * 2);
    ctx.stroke();

    ctx.fillStyle = '#FFFFFF';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = '700 42px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.fillText('I never make', size / 2, size / 2 - 24);
    ctx.fillText('mistakes', size / 2, size / 2 + 26);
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
