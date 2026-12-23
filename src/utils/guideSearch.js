import { GUIDES } from '../data/guides.js';

const aliases = {
  'gate-opens-by-itself': 'נפתח לבד מעצמו בלי לחיצה אוטומטי לפתע',
  'lost-gate-remote': 'אבד איבדתי נגנב הלך לאיבוד אבוד ביטול מחיקה',
  'gate-remote-not-working': 'שלט מקולקל לא פותח לא נפתח לא עובד לא מגיב שכפול',
  'parking-gate-phone-access-failure': 'אפליקציה טלפון נייד פלאפון לא מגיב לא עובד',
  'photocell-gate-wont-close': 'לא נסגר נתקע בסגירה עיניים פוטוצל חוזר אחורה',
  'gate-motor-humming-not-moving': 'מזמזם עושה רעש לא זז',
  'broken-garage-door-spring': 'דלת חניה עקומה קפיץ נשבר קרוע כבל נקרע',
  'garage-spring-replacement-cost': 'כמה עולה מחיר עלות החלפת קפיצים',
  'electric-gate-installation-cost': 'כמה עולה מחיר עלות התקנת שער חדש',
  'electric-gate-repair-cost-factors': 'עלות מחיר כמה עולה לתקן',
  'swing-or-sliding-gate': 'כנפיים שער נגרר',
  'barrier-arm-hit': 'מחסום שבור נשבר רכב פגע',
  'sliding-gate-off-track': 'נגרר תקוע נפל יצא ממסילה',
  'dented-garage-door-panel': 'פאנל פנל מכה שקע תאונה',
};

function clean(value) {
  return value.normalize('NFKD').toLowerCase().replace(/\p{Mark}/gu, '')
    .replace(/[^a-z0-9א-ת]+/g, ' ').replace(/חנייה/g, 'חניה').trim();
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
