import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ChevronLeft, FileText, MessageCircle } from 'lucide-react';
import { buildWhatsAppUrl } from '../config/site.js';
import { RouteLink, useRouter, useQuickContact } from '../context/RouterContext.jsx';
import { trackEvent, trackWhatsAppClick } from '../utils/analytics.js';

const GATE_TYPES = [
  {
    id: 'garage-door',
    label: 'דלת חניה מתרוממת / דלת מוסך',
    sub: 'פנלים מבודדים, קפיצים, כבלים ומנוע תקרה',
  },
  {
    id: 'electric-gate',
    label: 'שער חשמלי (הזזה, כנף או קונזולי)',
    sub: 'שער כניסה לבית פרטי, חניון או מפעל',
  },
  {
    id: 'motor-control',
    label: 'מנוע, לוח פיקוד, עיניות, שלט או פתיחה סלולרית',
    sub: 'אבחון חשמלי, שדרוג מנוע או שכפול שלטים',
  },
  {
    id: 'barrier-shutter',
    label: 'מחסום זרוע, תריס גלילה חשמלי או תריס אש',
    sub: 'לבנייני מגורים, חניונים, חנויות ומחסנים',
  },
];

const FAULT_OPTIONS = [
  {
    id: 'stuck-urgent',
    label: 'תקלה דחופה: השער או הדלת תקועים',
    sub: 'לא נפתח, לא נסגר או חוסם רכב',
  },
  {
    id: 'spring-track',
    label: 'קפיץ שבור, כבל קרוע, תקלה במסילה או רעש חריג',
    sub: 'דלת עקומה או תנועה לא אחידה',
  },
  {
    id: 'motor-remote',
    label: 'המנוע מזמזם, השלט לא עובד או שיש תקלה בעיניות',
    sub: 'בדיקת המנוע, לוח הפיקוד והמקלט',
  },
  {
    id: 'new-install',
    label: 'התקנה או שדרוג של שער, דלת או מנוע',
    sub: 'מדידה, התאמה אישית והצעת מחיר מסודרת',
  },
];

export function isValidIsraeliPhone(raw) {
  if (!/^\+?[\d() -]+$/.test(raw.trim())) return false;
  const digits = raw.replace(/\D/g, '');
  const local = digits.startsWith('972')
    ? digits.slice(3).replace(/^0/, '')
    : digits.startsWith('0')
      ? digits.slice(1)
      : '';
  return /^(?:[23489]\d{7}|[57]\d{8})$/.test(local);
}

function StepQuestion({ shouldFocus, children }) {
  const headingRef = useRef(null);
  const initialFocusRef = useRef(shouldFocus);

  useEffect(() => {
    if (initialFocusRef.current) {
      headingRef.current?.focus({ preventScroll: true });
    }
  }, []);

  return (
    <p ref={headingRef} tabIndex={-1} className="wizard-question">
      {children}
    </p>
  );
}

export function FaultWizard() {
  const { transferToContactForm, activeCity } = useRouter();
  const [step, setStep] = useState(1);
  const [gateType, setGateType] = useState('');
  const [faultType, setFaultType] = useState('');
  const selection = `סוג שער / דלת: ${gateType}\nהתקלה או השירות: ${faultType}`;
  useQuickContact(step === 3 ? 'שלום עדן, אשמח לעזרה.\n' + selection : '');
  const topic = gateType === GATE_TYPES[0].label && faultType === FAULT_OPTIONS[1].label
    ? ['broken-garage-door-spring', 'מה עושים כשהדלת עולה באלכסון?']
    : faultType === FAULT_OPTIONS[2].label
      ? ['gate-motor-humming-not-moving', 'המנוע מזמזם והשער לא זז']
      : faultType === FAULT_OPTIONS[3].label
        ? ['choosing-electric-gate-motor', 'מה לברר לפני בחירת מנוע']
        : ['electric-gate-repair-cost-factors', 'מה לשאול לפני הזמנת תיקון'];
  const [customerName, setCustomerName] = useState('');
  const [phone, setPhone] = useState('');
  const [city, setCity] = useState(activeCity?.name || '');
  const [error, setError] = useState('');
  const [errorField, setErrorField] = useState('');
  const [readyWaUrl, setReadyWaUrl] = useState('');
  useEffect(() => {
    setCity(activeCity?.name || '');
    setReadyWaUrl('');
  }, [activeCity]);
  const hasInteractedStepRef = useRef(false);
  const nameInputRef = useRef(null);
  const phoneInputRef = useRef(null);

  const focusInvalidField = (inputRef) => {
    const el = inputRef.current;
    if (!el) return;
    const group = el.closest('details');
    if (group) group.open = true;
    el.focus({ preventScroll: true });
    const instant =
      typeof document !== 'undefined' &&
      (document.documentElement.classList.contains('a11y-stop-motion') ||
        (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches));
    el.scrollIntoView({ behavior: instant ? 'auto' : 'smooth', block: 'center' });
  };

  const clearStep3Status = () => {
    if (readyWaUrl) setReadyWaUrl('');
    if (error) {
      setError('');
      setErrorField('');
    }
  };

  const handleSelectGate = (label) => {
    hasInteractedStepRef.current = true;
    setGateType(label);
    setFaultType('');
    setError('');
    setErrorField('');
    setReadyWaUrl('');
    setStep(2);
    trackEvent('wizard_step_1', { gate_type: label });
  };

  const handleSelectFault = (label) => {
    hasInteractedStepRef.current = true;
    setFaultType(label);
    setError('');
    setErrorField('');
    setReadyWaUrl('');
    setStep(3);
    trackEvent('wizard_step_2', { gate_type: gateType, fault_type: label });
  };

  const buildStructuredMessage = () => {
    const lines = [
      'שלום עדן, אשמח לעזרה.',
      selection,
      ...(customerName.trim() ? [`שם: ${customerName.trim()}`] : []),
      ...(phone.trim() ? [`טלפון: ${phone.trim()}`] : []),
    ];
    if (city.trim()) {
      lines.push(`עיר / יישוב: ${city.trim()}`);
    }
    return lines.join('\n');
  };

  const validateStep3 = () => {
    if (customerName.trim() && customerName.trim().length < 2) {
      setError('אנא הזינו שם מלא (לפחות 2 תווים).');
      setErrorField('name');
      setReadyWaUrl('');
      focusInvalidField(nameInputRef);
      return false;
    }
    if (phone.trim() && !isValidIsraeliPhone(phone)) {
      setError('אנא הזינו מספר טלפון ישראלי תקין (10 ספרות לנייד או 9 ספרות לנייח).');
      setErrorField('phone');
      setReadyWaUrl('');
      focusInvalidField(phoneInputRef);
      return false;
    }
    setError('');
    setErrorField('');
    return true;
  };

  const handleSendWhatsApp = (event) => {
    event.preventDefault();
    if (!validateStep3()) return;
    const waUrl = buildWhatsAppUrl(buildStructuredMessage());
    setReadyWaUrl(waUrl);
    trackEvent('whatsapp_draft', { source: 'wizard', gate_type: gateType });
    trackWhatsAppClick('hero_wizard', gateType);
    window.open(waUrl, '_blank', 'noopener,noreferrer');
  };

  const handleTransferToForm = () => {
    if (!validateStep3()) return;
    trackEvent('wizard_complete', { method: 'contact_form_transfer', gate_type: gateType });
    transferToContactForm({
      name: customerName.trim(),
      phone: phone.trim(),
      city: city.trim(),
      service: gateType,
      message: selection,
    });
  };

  const handleReset = () => {
    hasInteractedStepRef.current = true;
    setStep(1);
    setGateType('');
    setFaultType('');
    setError('');
    setErrorField('');
    setReadyWaUrl('');
  };

  return (
    <section className="wizard-panel" aria-labelledby="wizard-panel-heading">
      <div className="wizard-header">
        <h2 id="wizard-panel-heading">בדיקה מהירה או הצעת מחיר</h2>
        <span className="wizard-step-pill tabular-nums">שלב {step} מתוך 3</span>
      </div>

      <div className="wizard-progress" aria-hidden="true">
        <span className={`wizard-progress-bar${step >= 1 ? ' done' : ''}`} />
        <span className={`wizard-progress-bar${step >= 2 ? ' done' : ''}`} />
        <span className={`wizard-progress-bar${step >= 3 ? ' done' : ''}`} />
      </div>

      <AnimatePresence mode="wait" initial={false}>
        {step === 1 && (
          <motion.div
            key="step-1"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.16, ease: 'easeOut' }}
          >
            <StepQuestion shouldFocus={hasInteractedStepRef.current}>
              1. במה מדובר?
            </StepQuestion>
            <div className="wizard-options">
              {GATE_TYPES.map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  className={`wizard-option-btn${gateType === opt.label ? ' selected' : ''}`}
                  onClick={() => handleSelectGate(opt.label)}
                >
                  <span>
                    {opt.label}
                    <span className="wizard-option-sub">{opt.sub}</span>
                  </span>
                  <ChevronLeft size={18} aria-hidden="true" />
                </button>
              ))}
            </div>
          </motion.div>
        )}

        {step === 2 && (
          <motion.div
            key="step-2"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.16, ease: 'easeOut' }}
          >
            <StepQuestion shouldFocus={hasInteractedStepRef.current}>
              2. איך אפשר לעזור?
            </StepQuestion>
            <div className="wizard-options">
              {FAULT_OPTIONS.map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  className={`wizard-option-btn${faultType === opt.label ? ' selected' : ''}`}
                  onClick={() => handleSelectFault(opt.label)}
                >
                  <span>
                    {opt.label}
                    <span className="wizard-option-sub">{opt.sub}</span>
                  </span>
                  <ChevronLeft size={18} aria-hidden="true" />
                </button>
              ))}
            </div>
            <div className="wizard-footer-row">
              <button type="button" className="link-btn" onClick={() => setStep(1)}>
                חזרה לשלב 1
              </button>
              <span>נבחר: {gateType}</span>
            </div>
          </motion.div>
        )}

        {step === 3 && (
          <motion.form
            key="step-3"
            onSubmit={handleSendWhatsApp}
            noValidate
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.16, ease: 'easeOut' }}
          >
            <StepQuestion shouldFocus={hasInteractedStepRef.current}>
              3. בדקו את הפרטים ופתחו הודעה בוואטסאפ
            </StepQuestion>

            <div className="wizard-summary-box">
              <div>
                <strong>מערכת:</strong> {gateType}
              </div>
              <div>
                <strong>פנייה:</strong> {faultType}
              </div>
            </div>

            {error && (
              <div id="wizard-form-error" className="field-error" role="alert">
                {error}
              </div>
            )}

            {readyWaUrl && (
              <div className="form-status-success" role="status">
                ההודעה מוכנה. בדקו את הנוסח ולחצו על שליחה בוואטסאפ. אם החלון לא נפתח,{' '}
                <a href={readyWaUrl} onClick={() => trackWhatsAppClick('wizard_retry', gateType)} target="_blank" rel="noopener noreferrer" style={{ fontWeight: 800 }}>
                  לחצו כאן לפתיחה ישירה בוואטסאפ
                </a>
                .
              </div>
            )}

            <div className="wizard-field">
              <label htmlFor="wizard-city">עיר או יישוב (לא חובה)</label>
              <input
                id="wizard-city"
                type="text"
                autoComplete="address-level2"
                className="field-input"
                placeholder="לדוגמה: מודיעין, רחובות, תל אביב..."
                value={city}
                onChange={(e) => {
                  setCity(e.target.value);
                  clearStep3Status();
                }}
              />
            </div>

            <details className="wizard-callback">
              <summary>הוספת שם וטלפון לחזרה (לא חובה)</summary>
              <div className="wizard-field">
                <label htmlFor="wizard-name">שם מלא</label>
                <input
                  ref={nameInputRef}
                  id="wizard-name"
                  type="text"
                  autoComplete="name"
                  className="field-input"
                  placeholder="לדוגמה: ישראל ישראלי"
                  value={customerName}
                  aria-invalid={errorField === 'name' ? 'true' : undefined}
                  aria-describedby={errorField === 'name' ? 'wizard-form-error' : undefined}
                  onChange={(e) => {
                    setCustomerName(e.target.value);
                    clearStep3Status();
                  }}
                />
              </div>

              <div className="wizard-field">
                <label htmlFor="wizard-phone">טלפון לחזרה</label>
                <input
                  ref={phoneInputRef}
                  id="wizard-phone"
                  type="tel"
                  inputMode="tel"
                  autoComplete="tel"
                  dir="ltr"
                  className="field-input"
                  placeholder="050-000-0000"
                  value={phone}
                  aria-invalid={errorField === 'phone' ? 'true' : undefined}
                  aria-describedby={errorField === 'phone' ? 'wizard-form-error' : undefined}
                  onChange={(e) => {
                    setPhone(e.target.value);
                    clearStep3Status();
                  }}
                />
              </div>

            </details>

            <div className="wizard-actions">
              <button type="submit" className="btn btn-whatsapp">
                <MessageCircle size={18} aria-hidden="true" />
                <span>פתיחת הודעה בוואטסאפ</span>
              </button>
              <button
                type="button"
                className="btn btn-outline"
                onClick={handleTransferToForm}
              >
                <FileText size={17} aria-hidden="true" />
                <span>הוספת פרטים בטופס</span>
              </button>
            </div>

            <p className="wizard-help">
              <RouteLink to={`/guides/${topic[0]}/`}>{topic[1]}</RouteLink>
            </p>
            <div className="wizard-footer-row">
              <button type="button" className="link-btn" onClick={() => setStep(2)}>
                חזרה לשלב 2
              </button>
              <button type="button" className="link-btn" onClick={handleReset}>
                התחלה מחדש
              </button>
            </div>
          </motion.form>
        )}
      </AnimatePresence>

      {step === 1 && (
        <div className="wizard-footer-row">
          <span>אין להפעיל שער תקול לצילום או לשלוח קודי כניסה.</span>
        </div>
      )}
    </section>
  );
}
