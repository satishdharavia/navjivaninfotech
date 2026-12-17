import { useState } from 'react';
import { ExternalLink, Globe, Sparkles } from 'lucide-react';
import {
  PORTFOLIO_CATEGORIES,
  PROJECTS,
  type ProjectCategory,
} from '../data/siteData';

export default function Portfolio() {
  const [active, setActive] = useState<'All' | ProjectCategory>('All');

  const filtered =
    active === 'All' ? PROJECTS : PROJECTS.filter((p) => p.category === active);

  return (
    <section id="portfolio" className="border-b border-slate-800/70 bg-slate-900/20 py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-indigo-400">
              Portfolio / Work
            </p>
            <h2 className="mt-2 text-3xl font-bold tracking-tight text-white sm:text-4xl">
              Featured International &amp; Indian Projects
            </h2>
            <p className="mt-3 max-w-2xl text-slate-400">
              Delivering high-speed, conversion-focused platforms across Real Estate, E-Commerce, Healthcare, and Corporate sectors.
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            {PORTFOLIO_CATEGORIES.map((cat) => {
              const count =
                cat === 'All'
                  ? PROJECTS.length
                  : PROJECTS.filter((p) => p.category === cat).length;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setActive(cat)}
                  className={`inline-flex items-center gap-1.5 rounded-lg px-4 py-2 text-xs font-semibold transition sm:text-sm ${
                    active === cat
                      ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/25'
                      : 'border border-slate-800 bg-slate-900 text-slate-300 hover:border-slate-700 hover:text-white'
                  }`}
                >
                  <span>{cat}</span>
                  <span
                    className={`rounded-full px-1.5 py-0.5 text-[10px] ${
                      active === cat ? 'bg-indigo-500 text-white' : 'bg-slate-800 text-slate-400'
                    }`}
                  >
                    {count}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((project) => (
            <div
              key={project.name}
              className="group flex flex-col justify-between rounded-2xl border border-slate-800 bg-slate-900/60 p-6 transition duration-300 hover:-translate-y-1.5 hover:border-indigo-500/50 hover:shadow-xl hover:shadow-indigo-500/10"
            >
              <div>
                {(project.webImage || project.mobileImage) && (
                  <div className="relative mb-5 overflow-hidden rounded-xl border border-slate-800/90 bg-slate-950/90 p-2.5 pb-3">
                    <div className="flex items-end gap-2">
                      {project.webImage && (
                        <div className="relative flex-1 overflow-hidden rounded-lg border border-slate-800 bg-slate-900 shadow-lg">
                          <div className="flex items-center gap-1 border-b border-slate-800 bg-slate-900/95 px-2 py-1">
                            <span className="h-1.5 w-1.5 rounded-full bg-rose-500/70" />
                            <span className="h-1.5 w-1.5 rounded-full bg-amber-400/70" />
                            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400/70" />
                            <span className="ml-1.5 text-[9px] font-medium uppercase tracking-wider text-slate-400">
                              Web
                            </span>
                          </div>
                          <img
                            src={project.webImage}
                            alt={`${project.name} Web Preview`}
                            loading="lazy"
                            className="aspect-[16/10] w-full object-cover object-top transition duration-500 group-hover:scale-[1.03]"
                          />
                        </div>
                      )}

                      {project.mobileImage && (
                        <div className="relative w-[26%] shrink-0 overflow-hidden rounded-xl border-2 border-slate-700/90 bg-slate-950 shadow-2xl">
                          <div className="mx-auto my-1 h-1 w-5 rounded-full bg-slate-700" />
                          <img
                            src={project.mobileImage}
                            alt={`${project.name} Mobile Preview`}
                            loading="lazy"
                            className="aspect-[9/17] w-full object-cover object-top transition duration-500 group-hover:scale-[1.03]"
                          />
                        </div>
                      )}
                    </div>
                  </div>
                )}

                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1 rounded-full bg-indigo-500/15 px-3 py-1 text-xs font-medium text-indigo-300">
                    {project.featured && <Sparkles className="h-3 w-3 text-cyan-400" />}
                    {project.category}
                  </span>
                  <span className="inline-flex items-center gap-1 text-xs text-slate-400">
                    <Globe className="h-3.5 w-3.5" />
                    {project.region}
                  </span>
                </div>

                <h3 className="mt-4 text-lg font-bold text-white transition group-hover:text-cyan-300">
                  {project.name}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-400">
                  <span className="font-semibold text-slate-200">Role:</span> {project.role}
                </p>
              </div>

              {project.url && (
                <a
                  href={project.url}
                  target="_blank"
                  rel="noreferrer"
                  className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-cyan-400 transition hover:gap-2.5 hover:text-cyan-300"
                >
                  Visit Live Site
                  <ExternalLink className="h-4 w-4" />
                </a>
              )}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
