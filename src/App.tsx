import { useMemo, useReducer } from 'react';
import styles from './App.module.css';
import { MotionProvider, Reveal } from './components/Motion';
import { createSelectionReducer } from './domain/selection';
import { loadSelection, saveSelection } from './domain/storage';
import type { Catalog } from './domain/types';
import { Builder } from './features/builder/Builder';
import { ReviewPanel } from './features/review/ReviewPanel';

export function App({ catalog }: { catalog: Catalog }) {
  const reducer = useMemo(() => createSelectionReducer(catalog), [catalog]);
  const [selection, dispatch] = useReducer(
    reducer,
    catalog,
    (initial) => loadSelection(initial) ?? initial.seed,
  );

  return (
    <MotionProvider>
      <main className={styles.page}>
        <h1 className={styles.heading}>Let’s get started!</h1>
        <Builder catalog={catalog} selection={selection} dispatch={dispatch} />
        <Reveal>
          <ReviewPanel
            catalog={catalog}
            selection={selection}
            dispatch={dispatch}
            onSave={() => saveSelection(selection)}
          />
        </Reveal>
      </main>
    </MotionProvider>
  );
}
