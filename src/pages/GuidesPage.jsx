import { ArrowLeft, Info, MessageCircle, Phone } from 'lucide-react';
import { SITE, buildWhatsAppUrl } from '../config/site.js';
import { GUIDES } from '../data/guides.js';
import { RouteLink } from '../context/RouterContext.jsx';
import { ContactSection } from '../components/ContactSection.jsx';
import { trackPhoneClick, trackWhatsAppClick } from '../utils/analytics.js';

export function GuidesPage() {
  const waHref = buildWhatsAppUrl('שלום עדן, קראתי את המדריך באתר ואשמח להתייעץ לגבי השער / דלת המוסך.');

  return (
    <>
      <section className="inner-hero-dark">
        <div className="container">
          <nav className="breadcrumbs" aria-label="פירורי לחם">
            <RouteLink to="/">דף הבית</RouteLink>
            <span aria-hidden="true">/</span>
            <span aria-current="page">מדריכים מקצועיים</span>
          </nav>

          <h1 style={{ marginBottom: 14 }}>מדריכים מקצועיים לתיקון ותחזוקת שערים ודלתות מוסך</h1>
          <p style={{ color: 'var(--color-on-dark-muted)', maxWidth: '60ch', fontSize: '1.08rem' }}>
            תשובות מקצועיות וישירות לשאלות הנפוצות ביותר של בעלי בתים פרטיים, ועדי בתים ועסקים על קפיצים, מנועים, עיניות בטיחות ותחזוקה נכונה.
          </p>
        </div>
      </section>

      <section className="section section-stone">
        <div className="container">
          <div className="guides-list">
            {GUIDES.map((guide) => (
              <article key={guide.slug} id={guide.slug} className="guide-article">
                <span className="guide-category">{guide.category}</span>
                <h2>{guide.title}</h2>

                <div className="direct-answer-box-light">
                  <div className="direct-answer-label">
                    <Info size={16} strokeWidth={1.6} aria-hidden="true" />
                    <span>התשובה בקצרה</span>
                  </div>
                  <p>{guide.directAnswer}</p>
                </div>

                <ul className="guide-points">
                  {guide.keyPoints.map((pt) => (
                    <li key={pt}>{pt}</li>
                  ))}
                </ul>

                <div className="hero-cta-row" style={{ justifyContent: 'flex-start' }}>
                  <RouteLink to={guide.relatedServicePath} className="btn btn-outline">
                    <span>לעמוד השירות המלא</span>
                    <ArrowLeft size={16} strokeWidth={1.6} aria-hidden="true" />
                  </RouteLink>
                  <a
                    href={waHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn btn-whatsapp"
                    onClick={() => trackWhatsAppClick('guides_page', guide.slug)}
                  >
                    <MessageCircle size={16} strokeWidth={1.6} aria-hidden="true" />
                    <span>שלחו לנו תמונה להתייעצות</span>
                  </a>
                  <a
                    href={SITE.phoneHref}
                    className="btn btn-ghost"
                    onClick={() => trackPhoneClick('guides_page')}
                  >
                    <Phone size={16} strokeWidth={1.6} aria-hidden="true" />
                    <span className="phone-ltr">{SITE.phoneDisplay}</span>
                  </a>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <ContactSection />
    </>
  );
}
