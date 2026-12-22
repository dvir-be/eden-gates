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
import { trackPhoneClick, trackWhatsAppClick } from '../utils/analytics.js';

const PHILOSOPHY_POINTS = [
  {
    title: 'רכב שירות מאובזר',
    body: 'ציוד אבחון וחלפים נפוצים (קפיצים, כבלים, עיניות, קבלים ושלטים) לטיפול מהיר ומדויק בשטח.',
  },
  {
    title: 'הצעת מחיר ברורה מראש',
    body: 'מסבירים בפשטות מה נדרש לתקן או להתקין ומציגים הצעת מחיר שקופה לפני שמתחילים בעבודה.',
  },
  {
    title: 'בטיחות לפני הכול',
    body: 'כל תיקון או התקנה מסתיימים בבדיקת תנועה, איזון, עצירה רכה וכיול עיניות בטיחות.',
  },
  {
    title: 'קשר אישי וישיר',
    body: 'מדברים ישירות עם עדן בניטה מהשיחה הראשונה ועד למסירה, בלי מוקדי תיווך ובלי פערי מידע.',
  },
  {
    title: 'פריסה ארצית ממודיעין',
    body: 'הבסיס ברחוב הסתת 20 בישפרו סנטר (סמוך לכביש 431 וכביש 1) מאפשר הגעה מהירה לכל אזורי הארץ.',
  },
  {
    title: 'עסק שומר שבת',
    body: "זמינים א'-ה' בין 07:00 ל-20:00 ובימי שישי בין 07:00 ל-14:00. בשבת ובחגים העסק סגור.",
  },
];

const PROCESS_STEPS = [
  {
    num: '01',
    title: 'פנייה מהירה בטלפון או בוואטסאפ',
    body: 'חייגו 050-627-2090 או מלאו את האשף. תמונה או סרטון קצר עוזרים לזהות את התקלה כבר מרחוק.',
  },
  {
    num: '02',
    title: 'אבחון והצעת מחיר ברורה',
    body: 'בודקים את המערכת ומסכמים את היקף העבודה והמחיר בצורה שקופה לפני תחילת הביצוע.',
  },
  {
    num: '03',
    title: 'תיקון או התקנה מקצועית',
    body: 'ביצוע נקי ומדויק של החלפת קפיצים, מנועים, לוחות פיקוד, דלתות חניה מתרוממות או שערים חדשים.',
  },
  {
    num: '04',
    title: 'בדיקת בטיחות ומסירה',
    body: 'בדיקת פעולה חלקה ושקטה, כיול גבולות ועיניות, והדרכה קצרה על פתיחה ידנית בחירום.',
  },
];

export function HomePage({ stopMotion = false }) {
  const heroWaUrl = buildWhatsAppUrl(
    'שלום עדן, אשמח לאבחון מהיר או הצעת מחיר לשער חשמלי / דלת חניה מתרוממת.'
  );

  return (
    <>
      <section className="hero-section">
        <div className="hero-media">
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
        </div>

        <div className="container">
          <div className="hero-content">
            <h1 className="hero-title">תיקון מהיר. התקנה מדויקת.</h1>

            <p className="hero-subtitle">
              תיקון והתקנה של דלתות חניה מתרוממות מפנלים מבודדים ושערים חשמליים בהתאמה אישית לבתים פרטיים, בניינים ועסקים. שירות אישי של {SITE.ownerName} בפריסה ארצית מהבסיס במודיעין-מכבים-רעות.
            </p>

            <div className="hero-cta-row">
              <a
                href={SITE.phoneHref}
                className="btn btn-stone"
                onClick={() => trackPhoneClick('hero')}
              >
                <Phone size={17} strokeWidth={1.6} aria-hidden="true" />
                <span>
                  התקשרו עכשיו <span className="phone-ltr">{SITE.phoneDisplay}</span>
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

            <div className="hero-meta-strip">
              <span className="hero-meta-item">
                <MapPin size={16} strokeWidth={1.6} aria-hidden="true" />
                <span>פריסה ארצית (בסיס בישפרו סנטר מודיעין)</span>
              </span>
              <span className="hero-meta-item tabular-nums">
                <Clock size={16} strokeWidth={1.6} aria-hidden="true" />
                <span>
                  <HoursSummary />
                </span>
              </span>
            </div>
          </div>
        </div>
      </section>

      <section className="wizard-split-section" aria-labelledby="wizard-intro-heading">
        <div className="container wizard-split-grid">
          <div className="wizard-intro-col">
            <h2 id="wizard-intro-heading">אבחון תקלה או הצעת מחיר ב-3 צעדים</h2>
            <p className="wizard-intro-text">
              השער לא נפתח? מתכננים דלת מוסך חדשה? בחרו את סוג המערכת והשירות, והמשיכו להודעה מסודרת בוואטסאפ או לטופס יצירת הקשר מול {SITE.ownerName}.
            </p>
            <p className="wizard-safety-note">
              הנחיית בטיחות: אם קפיץ נשבר, כבל נקרע או שהדלת יצאה מאיזון, הפסיקו להפעיל את המנוע והתרחקו מהפתח. אל תנסו להרים דלת מוסך בכוח.
            </p>
          </div>

          <FaultWizard />
        </div>
      </section>

      <StickyServiceStack stopMotion={stopMotion} />

      <section className="section section-stone" aria-labelledby="trust-heading">
        <div className="container philosophy-grid">
          <div className="philosophy-col">
            <h2 id="trust-heading">שירות אישי ומקצועי מבית {SITE.ownerName}</h2>
            <p className="philosophy-lead">
              בין אם הדלת נתקעה הבוקר ובין אם אתם מתכננים כניסה אדריכלית חדשה לבית, אתם מדברים ישירות עם איש המקצוע שמגיע לשטח. מתחילים בהבנת הצורך, מסבירים את האפשרויות ומסיימים בבדיקת בטיחות מלאה.
            </p>
            <a
              href={SITE.phoneHref}
              className="editorial-link"
              onClick={() => trackPhoneClick('philosophy_section')}
            >
              <span>מדברים ישירות עם עדן</span>
              <ArrowLeft size={16} strokeWidth={1.6} aria-hidden="true" />
            </a>
          </div>

          <div className="philosophy-cards">
            {PHILOSOPHY_POINTS.map((item) => (
              <article key={item.title} className="philosophy-card">
                <h3>{item.title}</h3>
                <p>{item.body}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="section moss-section" aria-labelledby="process-heading">
        <div className="container">
          <div className="section-head">
            <h2 id="process-heading">כך השירות עובד</h2>
            <p>
              מהפנייה הראשונה בטלפון או בוואטסאפ ועד לפתיחה חלקה, שקטה ובטוחה.
            </p>
          </div>

          <ol className="process-list">
            {PROCESS_STEPS.map((step) => (
              <li key={step.num} className="process-item">
                <span className="process-num" aria-hidden="true">
                  {step.num}
                </span>
                <h3>{step.title}</h3>
                <p>{step.body}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section id="areas" className="section section-stone areas-band" aria-labelledby="areas-heading">
        <div className="container">
          <div className="section-head">
            <h2 id="areas-heading">שירות בפריסה ארצית</h2>
            <p className="areas-lead">
              יוצאים מרחוב הסתת 20 בישפרו סנטר מודיעין ומגיעים לבתים, בניינים ועסקים בכל הארץ. בחרו אזור למידע מקומי:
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
                <span className="editorial-link" style={{ marginTop: 'auto' }}>
                  <span>לעמוד האזור</span>
                  <ArrowLeft size={15} strokeWidth={1.6} aria-hidden="true" />
                </span>
              </RouteLink>
            ))}
          </div>
        </div>
      </section>

      <section id="faq" className="section section-stone" aria-labelledby="faq-heading">
        <div className="container faq-split">
          <div className="section-head" style={{ marginBottom: 0 }}>
            <h2 id="faq-heading">שאלות נפוצות</h2>
            <p style={{ marginBottom: 24 }}>
              לא בטוחים מה מקור התקלה? תמונה ותיאור קצר בוואטסאפ יעזרו לנו לכוון אתכם מיד.
            </p>
            <RouteLink to="/guides/" className="editorial-link">
              <span>לכל המדריכים המקצועיים שלנו</span>
              <ArrowLeft size={16} strokeWidth={1.6} aria-hidden="true" />
            </RouteLink>
          </div>

          <FaqAccordion items={HOME_FAQS} />
        </div>
      </section>

      <ContactSection />
    </>
  );
}
