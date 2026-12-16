import { CheckCircle2 } from 'lucide-react';
import { ABOUT_INFO, PROCESS_STEPS } from '../data/siteData';
import { AboutAIBot } from './AICharacters';

export default function ProcessAndAbout() {
  return (
    <>
      {/* Section 7: Development Process */}
      <section id="process" className="border-b border-slate-800/70 py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-widest text-indigo-400">
              How We Work
            </p>
            <h2 className="mt-2 text-3xl font-bold tracking-tight text-white sm:text-4xl">
              4-Step Development Process
            </h2>
          </div>

          <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {PROCESS_STEPS.map((item) => (
              <div
                key={item.step}
                className="rounded-2xl border border-slate-800 bg-slate-900/50 p-6 transition duration-300 hover:-translate-y-1 hover:border-indigo-500/40"
              >
                <span className="text-3xl font-extrabold text-indigo-500/70">
                  {item.step}
                </span>
                <h3 className="mt-4 text-lg font-bold text-white">{item.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-400">
                  {item.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Section 8: About Navjivan Infotech */}
      <section id="about" className="border-b border-slate-800/70 bg-slate-900/20 py-20">
        <div className="mx-auto grid max-w-7xl gap-10 px-4 lg:grid-cols-2 lg:items-center sm:px-6 lg:px-8">
          <div className="space-y-6">
            <div>
              <p className="text-xs font-semibold uppercase tracking-widest text-cyan-400">
                About Navjivan Infotech
              </p>
              <h2 className="mt-2 text-3xl font-bold tracking-tight text-white sm:text-4xl">
                {ABOUT_INFO.heading}
              </h2>
              <p className="mt-4 text-base leading-relaxed text-slate-300">
                {ABOUT_INFO.story}
              </p>
            </div>

            <AboutAIBot />
          </div>

          <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-7">
            <h3 className="text-sm font-bold uppercase tracking-wider text-slate-200">
              Why Agencies &amp; Brands Partner With Us
            </h3>
            <ul className="mt-5 space-y-4">
              {ABOUT_INFO.highlights.map((point) => (
                <li key={point} className="flex items-start gap-3 text-sm text-slate-300">
                  <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-400" />
                  <span>{point}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>
    </>
  );
}
