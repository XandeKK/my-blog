import { StrictMode } from 'react';
import { createRoot, hydrateRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { App } from './App';
import { getBasePath } from './config/site';
import { SeoProvider } from './context/SeoContext';
import './index.css';

const basePath = getBasePath();
const routerBasename = basePath === '/' ? undefined : basePath.replace(/\/$/, '');

const appElement = (
  <StrictMode>
    <SeoProvider>
      <BrowserRouter basename={routerBasename}>
        <App />
      </BrowserRouter>
    </SeoProvider>
  </StrictMode>
);

const rootEl = document.getElementById('root')!;
const hasPrerenderedContent =
  rootEl.innerHTML.trim().length > 0 &&
  !rootEl.innerHTML.includes('<!--app-html-->');

if (hasPrerenderedContent) {
  hydrateRoot(rootEl, appElement);
} else {
  createRoot(rootEl).render(appElement);
}
