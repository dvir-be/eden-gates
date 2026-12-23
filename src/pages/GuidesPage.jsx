import { useState } from 'react';
import { ArrowLeft, MessageCircle, Phone, Search } from 'lucide-react';
import { SITE, buildWhatsAppUrl } from '../config/site.js';
import { GUIDES } from '../data/guides.js';
import { getServiceBySlug } from '../data/services.js';
import { RouteLink } from '../context/RouterContext.jsx';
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
  const words = query.trim().split(/\s+/);
  const matches = GUIDES.filter(g => words.every(word =>
    [g.title, g.shortTitle, g.directAnswer, g.category, ...g.keyPoints, ...g.rows.flat()].join(' ').includes(word)));
  return <>
    <section className="inner-hero">
      <div className="container">
        <Crumbs />
        <h1>מדריכים לשערים חשמליים ולדלתות חניה</h1>
        <label className="guide-search">
          <Search size={20} aria-hidden="true" />
          <input type="search" aria-label="חיפוש במדריכים" placeholder="חפשו תקלה או נושא, למשל קפיץ או מחיר"
            value={query} onChange={e => setQuery(e.target.value)} />
        </label>
        <div role="status">{query && (matches.length ? `מדריכים שנמצאו: ${matches.length}` : 'לא נמצאו מדריכים. נסו מילה אחרת או פנו לעדן.')}</div>
      </div>
    </section>
    <div className="container library">
      {categories.map(category => {
        const group = matches.filter(g => g.category === category);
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

export function GuidePage({ guide, modified }) {
  const service = getServiceBySlug(guide.service);
  return <>
    <article>
      <header className="inner-hero">
        <div className="container reading">
          <Crumbs guide={guide} />
          <h1>{guide.title}</h1>
          <p className="guide-lead">{guide.directAnswer}</p>
          <p>{SITE.brandName} · עדכון אחרון <time style={{ marginInline: 4 }} dir="ltr" dateTime={modified}>{modified.split('-').reverse().join('.')}</time></p>
        </div>
      </header>
      <div className="container reading guide-detail">
        <table>
          <caption>{guide.caption}</caption>
          <tbody>{guide.rows.map(([label, text]) => <tr key={label}><th scope="row">{label}</th><td>{text}</td></tr>)}</tbody>
        </table>
        {guide.keyPoints.map(point => <p key={point}>{point}</p>)}
        <div className="guide-contact">
          <h2><RouteLink to={service.path}>{service.shortTitle}</RouteLink></h2>
          <p>לשיחה עם עדן ציינו את היישוב, סוג המערכת ומה קרה. אין צורך לשלוח קודי כניסה.</p>
          <div className="hero-cta-row">
            <a className="btn btn-whatsapp" href={buildWhatsAppUrl(guide.message)} target="_blank" rel="noopener noreferrer"
              onClick={() => trackWhatsAppClick('guide',guide.slug)}><MessageCircle size={18} aria-hidden="true" />התייעצות בוואטסאפ</a>
            <a className="btn btn-primary" href={SITE.phoneHref} onClick={() => trackPhoneClick('guide')}>
              <Phone size={18} aria-hidden="true" /><bdi dir="ltr">{SITE.phoneDisplay}</bdi>
            </a>
          </div>
        </div>
        <h2>מקורות ומידע נוסף</h2>
        <ul className="guide-points">{guide.sources.map(([label, url]) =>
          <li key={url}><a href={url} target="_blank" rel="noopener noreferrer">{label}</a></li>)}</ul>
        <GuideLinks slugs={[guide.next]} title="מדריך נוסף בנושא" />
        <RouteLink to="/guides/">כל המדריכים</RouteLink>
      </div>
    </article>
    <ContactSection defaultService={service.shortTitle} />
  </>;
}
