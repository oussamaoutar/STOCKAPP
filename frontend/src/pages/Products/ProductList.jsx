import { useEffect, useState } from 'react';
import api from '../../services/api';
import { useTranslation } from 'react-i18next';
import { Link, useSearchParams } from 'react-router-dom';
import { Plus, Edit, Trash2, Search, AlertCircle } from 'lucide-react';
import { motion } from 'framer-motion';

const ProductList = () => {
    const { t } = useTranslation();
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');

    const fetchProducts = async () => {
        try {
            setLoading(true);
            const { data } = await api.get('/products');
            setProducts(data);
        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchProducts();
    }, []);

    const handleDelete = async (id) => {
        if (window.confirm(t('common.delete') + ' ?')) {
            try {
                await api.delete(`/products/${id}`);
                fetchProducts();
            } catch (error) {
                alert('Erreur lors de la suppression');
            }
        }
    };

    const [searchParams, setSearchParams] = useSearchParams();
    const filterParam = searchParams.get('filter') || 'all';

    const handleFilterChange = (e) => {
        const newFilter = e.target.value;
        if (newFilter === 'all') {
            searchParams.delete('filter');
        } else {
            searchParams.set('filter', newFilter);
        }
        setSearchParams(searchParams);
    };

    const filtered = products.filter(p => {
        const matchesSearch = p.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
                              p.sku.toLowerCase().includes(searchTerm.toLowerCase());
        
        if (filterParam === 'low_stock') {
            return matchesSearch && (p.currentStock <= p.minStockAlert);
        }
        return matchesSearch;
    });

    return (
        <div className="space-y-6">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-slate-800">{t('products.title')}</h1>
                </div>
                <Link to="/products/new" className="btn-primary flex items-center gap-2">
                    <Plus size={20} />
                    <span>{t('common.add')}</span>
                </Link>
            </div>

            <div className="card p-0 overflow-hidden">
                <div className="p-4 border-b border-slate-100 flex flex-col sm:flex-row items-center gap-4 bg-slate-50/50">
                    <div className="relative w-full max-w-md">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                        <input
                            type="text"
                            placeholder={t('products.search_placeholder')}
                            className="w-full pl-10 pr-4 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-primary-500 outline-none transition-shadow"
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />
                    </div>
                    <select 
                        value={filterParam}
                        onChange={handleFilterChange}
                        className="w-full sm:w-auto px-4 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-primary-500 outline-none bg-white text-slate-700 font-medium cursor-pointer"
                    >
                        <option value="all">Tous les produits</option>
                        <option value="low_stock">{t('dashboard.lowStock') || 'Rupture de Stock Imminente'}</option>
                    </select>
                </div>

                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="bg-slate-50 text-slate-500 text-sm border-b border-slate-200">
                                <th className="p-4 font-semibold">Image</th>
                                <th className="p-4 font-semibold">{t('products.name')}</th>
                                <th className="p-4 font-semibold">{t('products.sku')}</th>
                                <th className="p-4 font-semibold">{t('products.price')}</th>
                                <th className="p-4 font-semibold">{t('products.stock')}</th>
                                <th className="p-4 font-semibold">{t('common.status')}</th>
                                <th className="p-4 font-semibold text-right">{t('common.actions')}</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {loading ? (
                                <tr>
                                    <td colSpan="7" className="p-8 text-center text-slate-500 animate-pulse">...</td>
                                </tr>
                            ) : filtered.length === 0 ? (
                                <tr>
                                    <td colSpan="7" className="p-8 text-center text-slate-500">Aucun produit trouvé</td>
                                </tr>
                            ) : (
                                filtered.map((product) => (
                                    <motion.tr
                                        initial={{ opacity: 0 }}
                                        animate={{ opacity: 1 }}
                                        key={product._id}
                                        className="hover:bg-slate-50/80 transition-colors"
                                    >
                                        <td className="p-4">
                                            <div className="w-12 h-12 rounded-lg bg-slate-100 border border-slate-200 overflow-hidden flex items-center justify-center">
                                                {product.imagePath ? (
                                                    <img src={`http://localhost:5000${product.imagePath}`} alt={product.name} className="w-full h-full object-cover" />
                                                ) : (
                                                    <span className="text-xs text-slate-400">N/A</span>
                                                )}
                                            </div>
                                        </td>
                                        <td className="p-4">
                                            <p className="font-semibold text-slate-800">{product.name}</p>
                                        </td>
                                        <td className="p-4">
                                            <span className="font-mono text-sm bg-slate-100 px-2 py-1 rounded text-slate-600">{product.sku}</span>
                                        </td>
                                        <td className="p-4 font-semibold text-slate-700">
                                            {product.sellingPrice} {t('common.currency')}
                                        </td>
                                        <td className="p-4">
                                            <div className="flex items-center gap-2">
                                                <span className={`font-bold ${product.currentStock <= product.minStockAlert ? 'text-red-600' : 'text-emerald-600'}`}>
                                                    {product.currentStock}
                                                </span>
                                                {product.currentStock <= product.minStockAlert && (
                                                    <AlertCircle size={16} className="text-red-500" />
                                                )}
                                            </div>
                                        </td>
                                        <td className="p-4">
                                            <span className={`text-xs font-bold uppercase tracking-wider px-2 py-1 rounded-full ${product.isActive ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-100 text-slate-500'}`}>
                                                {product.isActive ? 'Actif' : 'Inactif'}
                                            </span>
                                        </td>
                                        <td className="p-4 text-right space-x-2 space-x-reverse">
                                            <Link to={`/products/${product._id}`} className="inline-flex p-2 text-slate-400 hover:text-primary-600 hover:bg-primary-50 rounded-lg transition-colors">
                                                <Edit size={18} />
                                            </Link>
                                            <button onClick={() => handleDelete(product._id)} className="inline-flex p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors">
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

export default ProductList;
