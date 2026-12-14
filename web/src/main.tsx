import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { BrowserRouter } from 'react-router-dom'
import './index.css'
import App from './App.tsx'
import AuthProvider from './components/AuthProvider.tsx'
import PixelMeta from './components/PixelMeta.tsx'
import SplashVideo from './components/SplashVideo.tsx'
import ToastProvider from './components/ToastProvider.tsx'
import { guardarAtribuicao } from './lib/atribuicao.ts'
import { iniciarInstalacao, registrarServiceWorker } from './lib/pwa.ts'

const queryClient = new QueryClient({
  defaultOptions: { queries: { retry: 1, refetchOnWindowFocus: false } },
})

iniciarInstalacao()
// Antes de qualquer redirecionamento, que perderia os parâmetros da URL.
guardarAtribuicao()

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>
      <ToastProvider>
        <AuthProvider>
          <BrowserRouter>
            <App />
            <PixelMeta />
          </BrowserRouter>
        </AuthProvider>
      </ToastProvider>
    </QueryClientProvider>
    <SplashVideo />
  </StrictMode>,
)

registrarServiceWorker()
