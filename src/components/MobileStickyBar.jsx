import { MessageCircle, Phone } from 'lucide-react';
import { SITE, buildWhatsAppUrl } from '../config/site.js';
import { trackPhoneClick, trackWhatsAppClick } from '../utils/analytics.js';

export function MobileStickyBar() {
  const waHref = buildWhatsAppUrl('שלום עדן, אשמח לעזרה או הצעת מחיר לשער חשמלי / דלת מוסך.');

  return (
    <div className="mobile-sticky-bar" role="region" aria-label="פעולות התקשרות מהירות">
      <a
        href={SITE.phoneHref}
        className="btn btn-stone"
        onClick={() => trackPhoneClick('mobile_sticky_bar')}
      >
        <Phone size={17} strokeWidth={1.6} aria-hidden="true" />
        <span>חייגו עכשיו</span>
      </a>
      <a
        href={waHref}
        target="_blank"
        rel="noopener noreferrer"
        className="btn btn-whatsapp"
        onClick={() => trackWhatsAppClick('mobile_sticky_bar', 'quick_cta')}
      >
        <MessageCircle size={17} strokeWidth={1.6} aria-hidden="true" />
        <span>וואטסאפ</span>
      </a>
    </div>
  );
}
