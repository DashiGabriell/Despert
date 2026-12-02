import '@testing-library/jest-dom/vitest'

// jsdom não implementa rolagem; a troca de tela rola para o topo como num app.
// (Testes em ambiente `node`, como o da pré-renderização, não têm `window`.)
if (typeof window !== 'undefined') window.scrollTo = () => undefined
