import React, { useEffect, useId, useRef, useState } from 'react';
import { PORTFOLIO_DATA } from '../data/portfolio';

interface LoadingScreenProps {
  onBeginTransition?: () => void;
  onComplete: () => void;
}

function buildWavePath(
  width: number,
  height: number,
  levelY: number,
  phase: number,
  amplitude: number,
  wavelength: number,
): string {
  const step = 16;
  let d = `M 0 ${height} L 0 ${levelY.toFixed(1)}`;
  for (let x = 0; x <= width + step; x += step) {
    const y =
      levelY +
      Math.sin((x / wavelength) * Math.PI * 2 + phase) * amplitude +
      Math.cos((x / (wavelength * 0.65)) * Math.PI * 2 - phase * 0.6) *
        (amplitude * 0.25);
    d += ` L ${x.toFixed(1)} ${y.toFixed(1)}`;
  }
  d += ` L ${width} ${height} Z`;
  return d;
}

function buildSheenBandPath(
  width: number,
  levelY: number,
  bandHeight: number,
  phase: number,
  amplitude: number,
  wavelength: number,
): string {
  const step = 16;
  const pts: { x: number; y: number }[] = [];
  for (let x = 0; x <= width + step; x += step) {
    const y =
      levelY +
      Math.sin((x / wavelength) * Math.PI * 2 + phase) * amplitude +
      Math.cos((x / (wavelength * 0.65)) * Math.PI * 2 - phase * 0.6) *
        (amplitude * 0.25);
    pts.push({ x, y });
  }
  let d = `M ${pts[0].x.toFixed(1)} ${(pts[0].y - bandHeight).toFixed(1)}`;
  for (let i = 1; i < pts.length; i++) {
    d += ` L ${pts[i].x.toFixed(1)} ${(pts[i].y - bandHeight).toFixed(1)}`;
  }
  for (let i = pts.length - 1; i >= 0; i--) {
    d += ` L ${pts[i].x.toFixed(1)} ${(pts[i].y + 2).toFixed(1)}`;
  }
  d += ' Z';
  return d;
}

export const LoadingScreen: React.FC<LoadingScreenProps> = ({
  onBeginTransition,
  onComplete,
}) => {
  const { headline, subtitle } = PORTFOLIO_DATA.loadingScreen;
  const clipId = useId().replace(/:/g, '');
  const sheenGradId = `${clipId}-sheen`;

  const [progress, setProgress] = useState(0);
  const [fading, setFading] = useState(false);

  const waveFillRef = useRef<SVGPathElement | null>(null);
  const waveSheenRef = useRef<SVGPathElement | null>(null);
  const sheenGradRef = useRef<SVGLinearGradientElement | null>(null);

  const onBeginTransitionRef = useRef(onBeginTransition);
  onBeginTransitionRef.current = onBeginTransition;
  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;

  useEffect(() => {
    const durationMs = 1550;
    const bandHeight = 28;
    let lastNow: number | null = null;
    let elapsedMs = 0;
    let rafId = 0;
    let fadeTimer = 0;
    let done = false;

    const frame = (now: number) => {
      if (lastNow === null) {
        lastNow = now;
      } else {
        elapsedMs += Math.min(40, Math.max(0, now - lastNow));
        lastNow = now;
      }

      const rawT = Math.min(1, elapsedMs / durationMs);
      const eased =
        rawT < 0.5
          ? 2 * rawT * rawT
          : 1 - Math.pow(-2 * rawT + 2, 2) / 2;

      const pct = Math.round(eased * 100);
      setProgress(pct);

      // ViewBox 1160 x 180; bold 108px uppercase glyphs span roughly y = 44 .. 136
      const levelY = 140 - eased * 102;
      const amp = rawT > 0.92 ? 3.2 * (1 - (rawT - 0.92) / 0.08) : 5.2;
      const phase = (elapsedMs / 1000) * 5.0;
      const wavelength = 480;

      if (waveFillRef.current) {
        waveFillRef.current.setAttribute(
          'd',
          buildWavePath(1160, 180, levelY, phase, amp, wavelength),
        );
      }

      if (waveSheenRef.current) {
        waveSheenRef.current.setAttribute(
          'd',
          buildSheenBandPath(
            1160,
            levelY,
            bandHeight,
            phase,
            amp,
            wavelength,
          ),
        );
      }

      if (sheenGradRef.current) {
        sheenGradRef.current.setAttribute('y1', (levelY - bandHeight).toFixed(1));
        sheenGradRef.current.setAttribute('y2', (levelY + 2).toFixed(1));
      }

      if (rawT < 1) {
        rafId = window.requestAnimationFrame(frame);
      } else if (!done) {
        done = true;
        onBeginTransitionRef.current?.();
        setFading(true);
        fadeTimer = window.setTimeout(() => {
          onCompleteRef.current();
        }, 700);
      }
    };

    rafId = window.requestAnimationFrame(frame);
    return () => {
      window.cancelAnimationFrame(rafId);
      window.clearTimeout(fadeTimer);
    };
  }, []);

  return (
    <div
      data-testid="loading-screen"
      aria-label={headline}
      className={`fixed inset-0 z-50 flex flex-col items-center justify-center bg-black text-white px-6 transition-opacity duration-700 ease-out ${
        fading ? 'opacity-0 pointer-events-none' : 'opacity-100'
      }`}
    >
      <div className="w-full max-w-[1040px] flex flex-col items-center text-center">
        <div className="w-full">
          <svg
            viewBox="0 0 1160 180"
            role="img"
            aria-label={headline}
            className="w-full h-auto block select-none overflow-visible"
          >
            <defs>
              <clipPath id={clipId}>
                <text
                  x="580"
                  y="130"
                  textAnchor="middle"
                  fontFamily="'Plus Jakarta Sans', system-ui, -apple-system, sans-serif"
                  fontWeight="800"
                  fontSize="106"
                  letterSpacing="2"
                >
                  {headline}
                </text>
              </clipPath>

              <linearGradient
                ref={sheenGradRef}
                id={sheenGradId}
                gradientUnits="userSpaceOnUse"
                x1="0"
                y1="112"
                x2="0"
                y2="142"
              >
                <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0" />
                <stop offset="55%" stopColor="#FFFFFF" stopOpacity="0.18" />
                <stop offset="88%" stopColor="#FFFFFF" stopOpacity="0.58" />
                <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0.96" />
              </linearGradient>
            </defs>

            {/* Hollow Dark Interior + Crisp Subtle Outline */}
            <text
              x="580"
              y="130"
              textAnchor="middle"
              fontFamily="'Plus Jakarta Sans', system-ui, -apple-system, sans-serif"
              fontWeight="800"
              fontSize="106"
              letterSpacing="2"
              fill="#000000"
              stroke="rgba(255,255,255,0.22)"
              strokeWidth="1.25"
            >
              {headline}
            </text>

            {/* Pure White Liquid Wave Fill + Soft Smoky Meniscus Sheen Inside Letters */}
            <g clipPath={`url(#${clipId})`}>
              <path
                ref={waveSheenRef}
                d="M 0 112 L 1160 112 L 1160 142 L 0 142 Z"
                fill={`url(#${sheenGradId})`}
              />
              <path
                ref={waveFillRef}
                d="M 0 180 L 0 140 L 1160 140 L 1160 180 Z"
                fill="#FFFFFF"
              />
            </g>
          </svg>
        </div>

        <div className="mt-7 flex flex-col items-center">
          <span
            data-testid="loading-percentage"
            className="text-[28px] sm:text-[32px] font-bold tabular-nums text-zinc-200 leading-none tracking-tight"
          >
            {progress}%
          </span>
          <span className="mt-3 text-[10px] font-medium uppercase tracking-[0.44em] text-zinc-500">
            {subtitle}
          </span>
        </div>
      </div>
    </div>
  );
};
