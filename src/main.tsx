import { createRoot } from 'react-dom/client';
import App from './App.tsx';
import { IconPackProvider } from './components/AppIcon.tsx';
import { ErrorBoundary } from './components/ErrorBoundary.tsx';
import './index.css';

createRoot(document.getElementById('root')!).render(
  <ErrorBoundary>
    <IconPackProvider>
      <App />
    </IconPackProvider>
  </ErrorBoundary>,
);
