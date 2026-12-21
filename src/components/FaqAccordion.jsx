import { useId, useState } from 'react';
import { ChevronDown } from 'lucide-react';

export function FaqAccordion({ items, defaultOpenIndex = 0 }) {
  const [openIndex, setOpenIndex] = useState(defaultOpenIndex);
  const baseId = useId();

  return (
    <div className="faq-list">
      {items.map((item, idx) => {
        const isOpen = openIndex === idx;
        const panelId = `${baseId}-panel-${idx}`;
        return (
          <div className="faq-item" key={item.q}>
            <button
              type="button"
              className="faq-trigger"
              aria-expanded={isOpen}
              aria-controls={panelId}
              onClick={() => setOpenIndex(isOpen ? -1 : idx)}
            >
              <span>{item.q}</span>
              <ChevronDown
                size={20}
                className={`faq-chevron${isOpen ? ' open' : ''}`}
                aria-hidden="true"
              />
            </button>

            <div
              id={panelId}
              className={`faq-collapse${isOpen ? ' open' : ''}`}
              aria-hidden={!isOpen}
            >
              <div className="faq-collapse-inner">
                <div className="faq-body">
                  <p>{item.a}</p>
                </div>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
