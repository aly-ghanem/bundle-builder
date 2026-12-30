import { Changing } from './Motion';
import styles from './Stepper.module.css';

interface StepperProps {
  /** What is being counted, for assistive technology. */
  label: string;
  quantity: number;
  max: number;
  locked?: boolean;
  tone: 'card' | 'review';
  onChange: (delta: number) => void;
}

export function Stepper({ label, quantity, max, locked, tone, onChange }: StepperProps) {
  const className = [styles.stepper, styles[tone], locked && styles.locked]
    .filter(Boolean)
    .join(' ');

  return (
    <div className={className} role="group" aria-label={`Quantity of ${label}`}>
      <button
        type="button"
        className={styles.button}
        aria-label={`Remove one ${label}`}
        disabled={locked || quantity <= 0}
        onClick={() => onChange(-1)}
      >
        <svg width="8" height="8" viewBox="0 0 8 8" aria-hidden="true">
          <path d="M0 3.2h8v1.6H0z" fill="currentColor" />
        </svg>
      </button>
      <output className={styles.quantity}>
        <Changing value={quantity} />
      </output>
      <button
        type="button"
        className={styles.button}
        aria-label={`Add one ${label}`}
        disabled={locked || quantity >= max}
        onClick={() => onChange(1)}
      >
        <svg width="8" height="8" viewBox="0 0 8 8" aria-hidden="true">
          <path d="M3.2 0h1.6v3.2H8v1.6H4.8V8H3.2V4.8H0V3.2h3.2z" fill="currentColor" />
        </svg>
      </button>
    </div>
  );
}
