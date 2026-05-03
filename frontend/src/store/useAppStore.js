import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import i18n from '../i18n';

const useAppStore = create(
    persist(
        (set) => ({
            language: 'fr',
            
            setLanguage: (lang) => {
                i18n.changeLanguage(lang);
                // Update RTL direction globally
                if (lang === 'ar') {
                    document.documentElement.dir = 'rtl';
                    document.documentElement.lang = 'ar';
                } else {
                    document.documentElement.dir = 'ltr';
                    document.documentElement.lang = 'fr';
                }
                set({ language: lang });
            },
        }),
        {
            name: 'app-storage',
            onRehydrateStorage: () => (state) => {
                // Ensure correct direction applies on load
                if (state && state.language) {
                    i18n.changeLanguage(state.language);
                    document.documentElement.dir = state.language === 'ar' ? 'rtl' : 'ltr';
                    document.documentElement.lang = state.language;
                }
            }
        }
    )
);

export default useAppStore;
