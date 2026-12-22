import { useEffect, useRef, useState } from 'react';
import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion';
import { ArrowLeft, Factory, Layers, ShieldCheck } from 'lucide-react';
import { PRIMARY_SERVICES, SECONDARY_SERVICES } from '../data/services.js';
import { RouteLink } from '../context/RouterContext.jsx';

function StackCard({ service, index, total, trackProgress, enableMotion }) {
  const isLast = index === total - 1;
  const start = index / total;
  const end = Math.min(1, (index + 1) / total);
  const scale = useTransform(trackProgress, [start, end], [1, isLast ? 1 : 0.94]);
  const numLabel = String(index + 1).padStart(2, '0');
  const isWideImage = service.imageWidth / service.imageHeight > 1.5;

  return (
    <div className="stack-card-slot">
      <motion.article
        className="stack-card-inner"
        style={enableMotion ? { scale } : undefined}
      >
        <div className="stack-card-content">
          <div>
            <div className="stack-card-num" aria-hidden="true">
              {numLabel}
            </div>
            <h3>{service.shortTitle}</h3>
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

          <RouteLink to={service.path} className="editorial-link">
            <span>למדריך התקלות, הבדיקות ופרטי השירות</span>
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
      </motion.article>
    </div>
  );
}

export function StickyServiceStack({ stopMotion = false }) {
  const trackRef = useRef(null);
  const prefersReduced = useReducedMotion();
  const [isDesktop, setIsDesktop] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return undefined;
    const mq = window.matchMedia('(min-width: 1121px)');
    const update = () => setIsDesktop(mq.matches);
    update();
    mq.addEventListener('change', update);
    return () => mq.removeEventListener('change', update);
  }, []);

  const { scrollYProgress } = useScroll({
    target: trackRef,
    offset: ['start start', 'end end'],
  });

  const enableMotion = isDesktop && !prefersReduced && !stopMotion;
  const barrierService = SECONDARY_SERVICES[0];
  const shutterService = SECONDARY_SERVICES[1];

  return (
    <section id="services" className="stack-section" aria-labelledby="services-heading">
      <div className="container">
        <div className="stack-header">
          <h2 id="services-heading">כל מה שצריך כדי לפתוח בביטחון</h2>
          <p>
            פתרונות תיקון והתקנה לבית הפרטי, לבניין המשותף ולעסק. לחצו על כל תחום למדריך תקלות מלא ולרשימת תיוג מהירה לוואטסאפ.
          </p>
        </div>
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
          <h3>פתרונות משלימים לבניינים, מסחר ותעשייה</h3>
          <div className="secondary-dark-grid">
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
                  <span>לפתרונות שערים כבדים ותעשייה</span>
                  <ArrowLeft size={15} strokeWidth={1.6} aria-hidden="true" />
                </span>
              </div>
            </RouteLink>
          </div>
        </div>
      </div>
    </section>
  );
}
