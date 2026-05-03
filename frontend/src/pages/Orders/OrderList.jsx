import { useEffect, useState } from 'react';
import api from '../../services/api';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { Plus, Edit, Trash2, Search, ShoppingCart } from 'lucide-react';
import { motion } from 'framer-motion';

const OrderList = () => {
    const { t } = useTranslation();
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);

    const fetchOrders = async () => {
        try {
            setLoading(true);
            const { data } = await api.get('/orders');
            setOrders(data);
        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchOrders();
    }, []);

    return (
        <div className="space-y-6">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-slate-800">{t('orders.title')}</h1>
                </div>
                <Link to="/orders/new" className="btn-primary flex items-center gap-2">
                    <Plus size={20} />
                    <span>{t('common.add')}</span>
                </Link>
            </div>

            <div className="card p-0 overflow-hidden">
                 <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="bg-slate-50 text-slate-500 text-sm border-b border-slate-200">
                                <th className="p-4 font-semibold">{t('orders.orderNumber')}</th>
                                <th className="p-4 font-semibold">{t('orders.customer')}</th>
                                <th className="p-4 font-semibold">{t('common.date')}</th>
                                <th className="p-4 font-semibold">{t('orders.total')}</th>
                                <th className="p-4 font-semibold">{t('common.status')}</th>
                                <th className="p-4 font-semibold text-right">{t('common.actions')}</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                             {loading ? (
                                <tr>
                                    <td colSpan="6" className="p-8 text-center text-slate-500">...</td>
                                </tr>
                            ) : orders.length === 0 ? (
                                <tr>
                                    <td colSpan="6" className="p-8 text-center text-slate-500">{t('dashboard.noRecentOrders')}</td>
                                </tr>
                            ) : (
                                orders.map((order) => (
                                     <motion.tr 
                                        initial={{ opacity: 0 }}
                                        animate={{ opacity: 1 }}
                                        key={order._id} 
                                        className="hover:bg-slate-50/80 transition-colors"
                                    >
                                        <td className="p-4 font-semibold text-slate-700">{order.orderNumber}</td>
                                        <td className="p-4">{order.customerName || 'N/A'}</td>
                                        <td className="p-4 text-slate-500">{new Date(order.createdAt).toLocaleDateString()}</td>
                                        <td className="p-4 font-bold text-slate-800">{order.total} {t('common.currency')}</td>
                                        <td className="p-4">
                                             <span className={`text-xs font-bold uppercase tracking-wider px-2 py-1 rounded-full ${
                                                order.status === 'delivered' ? 'bg-emerald-100 text-emerald-700' :
                                                order.status === 'confirmed' ? 'bg-blue-100 text-blue-700' :
                                                order.status === 'cancelled' ? 'bg-red-100 text-red-700' :
                                                'bg-amber-100 text-amber-700'
                                            }`}>
                                                {t(`orders.status.${order.status}`)}
                                            </span>
                                        </td>
                                        <td className="p-4 text-right">
                                            <Link to={`/orders/${order._id}`} className="inline-flex p-2 text-slate-400 hover:text-primary-600 hover:bg-primary-50 rounded-lg transition-colors">
                                                <Edit size={18} />
                                            </Link>
                                        </td>
                                     </motion.tr>
                                ))
                            )}
                        </tbody>
                    </table>
                 </div>
            </div>
        </div>
    );
};

export default OrderList;
