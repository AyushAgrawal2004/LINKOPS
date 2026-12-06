import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import '@fontsource-variable/doto/full.css';
import '@fontsource/dotgothic16';
import '@fontsource/space-mono/400.css';
import '@fontsource/space-mono/700.css';
import './index.css';
import App from './App.jsx';

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>
);
