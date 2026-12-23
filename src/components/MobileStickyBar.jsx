import { useRouter } from '../context/RouterContext.jsx';
import { MessageCircle, Phone } from 'lucide-react';
import { SITE, buildWhatsAppUrl } from '../config/site.js';
import { trackPhoneClick, trackWhatsAppClick } from '../utils/analytics.js';

export function MobileStickyBar() {
  const { contactMessage } = useRouter();
  const waHref = buildWhatsAppUrl(contactMessage || 'שלום עדן, אשמח לעזרה או הצעת מחיר לשער חשמלי / דלת מוסך.');

  return (
    <div className="mobile-sticky-bar" role="region" aria-label="פעולות התקשרות מהירות">
      <a
        href={SITE.phoneHref}
        className="btn btn-primary"
        onClick={() => trackPhoneClick('mobile_sticky_bar')}
      >
        <Phone size={18} aria-hidden="true" />
        <span>חייגו עכשיו</span>
      </a>
      <a
        href={waHref}
        target="_blank"
        rel="noopener noreferrer"
        className="btn btn-whatsapp"
        onClick={() => trackWhatsAppClick('mobile_sticky_bar', 'quick_cta')}
      >
        <MessageCircle size={18} aria-hidden="true" />
        <span>וואטסאפ</span>
      </a>
    </div>
  );
}
