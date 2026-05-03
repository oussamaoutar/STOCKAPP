import { Outlet, Navigate } from 'react-router-dom';
import useAuthStore from '../store/useAuthStore';
import { motion } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import useAppStore from '../store/useAppStore';

const AuthLayout = () => {
    const { t } = useTranslation();
    const { language, setLanguage } = useAppStore();
    const user = useAuthStore(state => state.user);

    if (user) {
        return <Navigate to="/dashboard" replace />;
    }

    return (
        <div className="min-h-screen bg-slate-50 flex flex-col justify-center items-center relative overflow-hidden">
            {/* Background design elements */}
            <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-primary-500/10 blur-[100px] rounded-full pointer-events-none" />
            <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-primary-600/10 blur-[120px] rounded-full pointer-events-none" />
            
            {/* Language Switcher */}
            <div className="absolute top-6 rtl:left-6 ltr:right-6">
                <button
                    onClick={() => setLanguage(language === 'fr' ? 'ar' : 'fr')}
                    className="text-sm font-medium text-slate-600 hover:text-primary-600 transition-colors bg-white/80 backdrop-blur px-4 py-2 rounded-full shadow-sm"
                >
                    {t('nav.language')}
                </button>
            </div>

            <motion.div 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, ease: "easeOut" }}
                className="w-full max-w-md relative z-10"
            >
                <Outlet />
            </motion.div>
        </div>
    );
};

export default AuthLayout;
