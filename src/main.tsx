import '@fontsource-variable/urbanist';
import '@fontsource-variable/urbanist/wght-italic.css';
import './styles/global.css';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { CatalogLoader } from './CatalogLoader';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <CatalogLoader />
  </StrictMode>,
);
