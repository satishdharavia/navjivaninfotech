import { ExternalLink, Award, Cpu } from 'lucide-react';
import { WP_PLUGINS, TECH_STACK } from '../data/siteData';

export default function OpenSourceAndStack() {
  return (
    <>
      {/* Section 5: Open-Source & Innovation */}
      <section id="opensource" className="border-b border-slate-800/70 py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-widest text-cyan-400">
              Open-Source &amp; Innovation
            </p>
            <h2 className="mt-2 text-3xl font-bold tracking-tight text-white sm:text-4xl">
              Official WordPress.org Plugins
            </h2>
            <p className="mt-3 text-slate-400">
              Beyond client delivery, we build and maintain open-source plugins published directly on WordPress.org.
            </p>
          </div>

          <div className="mt-10 grid gap-6 md:grid-cols-2">
            {WP_PLUGINS.map((plugin) => (
              <div
                key={plugin.slug}
                className="flex flex-col justify-between rounded-2xl border border-cyan-500/25 bg-gradient-to-br from-slate-900 to-slate-950 p-7"
              >
                <div>
                  <div className="inline-flex items-center gap-2 rounded-full bg-cyan-500/10 px-3 py-1 text-xs font-semibold text-cyan-300">
                    <Award className="h-3.5 w-3.5" />
                    Published on WordPress.org
                  </div>
                  <h3 className="mt-4 text-xl font-bold text-white">{plugin.name}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-400">
                    {plugin.description}
                  </p>
                  <div className="mt-4 flex flex-wrap gap-2">
                    {plugin.highlights.map((item) => (
                      <span
                        key={item}
                        className="rounded-md border border-slate-800 bg-slate-900 px-2.5 py-1 text-xs text-slate-300"
                      >
                        {item}
                      </span>
                    ))}
                  </div>
                </div>

                <a
                  href={plugin.url}
                  target="_blank"
                  rel="noreferrer"
                  className="mt-6 inline-flex items-center gap-1.5 text-sm font-semibold text-cyan-400 hover:text-cyan-300"
                >
                  View on WordPress.org
                  <ExternalLink className="h-4 w-4" />
                </a>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Section 6: Tech Stack */}
      <section id="tech-stack" className="border-b border-slate-800/70 bg-slate-900/20 py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-indigo-400">
            <Cpu className="h-4 w-4" />
            Technologies We Use
          </div>
          <h2 className="mt-2 text-3xl font-bold tracking-tight text-white sm:text-4xl">
            Proven Tech Stack
          </h2>

          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {TECH_STACK.map((category) => (
              <div
                key={category.group}
                className="rounded-2xl border border-slate-800 bg-slate-900/60 p-6"
              >
                <h3 className="text-sm font-bold uppercase tracking-wider text-indigo-300">
                  {category.group}
                </h3>
                <ul className="mt-4 flex flex-wrap gap-2">
                  {category.items.map((tech) => (
                    <li
                      key={tech}
                      className="rounded-lg border border-slate-800 bg-slate-950 px-3 py-1.5 text-xs font-medium text-slate-200"
                    >
                      {tech}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
