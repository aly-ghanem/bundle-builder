import { useEffect, useState } from 'react';
import { App } from './App';
import styles from './CatalogLoader.module.css';
import { fetchCatalog } from './data/fetchCatalog';
import type { Catalog } from './domain/types';

type State = { status: 'loading' } | { status: 'failed' } | { status: 'ready'; catalog: Catalog };

export function CatalogLoader() {
  const [state, setState] = useState<State>({ status: 'loading' });
  const [attempt, setAttempt] = useState(1);

  useEffect(() => {
    const controller = new AbortController();
    fetchCatalog(controller.signal).then(
      (catalog) => setState({ status: 'ready', catalog }),
      () => {
        if (!controller.signal.aborted) setState({ status: 'failed' });
      },
    );
    return () => controller.abort();
  }, [attempt]);

  function retry() {
    setState({ status: 'loading' });
    setAttempt(attempt + 1);
  }

  if (state.status === 'ready') return <App catalog={state.catalog} />;

  return (
    <main className={styles.message}>
      {state.status === 'loading' ? (
        <p className={styles.loading} role="status">
          Loading your builder…
        </p>
      ) : (
        <>
          <p role="alert">We couldn’t load the products. Check your connection and try again.</p>
          <button type="button" className={styles.retry} onClick={retry}>
            Try again
          </button>
        </>
      )}
    </main>
  );
}
