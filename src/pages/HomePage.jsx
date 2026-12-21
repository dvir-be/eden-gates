import {
  ArrowLeft,
  Building2,
  CheckCircle2,
  Clock,
  Factory,
  Home,
  MapPin,
  MessageCircle,
  Phone,
  ShieldCheck,
  Store,
  Truck,
  Wrench,
} from 'lucide-react';
import { SITE, buildWhatsAppUrl } from '../config/site.js';
import { PRIMARY_SERVICES, SECONDARY_SERVICES } from '../data/services.js';
import { AREAS } from '../data/areas.js';
import { HOME_FAQS } from '../data/homeFaqs.js';
import { RouteLink } from '../context/RouterContext.jsx';
import { FaultWizard } from '../components/FaultWizard.jsx';
import { FaqAccordion } from '../components/FaqAccordion.jsx';
import { ContactSection } from '../components/ContactSection.jsx';
import { trackPhoneClick, trackWhatsAppClick } from '../utils/analytics.js';

const SEGMENTS = [
  {
    title: 'בתים פרטיים ווילות',
    desc: 'דלתות חניה מתרוממות ושערי כניסה מעוצבים',
    to: '/garage-doors/',
    Icon: Home,
  },
  {
    title: 'בנייני מגורים וועדי בתים',
    desc: 'מחסומי זרוע, פתיחה סלולרית ומנועים לעומס גבוה',
    to: '/arm-barriers/',
    Icon: Building2,
  },
  {
    title: 'עסקים ומתחמי מסחר',
    desc: 'תריסי גלילה חשמליים, תריסי אש ושירות שוטף',
    to: '/rolling-shutters/',
    Icon: Store,
  },
  {
    title: 'מפעלים ותעשייה',
    desc: 'שערים כבדים, קונזוליים ותיקוני מנועים ובקרה',
    to: '/electric-gates/',
    Icon: Factory,
  },
];

const TRUST_POINTS = [
  {
    Icon: Wrench,
    title: 'שירות אישי וישיר מבית עדן בניטה',
    body: 'מדברים ישירות עם איש המקצוע שמגיע לשטח, בלי מוקדי תיווך ובלי פערי מידע בין השיחה לביצוע.',
  },
  {
    Icon: Truck,
    title: 'רכב שירות מאובזר ופתרון בביקור אחד',
    body: 'אנו מגיעים עם ציוד אבחון וחלפים נפוצים (קפיצים, כבלים, עיניות, קבלים, שלטים ומנועים) כדי להחזיר את השער לעבודה במהירות.',
  },
  {
    Icon: ShieldCheck,
    title: 'בטיחות מלאה ושקיפות במחיר לפני עבודה',
    body: 'כל תיקון או התקנה מתחילים בהסבר ברור ובהצעת מחיר מסודרת מראש, ומסתיימים בבדיקת עיניות בטיחות, איזון ועצירה רכה.',
  },
  {
    Icon: MapPin,
    title: 'פריסה ארצית מהבסיס במודיעין-מכבים-רעות',
    body: 'מיקום אסטרטגי בישפרו סנטר מודיעין (על כביש 431 וכביש 1) המאפשר הגעה מהירה למודיעין, המרכז, השפלה, ירושלים ושאר הארץ.',
  },
];

const PROCESS_STEPS = [
  {
    num: '01',
    title: 'פנייה מהירה או תמונה בוואטסאפ',
    body: 'חייגו 050-627-2090 או מלאו את אשף 3 הצעדים. תמונה או סרטון קצר עוזרים לזהות את התקלה כבר מרחוק.',
  },
  {
    num: '02',
    title: 'אבחון והצעת מחיר ברורה מראש',
    body: 'מקבלים הסבר פשוט מה צריך לתקן או להתקין והצעת מחיר הוגנת לפני תחילת העבודה.',
  },
  {
    num: '03',
    title: 'תיקון או התקנה בחלפים איכותיים',
    body: 'ביצוע נקי ומדויק של החלפת קפיצים, מנועים, לוחות פיקוד, דלתות חניה או שערים חדשים.',
  },
  {
    num: '04',
    title: 'בדיקת בטיחות מלאה ומסירה',
    body: 'בדיקת איזון, כיוון גבולות תנועה, כיול עיניות בטיחות והדרכה קצרה על פתיחה ידנית בחירום.',
  },
];

export function HomePage() {
  const heroWaUrl = buildWhatsAppUrl(
    'שלום עדן, אשמח לאבחון מהיר או הצעת מחיר לשער חשמלי / דלת חניה מתרוממת.'
  );

  return (
    <>
      <section className="hero-section">
        <div className="container hero-grid">
          <div className="hero-copy-col">
            <h1 className="hero-title">
              דלתות חניה מתרוממות ושערים חשמליים:{' '}
              <span className="hero-title-accent">תיקון מהיר והתקנה בהתאמה אישית</span>
            </h1>

            <p className="hero-subtitle">
              שירות מקצועי ואישי מבית {SITE.ownerName} לבתים פרטיים, בניינים ועסקים בפריסה ארצית מהבסיס במודיעין. התמחות בדלתות מוסך מפנלים מבודדים, שערי הזזה, כנף וקונזולי, מנועים, קפיצים, עיניות בטיחות, מחסומי זרוע ותריסי גלילה.
            </p>

            <div className="hero-cta-row">
              <a
                href={SITE.phoneHref}
                className="btn btn-primary"
                onClick={() => trackPhoneClick('hero')}
              >
                <Phone size={18} aria-hidden="true" />
                <span>
                  התקשרו עכשיו <span className="phone-ltr">{SITE.phoneDisplay}</span>
                </span>
              </a>
              <a
                href={heroWaUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-whatsapp"
                onClick={() => trackWhatsAppClick('hero', 'photo_quote')}
              >
                <MessageCircle size={18} aria-hidden="true" />
                <span>שלחו תמונה בוואטסאפ</span>
              </a>
            </div>

            <div className="hero-meta-strip">
              <span className="hero-meta-item">
                <MapPin size={17} aria-hidden="true" />
                <span>פריסה ארצית (בסיס בישפרו סנטר מודיעין)</span>
              </span>
              <span className="hero-meta-item tabular-nums">
                <Clock size={17} aria-hidden="true" />
                <span>{SITE.hours.summaryHebrew}</span>
              </span>
            </div>
          </div>

          <FaultWizard />
        </div>
      </section>

      <section className="hero-showcase-band" aria-label="תצוגת דלת חניה מתרוממת בבית פרטי בישראל">
        <div className="container">
          <figure className="hero-photo-frame" style={{ margin: 0 }}>
            <img
              src="/images/hero-garage-door.jpg"
              alt="דלת חניה מתרוממת מפנלים חלקים בגוון אנתרציט בבית פרטי מודרני בישראל"
              width="1440"
              height="810"
              loading="eager"
            />
            <figcaption className="hero-photo-caption">
              <span>דלתות חניה מתרוממות, שערים חשמליים ומנועים בסטנדרט אדריכלי</span>
              <RouteLink to="/garage-doors/" style={{ color: '#DBEAFE', textDecoration: 'underline' }}>
                לעמוד דלתות מוסך
              </RouteLink>
            </figcaption>
          </figure>
        </div>
      </section>

      <nav className="segment-strip" aria-label="תחומי פעילות לפי סוג מבנה">
        <div className="container">
          <div className="segment-grid">
            {SEGMENTS.map(({ title, desc, to, Icon }) => (
              <RouteLink key={title} to={to} className="segment-item">
                <span className="segment-icon" aria-hidden="true">
                  <Icon size={21} />
                </span>
                <span>
                  <span className="segment-title" style={{ display: 'block' }}>
                    {title}
                  </span>
                  <span className="segment-desc" style={{ display: 'block' }}>
                    {desc}
                  </span>
                </span>
              </RouteLink>
            ))}
          </div>
        </div>
      </nav>

      <section id="services" className="section" aria-labelledby="services-heading">
        <div className="container">
          <div className="section-head">
            <h2 id="services-heading">השירותים המרכזיים שלנו</h2>
            <p>
              בחרו את התחום הרלוונטי כדי לקרוא על תקלות נפוצות, בדיקות ראשוניות שאפשר לבצע בבטחה ורשימת תיוג מהירה לשליחה לוואטסאפ.
            </p>
          </div>

          <div className="primary-services-grid">
            {PRIMARY_SERVICES.map((service) => (
              <RouteLink key={service.slug} to={service.path} className="service-photo-card">
                <div className="service-photo-wrap">
                  <img
                    src={service.image}
                    alt={service.imageAlt}
                    width="960"
                    height="600"
                    loading="lazy"
                  />
                </div>
                <div className="service-card-body">
                  <h3>{service.shortTitle}</h3>
                  <p>{service.summary}</p>
                  <span className="service-card-cta">
                    <span>למדריך התקלות ופרטי השירות</span>
                    <ArrowLeft size={16} aria-hidden="true" />
                  </span>
                </div>
              </RouteLink>
            ))}
          </div>

          <h3 className="secondary-services-head">שירותים משלימים לבניינים, עסקים ותעשייה</h3>
          <div className="secondary-services-grid">
            {SECONDARY_SERVICES.map((service) => (
              <RouteLink key={service.slug} to={service.path} className="secondary-service-row">
                <img
                  src={service.image}
                  alt={service.imageAlt}
                  width="480"
                  height="360"
                  loading="lazy"
                />
                <div className="secondary-service-content">
                  <h3>{service.shortTitle}</h3>
                  <p>{service.summary}</p>
                  <span className="service-card-cta">
                    <span>לעמוד השירות המלא</span>
                    <ArrowLeft size={15} aria-hidden="true" />
                  </span>
                </div>
              </RouteLink>
            ))}
          </div>
        </div>
      </section>

      <section className="section section-low" aria-labelledby="trust-heading">
        <div className="container">
          <div className="section-head">
            <h2 id="trust-heading">למה לקוחות בוחרים בעדן שערים חשמליים</h2>
            <p>
              עבודה מסודרת, אמינה ובטיחותית שנמדדת בתוצאה בשטח ולא בהבטחות ריקות.
            </p>
          </div>

          <div className="trust-split">
            <div className="trust-visual-block">
              <img
                src="/images/gate-motor-hardware.jpg"
                alt="מנוע חשמלי לשער הזזה עם פס שיניים מגולוון ועינית בטיחות"
                width="960"
                height="720"
                loading="lazy"
              />
              <div className="trust-owner-note">
                <strong>מענה אישי מאת {SITE.ownerName}:</strong> כל שער או דלת חניה עוברים בדיקת איזון, כיוון כוח ובדיקת חיישני בטיחות לפני המסירה.
              </div>
            </div>

            <ul className="trust-list">
              {TRUST_POINTS.map(({ Icon, title, body }) => (
                <li key={title} className="trust-list-item">
                  <span className="trust-icon-box" aria-hidden="true">
                    <Icon size={21} />
                  </span>
                  <div>
                    <h3>{title}</h3>
                    <p>{body}</p>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <section className="section section-anthracite" aria-labelledby="process-heading">
        <div className="container">
          <div className="section-head">
            <h2 id="process-heading">איך מתנהל השירות ב-4 שלבים ברורים</h2>
            <p style={{ color: '#CBD5E1' }}>
              מהרגע שפניתם ועד שהדלת או השער נפתחים חלק, שקט ובטוח.
            </p>
          </div>

          <div className="process-grid">
            {PROCESS_STEPS.map((step) => (
              <div key={step.num} className="process-step">
                <span className="process-step-num" aria-hidden="true">
                  {step.num}
                </span>
                <h3>{step.title}</h3>
                <p>{step.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="areas" className="section" aria-labelledby="areas-heading">
        <div className="container">
          <div className="section-head">
            <h2 id="areas-heading">שירות בפריסה ארצית מהבסיס במודיעין</h2>
            <p>
              הבסיס שלנו נמצא ברחוב הסתת 20 בישפרו סנטר מודיעין, ואנו מגיעים לתיקונים ולהתקנות בכל האזורים בארץ. בחרו את האזור שלכם למידע מקומי:
            </p>
          </div>

          <div className="areas-grid">
            {AREAS.map((area) => (
              <RouteLink key={area.slug} to={area.path} className="area-link-card">
                <div className="area-link-top">
                  <h3>{area.name}</h3>
                  <span className="area-badge">{area.badge}</span>
                </div>
                <p className="area-cities-preview">
                  {area.cities.slice(0, 7).join(', ')} ועוד.
                </p>
                <span className="service-card-cta">
                  <span>לעמוד האזור</span>
                  <ArrowLeft size={15} aria-hidden="true" />
                </span>
              </RouteLink>
            ))}
          </div>
        </div>
      </section>

      <section id="faq" className="section section-low" aria-labelledby="faq-heading">
        <div className="container">
          <div className="section-head">
            <h2 id="faq-heading">שאלות נפוצות</h2>
            <p>
              תשובות ישירות לשאלות הנפוצות ביותר על תיקון והתקנת דלתות מוסך, שערים חשמליים, מנועים ושעות פעילות.
            </p>
          </div>
          <FaqAccordion items={HOME_FAQS} />
          <div style={{ marginTop: 24 }}>
            <RouteLink to="/guides/" className="btn btn-outline">
              <CheckCircle2 size={17} aria-hidden="true" />
              <span>לכל המדריכים המקצועיים שלנו</span>
            </RouteLink>
          </div>
        </div>
      </section>

      <ContactSection />
    </>
  );
}
