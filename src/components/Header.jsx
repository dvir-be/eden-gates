import { useEffect, useRef, useState } from 'react';
import { Menu, MessageCircle, Phone, X } from 'lucide-react';
import { SITE, buildWhatsAppUrl } from '../config/site.js';
import { RouteLink, useRouter } from '../context/RouterContext.jsx';
import { trackPhoneClick, trackWhatsAppClick } from '../utils/analytics.js';
import { BrandLogo } from './BrandLogo.jsx';

const NAV_ITEMS = [
  { label: 'דלתות מוסך', to: '/garage-doors/' },
  { label: 'שערים חשמליים', to: '/electric-gates/' },
  { label: 'מנועים ושלטים', to: '/motors-and-remotes/' },
  { label: 'מחסומים ותריסים', to: '/arm-barriers/' },
  { label: 'אזורי שירות', to: '/areas/modiin/' },
  { label: 'מדריכים', to: '/guides/' },
];

function isNavItemActive(pathname, targetTo) {
  if (targetTo === '/areas/modiin/') {
    return pathname.startsWith('/areas/');
  }
  return pathname === targetTo;
}

export function Header() {
  const { pathname } = useRouter();
  const [menuOpen, setMenuOpen] = useState(false);
  const menuBtnRef = useRef(null);

  useEffect(() => {
    setMenuOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!menuOpen) return undefined;
    const onKeyDown = (event) => {
      if (event.key === 'Escape') {
        setMenuOpen(false);
        menuBtnRef.current?.focus();
      }
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [menuOpen]);

  const waHref = buildWhatsAppUrl(
    'שלום עדן, אשמח לייעוץ או הצעת מחיר בנושא שער חשמלי / דלת מוסך.'
  );

  return (
    <header className="site-header">
      <div className="container header-inner">
        <RouteLink
          to="/"
          className="brand-link"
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
            className="header-phone-btn"
            onClick={() => trackPhoneClick('header')}
          >
            <Phone size={15} strokeWidth={1.6} aria-hidden="true" />
            <span className="phone-ltr">{SITE.phoneDisplay}</span>
          </a>
          <a
            href={waHref}
            target="_blank"
            rel="noopener noreferrer"
            className="header-wa-link"
            onClick={() => trackWhatsAppClick('header', 'general')}
          >
            <span>וואטסאפ</span>
          </a>
          <button
            ref={menuBtnRef}
            type="button"
            className="mobile-menu-btn"
            aria-label={menuOpen ? 'סגירת תפריט ניווט' : 'פתיחת תפריט ניווט'}
            aria-expanded={menuOpen}
            aria-controls="mobile-nav-drawer"
            onClick={() => setMenuOpen((prev) => !prev)}
          >
            {menuOpen ? (
              <X size={21} strokeWidth={1.6} aria-hidden="true" />
            ) : (
              <Menu size={21} strokeWidth={1.6} aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {menuOpen && (
        <div id="mobile-nav-drawer" className="mobile-nav-drawer">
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
              const active = isNavItemActive(pathname, item.to);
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
              className="btn btn-stone"
              onClick={() => trackPhoneClick('mobile_drawer')}
            >
              <Phone size={16} strokeWidth={1.6} aria-hidden="true" />
              <span className="phone-ltr">{SITE.phoneDisplay}</span>
            </a>
            <a
              href={waHref}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-whatsapp"
              onClick={() => trackWhatsAppClick('mobile_drawer', 'general')}
            >
              <MessageCircle size={16} strokeWidth={1.6} aria-hidden="true" />
              <span>וואטסאפ</span>
            </a>
          </div>
        </div>
      )}
    </header>
  );
}
