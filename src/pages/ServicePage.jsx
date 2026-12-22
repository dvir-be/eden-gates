import { ArrowLeft, CheckCircle2, Info, MessageCircle, Phone } from 'lucide-react';
import { SITE, buildWhatsAppUrl } from '../config/site.js';
import { SERVICES } from '../data/services.js';
import { AREAS } from '../data/areas.js';
import { RouteLink } from '../context/RouterContext.jsx';
import { DiagnosticChecklist } from '../components/DiagnosticChecklist.jsx';
import { FaqAccordion } from '../components/FaqAccordion.jsx';
import { ContactSection } from '../components/ContactSection.jsx';
import { HoursSummary } from '../components/HoursSummary.jsx';
import { trackPhoneClick, trackWhatsAppClick } from '../utils/analytics.js';

export function ServicePage({ service }) {
  const otherServices = SERVICES.filter((s) => s.slug !== service.slug);
  const waHref = buildWhatsAppUrl(`שלום עדן, אשמח לשירות או הצעת מחיר בנושא: ${service.shortTitle}.`);
  const isWideImage = service.imageWidth / service.imageHeight > 1.5;

  return (
    <>
      <section className="inner-hero-dark">
        <div className="container">
          <nav className="breadcrumbs" aria-label="פירורי לחם">
            <RouteLink to="/">דף הבית</RouteLink>
            <span aria-hidden="true">/</span>
            <span aria-current="page">{service.shortTitle}</span>
          </nav>

          <div className="inner-hero-grid">
            <div>
              <h1>{service.title}</h1>

              <div className="direct-answer-box">
                <div className="direct-answer-label">
                  <Info size={16} strokeWidth={1.6} aria-hidden="true" />
                  <span>תשובה מהירה על השירות</span>
                </div>
                <p>{service.directAnswer}</p>
              </div>

              <div className="hero-cta-row" style={{ justifyContent: 'flex-start' }}>
                <a
                  href={SITE.phoneHref}
                  className="btn btn-stone"
                  onClick={() => trackPhoneClick(`service_hero_${service.slug}`)}
                >
                  <Phone size={17} strokeWidth={1.6} aria-hidden="true" />
                  <span>
                    חייגו עכשיו <span className="phone-ltr">{SITE.phoneDisplay}</span>
                  </span>
                </a>
                <a
                  href={waHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-outline-light"
                  onClick={() => trackWhatsAppClick(`service_hero_${service.slug}`, service.shortTitle)}
                >
                  <MessageCircle size={17} strokeWidth={1.6} aria-hidden="true" />
                  <span>שליחת תמונה בוואטסאפ</span>
                </a>
              </div>
            </div>

            <div className={`inner-hero-photo${isWideImage ? ' inner-hero-photo-wide' : ''}`}>
              <img
                src={service.image}
                alt={service.imageAlt}
                width={service.imageWidth}
                height={service.imageHeight}
                loading="eager"
                fetchpriority="high"
              />
            </div>
          </div>
        </div>
      </section>

      <section className="section section-stone">
        <div className="container inner-two-col">
          <div style={{ display: 'flex', flexDirection: 'column', gap: 44 }}>
            <div>
              <h2 style={{ fontSize: '1.7rem', fontWeight: 600, marginBottom: 16 }}>
                מה כולל השירות
              </h2>
              <ul className="troubleshoot-list">
                {service.highlights.map((item) => (
                  <li key={item}>
                    <CheckCircle2
                      size={19}
                      strokeWidth={1.7}
                      style={{ color: 'var(--c-accent)', marginTop: 2 }}
                      aria-hidden="true"
                    />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h2 style={{ fontSize: '1.7rem', fontWeight: 600, marginBottom: 16 }}>
                תקלות ושירותים נפוצים שאנו פותרים
              </h2>
              <div className="faults-list">
                {service.faultsSolved.map((fault) => (
                  <article key={fault.title} className="fault-row">
                    <h3>{fault.title}</h3>
                    <p>{fault.detail}</p>
                  </article>
                ))}
              </div>
            </div>

            <div>
              <h2 style={{ fontSize: '1.7rem', fontWeight: 600, marginBottom: 16 }}>
                צעדי בדיקה ראשוניים ובטיחות לפני הגעת טכנאי
              </h2>
              <ol className="troubleshoot-list">
                {service.troubleshootingSteps.map((step, index) => (
                  <li key={step}>
                    <span className="step-badge" aria-hidden="true">
                      {index + 1}
                    </span>
                    <span>{step}</span>
                  </li>
                ))}
              </ol>
            </div>
          </div>

          <DiagnosticChecklist
            serviceTitle={service.shortTitle}
            items={service.checklistItems}
          />
        </div>
      </section>

      <section className="section section-concrete" aria-labelledby="service-faq-heading">
        <div className="container faq-split">
          <div className="section-head" style={{ marginBottom: 0 }}>
            <h2 id="service-faq-heading">שאלות נפוצות: {service.shortTitle}</h2>
          </div>
          <FaqAccordion items={service.faqs} />
        </div>
      </section>

      <section className="section section-stone" aria-labelledby="related-services-heading">
        <div className="container">
          <div className="section-head">
            <h2 id="related-services-heading">שירותים נוספים ואזורי פעילות</h2>
            <p>
              אנו זמינים בפריסה ארצית מהבסיס במודיעין-מכבים-רעות לכל שירותי השערים והדלתות.
            </p>
          </div>

          <div className="areas-grid" style={{ marginBottom: 28 }}>
            {otherServices.map((rel) => (
              <RouteLink key={rel.slug} to={rel.path} className="area-link-card">
                <h3>{rel.shortTitle}</h3>
                <p className="area-cities-preview">{rel.summary}</p>
                <span className="editorial-link" style={{ marginTop: 'auto' }}>
                  <span>לעמוד השירות</span>
                  <ArrowLeft size={15} strokeWidth={1.6} aria-hidden="true" />
                </span>
              </RouteLink>
            ))}
          </div>

          <div className="city-tags-wrap">
            {AREAS.map((area) => (
              <RouteLink key={area.slug} to={area.path} className="city-tag">
                {area.name}
              </RouteLink>
            ))}
          </div>
        </div>
      </section>

      <section className="bottom-cta-band">
        <div className="container bottom-cta-inner">
          <div>
            <h2>זקוקים לעזרה או הצעת מחיר עבור {service.shortTitle}?</h2>
            <p>
              דברו ישירות עם {SITE.ownerName} בטלפון או שלחו תמונה קצרה בוואטסאפ. <HoursSummary />.
            </p>
          </div>
          <div className="hero-cta-row">
            <a
              href={SITE.phoneHref}
              className="btn btn-stone"
              onClick={() => trackPhoneClick(`service_bottom_${service.slug}`)}
            >
              <Phone size={17} strokeWidth={1.6} aria-hidden="true" />
              <span className="phone-ltr">{SITE.phoneDisplay}</span>
            </a>
            <a
              href={waHref}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-outline-light"
              onClick={() => trackWhatsAppClick(`service_bottom_${service.slug}`, service.shortTitle)}
            >
              <MessageCircle size={17} strokeWidth={1.6} aria-hidden="true" />
              <span>פתיחת וואטסאפ</span>
            </a>
          </div>
        </div>
      </section>

      <ContactSection defaultService={service.shortTitle} />
    </>
  );
}
