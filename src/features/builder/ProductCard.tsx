import type { Dispatch } from 'react';
import { PriceTag } from '../../components/PriceTag';
import { Stepper } from '../../components/Stepper';
import { imageUrl } from '../../data/images';
import {
  activeVariantIdOf,
  maxQuantityOf,
  quantityOf,
  skuOf,
  type SelectionAction,
} from '../../domain/selection';
import { isSelected } from '../../domain/summary';
import type { Product, Selection } from '../../domain/types';
import styles from './ProductCard.module.css';
import { VariantPicker } from './VariantPicker';

interface ProductCardProps {
  product: Product;
  selection: Selection;
  dispatch: Dispatch<SelectionAction>;
}

export function ProductCard({ product, selection, dispatch }: ProductCardProps) {
  const variantId = activeVariantIdOf(product, selection);
  const variant = product.variants?.find((item) => item.id === variantId);
  // The product photo shows the first color.
  const photos = [
    product.image,
    ...(product.variants ?? []).slice(1).map((item) => item.image ?? item.swatch),
  ];
  const activePhoto = Math.max(
    product.variants?.findIndex((item) => item.id === variantId) ?? 0,
    0,
  );
  const className = `${styles.card} ${isSelected(product, selection) ? styles.selected : ''}`;

  return (
    <article className={className} aria-label={product.name}>
      <div className={styles.media}>
        {product.badge && <p className={styles.badge}>{product.badge}</p>}
        {photos.map((photo, index) => (
          <img
            key={photo}
            className={styles.image}
            src={imageUrl(photo)}
            alt=""
            fetchPriority={index === activePhoto ? 'auto' : 'low'}
            data-active={index === activePhoto}
          />
        ))}
      </div>
      <div className={styles.details}>
        <div>
          <h3 className={styles.name}>{product.name}</h3>
          {product.description && (
            <p className={styles.description}>
              {product.description}{' '}
              {product.learnMoreUrl && (
                <a
                  className={styles.link}
                  href={product.learnMoreUrl}
                  target="_blank"
                  rel="noreferrer"
                >
                  Learn More<span className="visually-hidden"> about {product.name}</span>
                </a>
              )}
            </p>
          )}
        </div>
        {product.variants && (
          <VariantPicker
            productName={product.name}
            variants={product.variants}
            // Nothing is highlighted until the shopper picks a color or adds one.
            checkedId={selection.activeVariants[product.id]}
            onSelect={(id) =>
              dispatch({ type: 'selectVariant', productId: product.id, variantId: id })
            }
          />
        )}
        <div className={styles.footer}>
          <Stepper
            tone="card"
            label={variant ? `${product.name}, ${variant.label}` : product.name}
            quantity={quantityOf(selection, skuOf(product.id, variantId))}
            max={maxQuantityOf(product)}
            locked={product.locked}
            onChange={(delta) =>
              dispatch({ type: 'changeQuantity', productId: product.id, variantId, delta })
            }
          />
          <PriceTag tone="card" price={product.price} />
        </div>
      </div>
    </article>
  );
}
