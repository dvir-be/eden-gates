import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Accessibility, RotateCcw, X } from 'lucide-react';
import { SITE } from '../config/site.js';

const useIsomorphicLayoutEffect = typeof window !== 'undefined' ? useLayoutEffect : useEffect;

const DEFAULT_PREFS = {
  largeText: false,
  highContrast: false,
  underlineLinks: false,
  readableSpacing: false,
  stopMotion: false,
};

const STORAGE_KEY = 'eden_gates_a11y_v1';

function sanitizePrefs(parsed) {
  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
    return DEFAULT_PREFS;
  }
  return {
    largeText: Boolean(parsed.largeText),
    highContrast: Boolean(parsed.highContrast),
    underlineLinks: Boolean(parsed.underlineLinks),
    readableSpacing: Boolean(parsed.readableSpacing),
    stopMotion: Boolean(parsed.stopMotion),
  };
}

export function AccessibilityWidget({
  open: controlledOpen,
  inertFab = false,
  onOpen,
  onClose,
  returnFocusRef,
  onStopMotionChange,
}) {
  const [internalOpen, setInternalOpen] = useState(false);
  const open = typeof controlledOpen === 'boolean' ? controlledOpen : internalOpen;
  const [prefs, setPrefs] = useState(DEFAULT_PREFS);
  const hasInteractedRef = useRef(false);
  const wasOpenRef = useRef(false);
  const triggerRef = useRef(null);
  const dialogRef = useRef(null);
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  useIsomorphicLayoutEffect(() => {
    if (triggerRef.current) {
      triggerRef.current.inert = Boolean(inertFab);
    }
    return () => {
      if (triggerRef.current) {
        triggerRef.current.inert = false;
      }
    };
  }, [inertFab]);

  const isVisibleFocusable = (el) => {
    if (!el || !el.isConnected || typeof window === 'undefined') return false;
    if (el.getClientRects().length === 0) return false;
    return window.getComputedStyle(el).visibility !== 'hidden';
  };

  useEffect(() => {
    if (open) {
      wasOpenRef.current = true;
      return;
    }
    if (!wasOpenRef.current) return;
    wasOpenRef.current = false;

    const candidates = [
      returnFocusRef?.current,
      triggerRef.current,
      typeof document !== 'undefined' ? document.querySelector('.header-a11y-btn') : null,
      typeof document !== 'undefined' ? document.getElementById('main-content') : null,
    ];
    const target = candidates.find(isVisibleFocusable);
    target?.focus();
  }, [open, returnFocusRef]);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        setPrefs(sanitizePrefs(JSON.parse(raw)));
      }
    } catch {
      // Ignore storage read errors
    }
  }, []);

  useEffect(() => {
    if (typeof document === 'undefined') return;
    const root = document.documentElement;
    root.classList.toggle('a11y-large-text', prefs.largeText);
    root.classList.toggle('a11y-high-contrast', prefs.highContrast);
    root.classList.toggle('a11y-underline-links', prefs.underlineLinks);
    root.classList.toggle('a11y-readable-spacing', prefs.readableSpacing);
    root.classList.toggle('a11y-stop-motion', prefs.stopMotion);

    if (onStopMotionChange) {
      onStopMotionChange(prefs.stopMotion);
    }

    if (hasInteractedRef.current) {
      try {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(prefs));
      } catch {
        // Ignore storage write errors
      }
    }
  }, [prefs, onStopMotionChange]);

  useEffect(() => {
    if (!open) return undefined;
    const dialogEl = dialogRef.current;
    if (!dialogEl) return undefined;

    const focusableSelectors =
      'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])';
    const focusables = dialogEl.querySelectorAll(focusableSelectors);
    const firstEl = focusables[0];
    if (firstEl) firstEl.focus();

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        if (onCloseRef.current) {
          onCloseRef.current();
        } else {
          setInternalOpen(false);
        }
        return;
      }
      if (event.key === 'Tab') {
        const currentFocusables = dialogEl.querySelectorAll(focusableSelectors);
        if (currentFocusables.length > 0) {
          const first = currentFocusables[0];
          const last = currentFocusables[currentFocusables.length - 1];
          const active = document.activeElement;
          if (!dialogEl.contains(active)) {
            event.preventDefault();
            (event.shiftKey ? last : first).focus();
          } else if (event.shiftKey && active === first) {
            event.preventDefault();
            last.focus();
          } else if (!event.shiftKey && active === last) {
            event.preventDefault();
            first.focus();
          }
        }
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [open, returnFocusRef]);

  const togglePref = (key) => {
    hasInteractedRef.current = true;
    setPrefs((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const resetAll = () => {
    hasInteractedRef.current = true;
    setPrefs(DEFAULT_PREFS);
  };

  const openDialog = (triggerEl) => {
    if (onOpen) {
      onOpen(triggerEl);
    } else {
      setInternalOpen(true);
    }
  };

  const closeDialog = () => {
    if (onCloseRef.current) {
      onCloseRef.current();
    } else {
      setInternalOpen(false);
    }
  };

  const toggles = [
    { key: 'largeText', label: 'הגדלת טקסט' },
    { key: 'highContrast', label: 'ניגודיות גבוהה' },
    { key: 'underlineLinks', label: 'הדגשת קישורים' },
    { key: 'readableSpacing', label: 'ריווח טקסט קריא' },
    { key: 'stopMotion', label: 'עצירת אנימציות' },
  ];

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        className="a11y-fab"
        aria-label="פתיחת תפריט נגישות והצהרת נגישות"
        aria-haspopup="dialog"
        aria-expanded={open}
        onClick={(event) => openDialog(event.currentTarget)}
      >
        <Accessibility size={18} aria-hidden="true" />
        <span>נגישות</span>
      </button>

      {open && (
        <div
          className="a11y-backdrop"
          role="presentation"
          onClick={(e) => {
            if (e.target === e.currentTarget) closeDialog();
          }}
        >
          <div
            ref={dialogRef}
            className="a11y-dialog"
            role="dialog"
            aria-modal="true"
            aria-labelledby="a11y-dialog-title"
          >
            <div className="a11y-dialog-head">
              <h2 id="a11y-dialog-title">כלי נגישות והצהרת נגישות</h2>
              <button
                type="button"
                className="a11y-close-btn"
                aria-label="סגירת חלון נגישות"
                onClick={closeDialog}
              >
                <X size={18} aria-hidden="true" />
              </button>
            </div>

            <div className="a11y-toggles">
              {toggles.map((item) => (
                <button
                  key={item.key}
                  type="button"
                  className="a11y-toggle-btn"
                  aria-pressed={prefs[item.key]}
                  onClick={() => togglePref(item.key)}
                >
                  <span>{item.label}</span>
                  <span>{prefs[item.key] ? 'פעיל' : 'כבוי'}</span>
                </button>
              ))}
            </div>

            <button
              type="button"
              className="btn btn-ghost"
              style={{ width: '100%' }}
              onClick={resetAll}
            >
              <RotateCcw size={16} aria-hidden="true" />
              <span>איפוס הגדרות נגישות</span>
            </button>

            <div className="a11y-statement">
              <h3>הצהרת נגישות</h3>
              <p>
                אתר {SITE.brandName} נבנה בהתאם לתקן הישראלי ת"י 5568 ולהנחיות WCAG 2.1 ברמת AA, כולל ניווט מלא במקלדת, תמיכה בקוראי מסך, ניגודיות צבעים ברורה והתאמות תצוגה.
              </p>
              <p>
                <strong>רכז נגישות ופניות:</strong> {SITE.ownerName}, טלפון{' '}
                <a href={SITE.phoneHref} className="phone-ltr">
                  {SITE.phoneDisplay}
                </a>{' '}
                | כתובת: {SITE.location.fullAddressHebrew}.
              </p>
              <p>
                נתקלתם בקושי נגישות באתר או זקוקים לסיוע טלפוני? פנו אלינו ישירות ונשמח לסייע במהירות.
              </p>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
