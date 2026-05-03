import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.jsx';
import './index.css';
import './i18n'; // Init i18n

// Execute initial state check for RTL
import useAppStore from './store/useAppStore';
const defaultLang = useAppStore.getState().language;
document.documentElement.dir = defaultLang === 'ar' ? 'rtl' : 'ltr';
document.documentElement.lang = defaultLang;

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
