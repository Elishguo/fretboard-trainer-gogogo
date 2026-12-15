import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from './App';
import './styles/global.css';

// A phone that added the app to the home screen can keep an old bundle
// (the one that still printed 6 5 4 3 2 1). Reload once when a new worker takes over.
if (typeof navigator !== 'undefined' && 'serviceWorker' in navigator) {
  let reloading = false;
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (reloading) return;
    reloading = true;
    window.location.reload();
  });
}

const root = document.getElementById('root');
if (!root) throw new Error('missing root element');

createRoot(root).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
