import React, { useCallback, useEffect, useState } from 'react';
import OrbitCanvas from './components/OrbitCanvas';
import NavbarHUD from './components/NavbarHUD';
import ScrollTelemetryRail from './components/ScrollTelemetryRail';
import HeroSection from './components/HeroSection';
import IdentityStage from './components/IdentityStage';
import PortfolioSection from './components/PortfolioSection';
import ServicesSection from './components/ServicesSection';
import CollabSection from './components/CollabSection';
import FooterSection from './components/FooterSection';
import FloatingPromoPill from './components/FloatingPromoPill';
import ShareSheetModal from './components/ShareSheetModal';
import SubscribeSheetModal from './components/SubscribeSheetModal';
import { CHAPTERS } from './three/OrbitScene';

export default function App() {
  const [handle, setHandle] = useState('yourname');
  const [scrollProgress, setScrollProgress] = useState(0);
  const [promoVisible, setPromoVisible] = useState(false);
  const [activeChapter, setActiveChapter] = useState(0);
  const [shareOpen, setShareOpen] = useState(false);
  const [subscribeOpen, setSubscribeOpen] = useState(false);
  const [selectedService, setSelectedService] = useState(null);

  const handleScrollProgress = useCallback((progress, scrollY) => {
    setScrollProgress(progress);
    setPromoVisible(scrollY > 90);
  }, []);

  useEffect(() => {
    const sections = CHAPTERS.map((chap) => document.getElementById(chap.id)).filter(Boolean);
    if (!sections.length) return undefined;

    const updateActive = () => {
      const probeY = window.innerHeight * 0.42;
      let bestIdx = 0;
      let bestDist = Infinity;

      sections.forEach((el, idx) => {
        const rect = el.getBoundingClientRect();
        const center = rect.top + rect.height * 0.35;
        const dist = Math.abs(center - probeY);
        if (dist < bestDist) {
          bestDist = dist;
          bestIdx = idx;
        }
      });

      setActiveChapter(bestIdx);
    };

    updateActive();
    window.addEventListener('scroll', updateActive, { passive: true });
    window.addEventListener('resize', updateActive, { passive: true });
    return () => {
      window.removeEventListener('scroll', updateActive);
      window.removeEventListener('resize', updateActive);
    };
  }, []);

  const jumpToSection = useCallback((id) => {
    const target = document.getElementById(id);
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, []);

  const handleSelectService = useCallback(
    (service) => {
      setSelectedService({ ...service, _ts: Date.now() });
      jumpToSection('connect');
    },
    [jumpToSection]
  );

  return (
    <div className="noid-app-root">
      <OrbitCanvas onScrollProgress={handleScrollProgress} />

      <NavbarHUD
        activeChapter={activeChapter}
        scrollProgress={scrollProgress}
        onOpenSubscribe={() => setSubscribeOpen(true)}
        onOpenShare={() => setShareOpen(true)}
        onJumpTo={jumpToSection}
      />

      <ScrollTelemetryRail
        activeChapter={activeChapter}
        scrollProgress={scrollProgress}
        onJumpTo={jumpToSection}
      />

      <main className="orbit-main-flow">
        <HeroSection
          handle={handle}
          onHandleChange={setHandle}
          onExploreOrbit={() => jumpToSection('identity')}
          onOpenSubscribe={() => setSubscribeOpen(true)}
        />

        <IdentityStage
          handle={handle}
          onOpenShare={() => setShareOpen(true)}
          onOpenSubscribe={() => setSubscribeOpen(true)}
        />

        <PortfolioSection />

        <ServicesSection onSelectService={handleSelectService} />

        <CollabSection selectedService={selectedService} />

        <FooterSection />
      </main>

      <FloatingPromoPill visible={promoVisible} handle={handle} />

      <ShareSheetModal
        open={shareOpen}
        handle={handle}
        onClose={() => setShareOpen(false)}
      />

      <SubscribeSheetModal
        open={subscribeOpen}
        onClose={() => setSubscribeOpen(false)}
      />
    </div>
  );
}
