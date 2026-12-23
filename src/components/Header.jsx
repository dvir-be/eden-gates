import { useEffect, useRef, useState } from 'react';
import { Accessibility, Menu, Phone, MessageCircle, X } from 'lucide-react';
import { SITE, buildWhatsAppUrl } from '../config/site.js';
import { RouteLink, useRouter } from '../context/RouterContext.jsx';
import { trackPhoneClick, trackWhatsAppClick } from '../utils/analytics.js';
import { BrandLogo } from './BrandLogo.jsx';
import { ScrollProgressBar } from './MotionEffects.jsx';

const NAV_ITEMS = [
  { label: 'דלתות מוסך', to: '/garage-doors/' },
  { label: 'שערים חשמליים', to: '/electric-gates/' },
  { label: 'מנועים ושלטים', to: '/motors-and-remotes/' },
  { label: 'מחסומים', to: '/arm-barriers/' },
  { label: 'אזורי שירות', to: '/areas/modiin/' },
  { label: 'מדריכים', to: '/guides/' },
];

function isNavItemActive(pathname, targetTo, { includeDrawerAliases = true } = {}) {
  if (targetTo === '/areas/modiin/') {
    return pathname.startsWith('/areas/');
  }
  if (includeDrawerAliases && targetTo === '/arm-barriers/') {
    return pathname === '/arm-barriers/' || pathname === '/rolling-shutters/';
  }
  return targetTo === '/guides/' ? pathname.startsWith(targetTo) : pathname === targetTo;
}

export function Header({
  menuOpen: controlledMenuOpen,
  setMenuOpen: setControlledMenuOpen,
  a11yOpen = false,
  onOpenA11y,
  stopMotion = false,
}) {
  const { pathname, contactMessage } = useRouter();
  const [internalMenuOpen, setInternalMenuOpen] = useState(false);
  const menuOpen = typeof controlledMenuOpen === 'boolean' ? controlledMenuOpen : internalMenuOpen;
  const setMenuOpen = setControlledMenuOpen || setInternalMenuOpen;
  const headerRef = useRef(null);
  const drawerRef = useRef(null);
  const menuBtnRef = useRef(null);
  const [drawerTop, setDrawerTop] = useState(null);

  useEffect(() => {
    setMenuOpen(false);
  }, [pathname, setMenuOpen]);

  useEffect(() => {
    if (!menuOpen || typeof window === 'undefined') return undefined;
    const mql = window.matchMedia('(min-width: 1081px)');
    const syncDesktopClose = (event) => {
      if (event.matches) setMenuOpen(false);
    };
    if (mql.matches) {
      setMenuOpen(false);
      return undefined;
    }

    const updateDrawerTop = () => {
      if (headerRef.current) {
        setDrawerTop(Math.round(headerRef.current.getBoundingClientRect().bottom));
      }
    };
    updateDrawerTop();

    if (mql.addEventListener) {
      mql.addEventListener('change', syncDesktopClose);
    } else if (mql.addListener) {
      mql.addListener(syncDesktopClose);
    }
    window.addEventListener('resize', updateDrawerTop);
    return () => {
      if (mql.removeEventListener) {
        mql.removeEventListener('change', syncDesktopClose);
      } else if (mql.removeListener) {
        mql.removeListener(syncDesktopClose);
      }
      window.removeEventListener('resize', updateDrawerTop);
    };
  }, [menuOpen, setMenuOpen]);

  useEffect(() => {
    if (!menuOpen) return undefined;
    const drawerEl = drawerRef.current;
    const headerEl = headerRef.current;
    const focusableSelector =
      'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])';

    if (drawerEl) {
      const firstLink = drawerEl.querySelector(focusableSelector);
      if (firstLink) firstLink.focus();
    }

    const onKeyDown = (event) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        setMenuOpen(false);
        menuBtnRef.current?.focus();
        return;
      }
      if (event.key === 'Tab' && headerEl) {
        const focusables = Array.from(headerEl.querySelectorAll(focusableSelector)).filter(
          (el) =>
            el.isConnected &&
            el.getClientRects().length > 0 &&
            window.getComputedStyle(el).visibility !== 'hidden'
        );
        if (focusables.length > 0) {
          const firstEl = focusables[0];
          const lastEl = focusables[focusables.length - 1];
          const active = document.activeElement;
          if (!headerEl.contains(active)) {
            event.preventDefault();
            (event.shiftKey ? lastEl : firstEl).focus();
          } else if (event.shiftKey && active === firstEl) {
            event.preventDefault();
            lastEl.focus();
          } else if (!event.shiftKey && active === lastEl) {
            event.preventDefault();
            firstEl.focus();
          }
        }
      }
    };

    const onPointerDown = (event) => {
      if (headerEl && !headerEl.contains(event.target)) {
        setMenuOpen(false);
      }
    };

    document.addEventListener('keydown', onKeyDown);
    document.addEventListener('pointerdown', onPointerDown);
    return () => {
      document.removeEventListener('keydown', onKeyDown);
      document.removeEventListener('pointerdown', onPointerDown);
    };
  }, [menuOpen, setMenuOpen]);

  const waHref = buildWhatsAppUrl(
    contactMessage || 'שלום עדן, אשמח לייעוץ או הצעת מחיר בנושא שער חשמלי / דלת מוסך.'
  );

  return (
    <header ref={headerRef} className={`site-header${menuOpen ? ' menu-open' : ''}`}>
      <div className="container header-inner">
        <RouteLink
          to="/"
          className="brand-route-link"
          aria-label={`${SITE.brandName} - מעבר לדף הבית`}
          onClick={() => setMenuOpen(false)}
        >
          <BrandLogo />
        </RouteLink>

        <nav className="header-nav" aria-label="תפריט ראשי">
          {NAV_ITEMS.map((item) => {
            const active = isNavItemActive(pathname, item.to);
            return (
              <RouteLink
                key={item.to}
                to={item.to}
                className={`nav-link${active ? ' active' : ''}`}
                aria-current={active ? 'page' : undefined}
              >
                {item.label}
              </RouteLink>
            );
          })}
        </nav>

        <div className="header-actions">
          <a
            href={SITE.phoneHref}
            className="btn btn-primary"
            onClick={() => trackPhoneClick('header')}
          >
            <Phone size={17} aria-hidden="true" />
            <span className="phone-ltr">{SITE.phoneDisplay}</span>
          </a>
          <a
            href={waHref}
            target="_blank"
            rel="noopener noreferrer"
            className="btn btn-whatsapp"
            onClick={() => trackWhatsAppClick('header', 'general')}
          >
            <MessageCircle size={17} aria-hidden="true" />
            <span>וואטסאפ</span>
          </a>
          <button
            type="button"
            className="header-a11y-btn"
            aria-label="פתיחת תפריט נגישות והצהרת נגישות"
            aria-haspopup="dialog"
            aria-expanded={a11yOpen}
            onClick={(event) => {
              setMenuOpen(false);
              onOpenA11y?.(event.currentTarget);
            }}
          >
            <Accessibility size={20} aria-hidden="true" />
          </button>
          <button
            ref={menuBtnRef}
            type="button"
            className="mobile-menu-btn"
            aria-label={menuOpen ? 'סגירת תפריט ניווט' : 'פתיחת תפריט ניווט'}
            aria-expanded={menuOpen}
            aria-controls={menuOpen ? 'mobile-nav-drawer' : undefined}
            onClick={() => setMenuOpen((prev) => !prev)}
          >
            {menuOpen ? <X size={22} aria-hidden="true" /> : <Menu size={22} aria-hidden="true" />}
          </button>
        </div>
      </div>

      {menuOpen && (
        <div
          ref={drawerRef}
          id="mobile-nav-drawer"
          className="mobile-nav-drawer"
          style={drawerTop !== null ? { '--drawer-top': `${drawerTop}px` } : undefined}
        >
          <nav className="mobile-nav-list" aria-label="תפריט מובייל">
            <RouteLink
              to="/"
              className={pathname === '/' ? 'active' : ''}
              aria-current={pathname === '/' ? 'page' : undefined}
              onClick={() => setMenuOpen(false)}
            >
              דף הבית
            </RouteLink>
            {NAV_ITEMS.map((item) => {
              const active = isNavItemActive(pathname, item.to, { includeDrawerAliases: false });
              return (
                <RouteLink
                  key={item.to}
                  to={item.to}
                  className={active ? 'active' : ''}
                  aria-current={active ? 'page' : undefined}
                  onClick={() => setMenuOpen(false)}
                >
                  {item.label}
                </RouteLink>
              );
            })}
            <RouteLink
              to="/fault-repairs-and-springs/"
              className={pathname === '/fault-repairs-and-springs/' ? 'active' : ''}
              aria-current={pathname === '/fault-repairs-and-springs/' ? 'page' : undefined}
              onClick={() => setMenuOpen(false)}
            >
              תיקון תקלות, קפיצים ומסילות
            </RouteLink>
            <RouteLink
              to="/rolling-shutters/"
              className={pathname === '/rolling-shutters/' ? 'active' : ''}
              aria-current={pathname === '/rolling-shutters/' ? 'page' : undefined}
              onClick={() => setMenuOpen(false)}
            >
              תריסי גלילה ותריסי אש
            </RouteLink>
          </nav>

          <div className="mobile-nav-ctas">
            <a
              href={SITE.phoneHref}
              className="btn btn-primary"
              onClick={() => trackPhoneClick('mobile_drawer')}
            >
              <Phone size={17} aria-hidden="true" />
              <span className="phone-ltr">{SITE.phoneDisplay}</span>
            </a>
            <a
              href={waHref}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-whatsapp"
              onClick={() => trackWhatsAppClick('mobile_drawer', 'general')}
            >
              <MessageCircle size={17} aria-hidden="true" />
              <span>וואטסאפ</span>
            </a>
          </div>
        </div>
      )}
      <ScrollProgressBar stopMotion={stopMotion} />
    </header>
  );
}
