import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { PackageOpen, ExternalLink, AlertCircle } from 'lucide-react';
import useAuthStore from '../store/useAuthStore';
import { motion, AnimatePresence } from 'framer-motion';

const Login = () => {
    const { t } = useTranslation();
    const login = useAuthStore(state => state.login);
    const authError = useAuthStore(state => state.error);
    const isLoading = useAuthStore(state => state.isLoading);

    // Using simple keys as we translate dynamically
    const loginSchema = z.object({
        username: z.string().min(1, { message: 'auth.error_empty' }),
        password: z.string().min(1, { message: 'auth.error_empty' }),
    });

    const { register, handleSubmit, formState: { errors } } = useForm({
        resolver: zodResolver(loginSchema)
    });

    const onSubmit = async (data) => {
        try {
            await login(data.username, data.password);
        } catch (err) {
            // Handled globally in store
        }
    };

    return (
        <div className="card w-full shadow-xl shadow-primary-900/5 border-white/60 bg-white/80 backdrop-blur-xl rounded-2xl overflow-hidden p-8 sm:p-10 relative">

            <div className="flex justify-center mb-8">
                <div className="w-16 h-16 bg-primary-100 rounded-2xl flex items-center justify-center text-primary-600 shadow-inner">
                    <PackageOpen size={32} strokeWidth={1.5} />
                </div>
            </div>

            <div className="text-center mb-8">
                <h1 className="text-2xl font-bold tracking-tight text-slate-800">Stock App</h1>
                <p className="text-sm text-slate-500 mt-2 font-medium">Connectez-vous pour continuer</p>
            </div>

            <AnimatePresence>
                {authError && (
                    <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        className="mb-6 bg-red-50 text-red-600 text-sm p-4 rounded-xl flex items-start gap-3 border border-red-100"
                    >
                        <AlertCircle size={18} className="mt-0.5 shrink-0" />
                        <p>{authError}</p>
                    </motion.div>
                )}
            </AnimatePresence>

            <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
                <div className="space-y-1">
                    <label className="text-sm font-semibold text-slate-700 block">
                        {t('auth.username')}
                    </label>
                    <input
                        {...register('username')}
                        type="text"
                        className={`input-field bg-slate-50/50 focus:bg-white transition-colors ${errors.username ? 'border-red-500 focus:ring-red-500' : ''}`}
                        placeholder="admin"
                        dir="ltr"
                    />
                    {errors.username && (
                        <p className="text-red-500 text-xs font-medium mt-1">{t(errors.username.message)}</p>
                    )}
                </div>

                <div className="space-y-1">
                    <label className="text-sm font-semibold text-slate-700 block">
                        {t('auth.password')}
                    </label>
                    <input
                        {...register('password')}
                        type="password"
                        className={`input-field bg-slate-50/50 focus:bg-white transition-colors tracking-widest ${errors.password ? 'border-red-500 focus:ring-red-500' : ''}`}
                        placeholder="••••••••"
                        dir="ltr"
                    />
                    {errors.password && (
                        <p className="text-red-500 text-xs font-medium mt-1">{t(errors.password.message)}</p>
                    )}
                </div>

                <button
                    disabled={isLoading}
                    type="submit"
                    className="btn-primary w-full py-2.5 text-base font-semibold mt-4 relative overflow-hidden group"
                >
                    <div className="absolute inset-0 bg-white/20 translate-y-full group-hover:translate-y-0 transition-transform duration-300 ease-out" />
                    {isLoading ? (
                        <span className="flex items-center justify-center gap-2">
                            <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                            ...
                        </span>
                    ) : (
                        <span className="flex justify-center items-center gap-2 group-hover:gap-3 transition-all">
                            {t('auth.login')} <ExternalLink size={18} />
                        </span>
                    )}
                </button>
            </form>

            <div className="mt-6 text-center space-y-2">
                <p className="text-sm text-slate-600">
                    Pas encore de compte ?{' '}
                    <Link to="/register" className="font-bold text-primary-600 hover:text-primary-700 transition-colors">
                        Créer un compte
                    </Link>
                </p>
            </div>
            
            <div className="mt-8 text-center text-xs text-slate-400 font-medium">
                Local Enterprise Edition &copy; {new Date().getFullYear()}
            </div>
        </div>
    );
};

export default Login;
