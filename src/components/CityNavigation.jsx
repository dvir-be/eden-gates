import { useRef, useState } from 'react';
import { MapPin, ChevronDown } from 'lucide-react';
import { CITIES, LOCAL_SERVICES, inCity } from '../data/cityServices.js';
import { RouteLink, useRouter } from '../context/RouterContext.jsx';

const labels = {
  'electric-gates': 'שערים חשמליים',
  'garage-doors': 'דלתות חניה',
  'arm-barriers': 'מחסומי חניה',
  'motors-and-remotes': 'מנועים ושלטים',
  'rolling-shutters': 'תריסי גלילה',
};

export function CityLinks({ service = 'electric-gates', region }) {
  const { activeCity } = useRouter();
  const cities = CITIES.filter(c => !region || c.region === region);
  if (!cities.length) return null;
  return <nav className="city-tags-wrap" aria-label={labels[service] + ' לפי עיר'}>
    {cities.map(city => {
      const { path } = inCity('/' + service + '/', city);
      return <RouteLink className="city-tag" to={path} key={city.slug}
        aria-label={city.name + ', ' + labels[service]} aria-current={activeCity === city ? 'location' : undefined}>
        {city.name}
      </RouteLink>;
    })}
  </nav>;
}

export function CityDirectory() {
  const [service, setService] = useState('electric-gates');
  return <div className="city-directory">
    <label>חיפוש שירות לפי עיר
      <select className="field-input" value={service} onChange={e => setService(e.target.value)}>
        {Object.keys(LOCAL_SERVICES).map(slug => <option value={slug} key={slug}>{labels[slug]}</option>)}
      </select>
    </label>
    <CityLinks service={service} />
  </div>;
}

export function CityNavigation() {
  const { activeCity, route, changeContextCity } = useRouter();
  const panel = useRef(null);
  const choose = city => {
    panel.current.open = false;
    panel.current.querySelector('summary').focus();
    changeContextCity(city);
  };
  if (!activeCity || route.area || route.type === 'not-found') return null;
  const service = route.local?.base.slug;
  return <div className="city-bar">
    <div className="container">
      <details key={route.path} ref={panel}>
        <summary>
          <MapPin size={18} aria-hidden="true" />
          <strong>{activeCity.name}</strong>
          <span>שינוי עיר</span><ChevronDown size={16} aria-hidden="true" />
        </summary>
        <div className="city-options">
          {service ? <>
            <strong>{labels[service]} לפי עיר</strong>
            <CityLinks service={service} />
          </> : <div className="city-tags-wrap" role="group" aria-label="בחירת עיר">
            {CITIES.map(city => <button key={city.slug} type="button" className="city-tag"
              aria-pressed={city === activeCity} onClick={() => choose(city)}>{city.name}</button>)}
          </div>}
        </div>
      </details>
      <RouteLink to={route.local?.base.path || route.path} national>לכל הארץ</RouteLink>
    </div>
  </div>;
}
