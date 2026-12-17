import { useState, type FormEvent } from 'react';
import { Mail, MapPin, MessageCircle, Phone, Send } from 'lucide-react';
import { SITE_INFO } from '../data/siteData';

const SERVICE_OPTIONS = [
  'Full-Stack Web Development',
  'WordPress / Custom Plugins',
  'Shopify / E-Commerce',
  'Mobile App (Android / iOS)',
  'AI Integration & Automation',
  'Speed & Core Web Vitals',
];

export default function ContactFooter() {
  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    service: SERVICE_OPTIONS[0],
    details: '',
  });
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const message = encodeURIComponent(
      `Hello Navjivan Infotech,\nName: ${form.name}\nEmail: ${form.email}\nPhone: ${form.phone}\nService: ${form.service}\nProject Details: ${form.details}`
    );
    window.open(`https://wa.me/${SITE_INFO.whatsappNumber}?text=${message}`, '_blank');
    setSubmitted(true);
  };

  return (
    <footer id="contact" className="bg-slate-950 pt-20 pb-10">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid gap-12 lg:grid-cols-5">
          {/* Direct Contact Info */}
          <div className="lg:col-span-2">
            <p className="text-xs font-semibold uppercase tracking-widest text-indigo-400">
              Contact Us
            </p>
            <h2 className="mt-2 text-3xl font-bold tracking-tight text-white">
              Let&apos;s Build Something Fast &amp; Scalable
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-slate-400">
              Share your project requirements and get a clear architecture &amp; timeline estimate directly from {SITE_INFO.founder}.
            </p>

            <div className="mt-8 space-y-4 text-sm text-slate-300">
              <div className="flex items-center gap-3">
                <MapPin className="h-5 w-5 text-indigo-400" />
                <span>{SITE_INFO.location}</span>
              </div>
              <a
                href={`tel:${SITE_INFO.phone}`}
                className="flex items-center gap-3 transition hover:text-white"
              >
                <Phone className="h-5 w-5 text-indigo-400" />
                <span>{SITE_INFO.phone}</span>
              </a>
              <a
                href={`mailto:${SITE_INFO.email}`}
                className="flex items-center gap-3 transition hover:text-white"
              >
                <Mail className="h-5 w-5 text-indigo-400" />
                <span>{SITE_INFO.email}</span>
              </a>
            </div>

            <a
              href={`https://wa.me/${SITE_INFO.whatsappNumber}`}
              target="_blank"
              rel="noreferrer"
              className="mt-7 inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-emerald-500"
            >
              <MessageCircle className="h-4 w-4" />
              Chat on WhatsApp
            </a>
          </div>

          {/* Lead Generation Form */}
          <form
            onSubmit={handleSubmit}
            className="rounded-2xl border border-slate-800 bg-slate-900/60 p-6 sm:p-8 lg:col-span-3"
          >
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-xs font-medium text-slate-300">
                  Full Name *
                </label>
                <input
                  type="text"
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="Your name"
                  className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:border-indigo-500 focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-medium text-slate-300">
                  Email Address *
                </label>
                <input
                  type="email"
                  required
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  placeholder="you@company.com"
                  className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:border-indigo-500 focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-medium text-slate-300">
                  Phone / WhatsApp *
                </label>
                <input
                  type="tel"
                  required
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  placeholder="+91 94277 71464"
                  className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:border-indigo-500 focus:outline-none"
                />
              </div>
              <div>
                <label
                  htmlFor="service-needed"
                  className="mb-1.5 block text-xs font-medium text-slate-300"
                >
                  Service Needed
                </label>
                <select
                  id="service-needed"
                  aria-label="Service Needed"
                  value={form.service}
                  onChange={(e) => setForm({ ...form, service: e.target.value })}
                  className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm text-white focus:border-indigo-500 focus:outline-none"
                >
                  {SERVICE_OPTIONS.map((opt) => (
                    <option key={opt} value={opt}>
                      {opt}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="mt-4">
              <label className="mb-1.5 block text-xs font-medium text-slate-300">
                Project Details *
              </label>
              <textarea
                rows={4}
                required
                value={form.details}
                onChange={(e) => setForm({ ...form, details: e.target.value })}
                placeholder="Tell us about your website, app, e-commerce store, or speed optimization goals..."
                className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:border-indigo-500 focus:outline-none"
              />
            </div>

            <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
              <button
                type="submit"
                className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-indigo-500"
              >
                <Send className="h-4 w-4" />
                Send Inquiry via WhatsApp
              </button>
              {submitted && (
                <span className="text-xs font-medium text-emerald-400">
                  WhatsApp opened with your project details!
                </span>
              )}
            </div>
          </form>
        </div>

        <div className="mt-16 flex flex-col items-center justify-between gap-4 border-t border-slate-800/80 pt-8 text-xs text-slate-500 sm:flex-row">
          <p>
            © {new Date().getFullYear()} {SITE_INFO.brand}. All rights reserved.
          </p>
          <p>Ahmedabad, India • Full-Stack, AI &amp; E-Commerce Engineering</p>
        </div>
      </div>
    </footer>
  );
}
