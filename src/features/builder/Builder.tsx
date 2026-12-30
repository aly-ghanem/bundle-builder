import { useRef, useState, type Dispatch } from 'react';
import { Reveal } from '../../components/Motion';
import type { SelectionAction } from '../../domain/selection';
import { countSelected } from '../../domain/summary';
import type { Catalog, Selection } from '../../domain/types';
import styles from './Builder.module.css';
import { ProductCard } from './ProductCard';
import { StepSection } from './StepSection';

interface BuilderProps {
  catalog: Catalog;
  selection: Selection;
  dispatch: Dispatch<SelectionAction>;
}

export function Builder({ catalog, selection, dispatch }: BuilderProps) {
  const { steps, products } = catalog;
  const [openStepId, setOpenStepId] = useState<string | null>(steps[0]?.id ?? null);
  const headers = useRef(new Map<string, HTMLButtonElement>());

  function goTo(stepId: string) {
    setOpenStepId(stepId);
    // The page scrolls to the step once it has opened.
    headers.current.get(stepId)?.focus({ preventScroll: true });
  }

  return (
    <div className={styles.builder}>
      {steps.map((step, index) => {
        const next = steps[index + 1];
        return (
          <Reveal key={step.id}>
            <StepSection
              step={step}
              position={`Step ${index + 1} of ${steps.length}`}
              isOpen={step.id === openStepId}
              selectedCount={countSelected(catalog, selection, step.id)}
              headerRef={(element) => {
                if (element) headers.current.set(step.id, element);
                else headers.current.delete(step.id);
              }}
              onToggle={() => setOpenStepId(step.id === openStepId ? null : step.id)}
            >
              <ul className={styles.cards}>
                {products
                  .filter((product) => product.stepId === step.id)
                  .map((product) => (
                    <li key={product.id} className={styles.cell}>
                      <ProductCard product={product} selection={selection} dispatch={dispatch} />
                    </li>
                  ))}
              </ul>
              {next && (
                <button type="button" className={styles.next} onClick={() => goTo(next.id)}>
                  Next: {next.title}
                </button>
              )}
            </StepSection>
          </Reveal>
        );
      })}
    </div>
  );
}
