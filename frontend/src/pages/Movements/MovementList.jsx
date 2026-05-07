import { useEffect, useState } from 'react';
import api from '../../services/api';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { RefreshCw, Plus, Edit, Trash2 } from 'lucide-react';
import { motion } from 'framer-motion';

const MovementList = () => {
    const { t } = useTranslation();
    const [movements, setMovements] = useState([]);
    const [loading, setLoading] = useState(true);

    const fetchMovements = async () => {
        try {
            setLoading(true);
            const { data } = await api.get('/movements');
            setMovements(data);
        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchMovements();
    }, []);

    const handleDelete = async (id) => {
        if (window.confirm(t('common.delete') + ' ?')) {
            try {
                await api.delete(`/movements/${id}`);
                fetchMovements();
            } catch (error) {
                alert('Erreur lors de la suppression');
            }
        }
    };

    return (
        <div className="space-y-6">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-slate-800">{t('nav.movements')}</h1>
                    <p className="text-slate-500">{t('movements.subtitle', 'Historique complet des entrées, sorties et ajustements.')}</p>
                </div>
                <div className="flex gap-2">
                    <button onClick={fetchMovements} className="btn-secondary flex items-center gap-2">
                        <RefreshCw size={18} />
                    </button>
                    <Link to="/movements/new" className="btn-primary flex items-center gap-2">
                        <Plus size={20} />
                        <span>{t('common.add')}</span>
                    </Link>
                </div>
            </div>

            <div className="card p-0 overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="bg-slate-50 text-slate-500 text-sm border-b border-slate-200">
                                <th className="p-4 font-semibold">{t('common.date')}</th>
                                <th className="p-4 font-semibold">{t('products.name')}</th>
                                <th className="p-4 font-semibold">{t('common.status')}</th>
                                <th className="p-4 font-semibold">{t('movements.quantity')}</th>
                                <th className="p-4 font-semibold">Total Cost</th>
                                <th className="p-4 font-semibold">Total Sale</th>
                                <th className="p-4 font-semibold">Profit</th>
                                <th className="p-4 font-semibold">{t('movements.reason')}</th>
                                <th className="p-4 font-semibold text-right">{t('common.actions')}</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {loading ? (
                                <tr>
                                    <td colSpan="6" className="p-8 text-center text-slate-500 animate-pulse">...</td>
                                </tr>
                            ) : movements.length === 0 ? (
                                <tr>
                                    <td colSpan="6" className="p-8 text-center text-slate-500">{t('dashboard.noRecentMovements')}</td>
                                </tr>
                            ) : (
                                movements.map((mov) => (
                                    <motion.tr
                                        initial={{ opacity: 0 }}
                                        animate={{ opacity: 1 }}
                                        key={mov._id}
                                        className="hover:bg-slate-50/80 transition-colors"
                                    >
                                        <td className="p-4 text-slate-500 text-sm">{new Date(mov.date).toLocaleString()}</td>
                                        <td className="p-4">
                                            <p className="font-semibold text-slate-800">{mov.product?.name}</p>
                                            <p className="text-xs text-slate-400">{mov.product?.sku}</p>
                                        </td>
                                        <td className="p-4">
                                            <span className={`text-xs font-bold uppercase tracking-wider px-2 py-1 rounded-full ${mov.type === 'IN' ? 'bg-emerald-100 text-emerald-700' :
                                                    mov.type === 'OUT' ? 'bg-red-100 text-red-700' :
                                                        'bg-blue-100 text-blue-700'
                                                }`}>
                                                {t(`movements.type.${mov.type}`)}
                                            </span>
                                        </td>
                                        <td className="p-4 font-bold text-slate-800">
                                            {mov.type === 'IN' ? '+' : mov.type === 'OUT' ? '-' : ''}{mov.quantity}
                                        </td>
                                        <td className="p-4 text-rose-600 font-semibold text-sm">
                                            {mov.totalCost > 0 ? `${mov.totalCost} ${t('common.currency') || 'MAD'}` : '-'}
                                        </td>
                                        <td className="p-4 text-emerald-600 font-semibold text-sm">
                                            {mov.totalSale > 0 ? `${mov.totalSale} ${t('common.currency') || 'MAD'}` : '-'}
                                        </td>
                                        <td className="p-4 text-blue-600 font-bold text-sm">
                                            {mov.profit > 0 ? `+${mov.profit} ${t('common.currency') || 'MAD'}` : '-'}
                                        </td>
                                        <td className="p-4 text-slate-600 text-sm max-w-xs truncate" title={mov.reason}>
                                            {mov.reason}
                                        </td>
                                        <td className="p-4 text-right space-x-2 space-x-reverse">
                                            <Link to={`/movements/${mov._id}`} className="inline-flex p-2 text-slate-400 hover:text-primary-600 hover:bg-primary-50 rounded-lg transition-colors">
                                                <Edit size={18} />
                                            </Link>
                                            <button onClick={() => handleDelete(mov._id)} className="inline-flex p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors">
                                                <Trash2 size={18} />
                                            </button>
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

export default MovementList;
