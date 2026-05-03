import { Outlet, NavLink, useNavigate, Link } from 'react-router-dom';
import useAuthStore from '../store/useAuthStore';
import useAppStore from '../store/useAppStore';
import { useTranslation } from 'react-i18next';
import { 
    LayoutDashboard, 
    PackageSearch, 
    ShoppingCart, 
    ArrowRightLeft, 
    LogOut,
    Menu,
    X,
    User
} from 'lucide-react';
import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

const Sidebar = ({ isOpen, setOpen }) => {
    const { t } = useTranslation();
    const logout = useAuthStore(state => state.logout);
    const user = useAuthStore(state => state.user);
    const navigate = useNavigate();

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    const links = [
        { path: '/dashboard', label: 'nav.dashboard', icon: <LayoutDashboard size={20} /> },
        { path: '/products', label: 'nav.products', icon: <PackageSearch size={20} /> },
        { path: '/orders', label: 'nav.orders', icon: <ShoppingCart size={20} /> },
        { path: '/movements', label: 'nav.movements', icon: <ArrowRightLeft size={20} /> },
    ];

    return (
        <div className={`fixed inset-y-0 start-0 z-50 flex flex-col bg-slate-900 border-e border-slate-800 text-slate-300 w-64 shadow-2xl transition-transform lg:static lg:translate-x-0 ${!isOpen ? 'max-lg:-translate-x-full max-lg:rtl:translate-x-full' : 'max-lg:translate-x-0'}`}>
            
            <div className="flex bg-slate-950/50 items-center justify-between h-16 px-6 border-b border-slate-800">
                <span className="text-xl font-extrabold text-white tracking-wider bg-gradient-to-r from-primary-400 to-primary-600 bg-clip-text text-transparent">Stock App</span>
                <button className="lg:hidden text-slate-400 hover:text-white" onClick={() => setOpen(false)}>
                    <X size={24} />
                </button>
            </div>

            <div className="flex-1 py-6 px-3 space-y-1 overflow-y-auto custom-scrollbar">
                {links.map((link) => (
                    <NavLink
                        key={link.path}
                        to={link.path}
                        onClick={() => setOpen(false)}
                        className={({ isActive }) => 
                            `flex items-center gap-3 px-3 py-3 rounded-lg font-medium transition-all ${
                                isActive 
                                ? 'bg-primary-600 text-white shadow-lg shadow-primary-900/20' 
                                : 'hover:bg-slate-800 hover:text-white'
                            }`
                        }
                    >
                        {link.icon}
                        <span>{t(link.label)}</span>
                    </NavLink>
                ))}
            </div>

            <div className="p-4 border-t border-slate-800">
                <Link to="/profile" onClick={() => setOpen(false)} className="flex items-center gap-3 px-3 py-2 mb-4 bg-slate-800/50 hover:bg-slate-700/50 transition-colors rounded-xl group cursor-pointer">
                    <div className="bg-slate-700 group-hover:bg-primary-600 transition-colors p-2 rounded-lg text-slate-300 group-hover:text-white">
                        <User size={18} />
                    </div>
                    <div>
                        <p className="text-sm font-semibold text-white">{user?.username}</p>
                        <p className="text-xs text-slate-400 capitalize">{t(`profile.role_${user?.role}`)}</p>
                    </div>
                </Link>

                <button 
                    onClick={handleLogout}
                    className="flex w-full items-center gap-3 px-3 py-2.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
                >
                    <LogOut size={20} />
                    <span className="font-medium">{t('nav.logout')}</span>
                </button>
            </div>
        </div>
    );
};

const Topbar = ({ toggleSidebar }) => {
    const { t } = useTranslation();
    const { language, setLanguage } = useAppStore();

    return (
        <header className="h-16 bg-white/60 backdrop-blur-xl border-b border-white/40 shadow-[0_2px_10px_rgb(0,0,0,0.02)] flex-shrink-0 flex items-center justify-between px-4 lg:px-8 z-40 relative">
            <button onClick={toggleSidebar} className="lg:hidden text-slate-800 p-2 hover:bg-white/80 rounded-xl transition-all shadow-sm border border-slate-200/50">
                <Menu size={24} />
            </button>

            <div className="flex items-center flex-1 lg:hidden">
                {/* Mobile spacing placeholder */}
            </div>

            <div className="flex items-center justify-end w-full gap-4">
                 <button
                    onClick={() => setLanguage(language === 'fr' ? 'ar' : 'fr')}
                    className="text-sm font-bold text-primary-700 bg-white shadow-sm border border-primary-100 hover:shadow-md hover:-translate-y-0.5 hover:bg-primary-50 px-5 py-2 rounded-full transition-all duration-300"
                >
                    {t('nav.language')}
                </button>
            </div>
        </header>
    );
}

const DashboardLayout = () => {
    const [sidebarOpen, setSidebarOpen] = useState(false);

    return (
        <div className="flex h-screen bg-slate-50/50 overflow-hidden font-sans">
            
            <Sidebar isOpen={sidebarOpen} setOpen={setSidebarOpen} />

            {/* Mobile overlays */}
            <AnimatePresence>
                {sidebarOpen && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="fixed inset-0 bg-slate-900/40 backdrop-blur-md z-40 lg:hidden"
                        onClick={() => setSidebarOpen(false)}
                    />
                )}
            </AnimatePresence>

            <div className="flex-1 flex flex-col min-w-0 overflow-hidden relative">
                 <div className="absolute top-[-20%] left-[20%] w-[50%] h-[50%] bg-primary-300/30 blur-[150px] rounded-full pointer-events-none -z-10" />
                 <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-purple-300/30 blur-[120px] rounded-full pointer-events-none -z-10" />
                 
                 <Topbar toggleSidebar={() => setSidebarOpen(true)} />
                 
                 <main className="flex-1 overflow-y-auto p-4 lg:p-8 custom-scrollbar">
                     <motion.div
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.3 }}
                        className="max-w-7xl mx-auto"
                     >
                        <Outlet />
                     </motion.div>
                 </main>
            </div>
        </div>
    );
};

export default DashboardLayout;
