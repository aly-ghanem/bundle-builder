import { PriceTag } from '../../components/PriceTag';
import { Stepper } from '../../components/Stepper';
import { imageUrl } from '../../data/images';
import type { ReviewLine } from '../../domain/summary';
import styles from './ReviewItem.module.css';

interface ReviewItemProps {
  line: ReviewLine;
  onChange: (delta: number) => void;
}

export function ReviewItem({ line, onChange }: ReviewItemProps) {
  const { product, variantLabel, quantity, price } = line;

  if (product.reviewLayout === 'plan') {
    const accent = product.nameAccent ?? '';
    return (
      <div className={styles.plan}>
        <img src={imageUrl(line.image)} alt="" width="20" height="24" />
        <span className={styles.planName}>
          {product.name.slice(0, product.name.length - accent.length)}
          <span className={styles.accent}>{accent}</span>
        </span>
        <PriceTag tone="review" price={price} />
      </div>
    );
  }

  const name = variantLabel ? `${product.name}, ${variantLabel}` : product.name;
  return (
    <div className={styles.item}>
      <img className={styles.thumbnail} src={imageUrl(line.image)} alt="" width="41" height="41" />
      <span className={styles.name}>{name}</span>
      <Stepper
        tone="review"
        label={name}
        quantity={quantity}
        max={line.maxQuantity}
        locked={product.locked}
        onChange={onChange}
      />
      <div className={styles.price}>
        <PriceTag tone="review" price={price} />
      </div>
    </div>
  );
}
