import { findGuides, findDestination } from '../utils/guideSearch.js';
import { useState } from 'react';
import { ArrowLeft, Copy, MessageCircle, Phone, Search } from 'lucide-react';
import { SITE, SITE_URL, buildWhatsAppUrl } from '../config/site.js';
import { GUIDES } from '../data/guides.js';
import { getServiceBySlug } from '../data/services.js';
import { RouteLink, useRouter } from '../context/RouterContext.jsx';
import { ContactSection } from '../components/ContactSection.jsx';
import { trackPhoneClick, trackWhatsAppClick } from '../utils/analytics.js';

export function GuideLinks({ service, slugs, title = 'מדריכים שכדאי לקרוא' }) {
  const articles = service ? GUIDES.filter(g => g.service === service)
    : slugs.map(slug => GUIDES.find(g => g.slug === slug));
  return <div className="guide-links">
    <h2>{title}</h2>
    {articles.map(g => <RouteLink key={g.slug} to={g.path}>
      {g.shortTitle}<ArrowLeft aria-hidden="true" size={18} />
    </RouteLink>)}
  </div>;
}

const topicLabels = { 'מחיר ותיקון': 'עלויות', 'תכנון והתקנה': 'התקנה' };
const categories = [...new Set(GUIDES.map(g => g.category))];

function Crumbs({ guide }) {
  return <nav className="breadcrumbs" aria-label="פירורי לחם">
    <RouteLink to="/">דף הבית</RouteLink><span aria-hidden="true">/</span>
    {guide && <><RouteLink to="/guides/">מדריכים</RouteLink><span aria-hidden="true">/</span></>}
    <span aria-current="page">{guide?.shortTitle || 'מדריכים'}</span>
  </nav>;
}

export function GuidesPage() {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('');
  const destination = findDestination(query);
  const matches = findGuides(query, category);
  const groups = query.trim() ? ['תוצאות החיפוש'] : categories;
  const clear = () => { setQuery(''); setCategory(''); };
  return <>
    <section className="inner-hero">
      <div className="container">
        <Crumbs />
        <h1>מדריכים לשערים חשמליים ולדלתות חניה</h1>
        <label className="guide-search">
          <Search size={20} aria-hidden="true" />
          <input type="search" aria-label="חיפוש במדריכים" placeholder="למשל, אבד השלט או שער לא נסגר"
            value={query} onChange={e => setQuery(e.target.value)} />
        </label>
        <div role="group" className="topic-tabs" aria-label="סינון לפי נושא">
          {['', ...categories].map(item => (
            <button type="button" key={item} aria-pressed={item === category}
              onClick={() => setCategory(item)}>{topicLabels[item] || item || 'הכול'}</button>
          ))}
        </div>
        <div className="search-feedback">
          <span role="status">{!matches.length ? (destination ? 'נמצא עמוד שירות מתאים' : 'לא נמצאו מדריכים מתאימים') :
            matches.length === 1 ? 'נמצא מדריך אחד' : `${matches.length} מדריכים`}</span>
          {(query || category) && <button type="button" onClick={clear}>ניקוי החיפוש והסינון</button>}
        </div>
        {destination && <RouteLink to={destination.path} className="search-destination">
          <span>לתיאום שירות עם עדן</span>
          <strong>{destination.shortTitle || destination.title}</strong>
          <ArrowLeft aria-hidden="true" size={20} />
        </RouteLink>}
        {!matches.length && !destination && <p>נסו מילה כמו ״שלט״ או ״קפיץ״, או <RouteLink to="/guides/#contact">תארו לעדן מה קרה</RouteLink>.</p>}
      </div>
    </section>
    <div className="container library">
      {groups.map(category => {
        const group = query.trim() ? matches : matches.filter(g => g.category === category);
        if (!group.length) return null;
        return <section key={category}>
          <h2>{category}</h2>
          <div>{group.map(g => <article key={g.slug} id={g.slug}>
            <h3><RouteLink to={g.path}>{g.title}<ArrowLeft size={20} aria-hidden="true" /></RouteLink></h3>
            <p>{g.directAnswer}</p>
          </article>)}</div>
        </section>;
      })}
    </div>
    <ContactSection />
  </>;
}

function GuideNotes({ guide }) {
  const [status, setStatus] = useState('');
  const copy = async () => {
    const text = [
      guide.title, guide.directAnswer, guide.caption,
      ...guide.rows.map(([label, detail]) => [label, detail].join(' | ')),
      ...guide.keyPoints, SITE.brandName, SITE_URL + guide.path,
    ].join('\n\n');
    try {
      await navigator.clipboard.writeText(text);
      setStatus('הרשימה הועתקה. אפשר להדביק אותה בפתקים או בוואטסאפ.');
    } catch {
      setStatus('אפשר לסמן את הטקסט בטבלה ולהעתיק אותו ידנית.');
    }
  };
  return <div className="guide-copy">
    <button type="button" className="btn btn-outline" onClick={copy}>
      <Copy size={17} aria-hidden="true" />העתקת הרשימה
    </button>
    <span role="status">{status}</span>
  </div>;
}

export function GuidePage({ guide, modified }) {
  const { contactMessage } = useRouter();
  const service = getServiceBySlug(guide.service);
  return <>
    <article>
      <header className="inner-hero">
        <div className="container reading">
          <Crumbs guide={guide} />
          <h1>{guide.title}</h1>
          <p className="guide-lead">{guide.directAnswer}</p>
          <p className="guide-byline">{SITE.brandName} · עדכון אחרון <time style={{ marginInline: 4 }} dir="ltr" dateTime={modified}>{modified.split('-').reverse().join('.')}</time> · <a href="#guide-sources">מקורות מקצועיים</a></p>
        </div>
      </header>
      <div className="container reading guide-detail">
        <table>
          <caption>{guide.caption}</caption>
          <tbody>{guide.rows.map(([label, text]) => <tr key={label}><th scope="row">{label}</th><td>{text}</td></tr>)}</tbody>
        </table>
        {guide.category !== 'תקלות' && <GuideNotes guide={guide} />}
        {guide.keyPoints.map(point => <p key={point}>{point}</p>)}
        <div className="guide-contact">
          <h2><RouteLink to={service.path}>{service.shortTitle}</RouteLink></h2>
          <p>כשאתם פונים לעדן, ציינו את שם היישוב, תארו את המערכת וספרו מה קרה. אל תשלחו קודי כניסה.</p>
          <div className="hero-cta-row">
            <a className="btn btn-whatsapp" href={buildWhatsAppUrl(contactMessage)} target="_blank" rel="noopener noreferrer"
              onClick={() => trackWhatsAppClick('guide',guide.slug)}><MessageCircle size={18} aria-hidden="true" />התייעצות בוואטסאפ</a>
            <a className="btn btn-primary" href={SITE.phoneHref} onClick={() => trackPhoneClick('guide')}>
              <Phone size={18} aria-hidden="true" /><bdi dir="ltr">{SITE.phoneDisplay}</bdi>
            </a>
          </div>
        </div>
        <h2 id="guide-sources">מקורות ומידע נוסף</h2>
        <ul className="guide-points">{guide.sources.map(([label, url]) =>
          <li key={url}><a href={url} target="_blank" rel="noopener noreferrer">{label}</a></li>)}</ul>
        <GuideLinks slugs={[guide.next, guide.related]} title="מדריכים להמשך" />
        <RouteLink to="/guides/">כל המדריכים</RouteLink>
      </div>
    </article>
    <ContactSection defaultService={service.shortTitle} />
  </>;
}
