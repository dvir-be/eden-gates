import { CityLinks } from '../components/CityNavigation.jsx';
import { CITIES, inCity } from '../data/cityServices.js';
import { GuideLinks } from './GuidesPage.jsx';
import { ResponsiveImage } from '../components/ResponsiveImage.jsx';
import { ArrowLeft, Info, MapPin, MessageCircle, Phone } from 'lucide-react';
import { SITE, buildWhatsAppUrl } from '../config/site.js';
import { SERVICES } from '../data/services.js';
import { AREAS } from '../data/areas.js';
import { RouteLink, useRouter } from '../context/RouterContext.jsx';
import { FaqAccordion } from '../components/FaqAccordion.jsx';
import { ContactSection } from '../components/ContactSection.jsx';
import { trackPhoneClick, trackWhatsAppClick } from '../utils/analytics.js';

export function AreaPage({ area }) {
  const { transferToContactForm, activeCity, areaDraft, setEnquiry, contactMessage } = useRouter();
  const { city: selectedCity = '', service = '' } = areaDraft || {};
  const update = change => setEnquiry({ path: area.path, city: selectedCity, service, ...change });
  const otherAreas = AREAS.filter((a) => a.slug !== area.slug);
  const waHref = buildWhatsAppUrl(contactMessage);

  return (
    <>
      <section className="inner-hero">
        <div className="container">
          <nav className="breadcrumbs" aria-label="פירורי לחם">
            <RouteLink to="/">דף הבית</RouteLink>
            <span aria-hidden="true">/</span>
            <span aria-current="page">{area.name}</span>
          </nav>

          <div className="inner-hero-grid">
            <div>
              <h1>{area.title}</h1>

              <div className="direct-answer-box">
                <div className="direct-answer-label">
                  <Info size={16} aria-hidden="true" />
                  <span>שירות מקומי {area.inLabel}</span>
                </div>
                <p>{area.directAnswer}</p>
              </div>

              <div className="hero-cta-row">
                <a
                  href={SITE.phoneHref}
                  className="btn btn-primary"
                  onClick={() => trackPhoneClick(`area_hero_${area.slug}`)}
                >
                  <Phone size={18} aria-hidden="true" />
                  <span>
                    חייגו עכשיו <span className="phone-ltr">{SITE.phoneDisplay}</span>
                  </span>
                </a>
                <a
                  href={waHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-whatsapp"
                  onClick={() => trackWhatsAppClick(`area_hero_${area.slug}`, area.name)}
                >
                  <MessageCircle size={18} aria-hidden="true" />
                  <span>שליחת הודעה בוואטסאפ</span>
                </a>
              </div>
            </div>

            <div className="inner-hero-photo inner-hero-photo-wide">
              <ResponsiveImage
                src="/images/hero-garage-door.jpg"
                alt="דלת חניה בגוון אנתרציט בבית פרטי, להמחשה"
                width={1440}
                height={810}
                loading="eager"
                fetchpriority="high"
              />
            </div>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="section-head">
            <h2>יישובים שבהם אנחנו נותנים שירות {area.inLabel}</h2>
            <p>{area.localContext}</p>
          </div>

          <p className="city-hint">בחרו יישוב כדי להוסיף אותו לפנייה. אם היישוב חסר, אפשר לכתוב אותו בטופס.</p>
          <div className="city-tags-wrap" role="group" aria-label="יישוב לפנייה">
            {area.cities.map((city) => (
              <button key={city} type="button" className="city-tag" aria-pressed={city === selectedCity} onClick={() => update({ city: city === selectedCity ? '' : city })}>
                <MapPin size={14} aria-hidden="true" />
                <span>{city}</span>
              </button>
            ))}
          </div>

          <div className="area-enquiry">
            <label className="wizard-field">
              <strong>איזה שירות דרוש לכם{selectedCity ? ` ב${selectedCity}` : ''}?</strong>
              <select className="field-input" value={service} onChange={e => update({ service: e.target.value })}>
                <option value="">בחירת שירות</option>
                {SERVICES.map(s => <option key={s.slug}>{s.shortTitle}</option>)}
              </select>
            </label>
            <a href={waHref} className="btn btn-whatsapp" target="_blank" rel="noopener noreferrer"
              onClick={() => trackWhatsAppClick('area_draft')}>
              <MessageCircle size={18} aria-hidden="true" />הכנת הודעה בוואטסאפ
            </a>
            <button className="btn btn-outline" type="button" onClick={() => transferToContactForm({
              city: selectedCity, service: service || 'בירור כללי',
            })}>המשך לטופס</button>
          </div>

          <div className="section-head">
            <h2>השירותים הזמינים {selectedCity ? 'ב' + selectedCity : area.inLabel}</h2>
          </div>

          <div className="areas-grid">
            {SERVICES.map((service) => (
              <RouteLink key={service.slug} to={service.path} className="area-link-card">
                <h3>{service.shortTitle}</h3>
                <p className="area-cities-preview">{inCity(service.path, activeCity)?.directAnswer || service.summary}</p>
                <span className="service-card-cta">
                  <span>לפירוט השירות</span>
                  <ArrowLeft size={15} aria-hidden="true" />
                </span>
              </RouteLink>
            ))}
          </div>
        </div>
      </section>

      <section className="section section-low">
        <div className="container">
          <div className="section-head">
            <h2>שאלות נפוצות {area.inLabel}</h2>
          </div>
          <FaqAccordion items={area.faqs} />
          {CITIES.some(c => c.region === area.slug) && <div className="city-directory">
            <h3>שערים חשמליים לפי עיר</h3>
            <CityLinks region={area.slug} />
          </div>}
          <GuideLinks slugs={area.guides} />
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="section-head">
            <h2>אזורי שירות נוספים</h2>
          </div>
          <div className="areas-grid">
            {otherAreas.map((other) => (
              <RouteLink key={other.slug} to={other.path} className="area-link-card">
                <div className="area-link-top">
                  <h3>{other.name}</h3>
                  <span className="area-badge">{other.badge}</span>
                </div>
                <p className="area-cities-preview">{other.cities.slice(0, 6).join(', ')}.</p>
              </RouteLink>
            ))}
          </div>
        </div>
      </section>

      <ContactSection defaultService={service} />
    </>
  );
}
