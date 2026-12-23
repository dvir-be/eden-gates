import { useEffect, useState } from 'react';
import { SITE, buildWhatsAppUrl } from '../config/site.js';
import { SERVICES } from '../data/services.js';
import { AREAS } from '../data/areas.js';
import { RouteLink, useRouter } from '../context/RouterContext.jsx';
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

  const { contactMessage } = useRouter();
  const waHref = buildWhatsAppUrl(contactMessage || 'שלום עדן, אשמח לייעוץ או הצעת מחיר לשער חשמלי / דלת מוסך.');

  return (
    <footer className="site-footer">
      <div className="container">
        <div className="footer-grid">
          <div className="footer-col">
            <RouteLink to="/" className="brand-route-link" aria-label={SITE.brandName}>
              <BrandLogo inverted />
            </RouteLink>
            <p className="footer-desc">
              תיקון, שדרוג והתקנה של דלתות חניה מתרוממות, שערים חשמליים, מנועים, מחסומי זרוע ותריסי גלילה בפריסה ארצית ממודיעין-מכבים-רעות.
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
            <h2>פרטי התקשרות ושעות</h2>
            <ul className="footer-links">
              <li>מענה אישי: {SITE.ownerName}</li>
              <li>
                <a
                  href={SITE.phoneHref}
                  className="phone-ltr"
                  onClick={() => trackPhoneClick('footer')}
                >
                  {SITE.phoneDisplay}
                </a>
              </li>
              <li>
                <a
                  href={waHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => trackWhatsAppClick('footer', 'general')}
                >
                  פנייה ישירה בוואטסאפ
                </a>
              </li>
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
                  מיקום ב-Google Maps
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

        <details className="privacy-note">
          <summary>פרטיות ומדידת שימוש באתר</summary>
          <p>האתר מודד ביקורים ומקורות הגעה באמצעות Vercel Web Analytics. אנחנו סופרים לחיצות על חיוג ועל וואטסאפ לפי יום, עמוד, סוג כפתור ומקור הגעה. המונים נשמרים בסיכום מצטבר ללא שם, מספר טלפון או תוכן הפנייה.</p>
          <p>פתיחת וואטסאפ מעבירה אליו את טיוטת ההודעה. תוכלו לערוך אותה לפני השליחה לעדן. מומלץ להימנע מצירוף קודי כניסה ופרטים של דיירים אחרים.</p>
        </details>
        <div className="footer-bottom">
          <span>
            © {year} {SITE.brandName}. כל הזכויות שמורות.
          </span>
          <span>
            עסק שומר שבת | התמונות באתר להמחשה
          </span>
        </div>
      </div>
    </footer>
  );
}
