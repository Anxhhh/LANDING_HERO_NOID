import React, { useCallback, useEffect, useState } from 'react';
import OrbitCanvas from './components/OrbitCanvas';
import NavbarHUD from './components/NavbarHUD';
import ScrollTelemetryRail from './components/ScrollTelemetryRail';
import SpatialHUDFrame from './components/SpatialHUDFrame';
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
import { spatialAudio } from './utils/spatialAudio';

export default function App() {
  const [handle, setHandle] = useState('yourname');
  const [orbitMode, setOrbitMode] = useState('eclipse');
  const [audioOn, setAudioOn] = useState(false);
  const [scrollProgress, setScrollProgress] = useState(0);
  const [velocity, setVelocity] = useState(0);
  const [promoVisible, setPromoVisible] = useState(false);
  const [activeChapter, setActiveChapter] = useState(0);
  const [shareOpen, setShareOpen] = useState(false);
  const [subscribeOpen, setSubscribeOpen] = useState(false);
  const [selectedService, setSelectedService] = useState(null);

  const handleScrollProgress = useCallback((progress, scrollY, vel = 0) => {
    setScrollProgress(progress);
    setVelocity(vel);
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

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-in-view');
          }
        });
      },
      { threshold: 0.08, rootMargin: '0px 0px -40px 0px' }
    );
    sections.forEach((sec) => observer.observe(sec));

    let spotlightRaf = 0;
    const handleCardSpotlight = (e) => {
      const card = e.target.closest?.('.project-card, .service-card, .pillar-card');
      if (!card || spotlightRaf) return;
      const cx = e.clientX;
      const cy = e.clientY;
      spotlightRaf = requestAnimationFrame(() => {
        spotlightRaf = 0;
        const rect = card.getBoundingClientRect();
        const x = ((cx - rect.left) / Math.max(rect.width, 1)) * 100;
        const y = ((cy - rect.top) / Math.max(rect.height, 1)) * 100;
        card.style.setProperty('--mx', `${x.toFixed(1)}%`);
        card.style.setProperty('--my', `${y.toFixed(1)}%`);
      });
    };
    window.addEventListener('pointermove', handleCardSpotlight, { passive: true });

    return () => {
      if (spotlightRaf) cancelAnimationFrame(spotlightRaf);
      window.removeEventListener('scroll', updateActive);
      window.removeEventListener('resize', updateActive);
      window.removeEventListener('pointermove', handleCardSpotlight);
      observer.disconnect();
    };
  }, []);

  const jumpToSection = useCallback((id) => {
    const target = document.getElementById(id);
    if (target) {
      spatialAudio.chime(560);
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, []);

  const handleModeChange = useCallback((mode) => {
    setOrbitMode(mode);
    spatialAudio.chime(mode === 'eclipse' ? 440 : mode === 'nova' || mode === 'supernova' ? 580 : 680);
  }, []);

  const handleToggleAudio = useCallback(() => {
    const next = spatialAudio.toggle();
    setAudioOn(next);
  }, []);

  const handleSelectService = useCallback(
    (service) => {
      setSelectedService({ ...service, _ts: Date.now() });
      jumpToSection('connect');
    },
    [jumpToSection]
  );

  return (
    <div className={`noid-app-root theme-mode-${orbitMode}`}>
      <OrbitCanvas orbitMode={orbitMode} onScrollProgress={handleScrollProgress} />

      <NavbarHUD
        activeChapter={activeChapter}
        scrollProgress={scrollProgress}
        onOpenSubscribe={() => {
          spatialAudio.chime(620);
          setSubscribeOpen(true);
        }}
        onOpenShare={() => {
          spatialAudio.chime(640);
          setShareOpen(true);
        }}
        onJumpTo={jumpToSection}
      />

      <SpatialHUDFrame
        orbitMode={orbitMode}
        onChangeMode={handleModeChange}
        audioOn={audioOn}
        onToggleAudio={handleToggleAudio}
        velocity={velocity}
        activeChapter={activeChapter}
        scrollProgress={scrollProgress}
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
          onOpenSubscribe={() => {
            spatialAudio.chime(620);
            setSubscribeOpen(true);
          }}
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
