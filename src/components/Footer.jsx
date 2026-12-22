import { useEffect, useState } from 'react';
import { ArrowLeft } from 'lucide-react';
import { SITE, buildWhatsAppUrl } from '../config/site.js';
import { SERVICES } from '../data/services.js';
import { AREAS } from '../data/areas.js';
import { RouteLink } from '../context/RouterContext.jsx';
import { BrandLogo } from './BrandLogo.jsx';
import { HoursSummary } from './HoursSummary.jsx';
import { trackEvent, trackPhoneClick, trackWhatsAppClick } from '../utils/analytics.js';

const BUILD_YEAR = 2026;

export function Footer() {
  const [year, setYear] = useState(BUILD_YEAR);

  useEffect(() => {
    setYear(new Date().getFullYear());
  }, []);

  const activeSocials = [
    { key: 'facebook', label: 'פייסבוק', url: SITE.socialLinks.facebook },
    { key: 'instagram', label: 'אינסטגרם', url: SITE.socialLinks.instagram },
    { key: 'youtube', label: 'יוטיוב', url: SITE.socialLinks.youtube },
    { key: 'tiktok', label: 'טיקטוק', url: SITE.socialLinks.tiktok },
  ].filter((item) => item.url && item.url.trim().startsWith('https://'));

  const waHref = buildWhatsAppUrl('שלום עדן, אשמח לייעוץ או הצעת מחיר לשער חשמלי / דלת מוסך.');

  return (
    <footer className="footer-reveal">
      <div className="container">
        <div className="footer-hero-block">
          <p className="footer-owner-line">
            {SITE.ownerName} | עסק שומר שבת | פריסה ארצית
          </p>
          <h2 className="footer-brand-title">{SITE.brandName}</h2>
          <a
            href={SITE.phoneHref}
            className="footer-mega-phone phone-ltr"
            onClick={() => trackPhoneClick('footer_mega')}
          >
            {SITE.phoneDisplay}
          </a>
          <div className="footer-hero-actions">
            <a
              href={waHref}
              target="_blank"
              rel="noopener noreferrer"
              className="editorial-link"
              onClick={() => trackWhatsAppClick('footer_mega', 'general')}
            >
              <span>דברו איתנו בוואטסאפ</span>
              <ArrowLeft size={16} strokeWidth={1.6} aria-hidden="true" />
            </a>
            <RouteLink to="/#contact" className="editorial-link">
              <span>השאירו פרטים ונחזור אליכם</span>
              <ArrowLeft size={16} strokeWidth={1.6} aria-hidden="true" />
            </RouteLink>
          </div>
        </div>

        <div className="footer-grid">
          <div className="footer-col">
            <RouteLink to="/" className="brand-link" aria-label={SITE.brandName}>
              <BrandLogo />
            </RouteLink>
            <p className="footer-desc">
              תיקון, שדרוג והתקנה של דלתות חניה מתרוממות, שערים חשמליים, מנועים, מחסומי זרוע ותריסי גלילה בפריסה ארצית מהבסיס במודיעין-מכבים-רעות.
            </p>
          </div>

          <div className="footer-col">
            <h2>שירותים מרכזיים</h2>
            <ul className="footer-links">
              {SERVICES.map((service) => (
                <li key={service.slug}>
                  <RouteLink to={service.path}>{service.shortTitle}</RouteLink>
                </li>
              ))}
              <li>
                <RouteLink to="/guides/">מדריכים ופתרון תקלות</RouteLink>
              </li>
            </ul>
          </div>

          <div className="footer-col">
            <h2>אזורי שירות בארץ</h2>
            <ul className="footer-links">
              {AREAS.map((area) => (
                <li key={area.slug}>
                  <RouteLink to={area.path}>{area.name}</RouteLink>
                </li>
              ))}
            </ul>
          </div>

          <div className="footer-col">
            <h2>בסיס השירות והגעה</h2>
            <ul className="footer-links">
              <li>{SITE.location.fullAddressHebrew}</li>
              <li className="tabular-nums">
                <HoursSummary />
              </li>
              <li>
                <a
                  href={SITE.location.googleMapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => trackEvent('maps_click', { source: 'footer' })}
                >
                  פרופיל Google Maps
                </a>
              </li>
              <li>
                <a
                  href={SITE.location.wazeUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => trackEvent('waze_click', { source: 'footer' })}
                >
                  ניווט ב-Waze
                </a>
              </li>
              {activeSocials.map((item) => (
                <li key={item.key}>
                  <a href={item.url} target="_blank" rel="noopener noreferrer">
                    {item.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="footer-bottom">
          <span>
            © {year} {SITE.brandName} ({SITE.ownerName}). כל הזכויות שמורות.
          </span>
          <span>
            נגישות: ניווט מלא במקלדת, הגדלת טקסט וניגודיות גבוהה דרך כפתור הנגישות.
          </span>
        </div>
      </div>
    </footer>
  );
}
