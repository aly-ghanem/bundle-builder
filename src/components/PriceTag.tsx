import { formatMoney } from '../domain/money';
import type { Price } from '../domain/types';
import styles from './PriceTag.module.css';

interface PriceTagProps {
  price: Price;
  /** Matches the card or the review-panel style in the design. */
  tone: 'card' | 'review';
}

export function PriceTag({ price, tone }: PriceTagProps) {
  const suffix = price.per ? `/${price.per}` : '';
  const isFree = price.amount === 0;

  return (
    <p className={`${styles.price} ${styles[tone]}`}>
      {price.compareAt !== undefined && (
        <s className={styles.compareAt}>
          <span className="visually-hidden">Was </span>
          {formatMoney(price.compareAt) + suffix}
        </s>
      )}
      <span className={styles.amount}>
        {price.compareAt !== undefined && <span className="visually-hidden">Now </span>}
        {isFree ? 'FREE' : formatMoney(price.amount) + suffix}
      </span>
    </p>
  );
}
