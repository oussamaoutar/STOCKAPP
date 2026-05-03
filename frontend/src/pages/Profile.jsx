import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import api from '../services/api';
import useAuthStore from '../store/useAuthStore';
import { User, Save, Lock } from 'lucide-react';
import { motion } from 'framer-motion';

const Profile = () => {
    const { t } = useTranslation();
    const { user, login } = useAuthStore();
    const [username, setUsername] = useState(user?.username || '');
    const [password, setPassword] = useState('');
    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState({ text: '', type: '' });

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            setLoading(true);
            setMessage({ text: '', type: '' });
            
            const payload = { username };
            if (password.trim() !== '') {
                payload.password = password;
            }

            const { data } = await api.put('/auth/profile', payload);
            
            // update local Zustand store
            login(data);
            setMessage({ text: t('profile.update_success'), type: 'success' });
            setPassword(''); // clear password field
            
        } catch (error) {
            setMessage({ text: error.response?.data?.message || t('profile.update_error'), type: 'error' });
        } finally {
            setLoading(false);
        }
    };

    return (
        <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="max-w-2xl mx-auto space-y-6"
        >
            <div>
                <h1 className="text-2xl font-bold text-slate-800">{t('profile.title')}</h1>
                <p className="text-slate-500">{t('profile.subtitle')}</p>
            </div>

            <form onSubmit={handleSubmit} className="card p-8">
                {message.text && (
                    <div className={`p-4 mb-6 rounded-xl font-medium ${message.type === 'success' ? 'bg-emerald-50 text-emerald-700' : 'bg-red-50 text-red-700'}`}>
                        {message.text}
                    </div>
                )}

                <div className="space-y-6">
                    <div className="flex items-center gap-4 bg-slate-50 p-4 rounded-xl border border-slate-100">
                        <div className="w-16 h-16 bg-primary-100 text-primary-600 rounded-full flex items-center justify-center">
                            <User size={32} />
                        </div>
                        <div>
                            <p className="font-bold text-slate-800 text-lg">{user?.username}</p>
                            <p className="text-sm font-medium text-slate-500 uppercase tracking-widest">{t(`profile.role_${user?.role}`)}</p>
                        </div>
                    </div>

                    <div className="space-y-2">
                        <label className="text-sm font-bold text-slate-700 flex items-center gap-2">
                            <User size={16} className="text-slate-400" />
                            {t('auth.username')}
                        </label>
                        <input 
                            type="text" 
                            className="input-field" 
                            value={username}
                            onChange={(e) => setUsername(e.target.value)}
                            required
                        />
                    </div>

                    <div className="space-y-2">
                        <label className="text-sm font-bold text-slate-700 flex items-center gap-2">
                            <Lock size={16} className="text-slate-400" />
                            {t('profile.new_password')}
                        </label>
                        <input 
                            type="password" 
                            className="input-field" 
                            placeholder={t('profile.password_placeholder')}
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                        />
                        <p className="text-xs text-slate-400">{t('profile.password_hint')}</p>
                    </div>
                </div>

                <div className="mt-8 pt-6 border-t border-slate-100 flex justify-end">
                    <button type="submit" disabled={loading} className="btn-primary flex items-center gap-2">
                        {loading ? <span className="animate-pulse">...</span> : <><Save size={18} /> {t('common.save')}</>}
                    </button>
                </div>
            </form>
        </motion.div>
    );
};

export default Profile;
