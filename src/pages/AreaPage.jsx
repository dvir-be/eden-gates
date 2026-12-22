import { ArrowLeft, Info, MapPin, MessageCircle, Phone } from 'lucide-react';
import { SITE, buildWhatsAppUrl } from '../config/site.js';
import { SERVICES } from '../data/services.js';
import { AREAS } from '../data/areas.js';
import { RouteLink } from '../context/RouterContext.jsx';
import { FaqAccordion } from '../components/FaqAccordion.jsx';
import { ContactSection } from '../components/ContactSection.jsx';
import { trackPhoneClick, trackWhatsAppClick } from '../utils/analytics.js';

export function AreaPage({ area }) {
  const otherAreas = AREAS.filter((a) => a.slug !== area.slug);
  const waHref = buildWhatsAppUrl(
    `שלום עדן, אני פונה ${area.fromLabel} בנושא שער חשמלי / דלת מוסך.`
  );

  return (
    <>
      <section className="inner-hero-dark">
        <div className="container">
          <nav className="breadcrumbs" aria-label="פירורי לחם">
            <RouteLink to="/">דף הבית</RouteLink>
            <span aria-hidden="true">/</span>
            <RouteLink to="/#areas">אזורי שירות</RouteLink>
            <span aria-hidden="true">/</span>
            <span aria-current="page">{area.name}</span>
          </nav>

          <div className="inner-hero-grid">
            <div>
              <h1>{area.title}</h1>

              <div className="direct-answer-box">
                <div className="direct-answer-label">
                  <Info size={16} strokeWidth={1.6} aria-hidden="true" />
                  <span>שירות מקומי {area.inLabel}</span>
                </div>
                <p>{area.directAnswer}</p>
              </div>

              <div className="hero-cta-row" style={{ justifyContent: 'flex-start' }}>
                <a
                  href={SITE.phoneHref}
                  className="btn btn-stone"
                  onClick={() => trackPhoneClick(`area_hero_${area.slug}`)}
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
                  onClick={() => trackWhatsAppClick(`area_hero_${area.slug}`, area.name)}
                >
                  <MessageCircle size={17} strokeWidth={1.6} aria-hidden="true" />
                  <span>שליחת הודעה בוואטסאפ</span>
                </a>
              </div>
            </div>

            <div className="inner-hero-photo inner-hero-photo-wide">
              <img
                src="/images/hero-garage-door.jpg"
                alt={`שירות דלתות חניה ושערים חשמליים ${area.inLabel}`}
                width={1440}
                height={810}
                loading="eager"
                fetchpriority="high"
              />
            </div>
          </div>
        </div>
      </section>

      <section className="section section-stone">
        <div className="container">
          <div className="section-head">
            <h2>יישובים וערים מרכזיות {area.inLabel}</h2>
            <p>{area.localContext}</p>
          </div>

          <div className="city-tags-wrap" style={{ marginBottom: 48 }}>
            {area.cities.map((city) => (
              <span key={city} className="city-tag">
                <MapPin size={14} strokeWidth={1.6} style={{ color: 'var(--c-accent)' }} aria-hidden="true" />
                <span>{city}</span>
              </span>
            ))}
          </div>

          <div className="section-head">
            <h2>השירותים הזמינים {area.inLabel}</h2>
          </div>

          <div className="areas-grid">
            {SERVICES.map((service) => (
              <RouteLink key={service.slug} to={service.path} className="area-link-card">
                <h3>{service.shortTitle}</h3>
                <p className="area-cities-preview">{service.summary}</p>
                <span className="editorial-link" style={{ marginTop: 'auto' }}>
                  <span>לפירוט השירות</span>
                  <ArrowLeft size={15} strokeWidth={1.6} aria-hidden="true" />
                </span>
              </RouteLink>
            ))}
          </div>
        </div>
      </section>

      <section className="section section-concrete">
        <div className="container faq-split">
          <div className="section-head" style={{ marginBottom: 0 }}>
            <h2>שאלות נפוצות {area.inLabel}</h2>
          </div>
          <FaqAccordion items={area.faqs} />
        </div>
      </section>

      <section className="section section-stone">
        <div className="container">
          <div className="section-head">
            <h2>אזורי שירות נוספים בפריסה הארצית</h2>
          </div>
          <div className="areas-grid">
            {otherAreas.map((other) => (
              <RouteLink key={other.slug} to={other.path} className="area-link-card">
                <div className="area-link-top">
                  <h3>{other.name}</h3>
                  <span className="area-badge">{other.badge}</span>
                </div>
                <p className="area-cities-preview">{other.cities.slice(0, 6).join(', ')}.</p>
              </RouteLink>
            ))}
          </div>
        </div>
      </section>

      <ContactSection />
    </>
  );
}
