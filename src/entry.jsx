import React from 'react';
import { createRoot } from 'react-dom/client';
import { MarketingPage } from './marketing';

// Keep the OAuth callback on the existing auth path, even when it returns to /.
const isAuthCallback = new URLSearchParams(window.location.search).has('token');
const isHome = window.location.pathname === '/' && !isAuthCallback;
document.documentElement.dataset.surface = isHome ? 'marketing' : 'workspace';

async function bootstrap() {
  const root = createRoot(document.getElementById('root'));
  if (isHome) {
    root.render(<MarketingPage />);
    return;
  }
  const [{ AuthGate }] = await Promise.all([import('./auth'), import('./styles.css')]);
  root.render(<AuthGate />);
}

bootstrap();
