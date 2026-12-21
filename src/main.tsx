import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App.tsx';
import './index.css';
import { initializeAppearance } from './lib/appearance';
import { redirectLegacyProductionDomain } from './lib/siteUrl';
import { reloadOnceForNewBuild } from './components/RouteErrorBoundary';

if (!redirectLegacyProductionDomain()) {
  initializeAppearance();
  window.addEventListener('vite:preloadError', (event) => {
    if (reloadOnceForNewBuild()) event.preventDefault();
  });
  window.setTimeout(() => sessionStorage.removeItem('englishboost-chunk-reload'), 10_000);

  ReactDOM.createRoot(document.getElementById('root')!).render(
    <React.StrictMode>
      <App />
    </React.StrictMode>,
  );
}
