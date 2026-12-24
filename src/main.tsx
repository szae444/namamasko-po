import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import '@fontsource/pinyon-script/400.css';
import '@fontsource-variable/fraunces/full.css';
import '@fontsource-variable/fraunces/full-italic.css';
import '@fontsource-variable/archivo/standard.css';
import '@fontsource/courier-prime/400.css';
import '@fontsource/courier-prime/700.css';
import '@fontsource/courier-prime/400-italic.css';
import '@fontsource-variable/caveat/wght.css';
import '@fontsource/gaegu/400.css';
import './styles/tokens.css';
import './styles/base.css';
import './styles/sections.css';
import './styles/wallets.css';
import './styles/guestbook.css';
import './styles/footer.css';
import './styles/overlays.css';
import './styles/evening.css';
import App from './App';

const container = document.getElementById('root');

if (!container) {
  throw new Error('Root element was not found.');
}

createRoot(container).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
