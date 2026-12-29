import { useEffect, useRef, useState } from 'react';
import {
  Check,
  Clock,
  Copy,
  MapPin,
  MessageCircle,
  Navigation,
  Phone,
  Send,
} from 'lucide-react';
import { SITE, buildWhatsAppUrl } from '../config/site.js';
import { useRouter } from '../context/RouterContext.jsx';
import {
  trackEvent,
  trackFormSubmit,
  trackPhoneClick,
  trackWhatsAppClick,
} from '../utils/analytics.js';
import { isValidIsraeliPhone } from './FaultWizard.jsx';

const SERVICE_SELECT_OPTIONS = [
  'בירור כללי',
  'דלת חניה מתרוממת / דלת מוסך',
  'שער חשמלי (הזזה, כנף או קונזולי)',
  'מנועים, לוחות פיקוד, עיניות או שלטים',
  'תיקון תקלה, קפיץ, כבל או מסילה',
  'מחסום זרוע / מחסום חניה',
  'תריס גלילה חשמלי / תריס אש',
  'שער או דלת למסחר ותעשייה',
];

export function ContactSection({ defaultService = '' }) {
  const { contactDraft, clearContactDraft, route, activeCity, areaDraft } = useRouter();
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const initialCity = activeCity?.name || areaDraft?.city || '';
  const serviceArea = initialCity ? 'ב' + initialCity : route.area?.inLabel;
  const [city, setCity] = useState(initialCity);
  const [service, setService] = useState(defaultService || 'בירור כללי');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [errorField, setErrorField] = useState('');
  const [statusNote, setStatusNote] = useState('');
  const [fallbackWaUrl, setFallbackWaUrl] = useState('');
  const [isSending, setIsSending] = useState(false);
  const [copied, setCopied] = useState(false);
  const nameInputRef = useRef(null);
  const phoneInputRef = useRef(null);
  const notice = useRef(null);

  useEffect(() => {
    if (statusNote) notice.current?.scrollIntoView({ block: 'center' });
  }, [statusNote]);

  const focusInvalidField = (inputRef) => {
    const el = inputRef.current;
    if (!el) return;
    el.focus({ preventScroll: true });
    const instant =
      typeof document !== 'undefined' &&
      (document.documentElement.classList.contains('a11y-stop-motion') ||
        (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches));
    el.scrollIntoView({ behavior: instant ? 'auto' : 'smooth', block: 'center' });
  };

  const clearSubmissionState = () => {
    if (fallbackWaUrl) setFallbackWaUrl('');
    if (statusNote) setStatusNote('');
    if (error) {
      setError('');
      setErrorField('');
    }
  };

  useEffect(() => {
    setCity(initialCity);
    setFallbackWaUrl('');
    setStatusNote('');
  }, [initialCity]);

  useEffect(() => {
    setService(defaultService || 'בירור כללי');
    setFallbackWaUrl('');
    setStatusNote('');
  }, [defaultService]);

  useEffect(() => {
    if (!contactDraft) return;
    if (contactDraft.name !== undefined) setName(contactDraft.name);
    if (contactDraft.phone !== undefined) setPhone(contactDraft.phone);
    if (contactDraft.city !== undefined) setCity(contactDraft.city);
    if (contactDraft.service !== undefined) setService(contactDraft.service);
    if (contactDraft.message !== undefined) setMessage(contactDraft.message);
    setStatusNote('הפרטים הועברו לטופס. בדקו אותם לפני השליחה.');
    setFallbackWaUrl('');
    setError('');
    setErrorField('');
    clearContactDraft();
  }, [contactDraft, clearContactDraft]);

  const composeText = () => {
    const parts = [
      'שלום עדן, אשמח לעזרה.',
      ...(name.trim() ? [`שם: ${name.trim()}`] : []),
      ...(phone.trim() ? [`טלפון: ${phone.trim()}`] : []),
      `תחום שירות: ${service}`,
    ];
    if (route.guide) parts.push(`מדריך: ${route.guide.shortTitle}`);
    if (route.area) parts.push(`אזור שירות: ${route.area.name}`);
    if (city.trim()) parts.push(`עיר / יישוב: ${city.trim()}`);
    if (message.trim()) parts.push(`פירוט: ${message.trim()}`);
    return parts.join('\n');
  };

  const validate = () => {
    if ((SITE.formSubmitEmail || name.trim()) && name.trim().length < 2) {
      setError('אנא הזינו שם מלא.');
      setErrorField('name');
      setStatusNote('');
      setFallbackWaUrl('');
      focusInvalidField(nameInputRef);
      return false;
    }
    if ((SITE.formSubmitEmail || phone.trim()) && !isValidIsraeliPhone(phone)) {
      setError('אנא הזינו מספר טלפון ישראלי תקין (10 ספרות לנייד או 9 ספרות לנייח).');
      setErrorField('phone');
      setStatusNote('');
      setFallbackWaUrl('');
      focusInvalidField(phoneInputRef);
      return false;
    }
    setError('');
    setErrorField('');
    return true;
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!validate()) return;

    const fullText = composeText();
    const waLink = buildWhatsAppUrl(fullText);
    setFallbackWaUrl(waLink);

    if (SITE.formSubmitEmail) {
      setIsSending(true);
      try {
        const res = await fetch(
          `https://formsubmit.co/ajax/${encodeURIComponent(SITE.formSubmitEmail)}`,
          {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              Accept: 'application/json',
            },
            body: JSON.stringify({
              _subject: `פנייה חדשה מאתר ${SITE.brandName} - ${service}`,
              name: name.trim(),
              phone: phone.trim(),
              city: city.trim(),
              service,
              message: message.trim(),
            }),
          }
        );
        const data = await res.json().catch(() => null);
        if (!res.ok || data?.success === 'false' || data?.success === false) {
          throw new Error('FormSubmit rejected request');
        }
        trackFormSubmit('contact_section', 'formsubmit');
        setStatusNote(
          'הפנייה נשלחה בהצלחה. למענה מיידי או שליחת תמונה של התקלה ניתן לפתוח גם את ההודעה בוואטסאפ.'
        );
      } catch {
        trackEvent('contact_form_error', { source: 'contact_form' });
        setStatusNote(
          'לא הצלחנו לשלוח במייל כרגע. לחצו על הקישור מטה לשליחה מיידית של ההודעה בוואטסאפ של עדן.'
        );
      } finally {
        setIsSending(false);
      }
      return;
    }

    trackEvent('whatsapp_draft', { source: 'contact_form' });
    trackWhatsAppClick('contact_form', service);
    window.open(waLink, '_blank', 'noopener,noreferrer');
    setStatusNote(
      'ההודעה מוכנה. עברו לוואטסאפ, בדקו את הפרטים ולחצו על שליחה.'
    );
  };

  const handleCopySummary = async () => {
    if (!validate()) return;
    try {
      await navigator.clipboard.writeText(composeText());
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2400);
    } catch {
      setStatusNote('ניתן לחייג ישירות למספר 050-627-2090.');
    }
  };

  return (
    <section id="contact" className="section" aria-labelledby="contact-heading">
      <div className="container contact-grid">
        <div className="contact-form-box">
          <h2 id="contact-heading">צרו קשר עם עדן</h2>
          <p className="contact-form-sub">
            {SITE.formSubmitEmail ? 'מלאו שם וטלפון לחזרה.' : 'תארו את התקלה או את העבודה המבוקשת. אפשר לפתוח את ההודעה בוואטסאפ גם בלי להזין שם וטלפון.'} אל תצרפו קוד שער, סיסמה או פרטי גישה.
          </p>

          {statusNote && (
            <div ref={notice} className="form-status-success" role="status">
              <p>{statusNote}</p>
              {fallbackWaUrl && (
                <p style={{ marginTop: 8 }}>
                  <a
                    href={fallbackWaUrl}
                    onClick={() => trackWhatsAppClick('contact_retry', service)}
                    target="_blank"
                    rel="noopener noreferrer"
                    style={{ fontWeight: 800 }}
                  >
                    פתיחת ההודעה המוכנה בוואטסאפ
                  </a>
                </p>
              )}
            </div>
          )}

          {error && (
            <div id="contact-form-error" className="field-error" role="alert">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} noValidate>
            <div className="form-grid-2">
              <div className="wizard-field">
                <label htmlFor="contact-name">שם מלא{!SITE.formSubmitEmail && ' (לא חובה)'}</label>
                <input
                  ref={nameInputRef}
                  id="contact-name"
                  type="text"
                  autoComplete="name"
                  className="field-input"
                  placeholder="השם שלכם"
                  value={name}
                  aria-invalid={errorField === 'name' ? 'true' : undefined}
                  aria-describedby={errorField === 'name' ? 'contact-form-error' : undefined}
                  onChange={(e) => {
                    setName(e.target.value);
                    clearSubmissionState();
                  }}
                  required={Boolean(SITE.formSubmitEmail)}
                />
              </div>

              <div className="wizard-field">
                <label htmlFor="contact-phone">טלפון לחזרה{!SITE.formSubmitEmail && ' (לא חובה)'}</label>
                <input
                  ref={phoneInputRef}
                  id="contact-phone"
                  type="tel"
                  inputMode="tel"
                  autoComplete="tel"
                  dir="ltr"
                  className="field-input"
                  placeholder="050-000-0000"
                  value={phone}
                  aria-invalid={errorField === 'phone' ? 'true' : undefined}
                  aria-describedby={errorField === 'phone' ? 'contact-form-error' : undefined}
                  onChange={(e) => {
                    setPhone(e.target.value);
                    clearSubmissionState();
                  }}
                  required={Boolean(SITE.formSubmitEmail)}
                />
              </div>
            </div>

            <div className="form-grid-2">
              <div className="wizard-field">
                <label htmlFor="contact-city">עיר / יישוב</label>
                <input
                  id="contact-city"
                  type="text"
                  autoComplete="address-level2"
                  className="field-input"
                  placeholder="שם העיר או היישוב"
                  value={city}
                  onChange={(e) => {
                    setCity(e.target.value);
                    clearSubmissionState();
                  }}
                />
              </div>

              <div className="wizard-field">
                <label htmlFor="contact-service">תחום השירות</label>
                <select
                  id="contact-service"
                  className="field-input"
                  value={service}
                  onChange={(e) => {
                    setService(e.target.value);
                    clearSubmissionState();
                  }}
                >
                  {SERVICE_SELECT_OPTIONS.map((opt) => (
                    <option key={opt} value={opt}>
                      {opt}
                    </option>
                  ))}
                  {!SERVICE_SELECT_OPTIONS.includes(service) && service && (
                    <option value={service}>{service}</option>
                  )}
                </select>
              </div>
            </div>

            <div className="wizard-field">
              <label htmlFor="contact-message">תיאור התקלה או ההתקנה המבוקשת</label>
              <textarea
                id="contact-message"
                className="field-input form-textarea"
                placeholder="ספרו בקצרה מה קרה (למשל: קפיץ נשבר בדלת מוסך, השער לא נסגר, מידות לפתח חדש...)"
                value={message}
                onChange={(e) => {
                  setMessage(e.target.value);
                  clearSubmissionState();
                }}
              />
            </div>

            <div className="hero-cta-row">
              <button
                type="submit"
                className={`btn ${SITE.formSubmitEmail ? 'btn-primary' : 'btn-whatsapp'}`}
                disabled={isSending}
              >
                {SITE.formSubmitEmail ? (
                  <Send size={17} aria-hidden="true" />
                ) : (
                  <MessageCircle size={17} aria-hidden="true" />
                )}
                <span>
                  {isSending
                    ? 'שולח פנייה...'
                    : SITE.formSubmitEmail
                      ? 'שליחת פנייה'
                      : 'פתיחת הודעה בוואטסאפ'}
                </span>
              </button>

              <button
                type="button"
                className="btn btn-ghost"
                onClick={handleCopySummary}
              >
                {copied ? <Check size={17} aria-hidden="true" /> : <Copy size={17} aria-hidden="true" />}
                <span>{copied ? 'ההודעה הועתקה' : 'העתקת ההודעה'}</span>
              </button>
            </div>
          </form>
        </div>

        <div className="location-box">
          <div id="business-details" className="location-details-panel">
            <h3>תיאום ביקור ושעות הפעילות</h3>

            <div className="location-row">
              <MapPin size={19} aria-hidden="true" />
              <div>
                <strong>{serviceArea ? 'שירות ' + serviceArea : SITE.serviceAreaHeadline}</strong>
                <div>לתיאום תיקון או מדידה אצלכם, ציינו {initialCity ? 'את סוג השער או הדלת' : 'את היישוב ואת סוג השער או הדלת'}. אפשר לברר את עלות הביקור לפני שקובעים מועד.</div>
              </div>
            </div>

            <div className="location-row">
              <Phone size={19} aria-hidden="true" />
              <div>
                <strong>טלפון ישיר:</strong>{' '}
                <a
                  href={SITE.phoneHref}
                  className="phone-ltr"
                  onClick={() => trackPhoneClick('contact_card')}
                >
                  {SITE.phoneDisplay}
                </a>
                <div>מענה אישי: {SITE.ownerName}</div>
              </div>
            </div>

            <div className="location-row">
              <Clock size={19} aria-hidden="true" />
              <div className="tabular-nums">
                <div>
                  <strong>{SITE.hours.weekdaysLabel}:</strong> {SITE.hours.weekdaysTime}
                </div>
                <div>
                  <strong>{SITE.hours.fridayLabel}:</strong> {SITE.hours.fridayTime}
                </div>
                <div>
                  <strong>{SITE.hours.saturdayLabel}:</strong> {SITE.hours.saturdayTime}
                </div>
              </div>
            </div>
          </div>

          <details className="location-details-panel visit-details">
            <summary>כתובת העסק ודרכי הגעה</summary>
            <p>{SITE.location.fullAddressHebrew}</p>
            <p>לפני הגעה לעסק יש לתאם ביקור בטלפון.</p>
            <div className="map-actions-row">
              <a
                href={SITE.location.wazeUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-primary"
                onClick={() => trackEvent('waze_click', { source: 'contact_card' })}
              >
                <Navigation size={17} aria-hidden="true" />
                <span>ניווט ב-Waze</span>
              </a>
              <a
                href={SITE.location.googleMapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-outline"
                onClick={() => trackEvent('maps_click', { source: 'contact_card' })}
              >
                <MapPin size={17} aria-hidden="true" />
                <span>Google Maps</span>
              </a>
            </div>
            <div className="map-embed-wrap">
              <iframe
                title={`מפת מיקום ${SITE.brandName} - ${SITE.location.fullAddressHebrew}`}
                src={SITE.location.googleMapsEmbedUrl}
                className="map-embed-frame"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
              />
            </div>
          </details>
        </div>
      </div>
    </section>
  );
}
