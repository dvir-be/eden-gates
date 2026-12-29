import { CITIES, inCity } from '../data/cityServices.js';
import { GUIDES } from '../data/guides.js';
import { getServiceBySlug } from '../data/services.js';
import { getAreaBySlug } from '../data/areas.js';

const aliases = {
  'sliding-gate-vs-cantilever-gate': 'שערי הזזה שערים נגררים קונזוליים',
  'parking-barrier-building-committee': 'מחסומי זרוע מחסומים חשמליים מחסום זרוע חשמלי',
  'parking-barrier-maintenance': 'תחזוקת מחסומי זרוע',
  'cellular-gate-opener-guide': 'חייגן לשער חשמלי פתיחה סלולרית',
  'choosing-electric-gate-motor': 'התקנת מנוע לשער חשמלי',
  'repair-vs-replace-gate-motor': 'לוחות פיקוד למנועים לוח פיקוד למנוע',
  'garage-door-opening-clearance': 'דלתות חניה דלתות מוסך',
  'insulated-garage-door': 'דלתות חניה דלתות מוסך',
  'gate-opens-by-itself': 'נפתח לבד מעצמו בלי לחיצה אוטומטי לפתע',
  'lost-gate-remote': 'אבד איבדתי נגנב הלך לאיבוד אבוד ביטול מחיקה',
  'gate-remote-not-working': 'שלט מקולקל לא פותח לא נפתח לא עובד לא מגיב שכפול',
  'parking-gate-phone-access-failure': 'אפליקציה טלפון נייד פלאפון לא מגיב לא עובד',
  'photocell-gate-wont-close': 'לא נסגר נתקע בסגירה עיניים פוטוצל חוזר אחורה',
  'gate-motor-humming-not-moving': 'מזמזם עושה רעש לא זז',
  'broken-garage-door-spring': 'דלתות חניה דלתות מוסך דלת חניה עקומה קפיץ נשבר קרוע כבל נקרע',
  'garage-spring-replacement-cost': 'כמה עולה מחיר עלות החלפת קפיצים',
  'electric-gate-installation-cost': 'כמה עולה מחיר עלות התקנת שער חדש',
  'electric-gate-repair-cost-factors': 'עלות מחיר כמה עולה לתקן',
  'swing-or-sliding-gate': 'כנפיים שער נגרר שערי הזזה',
  'barrier-arm-hit': 'מחסום שבור נשבר רכב פגע',
  'sliding-gate-off-track': 'נגרר תקוע נפל יצא ממסילה',
  'dented-garage-door-panel': 'פאנל פנל מכה שקע תאונה',
};

function clean(value) {
  return value.normalize('NFKD').toLowerCase().replace(/\p{Mark}/gu, '')
    .replace(/[^a-z0-9א-ת]+/g, ' ').replace(/חנייה/g, 'חניה').trim();
}

// Only link to a known service or area. Never send the search string to analytics.
export function findDestination(query) {
  const text = clean(query)
    .replace(/(^| )([בל]?)ת א(?= |$)/g, '$1$2תל אביב')
    .replace(/ראשל צ(?= |$)/g, 'ראשון לציון')
    .replace(/(^| )([בל]?)פ ת(?= |$)/g, '$1$2פתח תקווה')
    .replace(/פתח תקוה/g, 'פתח תקווה')
    .replace(/(^| )([בל]?)יפו(?= |$)/g, '$1$2תל אביב');
  const service = [
    [/תריס/, 'rolling-shutters'],
    [/מחסו[םמ]|זרוע/, 'arm-barriers'],
    [/שלט|מנוע|פיקוד|חייגן|סלולר|עינית|עיניות|מהטלפון|מהנייד|אפליקציה/, 'motors-and-remotes'],
    [/קפיץ|קפיצים|כבל/, 'fault-repairs-and-springs'],
    [/דלת|מוסך|שער הרמה/, 'garage-doors'],
    [/שער|הזזה|קונזולי/, 'electric-gates'],
  ].find(([pattern]) => pattern.test(text));
  if (!service) return undefined;
  const city = CITIES.find(c => {
    const name = clean(c.name).replace('תל אביב יפו', 'תל אביב');
    return new RegExp('(^| )[בל]?' + name + '( |$)').test(text);
  });
  if (city && !text.includes('מודיעין עילית')) {
    const slug = service[1] === 'fault-repairs-and-springs' && /דלת|מוסך|הרמה/.test(text)
      ? 'garage-doors' : service[1];
    const local = inCity('/' + slug + '/', city);
    if (local) return { path: local.path, title: local.title };
  }
  const area = [
    [/ירושלים|בית שמש|מבשרת ציון/, 'jerusalem'],
    [/מודיעין|מכבים|רעות/, 'modiin'],
    [/תל אביב|גוש דן|רמת גן/, 'center-tel-aviv'],
    [/דרום|באר שבע|אשקלון|קרית גת/, 'south'],
    [/שפלה|לוד|רחובות|רמלה/, 'shefela'],
    [/שרון|צפון|חיפה/, 'sharon-north'],
  ].find(([pattern]) => pattern.test(text));
  return area ? getAreaBySlug(area[1]) : getServiceBySlug(service[1]);
}

const searchable = GUIDES.map(guide => ({
  guide,
  name: clean([guide.title, guide.shortTitle, aliases[guide.slug]].join(' ')),
  details: clean([guide.directAnswer, guide.category, guide.caption, ...guide.keyPoints, ...guide.rows.flat()].join(' ')),
}));

export function findGuides(query, category = '') {
  const words = clean(query).split(' ').filter(w => w && !['את', 'של', 'מה', 'איך', 'למה', 'לי'].includes(w));
  const hits = [];
  for (const { guide, name, details } of searchable) {
    if (category && guide.category !== category) continue;
    let score = 0;
    for (const word of words) {
      const term = word.replace(/^[הבל](?=שער|שלט|מחסום|מנוע|חניון|חניה|דלת|קפיץ|תריס|מוסך)/, '');
      if (name.includes(term)) score += 3;
      else if (details.includes(term)) score++;
      else { score = -1; break; }
    }
    if (score >= 0) hits.push({ guide, score });
  }
  return hits.sort((a, b) => b.score - a.score).map(hit => hit.guide);
}
