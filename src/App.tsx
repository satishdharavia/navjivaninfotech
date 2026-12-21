import { useEffect, useState } from 'react';
import Navbar from './components/Navbar';
import Hero from './components/Hero';
import Services from './components/Services';
import Portfolio from './components/Portfolio';
import OpenSourceAndStack from './components/OpenSourceAndStack';
import ProcessAndAbout from './components/ProcessAndAbout';
import PartnerProgramSection from './components/PartnerProgramSection';
import PartnerPortal from './components/PartnerPortal';
import ContactFooter from './components/ContactFooter';

export default function App() {
  const [path, setPath] = useState(() => window.location.pathname);

  useEffect(() => {
    const onPop = () => setPath(window.location.pathname);
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);

  useEffect(() => {
    fetch('/api/analytics', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ path }),
    }).catch(() => {});
  }, [path]);

  const navigate = (nextPath: string) => {
    if (nextPath !== window.location.pathname) {
      window.history.pushState({}, '', nextPath);
      setPath(nextPath);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const isPartnerRoute = path === '/partner' || path === '/admin';

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      <Navbar onNavigate={navigate} />
      <main>
        {isPartnerRoute ? (
          <PartnerPortal
            initialTab={path === '/admin' ? 'admin' : 'partner'}
            onNavigate={navigate}
          />
        ) : (
          <>
            <Hero />
            <Services />
            <Portfolio />
            <OpenSourceAndStack />
            <ProcessAndAbout />
            <PartnerProgramSection onNavigate={navigate} />
          </>
        )}
      </main>
      <ContactFooter />
    </div>
  );
}
