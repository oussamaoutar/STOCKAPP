import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate, useParams } from 'react-router-dom';
import api from '../../services/api';
import { Save, ArrowLeft, Plus, Trash2 } from 'lucide-react';
import { motion } from 'framer-motion';

const OrderForm = () => {
    const { t } = useTranslation();
    const navigate = useNavigate();
    const { id } = useParams();
    const isEdit = !!id;

    const [loading, setLoading] = useState(false);
    const [pageLoad, setPageLoad] = useState(true);
    const [products, setProducts] = useState([]);
    
    // Order State
    const [customerName, setCustomerName] = useState('');
    const [customerPhone, setCustomerPhone] = useState('');
    const [note, setNote] = useState('');
    const [status, setStatus] = useState('pending');
    const [items, setItems] = useState([]);

    useEffect(() => {
        const fetchInitialData = async () => {
            try {
                // Fetch catalog for selection
                const { data: catalog } = await api.get('/products');
                setProducts(catalog.filter(p => p.isActive));

                if (isEdit) {
                    const { data: order } = await api.get(`/orders/${id}`);
                    setCustomerName(order.customerName);
                    setCustomerPhone(order.customerPhone);
                    setNote(order.note);
                    setStatus(order.status);
                    
                    // Map items
                    setItems(order.items.map(item => ({
                        product: item.product._id,
                        quantity: item.quantity,
                        sellingPriceSnapshot: item.sellingPriceSnapshot,
                        name: item.product.name // display purpose
                    })));
                }
            } catch (error) {
                console.error(error);
            } finally {
                setPageLoad(false);
            }
        };
        fetchInitialData();
    }, [id, isEdit]);

    const addItem = () => {
        setItems([...items, { product: '', quantity: 1, sellingPriceSnapshot: 0, name: '' }]);
    };

    const updateItem = (index, field, value) => {
        const newItems = [...items];
        
        if (field === 'product') {
            const selectedProduct = products.find(p => p._id === value);
            newItems[index].product = value;
            if (selectedProduct) {
                newItems[index].sellingPriceSnapshot = selectedProduct.sellingPrice;
                newItems[index].name = selectedProduct.name;
                // Default quantity check
                if (newItems[index].quantity > selectedProduct.currentStock) {
                    newItems[index].quantity = selectedProduct.currentStock;
                }
            }
        } else {
            newItems[index][field] = value;
        }

        setItems(newItems);
    };

    const removeItem = (index) => {
        setItems(items.filter((_, i) => i !== index));
    };

    const subtotal = items.reduce((sum, item) => sum + (item.sellingPriceSnapshot * item.quantity), 0);

    const onSubmit = async (e) => {
        e.preventDefault();
        if (items.length === 0) return alert("Ajoutez au moins un produit");
        if (items.some(i => !i.product || i.quantity <= 0)) return alert("Vérifiez les quantités et produits");

        try {
            setLoading(true);
            const payload = {
                customerName,
                customerPhone,
                note,
                status,
                items: items.map(i => ({ 
                    product: i.product, 
                    quantity: Number(i.quantity), 
                    sellingPriceSnapshot: Number(i.sellingPriceSnapshot) 
                }))
            };

            if (isEdit) {
                // If it's an edit, normally status update is done via a specific endpoint or PUT
                await api.put(`/orders/${id}/status`, { status });
                // Note: Realistically full order edit might need a different endpoint, 
                // but we implemented order status specifically.
            } else {
                await api.post('/orders', payload);
            }
            navigate('/orders');
        } catch (error) {
            console.error("Save error", error);
            alert(error.response?.data?.message || "Erreur lors de la sauvegarde.");
        } finally {
            setLoading(false);
        }
    };

    if (pageLoad) return <div className="p-8 text-slate-500 animate-pulse text-center">Chargement...</div>;

    return (
        <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="max-w-4xl mx-auto space-y-6"
        >
            <div className="flex items-center gap-4">
                <button onClick={() => navigate(-1)} className="p-2 bg-white rounded-xl shadow-sm text-slate-500 hover:text-primary-600 transition-colors">
                    <ArrowLeft size={20} />
                </button>
                <h1 className="text-2xl font-bold text-slate-800">
                    {isEdit ? t('common.edit') : t('common.add')}
                </h1>
            </div>

            <form onSubmit={onSubmit} className="space-y-6">
                
                {/* Info Client */}
                <div className="card p-8">
                    <h2 className="text-lg font-bold text-slate-800 mb-6">{t('orders.customer')}</h2>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="space-y-2">
                            <label className="text-sm font-bold text-slate-700">{t('orders.customer')} *</label>
                            <input disabled={isEdit} type="text" className="input-field" value={customerName} onChange={e => setCustomerName(e.target.value)} required />
                        </div>
                        <div className="space-y-2">
                            <label className="text-sm font-bold text-slate-700">Téléphone</label>
                            <input disabled={isEdit} type="text" className="input-field" value={customerPhone} onChange={e => setCustomerPhone(e.target.value)} />
                        </div>
                    </div>
                </div>

                {/* Produits */}
                <div className="card p-8">
                    <div className="flex justify-between items-center mb-6">
                         <h2 className="text-lg font-bold text-slate-800">{t('nav.products')}</h2>
                         {!isEdit && (
                            <button type="button" onClick={addItem} className="btn-secondary py-1.5 px-3 flex items-center gap-2 text-sm">
                                <Plus size={16} /> {t('common.add')}
                            </button>
                         )}
                    </div>
                    
                    {items.length === 0 ? (
                        <div className="text-center p-8 border-2 border-dashed border-slate-200 rounded-xl text-slate-400">
                            {t('common.search')}...
                        </div>
                    ) : (
                        <div className="space-y-4">
                            {items.map((item, index) => (
                                <div key={index} className="flex gap-4 items-center bg-slate-50 p-4 rounded-xl border border-slate-100">
                                    <div className="flex-1">
                                        <label className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-1 block">{t('products.name')}</label>
                                        <select 
                                            disabled={isEdit}
                                            className="input-field py-2 bg-white" 
                                            value={item.product} 
                                            onChange={(e) => updateItem(index, 'product', e.target.value)}
                                            required
                                        >
                                            <option value="">...</option>
                                            {products.map(p => (
                                                <option key={p._id} value={p._id}>{p.name} - {p.sku} ({t('products.stock')}: {p.currentStock})</option>
                                            ))}
                                        </select>
                                    </div>
                                    <div className="w-24">
                                        <label className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-1 block">{t('movements.quantity')}</label>
                                        <input 
                                            disabled={isEdit}
                                            type="number" 
                                            min="1" 
                                            className="input-field py-2 bg-white" 
                                            value={item.quantity}
                                            onChange={(e) => updateItem(index, 'quantity', e.target.value)}
                                            required
                                        />
                                    </div>
                                    <div className="w-32">
                                        <label className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-1 block">{t('products.price')}</label>
                                        <input 
                                            disabled={isEdit}
                                            type="number" 
                                            className="input-field py-2 bg-white font-semibold text-slate-700" 
                                            value={item.sellingPriceSnapshot}
                                            onChange={(e) => updateItem(index, 'sellingPriceSnapshot', e.target.value)}
                                        />
                                    </div>
                                    {!isEdit && (
                                        <div className="pt-5">
                                            <button type="button" onClick={() => removeItem(index)} className="p-2 text-red-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors">
                                                <Trash2 size={20} />
                                            </button>
                                        </div>
                                    )}
                                </div>
                            ))}
                        </div>
                    )}
                </div>

                {/* Recap & Actions */}
                <div className="card p-8 bg-slate-800 text-white border-transparent">
                    <div className="flex flex-col md:flex-row justify-between items-end md:items-center gap-6">
                        <div className="w-full md:w-1/3">
                            <label className="text-sm font-bold text-slate-300 mb-2 block">{t('common.status')}</label>
                            <select 
                                className="w-full px-4 py-3 bg-slate-900 border border-slate-700 rounded-xl focus:ring-4 focus:ring-primary-500/50 outline-none transition-all text-white font-semibold"
                                value={status}
                                onChange={e => setStatus(e.target.value)}
                            >
                                <option value="pending">{t('orders.status.pending')}</option>
                                <option value="confirmed">{t('orders.status.confirmed')}</option>
                                <option value="delivered">{t('orders.status.delivered')}</option>
                                <option value="cancelled">{t('orders.status.cancelled')}</option>
                            </select>
                        </div>
                        
                        <div className="text-right flex-1">
                            <p className="text-slate-400 font-medium">{t('orders.total')}</p>
                            <h2 className="text-4xl font-extrabold tracking-tight mt-1 bg-gradient-to-r from-white to-slate-400 bg-clip-text text-transparent">
                                {subtotal.toFixed(2)} {t('common.currency')}
                            </h2>
                        </div>
                    </div>

                    <div className="mt-8 pt-8 border-t border-slate-700 flex justify-end gap-4">
                        <button type="button" onClick={() => navigate(-1)} className="px-6 py-2.5 rounded-xl font-semibold text-slate-300 hover:text-white hover:bg-slate-700 transition-colors">
                            {t('common.cancel')}
                        </button>
                        <button type="submit" disabled={loading || (isEdit && items.length===0)} className="bg-primary-600 hover:bg-primary-500 text-white px-6 py-2.5 rounded-xl font-bold flex items-center gap-2 shadow-[0_4px_14px_0_rgba(99,102,241,0.39)] transition-all">
                            {loading ? "..." : <><Save size={18} /> {t('common.save')}</>}
                        </button>
                    </div>
                </div>

            </form>
        </motion.div>
    );
};

export default OrderForm;
