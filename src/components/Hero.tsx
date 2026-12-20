import { ArrowRight, Sparkles } from 'lucide-react';
import { SITE_INFO, STATS } from '../data/siteData';
import { HeroAICharacter } from './AICharacters';
import AnimatedCounter from './AnimatedCounter';
import Reveal from './Reveal';

export default function Hero() {
  return (
    <>
      <section className="relative overflow-hidden border-b border-slate-800/70 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-sky-950/60 via-slate-950 to-slate-950 py-16 sm:py-24">
        {/* Ambient Logo-Matched Glow Orbs */}
        <div
          aria-hidden="true"
          className="animate-pulse-glow pointer-events-none absolute -top-24 left-1/4 h-72 w-72 rounded-full bg-cyan-500/15 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="animate-pulse-glow pointer-events-none absolute -bottom-24 right-1/4 h-72 w-72 rounded-full bg-emerald-500/15 blur-3xl"
        />

        <div className="relative mx-auto grid max-w-7xl items-center gap-12 px-4 lg:grid-cols-12 sm:px-6 lg:px-8">
          <div className="animate-fade-up text-center lg:col-span-7 lg:text-left">
            <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-cyan-500/30 bg-cyan-500/10 px-4 py-1.5 text-xs font-medium text-cyan-300">
              <Sparkles className="h-3.5 w-3.5 text-emerald-400" />
              Trusted across Canada, Australia &amp; India
            </div>

            <h1 className="bg-gradient-to-r from-white via-cyan-100 to-emerald-200 bg-clip-text text-4xl font-extrabold tracking-tight text-transparent sm:text-5xl lg:text-6xl">
              {SITE_INFO.tagline}
            </h1>

            <p className="mx-auto mt-6 max-w-2xl text-base leading-relaxed text-slate-300 sm:text-lg lg:mx-0">
              {SITE_INFO.subtext}
            </p>

            <div className="mt-9 flex flex-col items-center justify-center gap-4 sm:flex-row lg:justify-start">
              <a
                href="#contact"
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-sky-600 to-emerald-600 px-7 py-3.5 text-sm font-semibold text-white shadow-lg shadow-cyan-600/25 transition duration-300 hover:-translate-y-0.5 hover:from-sky-500 hover:to-emerald-500 sm:w-auto"
              >
                Start a Project
                <ArrowRight className="h-4 w-4" />
              </a>
              <a
                href="#portfolio"
                className="inline-flex w-full items-center justify-center rounded-xl border border-slate-700 bg-slate-900/70 px-7 py-3.5 text-sm font-semibold text-slate-200 transition duration-300 hover:-translate-y-0.5 hover:border-cyan-500/50 hover:bg-slate-800 sm:w-auto"
              >
                Explore Our Work
              </a>
            </div>
          </div>

          <div className="animate-fade-up lg:col-span-5" style={{ animationDelay: '150ms' }}>
            <HeroAICharacter />
          </div>
        </div>
      </section>

      {/* Section 2: Trust & Animated Stats Bar */}
      <section className="border-b border-slate-800/70 bg-slate-900/40 py-10">
        <div className="mx-auto grid max-w-7xl grid-cols-1 gap-6 px-4 sm:grid-cols-2 lg:grid-cols-4 sm:px-6 lg:px-8">
          {STATS.map((stat, idx) => (
            <Reveal key={stat.label} delay={idx * 90}>
              <div className="h-full rounded-2xl border border-slate-800/80 bg-slate-900/70 p-6 text-center transition duration-300 hover:-translate-y-1 hover:border-cyan-500/40 hover:shadow-lg hover:shadow-cyan-500/10">
                <div className="bg-gradient-to-r from-cyan-400 to-emerald-400 bg-clip-text text-3xl font-extrabold text-transparent sm:text-4xl">
                  <AnimatedCounter value={stat.value} />
                </div>
                <p className="mt-2 text-sm font-medium text-slate-300">{stat.label}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </section>
    </>
  );
}
