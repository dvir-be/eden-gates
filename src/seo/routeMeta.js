import { CITY_PAGES, cityPage } from '../data/cityServices.js';
import { revisions, guideDates } from './content-revisions.js';
import { SITE, SITE_URL, getActiveSocialUrls, normalizeRoutePath } from '../config/site.js';
import { SERVICES, getServiceBySlug } from '../data/services.js';
import { AREAS, getAreaBySlug } from '../data/areas.js';
import { GUIDES } from '../data/guides.js';
import { HOME_FAQS } from '../data/homeFaqs.js';

export const ALL_ROUTES = [
  '/',
  ...SERVICES.map((s) => s.path),
  ...AREAS.map((a) => a.path),
  ...CITY_PAGES.map(p => p.service.path),
  '/guides/',
  ...GUIDES.map(g => g.path),
];

const BUSINESS_ID = `${SITE_URL}/#business`;

const DEFAULT_OG_IMAGE_META = {
  url: SITE.ogImage,
  width: 1200,
  height: 630,
  alt: `${SITE.brandName} | ${SITE.phoneDisplay}`,
};

function buildPostalAddress() {
  return {
    '@type': 'PostalAddress',
    streetAddress: SITE.location.streetHebrew,
    addressLocality: SITE.location.cityHebrew,
    postalCode: SITE.location.postalCode,
    addressCountry: SITE.location.countryCode,
  };
}

function buildProviderReference() {
  return {
    '@id': BUSINESS_ID,
    '@type': 'HomeAndConstructionBusiness',
    name: SITE.brandName,
    url: `${SITE_URL}/`,
    telephone: SITE.phoneE164,
    image: SITE.ogImage,
    address: buildPostalAddress(),
  };
}

const NON_CITY_PLACES = new Set([
  'ישפרו סנטר',
  'מושבי גזר',
  'יישובי מטה יהודה',
  'חיפה והקריות',
  'יישובי לכיש',
]);

function toAreaServedEntry(label) {
  return {
    '@type': NON_CITY_PLACES.has(label) ? 'Place' : 'City',
    name: label,
  };
}

function buildLocalBusinessSchema() {
  const allCities = Array.from(new Set(AREAS.flatMap((a) => a.cities)));
  return {
    '@context': 'https://schema.org',
    '@type': ['HomeAndConstructionBusiness', 'LocalBusiness'],
    '@id': BUSINESS_ID,
    name: SITE.brandName,
    alternateName: SITE.brandEnglish,
    url: `${SITE_URL}/`,
    image: SITE.ogImage,
    logo: {
      '@type': 'ImageObject',
      url: `${SITE_URL}/logo-512.png`,
      width: 512,
      height: 512,
    },
    description: SITE.description,
    telephone: SITE.phoneE164,
    founder: {
      '@type': 'Person',
      name: SITE.ownerName,
    },
    contactPoint: [
      {
        '@type': 'ContactPoint',
        telephone: SITE.phoneE164,
        contactType: 'customer service',
        areaServed: 'IL',
        availableLanguage: ['Hebrew'],
      },
    ],
    knowsAbout: [
      'תיקון שערים חשמליים',
      'דלתות חניה מתרוממות',
      'דלתות מוסך ושערי הרמה',
      'החלפת קפיץ פיתול לדלת מוסך',
      'שער הזזה נגרר ושער קונזולי',
      'שערי כנפיים חשמליים',
      'מנועים לשערים חשמליים וכרטיסי פיקוד',
      'עין אלקטרונית ועיניות בטיחות',
      'שכפול שלטים לשער חשמלי',
      'פתיחת שער חשמלי מהנייד ובקר סלולרי',
      'מחסומי זרוע חשמליים לחניונים',
      'תריסי גלילה חשמליים ותריסי אש',
    ],
    address: buildPostalAddress(),
    geo: {
      '@type': 'GeoCoordinates',
      latitude: SITE.location.lat,
      longitude: SITE.location.lng,
    },
    hasMap: SITE.location.googleMapsUrl,
    openingHoursSpecification: SITE.hours.schemaSpec,
    areaServed: [
      { '@type': 'Country', name: 'ישראל' },
      ...allCities.map(toAreaServedEntry),
    ],
    sameAs: getActiveSocialUrls(),
    hasOfferCatalog: {
      '@type': 'OfferCatalog',
      name: 'שירותי שערים חשמליים ודלתות מוסך',
      itemListElement: SERVICES.map((service) => ({
        '@type': 'Offer',
        itemOffered: {
          '@type': 'Service',
          name: service.title,
          url: `${SITE_URL}${service.path}`,
          description: service.summary,
        },
      })),
    },
  };
}

function buildFaqSchema(faqs) {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faqs.map((item) => ({
      '@type': 'Question',
      name: item.q,
      acceptedAnswer: {
        '@type': 'Answer',
        text: item.a,
      },
    })),
  };
}

function buildBreadcrumbSchema(items) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, idx) => ({
      '@type': 'ListItem',
      position: idx + 1,
      name: item.name,
      item: `${SITE_URL}${item.path}`,
    })),
  };
}

export function resolveRoute(rawPath) {
  const path = normalizeRoutePath(rawPath);

  if (path === '/') {
    return {
      type: 'home',
      path: '/',
      title: 'עדן שערים חשמליים | תיקון והתקנה של דלתות מוסך ושערים חשמליים',
      description:
        'עדן מתקין ומתקן שערים חשמליים, דלתות מוסך, מחסומי חניה ותריסי גלילה בכל הארץ. לתיאום ביקור טכנאי או להחלפת קפיץ, מנוע או שלט חייגו 050-627-2090.',
      canonical: `${SITE_URL}/`,
      robots: '',
      ogImage: DEFAULT_OG_IMAGE_META.url,
      ogImageWidth: DEFAULT_OG_IMAGE_META.width,
      ogImageHeight: DEFAULT_OG_IMAGE_META.height,
      ogImageAlt: DEFAULT_OG_IMAGE_META.alt,
      schemas: [
        buildLocalBusinessSchema(),
        {
          '@context': 'https://schema.org',
          '@type': 'WebSite',
          name: SITE.brandName,
          alternateName: SITE.brandEnglish,
          url: `${SITE_URL}/`,
          inLanguage: 'he-IL',
          publisher: { '@id': BUSINESS_ID },
        },
        buildFaqSchema(HOME_FAQS),
      ],
    };
  }

  const guide = GUIDES.find(g => g.path === path);
  if (guide) {
    const canonical = SITE_URL + path;
    const modified = revisions[path];
    const service = getServiceBySlug(guide.service);
    return {
      type: 'guide', path, guide, modified, canonical,
      title: `${guide.title} | ${SITE.brandName}`,
      description: guide.directAnswer,
      ogImage: SITE_URL + service.image, ogImageAlt: service.imageAlt,
      ogImageWidth: service.imageWidth, ogImageHeight: service.imageHeight,
      schemas: [
        buildBreadcrumbSchema([
          { name: 'דף הבית', path: '/' },
          { name: 'מדריכים', path: '/guides/' },
          { name: guide.shortTitle, path },
        ]),
        {
          '@context': 'https://schema.org', '@type': 'Article',
          headline: guide.title, description: guide.directAnswer, url: canonical,
          mainEntityOfPage: canonical, image: SITE_URL + service.image,
          inLanguage: 'he-IL', dateModified: guideDates[path].modified, datePublished: guideDates[path].published,
          author: buildProviderReference(), publisher: buildProviderReference(),
          about: { '@type': 'Service', name: service.shortTitle, url: SITE_URL + service.path },
          isPartOf: { '@type': 'CollectionPage', url: SITE_URL + '/guides/' },
          citation: guide.sources.map(([, url]) => url),
        },
      ],
    };
  }

  if (path === '/guides/') {
    return {
      type: 'guides',
      path: '/guides/',
      title: 'מדריכים מקצועיים ופתרון תקלות בשערים חשמליים ודלתות מוסך | עדן שערים',
      description:
        'מה עושים כששער לא נסגר, איך משווים הצעות לתיקון מנוע ומה בודקים לפני התקנת מחסום חניה? חפשו לפי תקלה או סוג השער.',
      canonical: `${SITE_URL}/guides/`,
      robots: '',
      ogImage: DEFAULT_OG_IMAGE_META.url,
      ogImageWidth: DEFAULT_OG_IMAGE_META.width,
      ogImageHeight: DEFAULT_OG_IMAGE_META.height,
      ogImageAlt: DEFAULT_OG_IMAGE_META.alt,
      schemas: [
        buildBreadcrumbSchema([
          { name: 'דף הבית', path: '/' },
          { name: 'מדריכים מקצועיים', path: '/guides/' },
        ]),
        {
          '@context': 'https://schema.org',
          '@type': 'CollectionPage',
          name: 'מדריכים מקצועיים לשערים חשמליים ודלתות מוסך',
          url: `${SITE_URL}/guides/`,
          inLanguage: 'he-IL',
          mainEntity: {
            '@type': 'ItemList',
            itemListElement: GUIDES.map((guide, idx) => ({
              '@type': 'ListItem',
              position: idx + 1,
              name: guide.title,
              url: SITE_URL + guide.path,
            })),
          },
        },
      ],
    };
  }

  const areaMatch = path.match(/^\/areas\/([^/]+)\/$/);
  if (areaMatch) {
    const area = getAreaBySlug(areaMatch[1]);
    if (area) {
      return {
        type: 'area',
        path: area.path,
        area,
        title: area.metaTitle,
        description: area.metaDescription,
        canonical: `${SITE_URL}${area.path}`,
        robots: '',
        ogImage: DEFAULT_OG_IMAGE_META.url,
        ogImageWidth: DEFAULT_OG_IMAGE_META.width,
        ogImageHeight: DEFAULT_OG_IMAGE_META.height,
        ogImageAlt: DEFAULT_OG_IMAGE_META.alt,
        schemas: [
          {
            '@context': 'https://schema.org',
            '@type': 'Service',
            name: area.title,
            description: area.directAnswer,
            url: `${SITE_URL}${area.path}`,
            provider: buildProviderReference(),
            areaServed: area.cities.map(toAreaServedEntry),
            serviceType: 'תיקון והתקנה של דלתות מוסך ושערים חשמליים',
          },
          buildBreadcrumbSchema([
            { name: 'דף הבית', path: '/' },
            { name: area.name, path: area.path },
          ]),
          buildFaqSchema(area.faqs),
        ],
      };
    }
  }

  const serviceSlug = path.replace(/^\/|\/$/g, '');
  const local = cityPage(path);
  const service = local?.service || getServiceBySlug(serviceSlug);
  const region = local && getAreaBySlug(local.city.region);
  if (service) {
    return {
      type: 'service',
      local,
      path: service.path,
      service,
      title: service.metaTitle,
      description: service.metaDescription,
      canonical: `${SITE_URL}${service.path}`,
      robots: '',
      ogImage: `${SITE_URL}${service.image}`,
      ogImageWidth: service.imageWidth,
      ogImageHeight: service.imageHeight,
      ogImageAlt: service.imageAlt,
      schemas: [
        {
          '@context': 'https://schema.org',
          '@type': 'Service',
          name: service.title,
          description: service.directAnswer,
          url: `${SITE_URL}${service.path}`,
          image: `${SITE_URL}${service.image}`,
          provider: buildProviderReference(),
          areaServed: local ? toAreaServedEntry(local.city.name) : { '@type': 'Country', name: 'ישראל' },
          serviceType: service.shortTitle,
        },
        buildBreadcrumbSchema([
          { name: 'דף הבית', path: '/' },
          ...(region ? [{ name: region.name, path: region.path }] : []),
          { name: local ? service.title : service.shortTitle, path: service.path },
        ]),
        buildFaqSchema(service.faqs),
      ],
    };
  }

  return {
    type: 'not-found',
    path,
    title: 'העמוד לא נמצא | עדן שערים חשמליים',
    description: 'העמוד שחיפשתם אינו קיים. חזרו לדף הבית של עדן שערים חשמליים או חייגו 050-627-2090.',
    canonical: '',
    robots: 'noindex, nofollow',
    ogImage: DEFAULT_OG_IMAGE_META.url,
    ogImageWidth: DEFAULT_OG_IMAGE_META.width,
    ogImageHeight: DEFAULT_OG_IMAGE_META.height,
    ogImageAlt: DEFAULT_OG_IMAGE_META.alt,
    schemas: [],
  };
}
