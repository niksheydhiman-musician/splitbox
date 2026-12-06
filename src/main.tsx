import { StrictMode } from 'react';
import { createRoot, hydrateRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { PwaInstallProvider } from './contexts/PwaInstallContext';
import App from './App';
import './index.css';

const rootEl = document.getElementById('root')!;
const tree = (
  <StrictMode>
    <BrowserRouter>
      <PwaInstallProvider>
        <App />
      </PwaInstallProvider>
    </BrowserRouter>
  </StrictMode>
);

if (rootEl.hasChildNodes()) {
  hydrateRoot(rootEl, tree);
} else {
  createRoot(rootEl).render(tree);
}
