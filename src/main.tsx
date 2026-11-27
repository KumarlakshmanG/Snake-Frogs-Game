import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import './index.css';

// Prevent benign ResizeObserver loop notification from triggering unhandled error curtains
if (typeof window !== 'undefined') {
  window.addEventListener('error', (e) => {
    if (
      e.message?.includes('ResizeObserver loop completed with undelivered notifications') ||
      e.message?.includes('ResizeObserver loop limit exceeded')
    ) {
      e.stopImmediatePropagation();
    }
  });
}

createRoot(document.getElementById('root')!).render(<App />);
