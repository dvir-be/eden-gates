import { useState } from 'react';
import { FileText, MessageCircle } from 'lucide-react';
import { buildWhatsAppUrl } from '../config/site.js';
import { useQuickContact, useRouter, withCity } from '../context/RouterContext.jsx';
import { trackEvent, trackWhatsAppClick } from '../utils/analytics.js';

export function DiagnosticChecklist({ serviceTitle, items }) {
  const { transferToContactForm, activeCity } = useRouter();
  const [checked, setChecked] = useState([]);

  const toggleItem = (item) => {
    setChecked((prev) =>
      prev.includes(item) ? prev.filter((x) => x !== item) : [...prev, item]
    );
  };

  const buildSummary = () => {
    const selectedLines =
      checked.length > 0
        ? checked.map((item) => `- ${item}`).join('\n')
        : 'אשמח לקבל הצעת מחיר.';
    return `שלום עדן, אשמח להתייעץ בנושא ${serviceTitle}.\n${selectedLines}`;
  };

  const summary = buildSummary();
  useQuickContact(checked.length ? summary : '');
  const waHref = buildWhatsAppUrl(withCity(summary, activeCity));

  const handleWhatsAppClick = () => {
    trackEvent('checklist_transfer', {
      method: 'whatsapp',
      service: serviceTitle,
      count: checked.length,
    });
    trackWhatsAppClick('service_checklist', serviceTitle);
  };

  const handleTransferForm = () => {
    trackEvent('checklist_transfer', {
      method: 'contact_form',
      service: serviceTitle,
      count: checked.length,
    });
    transferToContactForm({
      service: serviceTitle,
      message: checked.length ? checked.join('\n') : 'אשמח לקבל הצעת מחיר.',
    });
  };

  return (
    <aside className="checklist-panel" aria-labelledby="checklist-heading">
      <h2 id="checklist-heading">מה תרצו לספר לעדן?</h2>
      <p>
        סמנו את הפרטים שמתאימים לכם ושלחו לעדן בוואטסאפ. אל תפעילו את המערכת לצורך בדיקה או צילום.
      </p>

      <div className="checklist-items">
        {items.map((item) => {
          const isChecked = checked.includes(item);
          return (
            <label
              key={item}
              className={`checklist-item-label${isChecked ? ' checked' : ''}`}
            >
              <input
                type="checkbox"
                checked={isChecked}
                onChange={() => toggleItem(item)}
              />
              <span>{item}</span>
            </label>
          );
        })}
      </div>

      <div className="checklist-actions">
        <a
          href={waHref}
          target="_blank"
          rel="noopener noreferrer"
          className="btn btn-whatsapp"
          onClick={handleWhatsAppClick}
        >
          <MessageCircle size={18} aria-hidden="true" />
          <span>פתיחת הודעה בוואטסאפ</span>
        </a>
        <button type="button" className="btn btn-outline" onClick={handleTransferForm}>
          <FileText size={17} aria-hidden="true" />
          <span>העברה לטופס יצירת הקשר</span>
        </button>
      </div>
    </aside>
  );
}
