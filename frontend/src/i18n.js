import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';

import translationFR from './i18n/locales/fr.json';
import translationAR from './i18n/locales/ar.json';

const resources = {
  fr: {
    translation: translationFR
  },
  ar: {
    translation: translationAR
  }
};

i18n
  .use(initReactI18next)
  .init({
    resources,
    lng: 'fr', // default language
    fallbackLng: 'fr',
    interpolation: {
      escapeValue: false // react already safes from xss
    }
  });

export default i18n;
