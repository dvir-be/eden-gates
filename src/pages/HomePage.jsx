import { CityDirectory } from '../components/CityNavigation.jsx';
import { GuideLinks } from './GuidesPage.jsx';
import { ResponsiveImage } from '../components/ResponsiveImage.jsx';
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
import { RouteLink, useRouter } from '../context/RouterContext.jsx';
import { FaultWizard } from '../components/FaultWizard.jsx';
import { FaqAccordion } from '../components/FaqAccordion.jsx';
import { ContactSection } from '../components/ContactSection.jsx';
import { HoursSummary } from '../components/HoursSummary.jsx';
import { HeroEntrance, RevealInView } from '../components/MotionEffects.jsx';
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
    desc: 'שערים כבדים ושערים קונזוליים, תיקוני מנועים ולוחות פיקוד',
    to: '/electric-gates/',
    Icon: Factory,
  },
];

const TRUST_POINTS = [
  {
    Icon: Wrench,
    title: 'תיאום ישיר עם עדן',
    body: 'בשיחה עם עדן תוכלו לתאר את התקלה, לשאול על עלות הביקור ולקבוע מועד להגעה.',
  },
  {
    Icon: Truck,
    title: 'ציוד וחלפים לתיקון במקום',
    body: 'תיאור התקלה מראש עוזר לנו להגיע עם הציוד והחלפים המתאימים, כמו קפיצים, כבלים ועיניות בטיחות.',
  },
  {
    Icon: ShieldCheck,
    title: 'הצעת מחיר ובדיקת בטיחות',
    body: 'לפני התיקון תקבלו הסבר והצעת מחיר. בסיום נבדוק את פעולת השער ואת מנגנוני הבטיחות.',
  },
  {
    Icon: MapPin,
    title: 'שירות בבית ובעסק בכל הארץ',
    body: 'מגיעים אליכם לתיקון השער או למדידת הפתח לפני התקנה. בחניון משותף אפשר לתאם את הביקור עם ועד הבית או עם חברת הניהול.',
  },
];

const PROCESS_STEPS = [
  {
    num: '01',
    title: 'מדברים בטלפון או שולחים תמונה',
    body: 'חייגו 050-627-2090 או תארו את התקלה בטופס הקצר. אם כבר יש לכם תמונה, אפשר לצרף אותה בוואטסאפ. אל תפעילו שער תקול לצורך צילום.',
  },
  {
    num: '02',
    title: 'אבחון והצעת מחיר מסודרת',
    body: 'נבדוק את השער או את דלת המוסך ונסביר מה נדרש. לפני תחילת העבודה נסכם את המחיר ואת לוח הזמנים.',
  },
  {
    num: '03',
    title: 'תיקון או התקנה',
    body: 'בתיקון מחליפים לפי הצורך חלקים כמו קפיצים, כבלים ומנועים. בהתקנה חדשה מתאימים את השער או את הדלת למידות הפתח.',
  },
  {
    num: '04',
    title: 'בדיקת בטיחות והסבר על השימוש',
    body: 'נבדוק שהשער נפתח ונסגר כראוי ושאמצעי הבטיחות פועלים. נסביר איך להשתמש במערכת ומה לעשות בהפסקת חשמל.',
  },
];

export function HomePage({ stopMotion = false }) {
  const { contactMessage, activeCity } = useRouter();
  const heroWaUrl = buildWhatsAppUrl(
    contactMessage || 'שלום עדן, אשמח להתייעץ ולקבל הצעת מחיר.'
  );

  return (
    <>
      <section className="hero-section">
        <div className="container hero-grid">
          <div className="hero-copy-col">
            <HeroEntrance delay={0}>
              <h1 className="hero-title">
                <span className="hero-title-line">דלתות חניה מתרוממות</span>
                <span className="hero-title-line">ושערים חשמליים</span>
                <span className="hero-title-accent">{activeCity ? 'תיקון והתקנה ב' + activeCity.name : 'תיקון והתקנה בהתאמה אישית'}</span>
              </h1>
            </HeroEntrance>

            <HeroEntrance delay={0.07}>
              <p className="hero-subtitle">
                השער לא נסגר או שהרכב תקוע בחניה? דברו ישירות עם {SITE.ownerName} לתיאום תיקון או מדידה. שירות לבתים פרטיים, לוועדי בתים ולעסקים.
              </p>
            </HeroEntrance>

            <HeroEntrance delay={0.13}>
              <div className="hero-cta-row">
                <a
                  href={SITE.phoneHref}
                  className="btn btn-primary"
                  onClick={() => trackPhoneClick('hero')}
                >
                  <Phone size={18} aria-hidden="true" />
                  <span>
                    חייגו עכשיו <span className="phone-ltr">{SITE.phoneDisplay}</span>
                  </span>
                </a>
                <a
                  href={heroWaUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-whatsapp"
                  onClick={() => trackWhatsAppClick('hero', 'general')}
                >
                  <MessageCircle size={18} aria-hidden="true" />
                  <span>כתבו לעדן בוואטסאפ</span>
                </a>
              </div>
            </HeroEntrance>

            <HeroEntrance delay={0.18}>
              <div className="hero-meta-strip">
                <span className="hero-meta-item">
                  <MapPin size={17} aria-hidden="true" />
                  <span>{activeCity ? 'שירות ב' + activeCity.name : SITE.serviceAreaHeadline}</span>
                </span>
                <span className="hero-meta-item tabular-nums">
                  <Clock size={17} aria-hidden="true" />
                  <span>
                    <HoursSummary />
                  </span>
                </span>
              </div>
            </HeroEntrance>
          </div>

          <HeroEntrance delay={0.1}>
            <FaultWizard />
          </HeroEntrance>
        </div>
      </section>

      <section className="hero-showcase-band" aria-label="תצוגת דלת חניה מתרוממת בבית פרטי בישראל">
        <div className="container">
          <RevealInView stopMotion={stopMotion}>
            <figure className="hero-photo-frame" style={{ margin: 0 }}>
              <ResponsiveImage
                src="/images/hero-garage-door.jpg"
                alt="דלת חניה מתרוממת מפנלים חלקים בגוון אנתרציט בבית פרטי"
                width="1440"
                height="810"
                loading="eager"
                fetchpriority="high"
              />
              <figcaption className="hero-photo-caption">
                <span>דלת חניה בגוון אנתרציט, להמחשה</span>
                <RouteLink to="/garage-doors/" className="hero-caption-link">
                  לעמוד דלתות מוסך
                </RouteLink>
              </figcaption>
            </figure>
          </RevealInView>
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
          <RevealInView stopMotion={stopMotion} className="section-head">
            <h2 id="services-heading">השירותים המרכזיים שלנו</h2>
            <p>
              בחרו את סוג השער או הדלת כדי לראות אילו תקלות אנחנו פותרים, מה כדאי לספר לטכנאי ואיך לפנות לעדן בוואטסאפ.
            </p>
          </RevealInView>

          <div className="primary-services-grid">
            {PRIMARY_SERVICES.map((service, idx) => {
              const isWide = service.imageWidth / service.imageHeight > 1.5;
              return (
                <RevealInView
                  key={service.slug}
                  stopMotion={stopMotion}
                  delay={Math.min(idx * 0.06, 0.18)}
                  className="card-reveal-cell"
                >
                  <RouteLink to={service.path} className="service-photo-card">
                    <div
                      className={`service-photo-wrap${isWide ? ' service-photo-wrap-wide' : ''}`}
                    >
                      {service.slug === 'fault-repairs-and-springs' ? (
                        <div className="repair-sign"><Wrench aria-hidden="true" size={46} />
                          <span>שער תקוע או דלת עקומה?</span>
                          <small>הפסיקו את ההפעלה והתרחקו מהפתח</small>
                        </div>
                      ) : <ResponsiveImage
                        src={service.image}
                        alt={service.imageAlt}
                        width={service.imageWidth}
                        height={service.imageHeight}
                        loading="lazy"
                      />}
                    </div>
                    <div className="service-card-body">
                      <h3>{service.shortTitle}</h3>
                      <p>{service.summary}</p>
                      <span className="service-card-cta">
                        <span>למדריך התקלות ולפרטי השירות</span>
                        <ArrowLeft size={16} aria-hidden="true" />
                      </span>
                    </div>
                  </RouteLink>
                </RevealInView>
              );
            })}
          </div>

          <h3 className="secondary-services-head">שירותים משלימים לבניינים, עסקים ותעשייה</h3>
          <div className="secondary-services-grid">
            {SECONDARY_SERVICES.map((service, idx) => (
              <RevealInView
                key={service.slug}
                stopMotion={stopMotion}
                delay={idx * 0.07}
                className="card-reveal-cell"
              >
                <RouteLink to={service.path} className="secondary-service-row">
                  <ResponsiveImage
                    src={service.image}
                    alt={service.imageAlt}
                    width={service.imageWidth}
                    height={service.imageHeight}
                    className={
                      service.slug === 'arm-barriers' ? 'secondary-img-barrier' : undefined
                    }
                    loading="lazy"
                  />
                  <div className="secondary-service-content">
                    <h4>{service.shortTitle}</h4>
                    <p>{service.summary}</p>
                    <span className="service-card-cta">
                      <span>לעמוד השירות המלא</span>
                      <ArrowLeft size={15} aria-hidden="true" />
                    </span>
                  </div>
                </RouteLink>
              </RevealInView>
            ))}
          </div>
        </div>
      </section>

      <section className="section section-low" aria-labelledby="trust-heading">
        <div className="container">
          <RevealInView stopMotion={stopMotion} className="section-head">
            <h2 id="trust-heading">למה לקוחות בוחרים בעדן שערים חשמליים</h2>
            <p>
              אפשר להתייעץ עם עדן לפני ביקור ולברר מה כוללת הצעת המחיר.
            </p>
          </RevealInView>

          <div className="trust-split">
            <RevealInView stopMotion={stopMotion} className="trust-visual-block">
              <GuideLinks title="מה קורה אצלכם בחניה?" slugs={['photocell-gate-wont-close','broken-garage-door-spring','repair-vs-replace-gate-motor','parking-barrier-building-committee','gate-remote-not-working','electric-gate-installation-cost']} />
              <RouteLink to="/guides/" className="btn btn-outline">לכל המדריכים</RouteLink>
            </RevealInView>

            <ul className="trust-list">
              {TRUST_POINTS.map(({ Icon, title, body }, idx) => (
                <li key={title} className="trust-list-item">
                  <span className="trust-icon-box" aria-hidden="true">
                    <Icon size={21} />
                  </span>
                  <RevealInView stopMotion={stopMotion} delay={Math.min(idx * 0.05, 0.15)}>
                    <h3>{title}</h3>
                    <p>{body}</p>
                  </RevealInView>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <section className="section section-anthracite" aria-labelledby="process-heading">
        <div className="container">
          <RevealInView stopMotion={stopMotion} className="section-head">
            <h2 id="process-heading">איך מתנהל ביקור של טכנאי?</h2>
            <p style={{ color: '#CBD5E1' }}>
              ארבעה שלבים מהשיחה הראשונה ועד לבדיקת הבטיחות.
            </p>
          </RevealInView>

          <div className="process-grid">
            {PROCESS_STEPS.map((step, idx) => (
              <RevealInView
                key={step.num}
                stopMotion={stopMotion}
                delay={idx * 0.06}
                className="card-reveal-cell"
              >
                <div className="process-step">
                  <span className="process-step-num" aria-hidden="true">
                    {step.num}
                  </span>
                  <h3>{step.title}</h3>
                  <p>{step.body}</p>
                </div>
              </RevealInView>
            ))}
          </div>
        </div>
      </section>

      <section id="areas" className="section" aria-labelledby="areas-heading">
        <div className="container">
          <RevealInView stopMotion={stopMotion} className="section-head">
            <h2 id="areas-heading">אזורי שירות ותיאום ביקור</h2>
            <p>
              מגיעים לבתים פרטיים, לבניינים משותפים ולעסקים בכל הארץ. בחרו שירות ועיר, או פתחו את עמוד האזור שלכם כדי לראות יישובים נוספים.
            </p>
          </RevealInView>

          <CityDirectory />
          <div className="areas-grid">
            {AREAS.map((area, idx) => (
              <RevealInView
                key={area.slug}
                stopMotion={stopMotion}
                delay={Math.min(idx * 0.05, 0.2)}
                className="area-card-reveal"
              >
                <RouteLink to={area.path} className="area-link-card">
                  <div className="area-link-top">
                    <h3>{area.name}</h3>
                    <span className="area-badge">{area.badge}</span>
                  </div>
                  <p className="area-cities-preview">
                    {area.cities.slice(0, 7).join(', ')} ועוד.
                  </p>
                  <span className="service-card-cta">
                    <span>לפרטים על האזור</span>
                    <ArrowLeft size={15} aria-hidden="true" />
                  </span>
                </RouteLink>
              </RevealInView>
            ))}
          </div>
        </div>
      </section>

      <section id="faq" className="section section-low" aria-labelledby="faq-heading">
        <div className="container">
          <RevealInView stopMotion={stopMotion} className="section-head">
            <h2 id="faq-heading">שאלות נפוצות</h2>
            <p>
              כאן תמצאו מידע על תקלות בשערים ובדלתות מוסך, על עלויות התיקון ועל תיאום ביקור.
            </p>
          </RevealInView>
          <FaqAccordion items={HOME_FAQS} />
          <div style={{ marginTop: 24 }}>
            <RouteLink to="/guides/" className="btn btn-outline faq-guides-cta">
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
