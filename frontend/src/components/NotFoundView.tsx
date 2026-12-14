import React, { useEffect } from 'react';

// Página 404: fica fora do LanguageProvider, por isso escolhe pt ou en pelo idioma do browser.
const isPt = typeof navigator !== 'undefined' && navigator.language.toLowerCase().startsWith('pt');
const copy = isPt
  ? { title: 'Página não encontrada', body: 'Este endereço não existe no New Career.', back: 'Voltar ao início' }
  : { title: 'Page not found', body: 'This address does not exist on New Career.', back: 'Back to start' };

export const NotFoundView: React.FC = () => {
  useEffect(() => {
    document.title = `${copy.title} · New Career`;
    document.documentElement.lang = isPt ? 'pt' : 'en';
  }, []);

  return (
    <main id="main-content" className="flex min-h-dvh items-center justify-center bg-paper px-6">
      <div className="max-w-measure text-center">
        <h1>{copy.title}</h1>
        <p className="mt-4 text-ink-2">{copy.body}</p>
        <a href="/" className="nc-btn nc-btn--primary mt-6">{copy.back}</a>
      </div>
    </main>
  );
};

export default NotFoundView;
