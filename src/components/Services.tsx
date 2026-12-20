import { Code2, Plug, ShoppingBag, Smartphone, Bot, Gauge } from 'lucide-react';
import { SERVICES, type ServiceItem } from '../data/siteData';
import Reveal from './Reveal';

const ICONS: Record<ServiceItem['icon'], typeof Code2> = {
  code: Code2,
  plug: Plug,
  shop: ShoppingBag,
  smartphone: Smartphone,
  bot: Bot,
  gauge: Gauge,
};

export default function Services() {
  return (
    <section id="services" className="border-b border-slate-800/70 py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold uppercase tracking-widest text-cyan-400">
            Core Services
          </p>
          <h2 className="mt-2 text-3xl font-bold tracking-tight text-white sm:text-4xl">
            End-to-End Engineering for Modern Businesses
          </h2>
          <p className="mt-3 text-slate-400">
            From custom full-stack web apps and high-speed e-commerce stores to AI automation and mobile apps.
          </p>
        </div>

        <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {SERVICES.map((service, idx) => {
            const Icon = ICONS[service.icon];
            return (
              <Reveal key={service.title} delay={idx * 80}>
                <div className="group h-full rounded-2xl border border-slate-800 bg-slate-900/50 p-6 transition duration-300 hover:-translate-y-1.5 hover:border-cyan-500/50 hover:bg-slate-900 hover:shadow-xl hover:shadow-cyan-500/10">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-cyan-500/15 text-cyan-400 transition duration-300 group-hover:scale-110 group-hover:bg-sky-600 group-hover:text-white">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="mt-5 text-lg font-semibold text-white">{service.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-400">{service.description}</p>
                  <div className="mt-4 flex flex-wrap gap-2">
                    {service.tags.map((tag) => (
                      <span
                        key={tag}
                        className="rounded-md border border-slate-800 bg-slate-950 px-2.5 py-1 text-xs font-medium text-slate-300 transition group-hover:border-cyan-500/30"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}
