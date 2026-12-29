import { cityForName, cityForSlug, inCity } from '../data/cityServices.js';
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { normalizeRoutePath } from '../config/site.js';
import { GUIDES } from '../data/guides.js';
import { resolveRoute } from '../seo/routeMeta.js';

const RouterContext = createContext(null);

function prefersInstantScroll() {
  if (typeof document === 'undefined') return true;
  if (document.documentElement.classList.contains('a11y-stop-motion')) return true;
  return (
    typeof window !== 'undefined' &&
    window.matchMedia &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );
}

function scrollToTopInstant() {
  if (typeof window === 'undefined') return;
  try {
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
  } catch {
    const root = document.documentElement;
    const prev = root.style.scrollBehavior;
    root.style.scrollBehavior = 'auto';
    window.scrollTo(0, 0);
    root.style.scrollBehavior = prev;
  }
}

export function RouterProvider({ initialPath = '/', children }) {
  const [pathname, setPathname] = useState(() => {
    if (typeof window !== 'undefined') {
      return normalizeRoutePath(window.location.pathname);
    }
    return normalizeRoutePath(initialPath);
  });

  const [pendingHash, setPendingHash] = useState(() => {
    if (typeof window !== 'undefined' && window.location.hash) {
      return window.location.hash.slice(1);
    }
    return '';
  });

  const [navNonce, setNavNonce] = useState(0);
  const [enquiry, setEnquiry] = useState(null);
  const [quickDraft, setQuickDraft] = useState(null);
  const [contactDraft, setContactDraft] = useState(null);
  const prevPathnameRef = useRef(pathname);
  const skipNextTopScrollRef = useRef(false);

  const route = useMemo(() => resolveRoute(pathname), [pathname]);

  // Only carry a public city slug across internal visits to shared pages.
  // A fresh direct visit always renders the canonical content of its URL.
  const [contextSlug, setContextSlug] = useState('');
  const areaDraft = enquiry?.path === pathname ? enquiry : null;
  const activeCity = route.local?.city || (route.area
    ? cityForName(areaDraft?.city) : cityForSlug(contextSlug));

  useEffect(() => {
    setContextSlug(window.history.state?.city || '');
  }, []);

  const changeContextCity = useCallback(city => {
    const slug = city?.slug || '';
    window.history.replaceState({ ...window.history.state, city: slug }, '', window.location.href);
    setContextSlug(slug);
  }, []);

  const navigate = useCallback((to, options = {}) => {
    if (typeof window === 'undefined') return;
    const [rawPath, hashPart = ''] = to.split('#');
    const targetPath = normalizeRoutePath(rawPath || '/');
    const currentPath = normalizeRoutePath(window.location.pathname);
    const fullUrl = hashPart ? `${targetPath}#${hashPart}` : targetPath;

    if (targetPath !== currentPath) {
      skipNextTopScrollRef.current = Boolean(hashPart || options.preserveScroll);
      const city = !options.national && !targetPath.startsWith('/areas/') ? activeCity?.slug : '';
      window.history.pushState({ city }, '', fullUrl);
      setContextSlug(city);
      setEnquiry(null);
      setPathname(targetPath);
    } else if (options.national || hashPart || window.location.hash) {
      if (options.national) {
        setContextSlug('');
        setEnquiry(null);
      }
      window.history.replaceState(options.national ? {} : window.history.state, '', fullUrl);
    }

    if (hashPart) {
      setPendingHash(hashPart);
      setNavNonce((n) => n + 1);
    } else {
      setPendingHash('');
      if (targetPath === currentPath && !options.preserveScroll) {
        if (prefersInstantScroll()) {
          scrollToTopInstant();
        } else {
          window.scrollTo({ top: 0, left: 0, behavior: 'smooth' });
        }
      }
    }
  }, [activeCity]);

  const clearContactDraft = useCallback(() => {
    setContactDraft(null);
  }, []);

  const transferToContactForm = useCallback(
    (draft) => {
      setContactDraft({
        ...draft,
        nonce: Date.now(),
      });
      if (typeof window !== 'undefined') {
        const contactEl = document.getElementById('contact');
        if (contactEl) {
          contactEl.scrollIntoView({
            behavior: prefersInstantScroll() ? 'auto' : 'smooth',
            block: 'start',
          });
        } else {
          navigate('/#contact');
        }
      }
    },
    [navigate]
  );

  useEffect(() => {
    if (typeof window === 'undefined') return undefined;
    const onPopState = () => {
      const nextPath = normalizeRoutePath(window.location.pathname);
      const nextHash = window.location.hash ? window.location.hash.slice(1) : '';
      skipNextTopScrollRef.current = Boolean(nextHash);
      setContextSlug(window.history.state?.city || '');
      if (nextPath !== prevPathnameRef.current) setEnquiry(null);
      setPathname(nextPath);
      setPendingHash(nextHash);
      setNavNonce((n) => n + 1);
      if (!nextHash && nextPath === prevPathnameRef.current) {
        scrollToTopInstant();
      }
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    if (prevPathnameRef.current === pathname) return;
    prevPathnameRef.current = pathname;

    if (skipNextTopScrollRef.current) {
      skipNextTopScrollRef.current = false;
      return;
    }

    scrollToTopInstant();
    const mainEl = document.getElementById('main-content');
    if (mainEl) {
      mainEl.focus({ preventScroll: true });
    }
  }, [pathname]);

  useEffect(() => {
    if (typeof window === 'undefined' || !pendingHash) return undefined;
    // Old links point to fragments on the former single-page library.
    if (pathname === '/guides/') {
      const guide = GUIDES.find(g => g.slug === pendingHash);
      if (guide) {
        window.history.replaceState(window.history.state, '', guide.path + window.location.search);
        setPendingHash('');
        setPathname(guide.path);
        return;
      }
    }
    const frameId = window.requestAnimationFrame(() => {
      const el = document.getElementById(pendingHash);
      if (el) {
        el.scrollIntoView({
          behavior: prefersInstantScroll() ? 'auto' : 'smooth',
          block: 'start',
        });
      }
      setPendingHash('');
    });
    return () => window.cancelAnimationFrame(frameId);
  }, [pathname, pendingHash, navNonce]);

  useEffect(() => {
    if (typeof document === 'undefined') return;
    document.title = route.title;

    const setMeta = (selector, attrName, attrVal, content) => {
      let el = document.querySelector(selector);
      if (!content) {
        if (el) el.remove();
        return;
      }
      if (!el) {
        el = document.createElement('meta');
        el.setAttribute(attrName, attrVal);
        document.head.appendChild(el);
      }
      el.setAttribute('content', content);
    };

    const robotsValue =
      route.robots || 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1';

    setMeta('meta[name="description"]', 'name', 'description', route.description);
    setMeta('meta[name="robots"]', 'name', 'robots', robotsValue);
    setMeta('meta[property="og:type"]', 'property', 'og:type', route.type === 'guide' ? 'article' : 'website');
    setMeta('meta[property="og:title"]', 'property', 'og:title', route.title);
    setMeta('meta[property="og:description"]', 'property', 'og:description', route.description);
    setMeta('meta[property="og:url"]', 'property', 'og:url', route.canonical);
    setMeta('meta[property="og:image"]', 'property', 'og:image', route.ogImage);
    setMeta(
      'meta[property="og:image:width"]',
      'property',
      'og:image:width',
      route.ogImageWidth ? String(route.ogImageWidth) : ''
    );
    setMeta(
      'meta[property="og:image:height"]',
      'property',
      'og:image:height',
      route.ogImageHeight ? String(route.ogImageHeight) : ''
    );
    setMeta(
      'meta[property="og:image:alt"]',
      'property',
      'og:image:alt',
      route.ogImageAlt || route.title
    );
    setMeta('meta[name="twitter:title"]', 'name', 'twitter:title', route.title);
    setMeta('meta[name="twitter:description"]', 'name', 'twitter:description', route.description);
    setMeta('meta[name="twitter:image"]', 'name', 'twitter:image', route.ogImage);

    const setLink = (selector, attrs, href) => {
      let el = document.querySelector(selector);
      if (!href) {
        if (el) el.remove();
        return;
      }
      if (!el) {
        el = document.createElement('link');
        Object.entries(attrs).forEach(([k, v]) => el.setAttribute(k, v));
        document.head.appendChild(el);
      }
      el.setAttribute('href', href);
    };

    setLink('link[rel="canonical"]', { rel: 'canonical' }, route.canonical);
    setLink(
      'link[rel="alternate"][hreflang="he-IL"]',
      { rel: 'alternate', hreflang: 'he-IL' },
      route.canonical
    );
    setLink(
      'link[rel="alternate"][hreflang="x-default"]',
      { rel: 'alternate', hreflang: 'x-default' },
      route.canonical
    );

    document.querySelectorAll('script[type="application/ld+json"]').forEach((node) => node.remove());
    (route.schemas || []).forEach((schema) => {
      const script = document.createElement('script');
      script.type = 'application/ld+json';
      script.textContent = JSON.stringify(schema);
      document.head.appendChild(script);
    });
  }, [route]);

  const areaMessage = route.area
    ? `שלום עדן, אשמח לתאם ביקור ${areaDraft?.city ? `ב${areaDraft.city}` : route.area.inLabel}.${areaDraft?.service ? `\nנושא הפנייה: ${areaDraft.service}` : ''}`
    : '';
  const selectedMessage = quickDraft?.path === pathname ? quickDraft.message : '';
  const message = selectedMessage || route.guide?.message ||
    (route.service ? `שלום עדן, אשמח להתייעץ בנושא ${route.service.shortTitle}.` : '');
  const contactMessage = route.local && !selectedMessage
    ? `שלום עדן, אשמח להתייעץ לגבי ${route.service.shortTitle} ב${activeCity.name}.`
    : areaMessage || withCity(message, activeCity);

  const value = useMemo(
    () => ({
      pathname,
      route,
      navigate,
      activeCity,
      changeContextCity,
      areaDraft,
      setEnquiry,
      contactMessage,
      setQuickDraft,
      contactDraft,
      clearContactDraft,
      transferToContactForm,
    }),
    [pathname, route, navigate, activeCity, changeContextCity, areaDraft, contactMessage, contactDraft, clearContactDraft, transferToContactForm]
  );

  return <RouterContext.Provider value={value}>{children}</RouterContext.Provider>;
}

export function useRouter() {
  const ctx = useContext(RouterContext);
  if (!ctx) throw new Error('useRouter must be used within RouterProvider');
  return ctx;
}

// Only predefined choices belong in quick links. Keep personal fields inside the form.
export function useQuickContact(message) {
  const { pathname, setQuickDraft } = useRouter();
  useEffect(() => {
    if (!message) return;
    setQuickDraft({ path: pathname, message });
    return () => setQuickDraft(null);
  }, [pathname, message, setQuickDraft]);
}

export function withCity(message, city) {
  if (!city) return message;
  if (!message) return `שלום עדן, אשמח לתאם ביקור ב${city.name}.`;
  return `${message}\nיישוב: ${city.name}`;
}

export function RouteLink({ to, onClick, className, children, national = false, ...rest }) {
  const { navigate, activeCity } = useRouter();
  const href = national ? to : inCity(to, activeCity)?.path || to;

  const handleClick = (event) => {
    if (
      event.defaultPrevented ||
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey ||
      event.button !== 0
    ) {
      return;
    }
    if (onClick) onClick(event);
    event.preventDefault();
    navigate(href, { national });
  };

  return (
    <a href={href} onClick={handleClick} className={className} {...rest}>
      {children}
    </a>
  );
}
