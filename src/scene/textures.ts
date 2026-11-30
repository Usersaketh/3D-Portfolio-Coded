import * as THREE from 'three';
import { PORTFOLIO_DATA, type AchievementNote } from '../data/portfolio';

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

  // Rich warm walnut wood grain matching original studio desk
  ctx.fillStyle = '#6B4A31';
  ctx.fillRect(0, 0, w, h);

  bCtx.fillStyle = '#808080';
  bCtx.fillRect(0, 0, w, h);

  const plankCount = 5;
  const plankH = h / plankCount;
  for (let p = 0; p < plankCount; p++) {
    const y0 = p * plankH;
    const toneShift = (p % 2 === 0 ? 1 : -1) * 6;
    ctx.fillStyle = `rgb(${108 + toneShift}, ${74 + Math.round(toneShift * 0.7)}, ${49 + Math.round(toneShift * 0.5)})`;
    ctx.fillRect(0, y0, w, plankH);

    // Subtle plank join line
    ctx.fillStyle = 'rgba(42, 26, 16, 0.22)';
    ctx.fillRect(0, y0, w, 1.5);

    // Organic walnut wood grain lines
    for (let i = 0; i < 75; i++) {
      const fy = y0 + Math.random() * plankH;
      const alpha = 0.045 + Math.random() * 0.075;
      const warmHighlight = Math.random() > 0.48;
      ctx.strokeStyle = warmHighlight
        ? `rgba(148, 106, 72, ${alpha})`
        : `rgba(54, 34, 20, ${alpha})`;
      ctx.lineWidth = 1.0 + Math.random() * 1.6;
      ctx.beginPath();
      ctx.moveTo(0, fy);
      const waveAmp = 1.6 + Math.random() * 3.8;
      const waveFreq = 0.003 + Math.random() * 0.005;
      const phase = Math.random() * 10;
      for (let x = 0; x <= w; x += 48) {
        ctx.lineTo(x, fy + Math.sin(x * waveFreq + phase) * waveAmp);
      }
      ctx.stroke();

      bCtx.strokeStyle = 'rgba(138, 138, 138, 0.12)';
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

  // Rich Midnight-Teal & Obsidian architectural desk mat contrasting warmly with walnut desk
  const baseGrad = ctx.createRadialGradient(w * 0.45, h * 0.45, 60, w * 0.5, h * 0.5, w * 0.68);
  baseGrad.addColorStop(0, '#1D2F36');
  baseGrad.addColorStop(0.55, '#16242A');
  baseGrad.addColorStop(1, '#111C21');
  ctx.fillStyle = baseGrad;
  ctx.fillRect(0, 0, w, h);

  bCtx.fillStyle = '#808080';
  bCtx.fillRect(0, 0, w, h);

  // Subtle architectural drafting crosshairs & geometric grid lines
  ctx.strokeStyle = 'rgba(125, 211, 200, 0.055)';
  ctx.lineWidth = 1.2;
  const gridStep = 96;
  for (let gx = gridStep; gx < w; gx += gridStep) {
    ctx.beginPath();
    ctx.moveTo(gx, 28);
    ctx.lineTo(gx, h - 28);
    ctx.stroke();
  }
  for (let gy = gridStep; gy < h; gy += gridStep) {
    ctx.beginPath();
    ctx.moveTo(28, gy);
    ctx.lineTo(w - 28, gy);
    ctx.stroke();
  }

  // Flowing organic topographic contour waves across left, center & right zones
  const drawTopoRing = (
    cx: number,
    cy: number,
    rx: number,
    ry: number,
    rot: number,
    rings: number,
    strokeColor: string,
  ) => {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(rot);
    for (let r = 1; r <= rings; r++) {
      const k = r / rings;
      ctx.strokeStyle = strokeColor;
      ctx.lineWidth = r % 3 === 0 ? 1.8 : 1.05;
      ctx.beginPath();
      const steps = 90;
      for (let s = 0; s <= steps; s++) {
        const a = (s / steps) * Math.PI * 2;
        const wobble =
          1 +
          0.11 * Math.sin(a * 3 + r * 0.45) +
          0.06 * Math.cos(a * 5 - r * 0.3);
        const px = Math.cos(a) * rx * k * wobble;
        const py = Math.sin(a) * ry * k * wobble;
        if (s === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.stroke();
    }
    ctx.restore();
  };

  drawTopoRing(w * 0.2, h * 0.42, 340, 230, -0.25, 11, 'rgba(218, 178, 112, 0.16)');
  drawTopoRing(w * 0.78, h * 0.56, 370, 250, 0.32, 12, 'rgba(94, 186, 176, 0.15)');
  drawTopoRing(w * 0.49, h * 0.88, 290, 170, 0.1, 8, 'rgba(218, 178, 112, 0.11)');

  // Fine woven micro-texture across desk mat surface
  for (let i = 0; i < 4200; i++) {
    const x = Math.random() * w;
    const y = Math.random() * h;
    const len = 2 + Math.random() * 4;
    const angle = Math.random() * Math.PI;
    ctx.strokeStyle =
      Math.random() > 0.5
        ? 'rgba(130, 190, 195, 0.05)'
        : 'rgba(10, 16, 20, 0.16)';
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

  // Inner brass hairline framing + warm cognac stitched perimeter border
  ctx.strokeStyle = 'rgba(218, 178, 112, 0.22)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(30, 28, w - 60, h - 56, 20);
  ctx.stroke();

  ctx.save();
  ctx.strokeStyle = 'rgba(212, 146, 84, 0.52)';
  ctx.setLineDash([10, 8]);
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.roundRect(16, 15, w - 32, h - 30, 26);
  ctx.stroke();
  ctx.restore();

  // Subtle architectural ruler tick marks along front center edge
  ctx.strokeStyle = 'rgba(218, 178, 112, 0.28)';
  ctx.lineWidth = 1.6;
  for (let tx = w * 0.34; tx <= w * 0.66; tx += 16) {
    const tall = Math.round((tx - w * 0.34) / 16) % 5 === 0 ? 11 : 6;
    ctx.beginPath();
    ctx.moveTo(tx, h - 28);
    ctx.lineTo(tx, h - 28 - tall);
    ctx.stroke();
  }

  // Minimal embossed cognac-leather monogram badge in bottom-right
  ctx.fillStyle = '#5D3C24';
  ctx.strokeStyle = 'rgba(224, 184, 120, 0.62)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(w - 172, h - 62, 128, 32, 6);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = 'rgba(246, 224, 186, 0.9)';
  ctx.font = '700 13px "JetBrains Mono", monospace';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('SAKETH · LAB', w - 108, h - 46);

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

  // Warm cotton paper base (slightly deeper cream so studio light never washes out ink)
  ctx.fillStyle = '#F2E9D5';
  ctx.fillRect(0, 0, w, h);

  // Subtle paper fibers
  for (let i = 0; i < 4000; i++) {
    const x = Math.random() * w;
    const y = Math.random() * h;
    ctx.fillStyle = Math.random() > 0.5 ? 'rgba(150,132,105,0.14)' : 'rgba(255,255,255,0.22)';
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

  // Horizontal ruled lines across both pages
  ctx.strokeStyle = 'rgba(100, 116, 139, 0.30)';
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

  // Vertical terracotta margin rules
  ctx.strokeStyle = 'rgba(194, 65, 45, 0.42)';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(96, 36);
  ctx.lineTo(96, h - 36);
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(w / 2 + 80, 36);
  ctx.lineTo(w / 2 + 80, h - 36);
  ctx.stroke();

  // Page headers (larger, bolder fountain-pen feel)
  ctx.fillStyle = '#050811';
  ctx.strokeStyle = '#050811';
  ctx.lineWidth = 1.4;
  ctx.font = '700 62px "Caveat", cursive';
  ctx.fillText(PORTFOLIO_DATA.workspaceMeta.notebookLeftHeader, 118, 92);
  ctx.strokeText(PORTFOLIO_DATA.workspaceMeta.notebookLeftHeader, 118, 92);
  ctx.fillText(PORTFOLIO_DATA.workspaceMeta.notebookRightHeader, w / 2 + 102, 92);
  ctx.strokeText(PORTFOLIO_DATA.workspaceMeta.notebookRightHeader, w / 2 + 102, 92);

  // Subtle hand-drawn underlines under headers
  ctx.strokeStyle = '#92400E';
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.moveTo(116, 106);
  ctx.quadraticCurveTo(360, 113, 620, 103);
  ctx.stroke();

  ctx.strokeStyle = '#1E3A8A';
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

      // Section heading with heavier fountain-pen ink stroke for high legibility
      const headColor = gIdx % 2 === 0 ? '#050811' : '#172554';
      ctx.fillStyle = headColor;
      ctx.strokeStyle = headColor;
      ctx.lineWidth = 1.3;
      ctx.font = '700 50px "Caveat", cursive';
      ctx.fillText(`${group.title}`, startX, cursorY);
      ctx.strokeText(`${group.title}`, startX, cursorY);

      // Hand-drawn margin arrow
      ctx.fillStyle = '#92400E';
      ctx.font = '700 42px "Caveat", cursive';
      ctx.fillText('→', startX - 50, cursorY);

      cursorY += 50;

      // Items in crisp, roomy two-column handwritten rows with thickened ink
      ctx.fillStyle = '#050811';
      ctx.strokeStyle = '#050811';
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

  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(0, 0, w, h);
  bCtx.fillStyle = '#848484';
  bCtx.fillRect(0, 0, w, h);

  const planks = 6;
  const pH = h / planks;
  for (let p = 0; p < planks; p++) {
    const y0 = p * pH;
    const tint = 236 + ((p * 7) % 16) - 8;
    ctx.fillStyle = `rgb(${tint}, ${tint - 4}, ${tint - 9})`;
    ctx.fillRect(0, y0, w, pH);

    // Plank seam
    ctx.fillStyle = 'rgba(0,0,0,0.14)';
    ctx.fillRect(0, y0, w, 2);
    bCtx.fillStyle = '#484848';
    bCtx.fillRect(0, y0, w, 2);

    // Cross joint staggered
    const jointX = ((p * 173 + 90) % (w - 80)) + 40;
    ctx.fillRect(jointX, y0, 2, pH);
    bCtx.fillRect(jointX, y0, 2, pH);

    for (let g = 0; g < 42; g++) {
      const gy = y0 + Math.random() * pH;
      ctx.strokeStyle = `rgba(0,0,0,${0.025 + Math.random() * 0.035})`;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(0, gy);
      ctx.lineTo(w, gy + (Math.random() - 0.5) * 4);
      ctx.stroke();
    }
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

  ctx.fillStyle = '#14161A';
  ctx.fillRect(0, 0, size, size);
  bCtx.fillStyle = '#686868';
  bCtx.fillRect(0, 0, size, size);

  const step = 16;
  ctx.strokeStyle = 'rgba(255,255,255,0.06)';
  ctx.lineWidth = 1.6;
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
 * Draws crisp white & blue keycap legends aligned 1:1 with the 6-row 3D key grid.
 */
export function createKeyboardLegendTexture(anisotropy: number): THREE.CanvasTexture {
  const w = 1536;
  const h = 480;
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d')!;

  ctx.clearRect(0, 0, w, h);

  // Exact mapping to 22 columns across 35.2 x 9.36 cm plane centered directly over 3D keys
  const padX = 16;
  const topY = 14;
  const rowH = 75.5;
  const gap = 8;
  const uW = (w - padX * 2) / 22.0;

  const drawKeyLegend = (
    gx: number,
    row: number,
    spanW: number,
    label: string,
    sub?: string,
    blueSub?: boolean,
    spanH = 1,
    centerLabel = false,
  ) => {
    const x = padX + gx * uW + gap * 0.5;
    const y = topY + row * rowH + gap * 0.5;
    const kw = spanW * uW - gap;
    const kh = spanH * rowH - gap;

    ctx.fillStyle = label === '—' ? '#15181E' : '#0E1015';
    ctx.beginPath();
    ctx.roundRect(x, y, kw, kh, 6);
    ctx.fill();

    if (label === '—') {
      ctx.strokeStyle = 'rgba(226, 232, 240, 0.35)';
      ctx.lineWidth = 2;
      ctx.strokeRect(x + 2, y + 2, kw - 4, kh - 4);
      ctx.fillStyle = 'rgba(226, 232, 240, 0.65)';
      ctx.fillRect(x + kw * 0.32, y + kh * 0.46, kw * 0.36, 4);
      return;
    }

    ctx.fillStyle = label === 'Fn' ? '#60A5FA' : '#F3F4F6';
    ctx.font =
      label.length > 2
        ? '600 13.5px "Plus Jakarta Sans", system-ui, sans-serif'
        : '600 17.5px "Plus Jakarta Sans", system-ui, sans-serif';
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
        ctx.fillText(label, x + 8, y + 8);
      }
    }
    if (sub) {
      ctx.fillStyle = blueSub ? '#60A5FA' : '#9CA3AF';
      ctx.font = '600 11px "Plus Jakarta Sans", system-ui, sans-serif';
      ctx.fillText(sub, x + kw - ctx.measureText(sub).width - 7, y + kh - 18);
    }
  };

  // Row 0: Function row
  const fnRow = [
    { lbl: 'Esc', sub: 'Fn', blue: true },
    { lbl: 'F1', sub: '♪', blue: true },
    { lbl: 'F2', sub: '▾', blue: true },
    { lbl: 'F3', sub: '▴', blue: true },
    { lbl: 'F4', sub: '×', blue: true },
    { lbl: 'F5', sub: '⏮', blue: true },
    { lbl: 'F6', sub: '⏭', blue: true },
    { lbl: 'F7', sub: '⏯', blue: true },
    { lbl: 'F8', sub: '■', blue: true },
    { lbl: 'F9', sub: '⌂', blue: true },
    { lbl: 'F10', sub: '✉', blue: true },
    { lbl: 'F11', sub: '⌕', blue: true },
    { lbl: 'F12', sub: '◫', blue: true },
  ];
  fnRow.forEach((k, i) => {
    const x = i === 0 ? 0 : 1.45 + (i - 1) * 1.07;
    const sw = i === 0 ? 1.35 : 1.02;
    drawKeyLegend(x, 0, sw, k.lbl, k.sub, k.blue);
  });
  ['PrtSc', 'ScrLk', 'Pause'].forEach((k, i) => drawKeyLegend(14.7 + i * 1.0, 0, 0.96, k));
  ['⊞', '📄', '🗑', '✂'].forEach((k, i) => drawKeyLegend(18.0 + i * 1.0, 0, 0.96, k));

  // Row 1: Number row
  const numRow = [
    ['~', '`'],
    ['!', '1'],
    ['@', '2'],
    ['#', '3'],
    ['$', '4'],
    ['%', '5'],
    ['^', '6'],
    ['&', '7'],
    ['*', '8'],
    ['(', '9'],
    [')', '0'],
    ['_', '-'],
    ['+', '='],
  ];
  numRow.forEach(([top, bot], i) => drawKeyLegend(i * 0.98, 1, 0.96, top, bot));
  drawKeyLegend(12.74, 1, 1.72, '←Bksp');
  ['Ins', 'Home', 'PgUp'].forEach((k, i) => drawKeyLegend(14.7 + i * 1.0, 1, 0.96, k));
  ['Num', '/', '*', '-'].forEach((k, i) => drawKeyLegend(18.0 + i * 1.0, 1, 0.96, k));

  // Row 2: QWERTY
  drawKeyLegend(0, 2, 1.45, 'Tab');
  ['Q', 'W', 'E', 'R', 'T', 'Y', 'U', 'I', 'O', 'P', '{', '}', '|'].forEach((k, i) =>
    drawKeyLegend(1.45 + i * 0.98, 2, 0.96, k),
  );
  ['Del', 'End', 'PgDn'].forEach((k, i) => drawKeyLegend(14.7 + i * 1.0, 2, 0.96, k));
  ['7', '8', '9'].forEach((k, i) => drawKeyLegend(18.0 + i * 1.0, 2, 0.96, k));
  drawKeyLegend(18.0 + 3 * 1.0, 2, 0.96, '+', undefined, false, 2);

  // Row 3: ASDF
  drawKeyLegend(0, 3, 1.72, 'Caps');
  ['A', 'S', 'D', 'F', 'G', 'H', 'J', 'K', 'L', ':', '"'].forEach((k, i) =>
    drawKeyLegend(1.72 + i * 0.98, 3, 0.96, k),
  );
  drawKeyLegend(12.5, 3, 1.96, 'Enter ↵');
  ['4', '5', '6'].forEach((k, i) => drawKeyLegend(18.0 + i * 1.0, 3, 0.96, k));

  // Row 4: ZXCV + Up Arrow
  drawKeyLegend(0, 4, 2.15, '⇧ Shift');
  ['Z', 'X', 'C', 'V', 'B', 'N', 'M', '<', '>', '?'].forEach((k, i) =>
    drawKeyLegend(2.15 + i * 0.98, 4, 0.96, k),
  );
  drawKeyLegend(11.95, 4, 2.5, '⇧ Shift');
  drawKeyLegend(15.7, 4, 0.96, '▲', undefined, false, 1, true);
  ['1', '2', '3'].forEach((k, i) => drawKeyLegend(18.0 + i * 1.0, 4, 0.96, k));
  drawKeyLegend(18.0 + 3 * 1.0, 4, 0.96, 'Enter', undefined, false, 2);

  // Row 5: Complete Bottom Row (Modifiers, Spacebar, Left/Down/Right Arrows & Numpad 0/.)
  drawKeyLegend(0, 5, 1.18, 'Ctrl');
  drawKeyLegend(1.18, 5, 1.0, 'Fn');
  drawKeyLegend(2.18, 5, 1.0, 'Win');
  drawKeyLegend(3.18, 5, 1.15, 'Alt');
  drawKeyLegend(4.33, 5, 5.75, '—');
  drawKeyLegend(10.08, 5, 1.1, 'Alt');
  drawKeyLegend(11.18, 5, 1.0, 'Win');
  drawKeyLegend(12.18, 5, 1.0, '▤');
  drawKeyLegend(13.18, 5, 1.28, 'Ctrl');
  ['◀', '▼', '▶'].forEach((k, i) =>
    drawKeyLegend(14.7 + i * 1.0, 5, 0.96, k, undefined, false, 1, true),
  );
  drawKeyLegend(18.0, 5, 1.96, '0', 'Ins');
  drawKeyLegend(20.0, 5, 0.96, '.', 'Del');

  return configureColorTexture(c, anisotropy, 1, 1);
}

/**
 * Generates a vibrant multi-stop addressable RGB spectrum texture for PC Tower hardware lighting.
 */
export function createCpuRgbStripTexture(anisotropy: number): THREE.CanvasTexture {
  const w = 512;
  const h = 64;
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d')!;

  const grad = ctx.createLinearGradient(0, 0, w, 0);
  grad.addColorStop(0.0, '#22D3EE');
  grad.addColorStop(0.22, '#3B82F6');
  grad.addColorStop(0.46, '#8B5CF6');
  grad.addColorStop(0.7, '#EC4899');
  grad.addColorStop(0.88, '#10B981');
  grad.addColorStop(1.0, '#22D3EE');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);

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

    // Matte-black panel backing with subtle micro-brushed anodized border
    ctx.fillStyle = '#181B22';
    ctx.fillRect(0, 0, w, h);

    ctx.strokeStyle = 'rgba(148, 163, 184, 0.22)';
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

    ctx.fillStyle = '#E2E8F0';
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
