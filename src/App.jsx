import { useState } from 'react';
import { MotionConfig } from 'framer-motion';
import { RouterProvider, RouteLink, useRouter } from './context/RouterContext.jsx';
import { Header } from './components/Header.jsx';
import { Footer } from './components/Footer.jsx';
import { AccessibilityWidget } from './components/AccessibilityWidget.jsx';
import { MobileStickyBar } from './components/MobileStickyBar.jsx';
import { HomePage } from './pages/HomePage.jsx';
import { ServicePage } from './pages/ServicePage.jsx';
import { AreaPage } from './pages/AreaPage.jsx';
import { GuidesPage } from './pages/GuidesPage.jsx';

function PageView({ stopMotion }) {
  const { route } = useRouter();

  if (route.type === 'home') {
    return <HomePage stopMotion={stopMotion} />;
  }
  if (route.type === 'service') {
    return <ServicePage key={route.service.slug} service={route.service} />;
  }
  if (route.type === 'area') {
    return <AreaPage key={route.area.slug} area={route.area} />;
  }
  if (route.type === 'guides') {
    return <GuidesPage />;
  }

  return (
    <section className="inner-hero-dark">
      <div className="container" style={{ maxWidth: 680 }}>
        <h1 style={{ fontSize: '2.2rem', fontWeight: 600, marginBottom: 14 }}>
          העמוד שחיפשתם לא נמצא
        </h1>
        <p style={{ color: 'var(--color-on-dark-muted)', marginBottom: 24 }}>
          ייתכן שהקישור השתנה. תוכלו לחזור לדף הבית או לפנות ישירות לעדן שערים חשמליים.
        </p>
        <RouteLink to="/" className="btn btn-stone">
          חזרה לדף הבית
        </RouteLink>
      </div>
    </section>
  );
}

export function App({ initialPath = '/' }) {
  const [stopMotion, setStopMotion] = useState(false);

  return (
    <MotionConfig reducedMotion={stopMotion ? 'always' : 'user'}>
      <RouterProvider initialPath={initialPath}>
        <div className="noise-overlay" aria-hidden="true" />
        <a href="#main-content" className="skip-link">
          דילוג לתוכן המרכזי
        </a>
        <Header />
        <div className="page-curtain">
          <main id="main-content" tabIndex={-1}>
            <PageView stopMotion={stopMotion} />
          </main>
        </div>
        <Footer />
        <MobileStickyBar />
        <AccessibilityWidget onStopMotionChange={setStopMotion} />
      </RouterProvider>
    </MotionConfig>
  );
}
