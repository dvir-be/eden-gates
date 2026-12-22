import { SITE, SITE_URL, getActiveSocialUrls, normalizeRoutePath } from '../config/site.js';
import { SERVICES, getServiceBySlug } from '../data/services.js';
import { AREAS, getAreaBySlug } from '../data/areas.js';
import { GUIDES } from '../data/guides.js';
import { HOME_FAQS } from '../data/homeFaqs.js';

export const ALL_ROUTES = [
  '/',
  ...SERVICES.map((s) => s.path),
  ...AREAS.map((a) => a.path),
  '/guides/',
];

const BUSINESS_ID = `${SITE_URL}/#business`;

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
    address: buildPostalAddress(),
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
    logo: `${SITE_URL}/favicon.svg`,
    description:
      'טכנאי שערים חשמליים לתיקון, תחזוקה והתקנה של דלתות חניה מתרוממות (דלתות מוסך מפנלים מבודדים), שערים חשמליים (הזזה, כנף וקונזולי), מנועים, לוחות פיקוד, עיניות בטיחות, שכפול שלטים, פתיחה מהנייד, מחסומי זרוע ותריסי גלילה בפריסה ארצית ממודיעין-מכבים-רעות.',
    telephone: SITE.phoneE164,
    priceRange: '$$',
    founder: {
      '@type': 'Person',
      name: SITE.ownerName,
    },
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
      ...allCities.map((city) => ({ '@type': 'City', name: city })),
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
      title: 'עדן שערים חשמליים | תיקון והתקנת דלתות מוסך, שערים חשמליים ומנועים בכל הארץ',
      description:
        'טכנאי שערים חשמליים לתיקון והתקנת דלתות חניה מתרוממות (דלתות מוסך), שערי הזזה וכנף, החלפת קפיצים, מנועים, שלטים, פתיחה מהנייד, מחסומי זרוע ותריסי גלילה. שירות אישי של עדן בניטה בפריסה ארצית. 050-627-2090.',
      canonical: `${SITE_URL}/`,
      robots: '',
      ogImage: SITE.ogImage,
      schemas: [
        buildLocalBusinessSchema(),
        {
          '@context': 'https://schema.org',
          '@type': 'WebSite',
          name: SITE.brandName,
          url: `${SITE_URL}/`,
          inLanguage: 'he-IL',
        },
        buildFaqSchema(HOME_FAQS),
      ],
    };
  }

  if (path === '/guides/') {
    return {
      type: 'guides',
      path: '/guides/',
      title: 'מדריכים מקצועיים ופתרון תקלות בשערים חשמליים ודלתות מוסך | עדן שערים',
      description:
        'מדריכים מעשיים ותשובות ברורות של עדן בניטה על זיהוי קפיץ שבור בדלת מוסך, מנוע שער שמזמזם ולא זז, עיניות בטיחות, בחירת מנוע ופתיחת שער מהנייד.',
      canonical: `${SITE_URL}/guides/`,
      robots: '',
      ogImage: SITE.ogImage,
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
        },
        buildFaqSchema(
          GUIDES.map((g) => ({
            q: g.title,
            a: g.directAnswer,
          }))
        ),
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
        ogImage: SITE.ogImage,
        schemas: [
          {
            '@context': 'https://schema.org',
            '@type': 'Service',
            name: area.title,
            description: area.directAnswer,
            url: `${SITE_URL}${area.path}`,
            provider: buildProviderReference(),
            areaServed: area.cities.map((c) => ({ '@type': 'City', name: c })),
            serviceType: 'תיקון והתקנת דלתות מוסך ושערים חשמליים',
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
  const service = getServiceBySlug(serviceSlug);
  if (service) {
    return {
      type: 'service',
      path: service.path,
      service,
      title: service.metaTitle,
      description: service.metaDescription,
      canonical: `${SITE_URL}${service.path}`,
      robots: '',
      ogImage: `${SITE_URL}${service.image}`,
      schemas: [
        {
          '@context': 'https://schema.org',
          '@type': 'Service',
          name: service.title,
          description: service.directAnswer,
          url: `${SITE_URL}${service.path}`,
          image: `${SITE_URL}${service.image}`,
          provider: buildProviderReference(),
          areaServed: { '@type': 'Country', name: 'ישראל' },
          serviceType: service.shortTitle,
        },
        buildBreadcrumbSchema([
          { name: 'דף הבית', path: '/' },
          { name: service.shortTitle, path: service.path },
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
    ogImage: SITE.ogImage,
    schemas: [],
  };
}
