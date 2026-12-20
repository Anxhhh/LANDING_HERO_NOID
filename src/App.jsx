import React, { useCallback, useEffect, useRef, useState } from 'react';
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
import ProductPopup from './components/ProductPopup';
import { CHAPTERS } from './three/OrbitScene';
import { STOREFRONT_SERVICES } from './data/orbitData';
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
  const [popupProduct, setPopupProduct] = useState(null);

  const lastChapterRef = useRef(0);
  const autoPopupShownRef = useRef(false);

  const handleScrollProgress = useCallback((progress, scrollY, vel = 0) => {
    setScrollProgress(progress);
    setVelocity(vel);
    setPromoVisible(scrollY > 90);
  }, []);

  // Unlock Web Audio on first user interaction so section-scroll one-shots work cleanly
  useEffect(() => {
    const unlock = () => {
      spatialAudio.unlock();
    };
    window.addEventListener('pointerdown', unlock, { passive: true, once: true });
    window.addEventListener('touchstart', unlock, { passive: true, once: true });
    window.addEventListener('keydown', unlock, { passive: true, once: true });
    window.addEventListener('wheel', unlock, { passive: true, once: true });
    return () => {
      window.removeEventListener('pointerdown', unlock);
      window.removeEventListener('touchstart', unlock);
      window.removeEventListener('keydown', unlock);
      window.removeEventListener('wheel', unlock);
    };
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

      if (bestIdx !== lastChapterRef.current) {
        lastChapterRef.current = bestIdx;
        // Fire universal spatial synth one-shot when crossing sections
        spatialAudio.playTransitionOneShot(bestIdx);
      }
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
            // Auto-pop-up featured product once when visiting Aarav Mehta Identity stage
            if (entry.target.id === 'identity' && !autoPopupShownRef.current) {
              autoPopupShownRef.current = true;
              const featured = STOREFRONT_SERVICES[0];
              if (featured) {
                setPopupProduct({ ...featured, _key: Date.now() });
              }
            }
          }
        });
      },
      { threshold: 0.14, rootMargin: '0px 0px -40px 0px' }
    );
    sections.forEach((sec) => observer.observe(sec));

    let spotlightRaf = 0;
    const handleCardSpotlight = (e) => {
      const card = e.target.closest?.('.project-card, .service-card');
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
      spatialAudio.unlock();
      spatialAudio.chime(560);
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, []);

  const handleModeChange = useCallback((mode) => {
    spatialAudio.unlock();
    setOrbitMode(mode);
    spatialAudio.setMode(mode);
    spatialAudio.playTransitionOneShot(mode === 'eclipse' ? 0 : mode === 'supernova' ? 2 : 4);
  }, []);

  const handleToggleAudio = useCallback(() => {
    const next = spatialAudio.toggle();
    setAudioOn(next);
  }, []);

  const handleSelectService = useCallback((service) => {
    spatialAudio.unlock();
    spatialAudio.chime(600);
    setPopupProduct({ ...service, _key: Date.now() });
  }, []);

  const handleEnquireFromPopup = useCallback(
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
          orbitMode={orbitMode}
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
          onTriggerProductPopup={() => {
            spatialAudio.unlock();
            spatialAudio.chime(620);
            setPopupProduct({ ...STOREFRONT_SERVICES[0], _key: Date.now() });
          }}
        />

        <PortfolioSection />

        <ServicesSection onSelectService={handleSelectService} />

        <CollabSection selectedService={selectedService} />

        <FooterSection />
      </main>

      <FloatingPromoPill visible={promoVisible} handle={handle} />

      <ProductPopup
        product={popupProduct}
        orbitMode={orbitMode}
        onClose={() => setPopupProduct(null)}
        onEnquire={handleEnquireFromPopup}
        autoHideMs={6000}
      />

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
