import { cx } from '@iris/lib/cx.js';
import { SegmentedControl, type SegmentedItem } from '@iris/components/SegmentedControl/SegmentedControl.js';
import styles from './ViewSwitch.module.css';

export type ViewSwitchItem = SegmentedItem;

export interface ViewSwitchProps {
  items: ViewSwitchItem[];
  value: string;
  onChange?: (value: string) => void;
  ariaLabel: string;
  className?: string;
}

/**
 * The ARS file's stacked view switch (plain frame "Segmented control",
 * ARS - Primary 2385:54130): 76×48 items with a 20px icon over a caption.
 */
export function ViewSwitch({ items, value, onChange, ariaLabel, className }: ViewSwitchProps) {
  return (
    <div className={cx(styles.root, className)}>
      <SegmentedControl
        role="radiogroup"
        ariaLabel={ariaLabel}
        items={items}
        value={value}
        onChange={onChange}
        classes={{ pill: styles.pill, item: styles.item, selected: styles.selected, label: styles.label }}
      />
    </div>
  );
}
