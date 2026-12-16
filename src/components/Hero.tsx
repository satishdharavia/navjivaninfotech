import { ArrowRight, Sparkles } from 'lucide-react';
import { SITE_INFO, STATS } from '../data/siteData';
import { HeroAICharacter } from './AICharacters';

export default function Hero() {
  return (
    <>
      <section className="relative overflow-hidden border-b border-slate-800/70 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-indigo-950/60 via-slate-950 to-slate-950 py-16 sm:py-24">
        <div className="mx-auto grid max-w-7xl items-center gap-12 px-4 lg:grid-cols-12 sm:px-6 lg:px-8">
          <div className="text-center lg:col-span-7 lg:text-left">
            <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-indigo-500/30 bg-indigo-500/10 px-4 py-1.5 text-xs font-medium text-indigo-300">
              <Sparkles className="h-3.5 w-3.5" />
              Trusted across Canada, Australia &amp; India
            </div>

            <h1 className="text-4xl font-extrabold tracking-tight text-white sm:text-5xl lg:text-6xl">
              {SITE_INFO.tagline}
            </h1>

            <p className="mx-auto mt-6 max-w-2xl text-base leading-relaxed text-slate-300 sm:text-lg lg:mx-0">
              {SITE_INFO.subtext}
            </p>

            <div className="mt-9 flex flex-col items-center justify-center gap-4 sm:flex-row lg:justify-start">
              <a
                href="#contact"
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 px-7 py-3.5 text-sm font-semibold text-white shadow-lg shadow-indigo-600/25 transition hover:-translate-y-0.5 hover:bg-indigo-500 sm:w-auto"
              >
                Start a Project
                <ArrowRight className="h-4 w-4" />
              </a>
              <a
                href="#portfolio"
                className="inline-flex w-full items-center justify-center rounded-xl border border-slate-700 bg-slate-900/70 px-7 py-3.5 text-sm font-semibold text-slate-200 transition hover:-translate-y-0.5 hover:border-slate-500 hover:bg-slate-800 sm:w-auto"
              >
                Explore Our Work
              </a>
            </div>
          </div>

          <div className="lg:col-span-5">
            <HeroAICharacter />
          </div>
        </div>
      </section>

      {/* Section 2: Trust & Stats Bar */}
      <section className="border-b border-slate-800/70 bg-slate-900/40 py-10">
        <div className="mx-auto grid max-w-7xl grid-cols-1 gap-6 px-4 sm:grid-cols-2 lg:grid-cols-4 sm:px-6 lg:px-8">
          {STATS.map((stat) => (
            <div
              key={stat.label}
              className="rounded-2xl border border-slate-800/80 bg-slate-900/70 p-6 text-center transition duration-300 hover:-translate-y-1 hover:border-indigo-500/40 hover:shadow-lg hover:shadow-indigo-500/10"
            >
              <div className="text-3xl font-extrabold text-indigo-400 sm:text-4xl">
                {stat.value}
              </div>
              <p className="mt-2 text-sm font-medium text-slate-300">{stat.label}</p>
            </div>
          ))}
        </div>
      </section>
    </>
  );
}
