import { Sparkles, Zap, Globe, Code2, Cpu, ShieldCheck } from 'lucide-react';

export function HeroAICharacter() {
  return (
    <div className="relative mx-auto flex w-full max-w-md items-center justify-center py-6">
      {/* Ambient radial glow */}
      <div className="pointer-events-none absolute inset-0 rounded-full bg-gradient-to-tr from-indigo-600/25 via-cyan-500/15 to-purple-600/20 blur-3xl" />

      {/* Main SVG AI Engineer Mascot */}
      <div className="animate-float relative z-10 w-72 sm:w-80">
        <svg viewBox="0 0 360 360" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full drop-shadow-[0_20px_50px_rgba(99,102,241,0.35)]">
          <defs>
            <linearGradient id="bodyGrad" x1="80" y1="80" x2="280" y2="320" gradientUnits="userSpaceOnUse">
              <stop stopColor="#1e293b" />
              <stop offset="1" stopColor="#0f172a" />
            </linearGradient>
            <linearGradient id="accentGrad" x1="90" y1="60" x2="270" y2="260" gradientUnits="userSpaceOnUse">
              <stop stopColor="#6366f1" />
              <stop offset="1" stopColor="#22d3ee" />
            </linearGradient>
            <linearGradient id="visorGrad" x1="120" y1="115" x2="240" y2="165" gradientUnits="userSpaceOnUse">
              <stop stopColor="#0f172a" />
              <stop offset="1" stopColor="#1e1b4b" />
            </linearGradient>
          </defs>

          {/* Outer orbital ring */}
          <circle cx="180" cy="180" r="150" stroke="url(#accentGrad)" strokeOpacity="0.22" strokeWidth="1.5" strokeDasharray="6 8" />
          <circle cx="180" cy="180" r="122" stroke="#22d3ee" strokeOpacity="0.15" strokeWidth="1" />

          {/* Antenna */}
          <line x1="180" y1="52" x2="180" y2="78" stroke="url(#accentGrad)" strokeWidth="4" strokeLinecap="round" />
          <circle cx="180" cy="46" r="8" fill="#22d3ee" />
          <circle cx="180" cy="46" r="14" fill="#22d3ee" fillOpacity="0.25" />

          {/* Head */}
          <rect x="108" y="78" width="144" height="106" rx="34" fill="url(#bodyGrad)" stroke="url(#accentGrad)" strokeWidth="3" />

          {/* Side ear pods */}
          <rect x="92" y="112" width="16" height="40" rx="8" fill="#6366f1" />
          <rect x="252" y="112" width="16" height="40" rx="8" fill="#22d3ee" />

          {/* Visor screen */}
          <rect x="124" y="102" width="112" height="58" rx="18" fill="url(#visorGrad)" stroke="#38bdf8" strokeOpacity="0.4" strokeWidth="1.5" />

          {/* Glowing AI eyes */}
          <ellipse cx="154" cy="131" rx="11" ry="13" fill="#22d3ee" />
          <ellipse cx="206" cy="131" rx="11" ry="13" fill="#22d3ee" />
          <circle cx="157" cy="127" r="3.5" fill="#ffffff" />
          <circle cx="209" cy="127" r="3.5" fill="#ffffff" />

          {/* Friendly smile arc */}
          <path d="M166 149C173 154 187 154 194 149" stroke="#818cf8" strokeWidth="3" strokeLinecap="round" />

          {/* Torso */}
          <rect x="116" y="196" width="128" height="102" rx="28" fill="url(#bodyGrad)" stroke="url(#accentGrad)" strokeWidth="2.5" />

          {/* Chest AI Core */}
          <circle cx="180" cy="242" r="24" fill="#0f172a" stroke="url(#accentGrad)" strokeWidth="2.5" />
          <circle cx="180" cy="242" r="12" fill="url(#accentGrad)" />

          {/* Floating hands / arms */}
          <rect x="74" y="208" width="32" height="64" rx="16" fill="url(#bodyGrad)" stroke="#6366f1" strokeWidth="2" />
          <rect x="254" y="208" width="32" height="64" rx="16" fill="url(#bodyGrad)" stroke="#22d3ee" strokeWidth="2" />

          {/* Holographic code bars on left & right */}
          <rect x="34" y="140" width="52" height="36" rx="10" fill="#0f172a" fillOpacity="0.9" stroke="#6366f1" strokeOpacity="0.6" strokeWidth="1.5" />
          <line x1="44" y1="153" x2="74" y2="153" stroke="#818cf8" strokeWidth="3" strokeLinecap="round" />
          <line x1="44" y1="163" x2="66" y2="163" stroke="#22d3ee" strokeWidth="3" strokeLinecap="round" />

          <rect x="274" y="144" width="52" height="36" rx="10" fill="#0f172a" fillOpacity="0.9" stroke="#22d3ee" strokeOpacity="0.6" strokeWidth="1.5" />
          <circle cx="290" cy="162" r="7" fill="#22d3ee" fillOpacity="0.3" stroke="#22d3ee" strokeWidth="2" />
          <line x1="303" y1="158" x2="317" y2="158" stroke="#e2e8f0" strokeWidth="2.5" strokeLinecap="round" />
          <line x1="303" y1="166" x2="313" y2="166" stroke="#818cf8" strokeWidth="2.5" strokeLinecap="round" />
        </svg>
      </div>

      {/* Floating Interactive Badges */}
      <div className="animate-float-delayed absolute top-4 left-0 z-20 flex items-center gap-2 rounded-xl border border-indigo-500/40 bg-slate-900/90 px-3.5 py-2 text-xs font-semibold text-indigo-200 shadow-lg backdrop-blur-md transition hover:scale-105">
        <Sparkles className="h-4 w-4 text-cyan-400" />
        AI &amp; Automation
      </div>

      <div className="animate-float absolute right-0 bottom-12 z-20 flex items-center gap-2 rounded-xl border border-emerald-500/40 bg-slate-900/90 px-3.5 py-2 text-xs font-semibold text-emerald-200 shadow-lg backdrop-blur-md transition hover:scale-105">
        <Zap className="h-4 w-4 text-emerald-400" />
        90+ Core Web Vitals
      </div>

      <div className="animate-float-delayed absolute bottom-2 left-4 z-20 flex items-center gap-2 rounded-xl border border-cyan-500/40 bg-slate-900/90 px-3.5 py-2 text-xs font-semibold text-cyan-200 shadow-lg backdrop-blur-md transition hover:scale-105">
        <Globe className="h-4 w-4 text-indigo-400" />
        CA • AU • IN Projects
      </div>
    </div>
  );
}

export function AboutAIBot() {
  return (
    <div className="relative flex items-center justify-center rounded-2xl border border-slate-800 bg-gradient-to-br from-slate-900 via-slate-950 to-indigo-950/30 p-6">
      <div className="pointer-events-none absolute h-44 w-44 rounded-full bg-cyan-500/15 blur-3xl" />
      <div className="relative flex flex-col items-center gap-5 sm:flex-row">
        <div className="animate-float shrink-0">
          <svg viewBox="0 0 180 180" fill="none" xmlns="http://www.w3.org/2000/svg" className="h-36 w-36 drop-shadow-[0_10px_25px_rgba(34,211,238,0.25)]">
            <defs>
              <linearGradient id="botRing" x1="20" y1="20" x2="160" y2="160" gradientUnits="userSpaceOnUse">
                <stop stopColor="#22d3ee" />
                <stop offset="1" stopColor="#6366f1" />
              </linearGradient>
            </defs>
            <circle cx="90" cy="90" r="76" stroke="url(#botRing)" strokeOpacity="0.3" strokeWidth="2" strokeDasharray="5 5" />
            <rect x="42" y="46" width="96" height="84" rx="28" fill="#0f172a" stroke="url(#botRing)" strokeWidth="3" />
            <line x1="90" y1="24" x2="90" y2="46" stroke="#22d3ee" strokeWidth="3" strokeLinecap="round" />
            <circle cx="90" cy="20" r="6" fill="#22d3ee" />
            <rect x="56" y="64" width="68" height="38" rx="14" fill="#1e1b4b" />
            <circle cx="75" cy="83" r="6.5" fill="#22d3ee" />
            <circle cx="105" cy="83" r="6.5" fill="#22d3ee" />
            <path d="M78 112C84 117 96 117 102 112" stroke="#34d399" strokeWidth="3" strokeLinecap="round" />
          </svg>
        </div>

        <div className="space-y-3 text-center sm:text-left">
          <div className="inline-flex items-center gap-1.5 rounded-full bg-indigo-500/15 px-3 py-1 text-xs font-semibold text-indigo-300">
            <Cpu className="h-3.5 w-3.5" />
            Human Expertise + AI Speed
          </div>
          <h4 className="text-lg font-bold text-white">Smart Engineering Assistant</h4>
          <p className="text-xs leading-relaxed text-slate-400">
            Combining 13.6+ years of MCA-backed full-stack architecture with OpenAI automation for faster, cleaner delivery.
          </p>
          <div className="flex flex-wrap justify-center gap-2 sm:justify-start">
            <span className="inline-flex items-center gap-1 rounded-md border border-slate-800 bg-slate-900 px-2.5 py-1 text-[11px] text-slate-300">
              <Code2 className="h-3 w-3 text-cyan-400" /> Clean Code
            </span>
            <span className="inline-flex items-center gap-1 rounded-md border border-slate-800 bg-slate-900 px-2.5 py-1 text-[11px] text-slate-300">
              <ShieldCheck className="h-3 w-3 text-emerald-400" /> Enterprise Security
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
