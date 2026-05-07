import { useEffect, useState } from 'react';
import api from '../services/api';
import { useTranslation } from 'react-i18next';
import { Package, AlertTriangle, ShoppingCart, ArrowRightLeft, TrendingUp } from 'lucide-react';
import { motion } from 'framer-motion';

import { useNavigate } from 'react-router-dom';

const StatCard = ({ title, value, icon: Icon, colorClass, delay = 0, onClick }) => (
    <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay }}
        onClick={onClick}
        className="card flex items-center justify-between hover:shadow-md transition-shadow group cursor-pointer"
    >
        <div>
            <p className="text-sm font-semibold text-slate-500 mb-1">{title}</p>
            <h3 className="text-2xl font-bold text-slate-800">{value}</h3>
        </div>
        <div className={`p-4 rounded-xl ${colorClass} bg-opacity-10 transition-transform group-hover:scale-110`}>
            <Icon className={colorClass.replace('bg-', 'text-')} size={24} />
        </div>
    </motion.div>
);

const Dashboard = () => {
    const { t } = useTranslation();
    const navigate = useNavigate();
    const [stats, setStats] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const controller = new AbortController();
        const fetchStats = async () => {
            try {
                const { data } = await api.get('/dashboard/stats', {
                    signal: controller.signal
                });
                setStats(data);
            } catch (error) {
                if (error.name === 'CanceledError' || error.code === 'ERR_CANCELED') {
                    return; // Ignore aborted requests (StrictMode double-mount)
                }
                console.error("Failed to load dashboard stats", error);
            } finally {
                if (!controller.signal.aborted) {
                    setLoading(false);
                }
            }
        };
        fetchStats();
        return () => controller.abort();
    }, []);

    if (loading) {
        return (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 animate-pulse">
                {[1, 2, 3, 4].map(i => <div key={i} className="card h-28 bg-slate-200/50" />)}
            </div>
        );
    }

    return (
        <div className="space-y-8">
            <div>
                <h1 className="text-2xl font-bold text-slate-800">{t('nav.dashboard')}</h1>
                <p className="text-slate-500 mt-1">{t('dashboard.dashboard_subtitle')}</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <StatCard
                    title={t('dashboard.totalProducts')}
                    value={stats?.totalProducts || 0}
                    icon={Package}
                    colorClass="bg-blue-500 text-blue-600"
                    delay={0.1}
                    onClick={() => navigate('/products')}
                />
                <StatCard
                    title={t('dashboard.totalStock')}
                    value={stats?.totalStockQty || 0}
                    icon={TrendingUp}
                    colorClass="bg-emerald-500 text-emerald-600"
                    delay={0.2}
                    onClick={() => navigate('/products')}
                />
                <StatCard
                    title={t('dashboard.totalOrders')}
                    value={stats?.totalOrdersCount || 0}
                    icon={ShoppingCart}
                    colorClass="bg-purple-500 text-purple-600"
                    delay={0.3}
                    onClick={() => navigate('/orders')}
                />
                <StatCard
                    title={t('dashboard.lowStock')}
                    value={stats?.lowStockProductsCount || 0}
                    icon={AlertTriangle}
                    colorClass="bg-amber-500 text-amber-600"
                    delay={0.4}
                    onClick={() => navigate('/products?filter=low_stock')}
                />
                <StatCard 
                    title={t('dashboard.totalRevenue') || "Total Revenue"} 
                    value={`${stats?.totalRevenue || 0} ${t('common.currency') || 'MAD'}`} 
                    icon={ShoppingCart} 
                    colorClass="bg-indigo-500 text-indigo-600" 
                    delay={0.5}
                />
                <StatCard 
                    title={t('dashboard.totalProfit') || "Total Profit"} 
                    value={`${stats?.totalProfit || 0} ${t('common.currency') || 'MAD'}`} 
                    icon={TrendingUp} 
                    colorClass="bg-emerald-500 text-emerald-600" 
                    delay={0.6}
                />
                <StatCard 
                    title={t('dashboard.profitMargin') || "Profit Margin"} 
                    value={`${stats?.profitMargin?.toFixed(2) || 0}%`} 
                    icon={Package} 
                    colorClass="bg-blue-500 text-blue-600" 
                    delay={0.7}
                />
            </div>

            <div className="grid lg:grid-cols-2 gap-8">
                {/* Recent movements */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5, delay: 0.5 }}
                    className="card"
                >
                    <div className="flex items-center justify-between mb-6">
                        <h3 className="font-bold text-lg text-slate-800">{t('dashboard.recentMovements')}</h3>
                        <ArrowRightLeft className="text-slate-400" size={20} />
                    </div>

                    <div className="space-y-4">
                        {stats?.recentMovements?.map((mov) => (
                            <div key={mov._id} className="flex items-center justify-between p-3 rounded-lg border border-slate-100 hover:bg-slate-50 transition-colors">
                                <div className="flex items-center gap-3">
                                    <div className={`p-2 rounded-full font-bold text-xs ${mov.type === 'IN' ? 'bg-emerald-100 text-emerald-700' :
                                            mov.type === 'OUT' ? 'bg-red-100 text-red-700' : 'bg-blue-100 text-blue-700'
                                        }`}>
                                        {t(`movements.type.${mov.type}`)}
                                    </div>
                                    <div>
                                        <p className="font-semibold text-sm text-slate-800">{mov.product?.name}</p>
                                        <p className="text-xs text-slate-400">{new Date(mov.date).toLocaleDateString()}</p>
                                    </div>
                                </div>
                                <div className="font-bold text-slate-700">
                                    {mov.type === 'IN' ? '+' : mov.type === 'OUT' ? '-' : ''}{mov.quantity}
                                </div>
                            </div>
                        ))}
                        {(!stats?.recentMovements || stats.recentMovements.length === 0) && (
                            <div className="text-center text-slate-400 py-4 text-sm">{t('dashboard.noRecentMovements')}</div>
                        )}
                    </div>
                </motion.div>

                {/* Recent orders */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5, delay: 0.6 }}
                    className="card"
                >
                    <div className="flex items-center justify-between mb-6">
                        <h3 className="font-bold text-lg text-slate-800">{t('dashboard.recentOrders')}</h3>
                        <ShoppingCart className="text-slate-400" size={20} />
                    </div>

                    <div className="space-y-4">
                        {stats?.recentOrders?.map((order) => (
                            <div key={order._id} className="flex items-center justify-between p-3 rounded-lg border border-slate-100 hover:bg-slate-50 transition-colors">
                                <div>
                                    <p className="font-semibold text-sm text-slate-800">{order.orderNumber}</p>
                                    <p className="text-xs text-slate-400">{order.customerName}</p>
                                </div>
                                <div className="text-right">
                                    <div className="font-bold text-slate-700">{order.total} {t('common.currency')}</div>
                                    <span className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full ${order.status === 'delivered' ? 'bg-emerald-100 text-emerald-700' :
                                            order.status === 'confirmed' ? 'bg-blue-100 text-blue-700' :
                                                order.status === 'cancelled' ? 'bg-red-100 text-red-700' :
                                                    'bg-amber-100 text-amber-700'
                                        }`}>
                                        {t(`orders.status.${order.status}`)}
                                    </span>
                                </div>
                            </div>
                        ))}
                        {(!stats?.recentOrders || stats.recentOrders.length === 0) && (
                            <div className="text-center text-slate-400 py-4 text-sm">{t('dashboard.noRecentOrders')}</div>
                        )}
                    </div>
                </motion.div>
            </div>
        </div>
    );
};

export default Dashboard;
