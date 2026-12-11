import { PORTFOLIO_DATA } from '../data/portfolio';

/**
 * Generates a high-resolution 1200x630 PNG Share Card on a canvas
 * reflecting Saketh's portfolio identity and verified highlights.
 */
export function renderPortfolioShareCard(
  canvas: HTMLCanvasElement,
  isDark: boolean,
): void {
  canvas.width = 1200;
  canvas.height = 630;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const { personal, education, experience, achievements, projects } = PORTFOLIO_DATA;

  // Background
  ctx.fillStyle = isDark ? '#0F131B' : '#F4EFE6';
  ctx.fillRect(0, 0, 1200, 630);

  // Subtle architectural grid accent
  ctx.strokeStyle = isDark ? 'rgba(255,255,255,0.04)' : 'rgba(20,24,32,0.04)';
  ctx.lineWidth = 1;
  for (let x = 60; x < 1200; x += 60) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, 630);
    ctx.stroke();
  }
  for (let y = 60; y < 630; y += 60) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(1200, y);
    ctx.stroke();
  }

  // Outer Studio Frame
  ctx.fillStyle = isDark ? '#161C28' : '#FFFFFF';
  ctx.strokeStyle = isDark ? '#2A3344' : '#DDD5C7';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(44, 44, 1112, 542, 24);
  ctx.fill();
  ctx.stroke();

  // Warm accent bar at top of card
  ctx.fillStyle = '#D97706';
  ctx.beginPath();
  ctx.roundRect(84, 86, 68, 5, 3);
  ctx.fill();

  // Title kicker
  ctx.fillStyle = isDark ? '#FBBF24' : '#B45309';
  ctx.font = '600 18px "Plus Jakarta Sans", sans-serif';
  ctx.fillText(personal.title, 84, 122);

  // Name headline
  ctx.fillStyle = isDark ? '#F8FAFC' : '#111827';
  ctx.font = '700 54px "Bricolage Grotesque", "Plus Jakarta Sans", sans-serif';
  ctx.fillText(personal.name, 84, 186);

  // Tagline wrapped cleanly
  ctx.fillStyle = isDark ? '#CBD5E1' : '#374151';
  ctx.font = '400 22px "Plus Jakarta Sans", sans-serif';
  const words = personal.tagline.split(' ');
  let line = '';
  let y = 236;
  for (const w of words) {
    const test = line ? `${line} ${w}` : w;
    if (ctx.measureText(test).width > 980 && line) {
      ctx.fillText(line, 84, y);
      line = w;
      y += 32;
    } else {
      line = test;
    }
  }
  if (line) ctx.fillText(line, 84, y);

  // Divider line
  ctx.strokeStyle = isDark ? '#283142' : '#E5E7EB';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(84, 322);
  ctx.lineTo(1116, 322);
  ctx.stroke();

  // 3 clean factual highlight columns
  const cols = [
    {
      label: 'Education & Impact',
      title: `B.Tech AI & ML · ${education[0].cgpa}`,
      sub: `${experience[0].company} · ${experience[0].role}`,
    },
    {
      label: 'Selected Systems',
      title: `${projects.length} Full-Stack & AI Builds`,
      sub: projects.slice(0, 4).map((p) => p.name).join(' · '),
    },
    {
      label: 'Verified Milestones',
      title: `${achievements[0].title} · ${achievements[1].title}`,
      sub: `${achievements[2].title} · ${achievements[3].title}`,
    },
  ];

  cols.forEach((col, i) => {
    const cx = 84 + i * 338;
    ctx.fillStyle = isDark ? '#94A3B8' : '#6B7280';
    ctx.font = '600 14px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(col.label, cx, 366);

    ctx.fillStyle = isDark ? '#F1F5F9' : '#111827';
    ctx.font = '700 18px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(col.title, cx, 400);

    ctx.fillStyle = isDark ? '#CBD5E1' : '#4B5563';
    ctx.font = '400 14.5px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(col.sub, cx, 430);
  });

  // Footer contact & URL bar
  ctx.fillStyle = isDark ? '#1E2534' : '#F6F3EC';
  ctx.beginPath();
  ctx.roundRect(84, 484, 1032, 66, 14);
  ctx.fill();

  ctx.fillStyle = isDark ? '#F8FAFC' : '#111827';
  ctx.font = '600 18px "JetBrains Mono", monospace';
  ctx.fillText(personal.websiteHost, 112, 524);

  ctx.fillStyle = isDark ? '#94A3B8' : '#4B5563';
  ctx.font = '500 16px "JetBrains Mono", monospace';
  ctx.fillText(
    `${personal.githubHandle}  ·  ${personal.linkedinHandle}`,
    458,
    523,
  );
}

export function downloadCanvasPng(
  canvas: HTMLCanvasElement,
  filename = 'Dussa-Pranay-Saketh-Portfolio-Card.png',
): void {
  const dataUrl = canvas.toDataURL('image/png');
  const link = document.createElement('a');
  link.href = dataUrl;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

export async function sharePortfolioWithCard(
  canvas: HTMLCanvasElement,
): Promise<'shared' | 'copied'> {
  const { personal } = PORTFOLIO_DATA;
  const shareUrl = personal.website;
  const shareText = `${personal.name} — ${personal.title}. Interactive 3D Workspace Portfolio.`;

  if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
    try {
      const blob = await new Promise<Blob | null>((resolve) =>
        canvas.toBlob((b) => resolve(b), 'image/png'),
      );
      if (blob && typeof File !== 'undefined') {
        const file = new File([blob], 'saketh-portfolio.png', { type: 'image/png' });
        if (navigator.canShare && navigator.canShare({ files: [file] })) {
          await navigator.share({
            title: `${personal.name} — 3D Portfolio`,
            text: shareText,
            url: shareUrl,
            files: [file],
          });
          return 'shared';
        }
      }
      await navigator.share({
        title: `${personal.name} — 3D Portfolio`,
        text: shareText,
        url: shareUrl,
      });
      return 'shared';
    } catch {
      // Fall through to clipboard copy
    }
  }

  if (typeof navigator !== 'undefined' && navigator.clipboard) {
    await navigator.clipboard.writeText(shareUrl);
  }
  return 'copied';
}
