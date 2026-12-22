import { useEffect, useRef, useState } from 'react';
import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion';
import { ArrowLeft, Factory, Layers, ShieldCheck } from 'lucide-react';
import { PRIMARY_SERVICES, SECONDARY_SERVICES } from '../data/services.js';
import { RouteLink } from '../context/RouterContext.jsx';
import { RevealInView } from './MotionEffects.jsx';

function StackCard({ service, index, total, trackProgress, enableMotion }) {
  const isLast = index === total - 1;
  const steps = Math.max(1, total - 1);
  const start = index / steps;
  const end = Math.min(1, (index + 1) / steps);
  const scale = useTransform(trackProgress, [start, end], [1, isLast ? 1 : 0.94]);
  const dimOpacity = useTransform(trackProgress, [start, end], [0, isLast ? 0 : 0.44]);
  const numLabel = String(index + 1).padStart(2, '0');
  const isWideImage = service.imageWidth / service.imageHeight > 1.5;

  return (
    <div className="stack-card-slot" style={{ zIndex: index + 1 }}>
      <motion.article
        className="stack-card-inner"
        style={enableMotion ? { scale } : { scale: 1 }}
      >
        <div className="stack-card-content">
          <div className="stack-card-top">
            <div className="stack-card-heading-row">
              <div className="stack-card-num" aria-hidden="true">
                {numLabel}
              </div>
              <h3>{service.shortTitle}</h3>
            </div>
            <p className="stack-card-desc">{service.summary}</p>
          </div>

          <ul className="stack-card-points">
            {service.highlights.slice(0, 3).map((item) => (
              <li key={item}>
                <span aria-hidden="true">/</span>
                <span>{item}</span>
              </li>
            ))}
          </ul>

          <RouteLink to={service.path} className="btn btn-outline-light stack-card-cta">
            <span>לפרטי השירות והזמנת טכנאי</span>
            <ArrowLeft size={16} strokeWidth={1.6} aria-hidden="true" />
          </RouteLink>
        </div>

        <div className={`stack-card-img-wrap${isWideImage ? ' stack-card-img-wrap-wide' : ''}`}>
          <img
            src={service.image}
            alt={service.imageAlt}
            className="stack-card-img"
            width={service.imageWidth}
            height={service.imageHeight}
            loading="lazy"
          />
        </div>

        <motion.div
          className="stack-card-dim"
          aria-hidden="true"
          style={enableMotion ? { opacity: dimOpacity } : { opacity: 0 }}
        />
      </motion.article>
    </div>
  );
}

export function StickyServiceStack({ stopMotion = false }) {
  const trackRef = useRef(null);
  const prefersReduced = useReducedMotion();
  const [canAnimateStack, setCanAnimateStack] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined') return undefined;
    const update = () => {
      const largeText = document.documentElement.classList.contains('a11y-large-text');
      const w = window.innerWidth;
      const h = window.innerHeight;
      const fitsDesktop = w >= 901 && h >= 680;
      const fitsPhone = w <= 540 && h >= 640;
      setCanAnimateStack(!largeText && (fitsDesktop || fitsPhone));
    };
    update();
    window.addEventListener('resize', update);
    const observer = new MutationObserver(update);
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['class'],
    });
    return () => {
      window.removeEventListener('resize', update);
      observer.disconnect();
    };
  }, []);

  const { scrollYProgress } = useScroll({
    target: trackRef,
    offset: ['start start', 'end end'],
  });

  const enableMotion = canAnimateStack && !prefersReduced && !stopMotion;
  const barrierService = SECONDARY_SERVICES[0];
  const shutterService = SECONDARY_SERVICES[1];

  return (
    <section id="services" className="stack-section" aria-labelledby="services-heading">
      <div className="container">
        <RevealInView stopMotion={stopMotion} className="stack-header">
          <h2 id="services-heading">כל הפתרונות לשערים ודלתות חניה במקום אחד</h2>
          <p>
            תיקון והתקנה לבית הפרטי, לבניין המשותף ולעסק. לחצו על כל תחום לפירוט תקלות נפוצות, בדיקות ראשוניות והזמנת טכנאי.
          </p>
        </RevealInView>
      </div>

      <div ref={trackRef} className="stack-cards-track">
        {PRIMARY_SERVICES.map((service, idx) => (
          <StackCard
            key={service.slug}
            service={service}
            index={idx}
            total={PRIMARY_SERVICES.length}
            trackProgress={scrollYProgress}
            enableMotion={enableMotion}
          />
        ))}
      </div>

      <div className="container">
        <div className="secondary-dark-block">
          <RevealInView stopMotion={stopMotion}>
            <h3>פתרונות משלימים לבניינים, ועדי בתים ועסקים</h3>
          </RevealInView>
          <div className="secondary-dark-grid">
            <RevealInView stopMotion={stopMotion} delay={0}>
              <RouteLink to={barrierService.path} className="secondary-dark-card">
                <div className="secondary-dark-thumb-wrap">
                  <img
                    src={barrierService.image}
                    alt={barrierService.imageAlt}
                    className="secondary-dark-thumb secondary-dark-thumb-barrier"
                    width={barrierService.imageWidth}
                    height={barrierService.imageHeight}
                    loading="lazy"
                  />
                </div>
                <div className="secondary-dark-body">
                  <ShieldCheck size={24} strokeWidth={1.5} aria-hidden="true" />
                  <h4>{barrierService.shortTitle}</h4>
                  <p>{barrierService.summary}</p>
                  <span className="editorial-link" style={{ marginTop: 'auto' }}>
                    <span>לעמוד מחסומי זרוע</span>
                    <ArrowLeft size={15} strokeWidth={1.6} aria-hidden="true" />
                  </span>
                </div>
              </RouteLink>
            </RevealInView>

            <RevealInView stopMotion={stopMotion} delay={0.08}>
              <RouteLink to={shutterService.path} className="secondary-dark-card">
                <div className="secondary-dark-thumb-wrap">
                  <img
                    src={shutterService.image}
                    alt={shutterService.imageAlt}
                    className="secondary-dark-thumb"
                    width={shutterService.imageWidth}
                    height={shutterService.imageHeight}
                    loading="lazy"
                  />
                </div>
                <div className="secondary-dark-body">
                  <Layers size={24} strokeWidth={1.5} aria-hidden="true" />
                  <h4>{shutterService.shortTitle}</h4>
                  <p>{shutterService.summary}</p>
                  <span className="editorial-link" style={{ marginTop: 'auto' }}>
                    <span>לעמוד תריסי גלילה ותריסי אש</span>
                    <ArrowLeft size={15} strokeWidth={1.6} aria-hidden="true" />
                  </span>
                </div>
              </RouteLink>
            </RevealInView>

            <RevealInView stopMotion={stopMotion} delay={0.16}>
              <RouteLink to="/electric-gates/" className="secondary-dark-card">
                <div className="secondary-dark-thumb-wrap">
                  <img
                    src="/images/sliding-electric-gate.jpg"
                    alt="שער כניסה חשמלי תעשייתי ופרטי מאלומיניום שחור מט"
                    className="secondary-dark-thumb"
                    width={1440}
                    height={1080}
                    loading="lazy"
                  />
                </div>
                <div className="secondary-dark-body">
                  <Factory size={24} strokeWidth={1.5} aria-hidden="true" />
                  <h4>שערים ודלתות למסחר ותעשייה</h4>
                  <p>
                    שערים כבדים, שערי הזזה קונזוליים, מנועים טבולי שמן לעומס גבוה ודלתות למחסנים ולמתחמים מסחריים בכל הארץ.
                  </p>
                  <span className="editorial-link" style={{ marginTop: 'auto' }}>
                    <span>לשערים כבדים ותעשייה</span>
                    <ArrowLeft size={15} strokeWidth={1.6} aria-hidden="true" />
                  </span>
                </div>
              </RouteLink>
            </RevealInView>
          </div>
        </div>
      </div>
    </section>
  );
}
