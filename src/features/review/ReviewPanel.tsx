import { AnimatePresence } from 'motion/react';
import { useRef, useState, type Dispatch } from 'react';
import { Changing, Collapse } from '../../components/Motion';
import { PriceTag } from '../../components/PriceTag';
import { imageUrl } from '../../data/images';
import { formatMoney } from '../../domain/money';
import type { SelectionAction } from '../../domain/selection';
import { getReviewSections, getTotals, type ReviewLine } from '../../domain/summary';
import type { Catalog, Selection } from '../../domain/types';
import { CheckoutDialog } from './CheckoutDialog';
import { ReviewItem } from './ReviewItem';
import styles from './ReviewPanel.module.css';

interface ReviewPanelProps {
  catalog: Catalog;
  selection: Selection;
  dispatch: Dispatch<SelectionAction>;
  /** Returns whether the system could be saved. */
  onSave: () => boolean;
}

export function ReviewPanel({ catalog, selection, dispatch, onSave }: ReviewPanelProps) {
  const sections = getReviewSections(catalog, selection);
  const totals = getTotals(catalog, sections);
  const { shipping } = catalog;
  const headingRef = useRef<HTMLHeadingElement>(null);
  const checkoutRef = useRef<HTMLDialogElement>(null);
  const [notice, setNotice] = useState<{ text: string; selection: Selection } | null>(null);
  // A notice describes the system as it was, so it goes away once that changes.
  const noticeText = notice?.selection === selection ? notice.text : '';

  function changeQuantity(line: ReviewLine, delta: number) {
    // The line, and the focused button in it, is about to disappear.
    if (line.quantity + delta === 0) headingRef.current?.focus();
    dispatch({
      type: 'changeQuantity',
      productId: line.product.id,
      variantId: line.variantId,
      delta,
    });
  }

  function save() {
    const text = onSave()
      ? 'Saved. Your system will be here when you come back.'
      : 'Your browser blocked saving, so this system can’t be kept.';
    setNotice({ text, selection });
  }

  return (
    <section className={styles.panel} aria-labelledby="review-heading">
      <p className={styles.eyebrow}>Review</p>
      <div className={styles.content}>
        <div className={styles.summary}>
          <h2 id="review-heading" ref={headingRef} tabIndex={-1} className={styles.heading}>
            Your security system
          </h2>
          <p className={styles.intro}>
            Review your personalized protection system designed to keep what matters most safe.
          </p>
          <div>
            <AnimatePresence initial={false}>
              {sections.map((section) => (
                <Collapse key={section.id}>
                  <div className={styles.section}>
                    <h3 className={styles.label}>{section.label}</h3>
                    <ul className={styles.lines}>
                      <AnimatePresence initial={false}>
                        {section.lines.map((line) => (
                          <Collapse as="li" key={line.sku}>
                            <ReviewItem
                              line={line}
                              onChange={(delta) => changeQuantity(line, delta)}
                            />
                          </Collapse>
                        ))}
                      </AnimatePresence>
                    </ul>
                  </div>
                </Collapse>
              ))}
            </AnimatePresence>
            <div className={`${styles.section} ${styles.shipping}`}>
              <span className={styles.shippingIcon}>
                <img src={imageUrl(shipping.image)} alt="" width="29" height="29" />
              </span>
              <span>{shipping.label}</span>
              <PriceTag tone="review" price={shipping.price} />
            </div>
          </div>
        </div>

        <div className={styles.checkout}>
          <div className={styles.totals}>
            <img
              src={imageUrl('satisfaction-badge.webp')}
              alt="100% Wyze satisfaction guarantee. Try worry-free for 30 days."
              width="78"
              height="78"
            />
            <div className={styles.amounts} aria-live="polite">
              {totals.monthly > 0 && (
                <p className={styles.financing}>as low as {formatMoney(totals.monthly)}/mo</p>
              )}
              <p className={styles.total}>
                {totals.savings > 0 && (
                  <s className={styles.compareAt}>
                    <span className="visually-hidden">Was </span>
                    {formatMoney(totals.compareAt)}
                  </s>
                )}
                <strong className={styles.grandTotal}>
                  <span className="visually-hidden">Total </span>
                  <Changing value={formatMoney(totals.total)} />
                </strong>
              </p>
            </div>
          </div>
          <p className={styles.savings}>
            {totals.savings > 0 &&
              `Congrats! You’re saving ${formatMoney(totals.savings)} on your security bundle!`}
          </p>
          <button
            type="button"
            className={styles.checkoutButton}
            onClick={() => checkoutRef.current?.showModal()}
          >
            Checkout
          </button>
          <button type="button" className={styles.save} onClick={save}>
            Save my system for later
          </button>
          <p className={styles.notice} role="status">
            {noticeText && <span className={styles.noticeText}>{noticeText}</span>}
          </p>
        </div>
      </div>
      <CheckoutDialog ref={checkoutRef} lines={sections.flatMap((s) => s.lines)} totals={totals} />
    </section>
  );
}
