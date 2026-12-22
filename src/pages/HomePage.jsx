import { ArrowLeft, Clock, MapPin, MessageCircle, Phone } from 'lucide-react';
import { SITE, buildWhatsAppUrl } from '../config/site.js';
import { AREAS } from '../data/areas.js';
import { HOME_FAQS } from '../data/homeFaqs.js';
import { RouteLink } from '../context/RouterContext.jsx';
import { FaultWizard } from '../components/FaultWizard.jsx';
import { StickyServiceStack } from '../components/StickyServiceStack.jsx';
import { FaqAccordion } from '../components/FaqAccordion.jsx';
import { ContactSection } from '../components/ContactSection.jsx';
import { HoursSummary } from '../components/HoursSummary.jsx';
import { HeroEntrance, HeroParallaxMedia, RevealInView } from '../components/MotionEffects.jsx';
import { trackPhoneClick, trackWhatsAppClick } from '../utils/analytics.js';

const PHILOSOPHY_POINTS = [
  {
    title: 'ניידת שירות מאובזרת',
    body: 'מגיעים עם ציוד אבחון וחלפים נפוצים (קפיצים, כבלים, עיניות בטיחות, קבלים ושלטים) לטיפול מהיר במקום.',
  },
  {
    title: 'הצעת מחיר ברורה מראש',
    body: 'מסבירים בפשטות מה התקלה ומה נדרש לתקן או להתקין, ונותנים הצעת מחיר מסודרת לפני שמתחילים לעבוד.',
  },
  {
    title: 'בטיחות לפני הכול',
    body: 'כל תיקון או התקנה מסתיימים בבדיקת תנועה חלקה, איזון משקל, האטה רכה וכיול עיניות בטיחות.',
  },
  {
    title: 'קשר אישי בלי מתווכים',
    body: 'בלי מוקדים ובלי טלפון שבור: מדברים ישירות עם עדן בניטה מהשיחה הראשונה ועד למסירה.',
  },
  {
    title: 'פריסה ארצית ממודיעין',
    body: 'מרכז השירות בישפרו סנטר מודיעין (סמוך לכביש 431 וכביש 1) מאפשר הגעה מהירה לכל אזורי הארץ.',
  },
  {
    title: 'עסק שומר שבת',
    body: "זמינים א'-ה' בין 07:00 ל-20:00 ובימי שישי בין 07:00 ל-14:00. בשבת ובחגים העסק סגור.",
  },
];

const PROCESS_STEPS = [
  {
    num: '01',
    title: 'מדברים בטלפון או שולחים תמונה',
    body: 'חייגו 050-627-2090 או שלחו תמונה או סרטון קצר בוואטסאפ. לרוב נזהה את התקלה כבר לפני ההגעה.',
  },
  {
    num: '02',
    title: 'אבחון והצעת מחיר מסודרת',
    body: 'בודקים את השער או דלת המוסך ומסכמים מחיר ולוח זמנים ברור לפני תחילת העבודה.',
  },
  {
    num: '03',
    title: 'תיקון או התקנה נקייה במקום',
    body: 'החלפת קפיצים, כבלים, מנועים, לוחות פיקוד, שלטים, או התקנת דלת חניה ושער חשמלי בהתאמה אישית.',
  },
  {
    num: '04',
    title: 'בדיקת בטיחות ומסירה',
    body: 'בדיקת פעולה שקטה, כיול גבולות ועיניות בטיחות, והסבר קצר על פתיחה ידנית בחירום.',
  },
];

export function HomePage({ stopMotion = false }) {
  const heroWaUrl = buildWhatsAppUrl(
    'שלום עדן, אשמח לעזרה או הצעת מחיר לשער חשמלי / דלת חניה מתרוממת.'
  );

  return (
    <>
      <section className="hero-section">
        <HeroParallaxMedia stopMotion={stopMotion}>
          <img
            src="/images/hero-garage-door.jpg"
            alt="דלת חניה מתרוממת מפנלים חלקים בגוון אנתרציט בבית פרטי מודרני בישראל"
            className="hero-bg-img"
            width="1440"
            height="810"
            loading="eager"
            fetchpriority="high"
          />
          <div className="hero-scrim" aria-hidden="true" />
        </HeroParallaxMedia>

        <div className="container">
          <div className="hero-content">
            <HeroEntrance delay={0}>
              <h1 className="hero-title">תיקון מהיר. התקנה מדויקת.</h1>
            </HeroEntrance>

            <HeroEntrance delay={0.08}>
              <p className="hero-subtitle">
                טכנאי שערים חשמליים ודלתות מוסך מתרוממות מפנלים מבודדים: תיקון תקלות, החלפת קפיצים ומנועים והתקנות בהתאמה אישית לבתים פרטיים, ועדי בתים ועסקים בכל הארץ.
              </p>
            </HeroEntrance>

            <HeroEntrance delay={0.14} className="hero-cta-wrap">
              <div className="hero-cta-row">
                <a
                  href={SITE.phoneHref}
                  className="btn btn-stone"
                  onClick={() => trackPhoneClick('hero')}
                >
                  <Phone size={17} strokeWidth={1.6} aria-hidden="true" />
                  <span>
                    חייגו עכשיו <span className="phone-ltr">{SITE.phoneDisplay}</span>
                  </span>
                </a>
                <a
                  href={heroWaUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-outline-light"
                  onClick={() => trackWhatsAppClick('hero', 'photo_quote')}
                >
                  <MessageCircle size={17} strokeWidth={1.6} aria-hidden="true" />
                  <span>שלחו תמונה בוואטסאפ</span>
                </a>
              </div>
            </HeroEntrance>

            <HeroEntrance delay={0.2} className="hero-meta-wrap">
              <div className="hero-meta-strip">
                <span className="hero-meta-item">
                  <MapPin size={16} strokeWidth={1.6} aria-hidden="true" />
                  <span>פריסה ארצית (מרכז שירות בישפרו סנטר מודיעין)</span>
                </span>
                <span className="hero-meta-item tabular-nums">
                  <Clock size={16} strokeWidth={1.6} aria-hidden="true" />
                  <span>
                    <HoursSummary />
                  </span>
                </span>
              </div>
            </HeroEntrance>
          </div>
        </div>
      </section>

      <section className="wizard-split-section" aria-labelledby="wizard-intro-heading">
        <div className="container wizard-split-grid">
          <RevealInView stopMotion={stopMotion} className="wizard-intro-col">
            <h2 id="wizard-intro-heading">בדיקת תקלה או הצעת מחיר ב-3 שלבים פשוטים</h2>
            <p className="wizard-intro-text">
              השער החשמלי לא נפתח? קפיץ נשבר בדלת המוסך? מתכננים דלת חניה חדשה? בחרו את סוג המערכת והתקלה, ותקבלו הודעה מוכנה ישירות לוואטסאפ של {SITE.ownerName}.
            </p>
            <p className="wizard-safety-note">
              חשוב לבטיחות: אם קפיץ נשבר, כבל נקרע או שהדלת עקומה, אל תפעילו את המנוע ואל תנסו להרים את הדלת בכוח.
            </p>
          </RevealInView>

          <RevealInView stopMotion={stopMotion} delay={0.08}>
            <FaultWizard />
          </RevealInView>
        </div>
      </section>

      <StickyServiceStack stopMotion={stopMotion} />

      <section className="section section-stone" aria-labelledby="trust-heading">
        <div className="container philosophy-grid">
          <RevealInView stopMotion={stopMotion} className="philosophy-col">
            <h2 id="trust-heading">שירות אישי ומקצועי של {SITE.ownerName}</h2>
            <p className="philosophy-lead">
              בין אם השער נתקע בבוקר בדרך לעבודה ובין אם אתם מתכננים דלת חניה מתרוממת חדשה לבית, אתם מדברים ישירות עם הטכנאי שמגיע אליכם לשטח. עבודה נקייה, חלקים איכותיים והצעת מחיר ברורה מראש.
            </p>
            <a
              href={SITE.phoneHref}
              className="editorial-link"
              onClick={() => trackPhoneClick('philosophy_section')}
            >
              <span>מדברים ישירות עם עדן</span>
              <ArrowLeft size={16} strokeWidth={1.6} aria-hidden="true" />
            </a>
          </RevealInView>

          <div className="philosophy-cards">
            {PHILOSOPHY_POINTS.map((item, idx) => (
              <RevealInView
                key={item.title}
                stopMotion={stopMotion}
                delay={Math.min(idx * 0.05, 0.2)}
              >
                <article className="philosophy-card">
                  <h3>{item.title}</h3>
                  <p>{item.body}</p>
                </article>
              </RevealInView>
            ))}
          </div>
        </div>
      </section>

      <section className="section moss-section" aria-labelledby="process-heading">
        <div className="container">
          <RevealInView stopMotion={stopMotion} className="section-head">
            <h2 id="process-heading">כך השירות עובד</h2>
            <p>
              מהשיחה או התמונה הראשונה בוואטסאפ ועד שהשער או הדלת עובדים חלק, שקט ובטוח.
            </p>
          </RevealInView>

          <ol className="process-list">
            {PROCESS_STEPS.map((step, idx) => (
              <li key={step.num} className="process-item">
                <RevealInView stopMotion={stopMotion} delay={idx * 0.07}>
                  <span className="process-num" aria-hidden="true">
                    {step.num}
                  </span>
                  <h3>{step.title}</h3>
                  <p>{step.body}</p>
                </RevealInView>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section id="areas" className="section section-stone areas-band" aria-labelledby="areas-heading">
        <div className="container">
          <RevealInView stopMotion={stopMotion} className="section-head">
            <h2 id="areas-heading">שירות בפריסה ארצית</h2>
            <p className="areas-lead">
              יוצאים מרחוב הסתת 20 בישפרו סנטר מודיעין ומגיעים לבתים פרטיים, ועדי בתים ועסקים בכל הארץ. בחרו אזור לפרטים:
            </p>
          </RevealInView>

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
                  <span className="editorial-link" style={{ marginTop: 'auto' }}>
                    <span>לפרטים על האזור</span>
                    <ArrowLeft size={15} strokeWidth={1.6} aria-hidden="true" />
                  </span>
                </RouteLink>
              </RevealInView>
            ))}
          </div>
        </div>
      </section>

      <section id="faq" className="section section-stone" aria-labelledby="faq-heading">
        <div className="container faq-split">
          <RevealInView stopMotion={stopMotion} className="section-head faq-intro-head">
            <h2 id="faq-heading">שאלות נפוצות</h2>
            <p style={{ marginBottom: 20 }}>
              לא בטוחים למה השער נתקע? שלחו תמונה או סרטון קצר בוואטסאפ ונכוון אתכם מיד.
            </p>
            <RouteLink to="/guides/" className="editorial-link">
              <span>לכל המדריכים המקצועיים שלנו</span>
              <ArrowLeft size={16} strokeWidth={1.6} aria-hidden="true" />
            </RouteLink>
          </RevealInView>

          <FaqAccordion items={HOME_FAQS} />
        </div>
      </section>

      <ContactSection />
    </>
  );
}
