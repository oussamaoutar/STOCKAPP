import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { useTranslation } from 'react-i18next';
import { PackageOpen, ArrowRight, AlertCircle } from 'lucide-react';
import useAuthStore from '../store/useAuthStore';
import { motion, AnimatePresence } from 'framer-motion';
import { Link } from 'react-router-dom';

const registerSchema = z.object({
    username: z.string().min(3, 'Username must be at least 3 characters'),
    password: z.string().min(6, 'Password must be at least 6 characters'),
    role: z.enum(['admin', 'seller']).default('seller')
});

const Register = () => {
    const { t } = useTranslation();
    const registerUser = useAuthStore(state => state.register);
    const isLoading = useAuthStore(state => state.isLoading);
    const authError = useAuthStore(state => state.error);
    const clearError = useAuthStore(state => state.clearError);

    const { register, handleSubmit, formState: { errors } } = useForm({
        resolver: zodResolver(registerSchema),
        defaultValues: {
            username: '',
            password: '',
            role: 'seller'
        }
    });

    const onSubmit = async (data) => {
        try {
            await registerUser(data.username, data.password, data.role);
        } catch (error) {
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
                <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-800 tracking-tight">
                    Créer un compte
                </h1>
                <p className="text-sm text-slate-500 mt-2 font-medium">
                    Rejoignez StockApp pour gérer vos inventaires
                </p>
            </div>

            <AnimatePresence>
                {authError && (
                    <motion.div
                        initial={{ opacity: 0, y: -10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.95 }}
                        className="mb-6 p-4 rounded-xl bg-red-50 border border-red-100 text-red-600 flex items-start gap-3"
                    >
                        <AlertCircle size={20} className="shrink-0 mt-0.5" />
                        <p className="text-sm font-medium">{authError}</p>
                        <button onClick={clearError} className="ml-auto text-red-400 hover:text-red-600">×</button>
                    </motion.div>
                )}
            </AnimatePresence>

            <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
                <div className="space-y-1.5">
                    <label className="text-sm font-semibold text-slate-700 block">
                        Nom d'utilisateur
                    </label>
                    <input
                        {...register('username')}
                        type="text"
                        className={`input-field bg-slate-50/50 focus:bg-white transition-colors ${errors.username ? 'border-red-500 focus:ring-red-500' : ''}`}
                        placeholder="Ex: admin"
                        dir="ltr"
                    />
                    {errors.username && (
                        <p className="text-red-500 text-xs font-medium mt-1">{errors.username.message}</p>
                    )}
                </div>

                <div className="space-y-1.5">
                    <label className="text-sm font-semibold text-slate-700 block">
                        Mot de passe
                    </label>
                    <input
                        {...register('password')}
                        type="password"
                        className={`input-field bg-slate-50/50 focus:bg-white transition-colors tracking-widest ${errors.password ? 'border-red-500 focus:ring-red-500' : ''}`}
                        placeholder="••••••••"
                        dir="ltr"
                    />
                    {errors.password && (
                        <p className="text-red-500 text-xs font-medium mt-1">{errors.password.message}</p>
                    )}
                </div>

                <div className="space-y-1.5">
                    <label className="text-sm font-semibold text-slate-700 block">
                        Rôle
                    </label>
                    <select
                        {...register('role')}
                        className={`input-field bg-slate-50/50 focus:bg-white transition-colors ${errors.role ? 'border-red-500 focus:ring-red-500' : ''}`}
                    >
                        <option value="seller">Vendeur (Seller)</option>
                        <option value="admin">Administrateur (Admin)</option>
                    </select>
                    {errors.role && (
                        <p className="text-red-500 text-xs font-medium mt-1">{errors.role.message}</p>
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
                            S'inscrire <ArrowRight size={18} />
                        </span>
                    )}
                </button>
            </form>

            <div className="mt-6 text-center space-y-2">
                <p className="text-sm text-slate-600">
                    Vous avez déjà un compte ?{' '}
                    <Link to="/login" className="font-bold text-primary-600 hover:text-primary-700 transition-colors">
                        Se connecter
                    </Link>
                </p>
            </div>

            <div className="mt-8 text-center text-xs text-slate-400 font-medium">
                Local Enterprise Edition &copy; {new Date().getFullYear()}
            </div>
        </div>
    );
};

export default Register;
