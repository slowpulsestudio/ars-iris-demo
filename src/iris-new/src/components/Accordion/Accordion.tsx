import { useId, useState, type ReactNode } from 'react';
import { Icon } from '@iris/components/Icon/Icon.js';
import { cx } from '@iris/lib/cx.js';
import styles from './Accordion.module.css';

export interface AccordionItem {
  id: string;
  title: string;
  content: ReactNode;
  icon?: string;
  badge?: ReactNode;
  defaultExpanded?: boolean;
}

export interface AccordionProps {
  items: AccordionItem[];
  headingLevel?: 2 | 3 | 4 | 5 | 6;
  className?: string;
}

function AccordionRow({ item, headingLevel }: { item: AccordionItem; headingLevel: AccordionProps['headingLevel'] }) {
  const [expanded, setExpanded] = useState(item.defaultExpanded ?? false);
  const id = useId();
  const buttonId = `${id}-heading`;
  const panelId = `${id}-panel`;

  return (
    <div className={cx(styles.item, expanded && styles.expanded)}>
      <div role="heading" aria-level={headingLevel}>
        <button
          id={buttonId}
          type="button"
          className={styles.trigger}
          aria-expanded={expanded}
          aria-controls={panelId}
          onClick={() => setExpanded((open) => !open)}
          title={item.title}
        >
          <span className={styles.caret} aria-hidden="true">
            <Icon name={expanded ? 'CaretUp' : 'CaretDown'} size="20px" />
          </span>
          {item.icon && (
            <span className={styles.additionalIcon} aria-hidden="true">
              <Icon name={item.icon} size="20px" />
            </span>
          )}
          <span className={styles.title}>{item.title}</span>
          {item.badge && <span className={styles.badge}>{item.badge}</span>}
        </button>
      </div>
      <div id={panelId} aria-labelledby={buttonId} hidden={!expanded} className={styles.content}>
        {item.content}
      </div>
    </div>
  );
}

/** Iris UI Kit "Accordion". Item IDs must be unique within the accordion. */
export function Accordion({ items, headingLevel = 3, className }: AccordionProps) {
  return (
    <div className={cx(styles.accordion, className)}>
      {items.map((item) => <AccordionRow key={item.id} item={item} headingLevel={headingLevel} />)}
    </div>
  );
}
