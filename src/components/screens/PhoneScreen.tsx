import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  Check,
  Copy,
  ExternalLink,
  Github,
  Globe,
  Linkedin,
  Mail,
  MapPin,
  Phone,
} from 'lucide-react';
import { PORTFOLIO_DATA } from '../../data/portfolio';
import type { PhoneAppId } from '../../state/workspaceState';

interface PhoneScreenProps {
  activeApp: PhoneAppId;
  isDark: boolean;
  onSelectApp: (app: PhoneAppId) => void;
}

function getAppIcon(id: NonNullable<PhoneAppId>) {
  switch (id) {
    case 'email':
      return Mail;
    case 'linkedin':
      return Linkedin;
    case 'github':
      return Github;
    case 'portfolio':
      return Globe;
  }
}

export const PhoneScreen: React.FC<PhoneScreenProps> = React.memo(({
  activeApp,
  isDark,
  onSelectApp,
}) => {
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [now, setNow] = useState(() => new Date());
  const { personal, socials, workspaceMeta } = PORTFOLIO_DATA;
  const activeSocial = socials.find((s) => s.id === activeApp) ?? null;

  useEffect(() => {
    const timer = window.setInterval(() => setNow(new Date()), 15000);
    return () => window.clearInterval(timer);
  }, []);

  const liveClock = new Intl.DateTimeFormat('en-IN', {
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
    timeZone: workspaceMeta.clockTimeZone,
  }).format(now);

  const handleCopy = async (text: string, id: string) => {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      // Clipboard API may be unavailable in restricted contexts; visual confirmation still updates.
    }
    setCopiedId(id);
    window.setTimeout(() => setCopiedId(null), 1600);
  };

  return (
    <div className="w-[560px] h-[1168px] overflow-hidden">
      <div
        data-testid="phone-screen"
        style={{ zoom: 2 }}
        className={`w-[280px] h-[584px] select-none overflow-hidden flex flex-col border ${
          isDark
            ? 'bg-[#0C1017] text-zinc-100 border-zinc-800'
            : 'bg-[#F8F7F4] text-zinc-900 border-zinc-300'
        }`}
      >
      {/* Mobile Status Bar with Real-Time Clock */}
      <div className="h-9 px-4 flex items-center justify-between text-[11px] font-semibold shrink-0">
        <span className="tabular-nums" data-testid="phone-live-clock">
          {liveClock}
        </span>
        <div
          className={`w-16 h-4 rounded-full ${
            isDark ? 'bg-zinc-900' : 'bg-zinc-950'
          }`}
        />
        <span className="opacity-75 text-[10px]">5G · 96%</span>
      </div>

      {!activeSocial ? (
        <div className="flex-1 px-4 pt-2 pb-4 flex flex-col justify-between overflow-y-auto device-scroll">
          <div>
            <div className="mb-3 flex items-start justify-between gap-2">
              <div>
                <div className="text-[10.5px] font-semibold text-amber-600 dark:text-amber-400">
                  Contact Hub
                </div>
                <h2 className="font-display text-lg font-bold tracking-tight leading-tight">
                  {personal.shortName}
                </h2>
                <p className="text-[11px] opacity-75">{personal.title}</p>
              </div>
              <span
                className={`px-2 py-0.5 rounded-full text-[9.5px] font-semibold border ${
                  isDark
                    ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-300'
                    : 'bg-emerald-50 border-emerald-200 text-emerald-800'
                }`}
              >
                Available
              </span>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              {socials.map((social) => {
                const Icon = getAppIcon(social.id);
                return (
                  <button
                    key={social.id}
                    type="button"
                    onClick={() => onSelectApp(social.id)}
                    className={`p-3 rounded-2xl border text-left transition-transform duration-150 hover:-translate-y-0.5 cursor-pointer flex flex-col gap-2 ${
                      isDark
                        ? 'bg-[#151B26] border-zinc-800 hover:border-zinc-600'
                        : 'bg-white border-zinc-200 hover:border-zinc-400'
                    }`}
                  >
                    <div
                      className="w-8 h-8 rounded-xl flex items-center justify-center text-white"
                      style={{ backgroundColor: social.accent }}
                    >
                      <Icon className="w-4 h-4" />
                    </div>
                    <div className="min-w-0 w-full">
                      <div className="font-display font-semibold text-xs">
                        {social.name}
                      </div>
                      <div className="text-[9.5px] font-mono-code opacity-75 truncate">
                        {social.handle}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Highlighted Direct Contact Details Card */}
          <div
            className={`p-3 rounded-2xl border-2 space-y-2 text-xs shadow-sm ${
              isDark
                ? 'bg-[#151D2C] border-amber-500/45'
                : 'bg-amber-50/85 border-amber-300'
            }`}
          >
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-bold uppercase tracking-wider text-amber-700 dark:text-amber-300">
                Direct Contact Details
              </span>
              <span className="text-[9.5px] opacity-65">Tap to copy</span>
            </div>

            <button
              type="button"
              onClick={() => handleCopy(personal.phone, 'phone-direct')}
              className={`w-full px-2.5 py-1.5 rounded-xl border flex items-center justify-between gap-2 cursor-pointer transition-colors ${
                isDark
                  ? 'bg-[#0F141F] border-zinc-700 hover:border-amber-400'
                  : 'bg-white border-amber-200 hover:border-amber-500'
              }`}
            >
              <span className="flex items-center gap-2 min-w-0">
                <Phone className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400 shrink-0" />
                <span className="font-mono-code text-[11px] font-semibold truncate">
                  {personal.phone}
                </span>
              </span>
              {copiedId === 'phone-direct' ? (
                <Check className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
              ) : (
                <Copy className="w-3 h-3 opacity-55 shrink-0" />
              )}
            </button>

            <button
              type="button"
              onClick={() => handleCopy(personal.email, 'email-direct')}
              className={`w-full px-2.5 py-1.5 rounded-xl border flex items-center justify-between gap-2 cursor-pointer transition-colors ${
                isDark
                  ? 'bg-[#0F141F] border-zinc-700 hover:border-amber-400'
                  : 'bg-white border-amber-200 hover:border-amber-500'
              }`}
            >
              <span className="flex items-center gap-2 min-w-0">
                <Mail className="w-3.5 h-3.5 text-orange-600 dark:text-orange-400 shrink-0" />
                <span className="font-mono-code text-[10.5px] font-semibold truncate">
                  {personal.email}
                </span>
              </span>
              {copiedId === 'email-direct' ? (
                <Check className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
              ) : (
                <Copy className="w-3 h-3 opacity-55 shrink-0" />
              )}
            </button>

            <div className="flex items-center gap-2 px-1 pt-0.5 opacity-85">
              <MapPin className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400 shrink-0" />
              <span className="text-[11px] font-medium">{personal.location}</span>
            </div>
          </div>
        </div>
      ) : (
        <div className="flex-1 px-4 pt-2 pb-5 flex flex-col justify-between">
          <div className="space-y-4">
            <button
              type="button"
              onClick={() => onSelectApp(null)}
              title="Return to phone apps"
              className={`inline-flex items-center gap-1.5 text-xs font-medium py-1 px-2 -ml-2 rounded-lg cursor-pointer transition-colors ${
                isDark ? 'hover:bg-zinc-800' : 'hover:bg-zinc-200'
              }`}
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              All Apps
            </button>

            <div className="pt-2">
              {(() => {
                const Icon = getAppIcon(activeSocial.id);
                return (
                  <div
                    className="w-12 h-12 rounded-2xl flex items-center justify-center text-white mb-3"
                    style={{ backgroundColor: activeSocial.accent }}
                  >
                    <Icon className="w-6 h-6" />
                  </div>
                );
              })()}
              <h2 className="font-display text-lg font-bold tracking-tight">
                {activeSocial.name}
              </h2>
              <p className="text-xs opacity-75 mt-1 leading-relaxed">
                {activeSocial.detail}
              </p>
            </div>

            <div
              className={`p-3 rounded-xl border ${
                isDark
                  ? 'bg-[#151B26] border-zinc-800'
                  : 'bg-white border-zinc-200'
              }`}
            >
              <div className="text-[10px] opacity-55 mb-1">Direct Handle</div>
              <div className="font-mono-code text-[11px] font-semibold break-all">
                {activeSocial.handle}
              </div>
            </div>
          </div>

          <div className="space-y-2.5">
            <button
              type="button"
              onClick={() => handleCopy(activeSocial.handle, activeSocial.id)}
              className={`w-full py-2.5 px-4 rounded-xl border text-xs font-medium flex items-center justify-center gap-2 cursor-pointer transition-colors ${
                isDark
                  ? 'bg-[#151B26] border-zinc-700 hover:bg-zinc-800'
                  : 'bg-white border-zinc-300 hover:bg-zinc-100'
              }`}
            >
              {copiedId === activeSocial.id ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-500" />
                  Copied to Clipboard
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" />
                  Copy Handle
                </>
              )}
            </button>

            <a
              href={activeSocial.url}
              target={activeSocial.id === 'email' ? undefined : '_blank'}
              rel="noopener noreferrer"
              className="w-full py-2.5 px-4 rounded-xl text-xs font-semibold text-white flex items-center justify-center gap-2 transition-opacity hover:opacity-90"
              style={{ backgroundColor: activeSocial.accent }}
            >
              {activeSocial.actionLabel}
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>
        </div>
      )}

      {/* Home Indicator Bar */}
      <div className="h-5 flex items-center justify-center shrink-0">
        <button
          type="button"
          onClick={() => onSelectApp(null)}
          aria-label="Phone home bar"
          className={`w-24 h-1 rounded-full cursor-pointer ${
            isDark ? 'bg-zinc-700' : 'bg-zinc-300'
          }`}
        />
      </div>
      </div>
    </div>
  );
});
