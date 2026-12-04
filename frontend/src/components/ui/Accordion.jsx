import { useState, useId, useRef } from 'react';
import styles from './Accordion.module.css';

/**
 * Daftar panel lipat (Accordion) untuk FAQ: hanya satu item terbuka pada satu waktu
 * dan mendukung navigasi keyboard (Enter, Space, Panah Atas/Bawah, Home, End).
 * @param {{ id?: string|number, question: string, answer: string }[]} items
 */
export default function Accordion({ items = [], defaultOpenIndex = 0 }) {
  const [openIndex, setOpenIndex] = useState(defaultOpenIndex);
  const baseId = useId();
  const buttonRefs = useRef([]);

  const toggleItem = (index) => {
    setOpenIndex((prev) => (prev === index ? -1 : index));
  };

  const handleKeyDown = (event, index) => {
    const lastIndex = items.length - 1;
    if (lastIndex < 0) return;

    let nextIndex = null;
    if (event.key === 'ArrowDown') nextIndex = index === lastIndex ? 0 : index + 1;
    else if (event.key === 'ArrowUp') nextIndex = index === 0 ? lastIndex : index - 1;
    else if (event.key === 'Home') nextIndex = 0;
    else if (event.key === 'End') nextIndex = lastIndex;

    if (nextIndex !== null) {
      event.preventDefault();
      buttonRefs.current[nextIndex]?.focus();
    }
  };

  return (
    <div className={styles.list}>
      {items.map((item, idx) => {
        const isOpen = openIndex === idx;
        const headingId = `${baseId}-heading-${idx}`;
        const panelId = `${baseId}-panel-${idx}`;

        return (
          <div key={item.id ?? idx} className={styles.item}>
            <button
              ref={(el) => {
                buttonRefs.current[idx] = el;
              }}
              id={headingId}
              type="button"
              className={styles.trigger}
              aria-expanded={isOpen}
              aria-controls={panelId}
              onClick={() => toggleItem(idx)}
              onKeyDown={(e) => handleKeyDown(e, idx)}
            >
              <span className={styles.question}>{item.question}</span>
              <span className={styles.icon} aria-hidden="true">
                {isOpen ? '−' : '+'}
              </span>
            </button>
            {isOpen && (
              <div
                id={panelId}
                role="region"
                aria-labelledby={headingId}
                className={styles.panel}
              >
                {item.answer}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
