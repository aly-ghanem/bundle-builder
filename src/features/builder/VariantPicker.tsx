import { useId } from 'react';
import { imageUrl } from '../../data/images';
import type { Variant } from '../../domain/types';
import styles from './VariantPicker.module.css';

interface VariantPickerProps {
  productName: string;
  variants: Variant[];
  checkedId?: string;
  onSelect: (variantId: string) => void;
}

export function VariantPicker({ productName, variants, checkedId, onSelect }: VariantPickerProps) {
  const groupName = useId();

  return (
    <fieldset className={styles.picker}>
      <legend className="visually-hidden">Color of {productName}</legend>
      {variants.map((variant) => (
        <label key={variant.id} className={styles.chip}>
          <input
            type="radio"
            className="visually-hidden"
            name={groupName}
            value={variant.id}
            checked={variant.id === checkedId}
            onChange={() => onSelect(variant.id)}
          />
          <img className={styles.swatch} src={imageUrl(variant.swatch)} alt="" />
          {variant.label}
        </label>
      ))}
    </fieldset>
  );
}
