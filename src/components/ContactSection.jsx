import { useEffect, useState } from 'react';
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
  'דלת חניה מתרוממת / דלת מוסך',
  'שער חשמלי (הזזה, כנף או קונזולי)',
  'מנועים, לוחות פיקוד, עיניות או שלטים',
  'תיקון תקלה, קפיץ, כבל או מסילה',
  'מחסום זרוע / מחסום חניה',
  'תריס גלילה חשמלי / תריס אש',
  'שער או דלת למסחר ותעשייה',
];

export function ContactSection({ defaultService = '' }) {
  const { contactDraft, clearContactDraft } = useRouter();
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [city, setCity] = useState('');
  const [service, setService] = useState(defaultService || SERVICE_SELECT_OPTIONS[0]);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [statusNote, setStatusNote] = useState('');
  const [fallbackWaUrl, setFallbackWaUrl] = useState('');
  const [isSending, setIsSending] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (defaultService) {
      setService(defaultService);
    }
  }, [defaultService]);

  useEffect(() => {
    if (!contactDraft) return;
    if (contactDraft.name !== undefined) setName(contactDraft.name);
    if (contactDraft.phone !== undefined) setPhone(contactDraft.phone);
    if (contactDraft.city !== undefined) setCity(contactDraft.city);
    if (contactDraft.service !== undefined) setService(contactDraft.service);
    if (contactDraft.message !== undefined) setMessage(contactDraft.message);
    setStatusNote('הפרטים הועברו לטופס בהצלחה. בדקו והשלימו את השליחה.');
    setFallbackWaUrl('');
    setError('');
    clearContactDraft();
  }, [contactDraft, clearContactDraft]);

  const composeText = () => {
    const parts = [
      'שלום עדן, פנייה מהאתר:',
      `שם: ${name.trim()}`,
      `טלפון: ${phone.trim()}`,
      `תחום שירות: ${service}`,
    ];
    if (city.trim()) parts.push(`עיר / יישוב: ${city.trim()}`);
    if (message.trim()) parts.push(`פירוט: ${message.trim()}`);
    return parts.join('\n');
  };

  const validate = () => {
    if (name.trim().length < 2) {
      setError('אנא הזינו שם מלא.');
      setStatusNote('');
      setFallbackWaUrl('');
      return false;
    }
    if (!isValidIsraeliPhone(phone)) {
      setError('אנא הזינו מספר טלפון ישראלי תקין (10 ספרות לנייד או 9 ספרות לנייח).');
      setStatusNote('');
      setFallbackWaUrl('');
      return false;
    }
    setError('');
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
        trackFormSubmit('contact_section', 'whatsapp_fallback');
        setStatusNote(
          'לא הצלחנו לשלוח במייל כרגע. לחצו על הקישור מטה לשליחה מיידית של ההודעה בוואטסאפ של עדן.'
        );
      } finally {
        setIsSending(false);
      }
      return;
    }

    trackFormSubmit('contact_section', 'whatsapp_direct');
    trackWhatsAppClick('contact_form', service);
    window.open(waLink, '_blank', 'noopener,noreferrer');
    setStatusNote(
      'הודעת הפנייה מוכנה. אם וואטסאפ לא נפתח אוטומטית, לחצו על הקישור מטה לשליחה ישירה לעדן.'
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
    <section id="contact" className="section section-concrete" aria-labelledby="contact-heading">
      <div className="container contact-grid">
        <div className="contact-form-box">
          <h2 id="contact-heading">צרו קשר עם עדן בניטה</h2>
          <p className="contact-form-sub">
            השאירו פרטים לתיאום תיקון, מדידה או הצעת מחיר. השליחה מעבירה הודעה מסודרת ישירות לוואטסאפ של עדן כדי שתוכלו לצרף גם תמונה של השער או הדלת.
          </p>

          {statusNote && (
            <div className="form-status-success" role="status">
              <p>{statusNote}</p>
              {fallbackWaUrl && (
                <p style={{ marginTop: 8 }}>
                  <a
                    href={fallbackWaUrl}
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
            <div className="field-error" role="alert">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} noValidate>
            <div className="form-grid-2">
              <div className="wizard-field">
                <label htmlFor="contact-name">שם מלא</label>
                <input
                  id="contact-name"
                  type="text"
                  className="field-input"
                  placeholder="השם שלכם"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                />
              </div>

              <div className="wizard-field">
                <label htmlFor="contact-phone">טלפון לחזרה</label>
                <input
                  id="contact-phone"
                  type="tel"
                  inputMode="tel"
                  dir="ltr"
                  className="field-input"
                  placeholder="050-000-0000"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  required
                />
              </div>
            </div>

            <div className="form-grid-2">
              <div className="wizard-field">
                <label htmlFor="contact-city">עיר / יישוב</label>
                <input
                  id="contact-city"
                  type="text"
                  className="field-input"
                  placeholder="מודיעין, תל אביב, רחובות..."
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                />
              </div>

              <div className="wizard-field">
                <label htmlFor="contact-service">תחום השירות</label>
                <select
                  id="contact-service"
                  className="field-input"
                  value={service}
                  onChange={(e) => setService(e.target.value)}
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
                onChange={(e) => setMessage(e.target.value)}
              />
            </div>

            <div className="hero-cta-row" style={{ justifyContent: 'flex-start' }}>
              <button type="submit" className="btn btn-primary" disabled={isSending}>
                {SITE.formSubmitEmail ? (
                  <Send size={17} strokeWidth={1.6} aria-hidden="true" />
                ) : (
                  <MessageCircle size={17} strokeWidth={1.6} aria-hidden="true" />
                )}
                <span>
                  {isSending
                    ? 'שולח פנייה...'
                    : SITE.formSubmitEmail
                      ? 'שליחת פנייה'
                      : 'שליחה מסודרת לוואטסאפ'}
                </span>
              </button>

              <button
                type="button"
                className="btn btn-outline"
                onClick={handleCopySummary}
              >
                {copied ? <Check size={17} aria-hidden="true" /> : <Copy size={17} aria-hidden="true" />}
                <span>{copied ? 'ההודעה הועתקה' : 'העתקת סיכום הפנייה'}</span>
              </button>
            </div>
          </form>
        </div>

        <div className="location-box">
          <div className="location-details-panel">
            <h3>{SITE.ownerName} | {SITE.brandName}</h3>

            <div className="location-row">
              <MapPin size={18} strokeWidth={1.6} aria-hidden="true" />
              <div>
                <strong>{SITE.location.fullAddressHebrew}</strong>
                <div>{SITE.serviceAreaHeadline}</div>
              </div>
            </div>

            <div className="location-row">
              <Phone size={18} strokeWidth={1.6} aria-hidden="true" />
              <div>
                <strong>טלפון ווואטסאפ ישיר:</strong>{' '}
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
              <Clock size={18} strokeWidth={1.6} aria-hidden="true" />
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

          <div className="map-embed-wrap">
            <iframe
              title={`מפת מיקום ${SITE.brandName} - ${SITE.location.fullAddressHebrew}`}
              src={SITE.location.googleMapsEmbedUrl}
              className="map-embed-frame"
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
            />
          </div>

          <div className="map-actions-row">
            <a
              href={SITE.location.googleMapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-outline"
              onClick={() => trackEvent('maps_click', { source: 'contact_card' })}
            >
              <MapPin size={16} strokeWidth={1.6} aria-hidden="true" />
              <span>ניווט ב-Google Maps</span>
            </a>
            <a
              href={SITE.location.wazeUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-outline"
              onClick={() => trackEvent('waze_click', { source: 'contact_card' })}
            >
              <Navigation size={16} strokeWidth={1.6} aria-hidden="true" />
              <span>ניווט ב-Waze</span>
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
