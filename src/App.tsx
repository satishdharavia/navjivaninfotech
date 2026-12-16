import Navbar from './components/Navbar';
import Hero from './components/Hero';
import Services from './components/Services';
import Portfolio from './components/Portfolio';
import OpenSourceAndStack from './components/OpenSourceAndStack';
import ProcessAndAbout from './components/ProcessAndAbout';
import ContactFooter from './components/ContactFooter';

export default function App() {
  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      <Navbar />
      <main>
        <Hero />
        <Services />
        <Portfolio />
        <OpenSourceAndStack />
        <ProcessAndAbout />
      </main>
      <ContactFooter />
    </div>
  );
}
