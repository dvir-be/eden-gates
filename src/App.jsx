import { CityNavigation } from './components/CityNavigation.jsx';
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { MotionConfig } from 'framer-motion';
import { RouterProvider, RouteLink, useRouter } from './context/RouterContext.jsx';
import { Header } from './components/Header.jsx';
import { Footer } from './components/Footer.jsx';
import { AccessibilityWidget } from './components/AccessibilityWidget.jsx';
import { MobileStickyBar } from './components/MobileStickyBar.jsx';
import { HomePage } from './pages/HomePage.jsx';
import { ServicePage } from './pages/ServicePage.jsx';
import { AreaPage } from './pages/AreaPage.jsx';
import { GuidesPage, GuidePage } from './pages/GuidesPage.jsx';

function PageView({ stopMotion }) {
  const { route } = useRouter();

  if (route.type === 'home') {
    return <HomePage stopMotion={stopMotion} />;
  }
  if (route.type === 'service') {
    return <ServicePage key={route.path} service={route.service} />;
  }
  if (route.type === 'area') {
    return <AreaPage key={route.area.slug} area={route.area} />;
  }
  if (route.type === 'guide') {
    return <GuidePage key={route.path} guide={route.guide} modified={route.modified} />;
  }
  if (route.type === 'guides') {
    return <GuidesPage />;
  }

  return (
    <section className="inner-hero">
      <div className="container" style={{ maxWidth: 680 }}>
        <h1 style={{ fontSize: '2.2rem', fontWeight: 800, marginBottom: 14 }}>
          העמוד שחיפשתם לא נמצא
        </h1>
        <p style={{ color: 'var(--color-ink-secondary)', marginBottom: 24 }}>
          ייתכן שהקישור השתנה. תוכלו לחזור לדף הבית או לפנות ישירות לעדן שערים חשמליים.
        </p>
        <RouteLink to="/" className="btn btn-primary">
          חזרה לדף הבית
        </RouteLink>
      </div>
    </section>
  );
}

const useIsomorphicLayoutEffect = typeof window !== 'undefined' ? useLayoutEffect : useEffect;

export function App({ initialPath = '/' }) {
  const [stopMotion, setStopMotion] = useState(false);
  const [a11yOpen, setA11yOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const a11yReturnFocusRef = useRef(null);
  const skipLinkRef = useRef(null);
  const headerWrapRef = useRef(null);
  const curtainRef = useRef(null);
  const footerWrapRef = useRef(null);
  const stickyBarWrapRef = useRef(null);

  const handleOpenA11y = useCallback((triggerEl) => {
    a11yReturnFocusRef.current = triggerEl || null;
    setMenuOpen(false);
    setA11yOpen(true);
  }, []);

  const handleCloseA11y = useCallback(() => {
    setA11yOpen(false);
  }, []);

  const isOverlayOpen = menuOpen || a11yOpen;

  useIsomorphicLayoutEffect(() => {
    if (typeof document === 'undefined') return undefined;
    const root = document.documentElement;
    root.classList.toggle('overlay-open', isOverlayOpen);

    if (skipLinkRef.current) skipLinkRef.current.inert = isOverlayOpen;
    if (headerWrapRef.current) headerWrapRef.current.inert = a11yOpen;
    [curtainRef.current, footerWrapRef.current, stickyBarWrapRef.current].forEach((el) => {
      if (el) el.inert = isOverlayOpen;
    });

    return () => {
      root.classList.remove('overlay-open');
      if (skipLinkRef.current) skipLinkRef.current.inert = false;
      if (headerWrapRef.current) headerWrapRef.current.inert = false;
      [curtainRef.current, footerWrapRef.current, stickyBarWrapRef.current].forEach((el) => {
        if (el) el.inert = false;
      });
    };
  }, [isOverlayOpen, a11yOpen]);

  return (
    <MotionConfig reducedMotion={stopMotion ? 'always' : 'user'}>
      <RouterProvider initialPath={initialPath}>
        <a ref={skipLinkRef} href="#main-content" className="skip-link">
          דילוג לתוכן המרכזי
        </a>
        <div ref={headerWrapRef}>
          <Header
            menuOpen={menuOpen}
            setMenuOpen={setMenuOpen}
            a11yOpen={a11yOpen}
            onOpenA11y={handleOpenA11y}
            stopMotion={stopMotion}
          />
        </div>
        <div ref={curtainRef}>
          <main id="main-content" tabIndex={-1}>
            <CityNavigation />
            <PageView stopMotion={stopMotion} />
          </main>
        </div>
        <div ref={footerWrapRef}>
          <Footer />
        </div>
        <div ref={stickyBarWrapRef}>
          <MobileStickyBar />
        </div>
        <AccessibilityWidget
          open={a11yOpen}
          inertFab={isOverlayOpen}
          onOpen={handleOpenA11y}
          onClose={handleCloseA11y}
          returnFocusRef={a11yReturnFocusRef}
          onStopMotionChange={setStopMotion}
        />
      </RouterProvider>
    </MotionConfig>
  );
}
