export const SITE_URL = 'https://www.edengates.co.il';
export const INDEXNOW_KEY = 'e7b49d2a6c1f8053b9e2d4a7c601f83e';

export const SITE = {
  brandName: 'עדן שערים חשמליים',
  brandEnglish: 'Eden Electric Gates',
  ownerName: 'עדן',
  description: 'עדן שערים חשמליים מספק שירות ממודיעין לבתים פרטיים, לוועדי בתים ולעסקים בכל הארץ. השירות כולל התקנה ותיקון של שערים חשמליים, דלתות חניה מתרוממות, מנועים, מחסומי זרוע ותריסי גלילה.',
  tagline: 'דלתות חניה מתרוממות, שערים חשמליים, מנועים ותיקונים בפריסה ארצית',
  phoneDisplay: '050-627-2090',
  phoneE164: '+972506272090',
  phoneHref: 'tel:+972506272090',
  whatsappBaseUrl: 'https://wa.me/972506272090',
  // Set an email here later to enable dual FormSubmit + WhatsApp delivery automatically
  formSubmitEmail: '',
  // Paste live profile URLs here later; empty links stay hidden so zero dead links appear
  socialLinks: {
    facebook: '',
    instagram: '',
    youtube: '',
    tiktok: '',
  },
  location: {
    streetHebrew: 'רחוב הסתת 20, ישפרו סנטר',
    cityHebrew: 'מודיעין-מכבים-רעות',
    postalCode: '7177704',
    countryCode: 'IL',
    fullAddressHebrew: 'רחוב הסתת 20, ישפרו סנטר, מודיעין-מכבים-רעות, 7177704',
    fullAddressEnglish: 'Ha-Satat St 20, Ishpro Center, Modiin-Maccabim-Reut, 7177704, Israel',
    plusCode: 'VXP6+CP מודיעין-מכבים-רעות',
    lat: 31.8860792,
    lng: 34.9617894,
    googleMapsUrl: 'https://maps.app.goo.gl/ES8SY7xc1bdr8EZ68',
    googleMapsEmbedUrl:
      'https://www.google.com/maps?q=31.8860792,34.9617894&hl=he&z=16&output=embed',
    wazeUrl: 'https://waze.com/ul?ll=31.8860792,34.9617894&navigate=yes',
  },
  hours: {
    // Split into parts that must never break across lines on phones.
    summarySegments: ["א'-ה' 07:00-20:00", "ו' 07:00-14:00", 'סגור בשבת'],
    weekdaysLabel: "ימים א'-ה'",
    weekdaysTime: '07:00-20:00',
    fridayLabel: "יום ו' וערבי חג",
    fridayTime: '07:00-14:00',
    saturdayLabel: 'שבת',
    saturdayTime: 'סגור (עסק שומר שבת)',
    schemaSpec: [
      {
        '@type': 'OpeningHoursSpecification',
        dayOfWeek: ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday'],
        opens: '07:00',
        closes: '20:00',
      },
      {
        '@type': 'OpeningHoursSpecification',
        dayOfWeek: ['Friday'],
        opens: '07:00',
        closes: '14:00',
      },
    ],
  },
  serviceAreaHeadline: 'יוצאים ממודיעין בתיאום מראש. לפני הגעה לכתובת העסק יש להתקשר.',
  ogImage: `${SITE_URL}/og-card.png`,
};

export function buildWhatsAppUrl(message) {
  if (!message) return SITE.whatsappBaseUrl;
  return `${SITE.whatsappBaseUrl}?text=${encodeURIComponent(message)}`;
}

export function getActiveSocialUrls() {
  const urls = [SITE.location.googleMapsUrl];
  Object.values(SITE.socialLinks).forEach((val) => {
    if (typeof val === 'string' && val.trim().startsWith('https://')) {
      urls.push(val.trim());
    }
  });
  return urls;
}

export function normalizeRoutePath(pathname) {
  if (!pathname || pathname === '/') return '/';
  const cleaned = pathname
    .split('?')[0]
    .split('#')[0]
    .replace(/\/index\.html$/i, '')
    .replace(/\/+$/, '');
  return cleaned === '' ? '/' : `${cleaned}/`;
}
