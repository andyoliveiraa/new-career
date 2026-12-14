import { StrictMode, Suspense, lazy } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'

// Depois de um deploy, um separador antigo pode pedir ficheiros JS que já não existem.
// Nesse caso recarrega uma vez para ir buscar a versão nova.
const CHUNK_RELOAD_KEY = 'nc_chunk_reload';
window.addEventListener('vite:preloadError', (event) => {
  try {
    if (sessionStorage.getItem(CHUNK_RELOAD_KEY)) return;
    sessionStorage.setItem(CHUNK_RELOAD_KEY, '1');
  } catch {
    return;
  }
  event.preventDefault();
  window.location.reload();
});
window.addEventListener('load', () => {
  window.setTimeout(() => {
    try { sessionStorage.removeItem(CHUNK_RELOAD_KEY); } catch { /* storage indisponível */ }
  }, 10000);
});

// Só se descarrega a app necessária: /admin não carrega a app pública e vice-versa.
// Qualquer outro endereço mostra a página 404 em vez da app.
const path = window.location.pathname;
const isAdmin = path.startsWith('/admin');
const isApp = ['/', '/index.html', '/privacy', '/rgpd', '/terms'].includes(path.replace(/(.)\/+$/, '$1'));
const Root = lazy(() =>
  isAdmin ? import('./AdminApp.tsx') : isApp ? import('./App.tsx') : import('./components/NotFoundView.tsx'),
);

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Suspense fallback={<div className="min-h-dvh bg-paper" aria-busy="true" />}>
      <Root />
    </Suspense>
  </StrictMode>,
)
