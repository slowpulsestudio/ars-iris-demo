import { useId } from 'react';
import { cx } from '../../lib/cx.js';
import styles from './Radio.module.css';

export interface RadioOption {
  value: string;
  /** Omit the visible label to show the control alone; value remains its accessible name. */
  label?: string;
  supportingText?: string;
  disabled?: boolean;
}

export interface RadioProps {
  /** Names the group for assistive technology. */
  label: string;
  options: (string | RadioOption)[];
  value: string;
  onChange: (value: string) => void;
  size?: 'small' | 'medium';
  className?: string;
}

/**
 * Radio — a group of radio buttons where one option is chosen. Matches the
 * Iris UI Kit "Radio buttons" (Component / Radio buttons).
 */
export function Radio({ label, options, value, onChange, size = 'small', className }: RadioProps) {
  const name = useId();
  return (
    <div role="radiogroup" aria-label={label} className={cx(styles.group, className)}>
      {options.map((entry, index) => {
        const option = typeof entry === 'string' ? { value: entry, label: entry } : entry;
        const descriptionId = option.supportingText ? `${name}-description-${index}` : undefined;
        return (
          <div key={option.value} className={cx(styles.field, styles[`field_${size}`], option.disabled && styles.disabled)}>
            <label className={styles.row}>
              <span className={styles.wrap}>
                <input
                  type="radio"
                  name={name}
                  className={styles.input}
                  checked={option.value === value}
                  disabled={option.disabled}
                  aria-label={option.label ? undefined : option.value}
                  aria-describedby={descriptionId}
                  onChange={() => onChange(option.value)}
                />
                <span className={styles.circle} aria-hidden="true" />
              </span>
              {option.label && <span className={styles.label}>{option.label}</span>}
            </label>
            {option.supportingText && (
              <span id={descriptionId} className={styles.supportingText}>{option.supportingText}</span>
            )}
          </div>
        );
      })}
    </div>
  );
}
