import type { Ref } from 'react';
import { formatMoney } from '../../domain/money';
import type { ReviewLine, Totals } from '../../domain/summary';
import styles from './CheckoutDialog.module.css';

interface CheckoutDialogProps {
  ref: Ref<HTMLDialogElement>;
  lines: ReviewLine[];
  totals: Totals;
}

export function CheckoutDialog({ ref, lines, totals }: CheckoutDialogProps) {
  return (
    <dialog ref={ref} className={styles.dialog} aria-labelledby="checkout-heading">
      {/* method="dialog" closes the dialog without any script. */}
      <form method="dialog" className={styles.content}>
        <svg className={styles.check} width="72" height="72" viewBox="0 0 72 72" aria-hidden="true">
          <circle className={styles.ring} cx="36" cy="36" r="33" pathLength="1" />
          <path className={styles.tick} d="M22 37.5l10 10 19-21" pathLength="1" />
        </svg>
        <h2 id="checkout-heading" className={styles.heading}>
          Your system is ready!
        </h2>
        <ul className={styles.lines}>
          {lines.map(({ sku, product, variantLabel, quantity }) => (
            <li key={sku} className={styles.line}>
              <span>{variantLabel ? `${product.name}, ${variantLabel}` : product.name}</span>
              <span>× {quantity}</span>
            </li>
          ))}
        </ul>
        <p className={styles.total}>
          Total <strong>{formatMoney(totals.total)}</strong>
        </p>
        <p className={styles.note}>This is a demo, so no order was placed.</p>
        <button className={styles.close}>Back to my system</button>
      </form>
    </dialog>
  );
}
