import React, { useEffect, useRef, useState } from 'react';
import { Check, Download, Share2, X } from 'lucide-react';
import {
  downloadCanvasPng,
  renderPortfolioShareCard,
  sharePortfolioWithCard,
} from '../utils/shareCard';

interface ShareModalProps {
  open: boolean;
  isDark: boolean;
  onClose: () => void;
}

export const ShareModal: React.FC<ShareModalProps> = ({ open, isDark, onClose }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);

  useEffect(() => {
    if (!open || !canvasRef.current) return;
    const draw = () => {
      if (canvasRef.current) {
        renderPortfolioShareCard(canvasRef.current, isDark);
      }
    };
    draw();
    if (typeof document !== 'undefined' && 'fonts' in document) {
      void document.fonts.ready.then(draw);
    }
  }, [open, isDark]);

  if (!open) return null;

  const handleShare = async () => {
    if (!canvasRef.current) return;
    const outcome = await sharePortfolioWithCard(canvasRef.current);
    setFeedback(outcome === 'shared' ? 'Shared!' : 'Portfolio link copied');
    window.setTimeout(() => setFeedback(null), 2400);
  };

  const handleDownload = () => {
    if (!canvasRef.current) return;
    downloadCanvasPng(canvasRef.current);
    setFeedback('PNG card downloaded');
    window.setTimeout(() => setFeedback(null), 2400);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Share Portfolio Card"
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className={`w-full max-w-2xl rounded-2xl border shadow-2xl p-5 ${
          isDark
            ? 'bg-[#121620] text-zinc-100 border-zinc-800'
            : 'bg-[#FAF8F4] text-zinc-900 border-zinc-300'
        }`}
      >
        <div className="flex items-center justify-between gap-4 pb-3 border-b border-zinc-200 dark:border-zinc-800">
          <div>
            <h2 className="font-display text-base font-bold tracking-tight">
              Share Portfolio Card
            </h2>
            <p className="text-xs opacity-70">
              Export a 1200×630 studio summary card or share the workspace link
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close share dialog"
            className={`p-1.5 rounded-lg cursor-pointer transition-colors ${
              isDark ? 'hover:bg-zinc-800' : 'hover:bg-zinc-200'
            }`}
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="mt-4 rounded-xl overflow-hidden border border-zinc-200 dark:border-zinc-800">
          <canvas
            ref={canvasRef}
            className="w-full h-auto block"
            aria-label="Generated portfolio preview card"
          />
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
          <div className="text-xs font-medium min-h-5 flex items-center gap-1.5 text-emerald-600 dark:text-emerald-400">
            {feedback && (
              <>
                <Check className="w-3.5 h-3.5" />
                <span>{feedback}</span>
              </>
            )}
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleDownload}
              className={`px-3.5 py-2 rounded-xl text-xs font-semibold flex items-center gap-1.5 border cursor-pointer transition-colors ${
                isDark
                  ? 'border-zinc-700 bg-zinc-900 hover:bg-zinc-800 text-zinc-100'
                  : 'border-zinc-300 bg-white hover:bg-zinc-100 text-zinc-900'
              }`}
            >
              <Download className="w-3.5 h-3.5" />
              Download PNG
            </button>
            <button
              type="button"
              onClick={() => void handleShare()}
              className={`px-3.5 py-2 rounded-xl text-xs font-semibold flex items-center gap-1.5 cursor-pointer transition-colors ${
                isDark
                  ? 'bg-zinc-100 text-zinc-900 hover:bg-white'
                  : 'bg-zinc-900 text-white hover:bg-zinc-800'
              }`}
            >
              <Share2 className="w-3.5 h-3.5" />
              Share Link
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
