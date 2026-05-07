import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import api from '../../services/api';
import { useTranslation } from 'react-i18next';
import { ArrowLeft, Save } from 'lucide-react';
import { motion } from 'framer-motion';

const movementSchema = z.object({
    product: z.string().min(1, 'Produit requis'),
    type: z.enum(['IN', 'OUT', 'ADJUST']),
    quantity: z.coerce.number().min(0, 'La quantité doit être positive'),
    reason: z.string().min(1, 'Raison requise'),
    note: z.string().optional()
});

const MovementForm = () => {
    const { id } = useParams();
    const isEdit = Boolean(id);
    const navigate = useNavigate();
    const { t } = useTranslation();
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(false);

    const { register, handleSubmit, setValue, formState: { errors } } = useForm({
        resolver: zodResolver(movementSchema),
        defaultValues: {
            type: 'IN',
            quantity: 1,
            reason: '',
            note: ''
        }
    });

    useEffect(() => {
        const fetchProducts = async () => {
            try {
                const { data } = await api.get('/products');
                setProducts(data);
            } catch (error) {
                console.error('Failed to load products');
            }
        };

        const fetchMovement = async () => {
            try {
                const { data } = await api.get(`/movements/${id}`);
                setValue('product', data.product._id || data.product);
                setValue('type', data.type);
                setValue('quantity', data.quantity);
                setValue('reason', data.reason);
                setValue('note', data.note || '');
            } catch (error) {
                console.error('Failed to load movement');
            }
        };

        fetchProducts();
        if (isEdit) {
            fetchMovement();
        }
    }, [id, isEdit, setValue]);

    const onSubmit = async (data) => {
        try {
            setLoading(true);
            if (isEdit) {
                await api.put(`/movements/${id}`, data);
            } else {
                await api.post('/movements', data);
            }
            navigate('/movements');
        } catch (error) {
            alert(error.response?.data?.message || 'Erreur lors de la sauvegarde');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="space-y-6 max-w-3xl mx-auto">
            <div className="flex items-center gap-4">
                <button onClick={() => navigate(-1)} className="p-2 bg-white rounded-xl shadow-sm text-slate-500 hover:text-primary-600 transition-colors">
                    <ArrowLeft size={20} />
                </button>
                <h1 className="text-2xl font-bold text-slate-800">
                    {isEdit ? t('common.edit') : t('common.add')} - {t('movements.title')}
                </h1>
            </div>

            <motion.form
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                onSubmit={handleSubmit(onSubmit)} className="card p-8 space-y-6"
            >
                <div className="space-y-2">
                    <label className="text-sm font-bold text-slate-700">{t('nav.products')} *</label>
                    <select
                        {...register('product')}
                        className="input-field py-2.5 bg-white"
                        disabled={isEdit} // Disabling product change on edit to prevent complex cross-product unlinking
                    >
                        <option value="">...</option>
                        {products.map(p => (
                            <option key={p._id} value={p._id}>{p.name} - {p.sku} (Stock: {p.currentStock})</option>
                        ))}
                    </select>
                    {errors.product && <p className="text-xs text-red-500 font-medium">{errors.product.message}</p>}
                    {isEdit && <p className="text-xs text-amber-600 font-medium mt-1">Le produit ne peut pas être modifié lors de l'édition d'une transaction.</p>}
                </div>

                <div className="grid grid-cols-2 gap-6">
                    <div className="space-y-2">
                        <label className="text-sm font-bold text-slate-700">Type de Mouvement *</label>
                        <select {...register('type')} className="input-field py-2.5 bg-white">
                            <option value="IN">{t('movements.type.IN')}</option>
                            <option value="OUT">{t('movements.type.OUT')}</option>
                            <option value="ADJUST">{t('movements.type.ADJUST')}</option>
                        </select>
                        {errors.type && <p className="text-xs text-red-500 font-medium">{errors.type.message}</p>}
                    </div>

                    <div className="space-y-2">
                        <label className="text-sm font-bold text-slate-700">{t('movements.quantity')} *</label>
                        <input type="number" min="0" step="1" {...register('quantity')} className="input-field" />
                        {errors.quantity && <p className="text-xs text-red-500 font-medium">{errors.quantity.message}</p>}
                    </div>
                </div>

                <div className="space-y-2">
                    <label className="text-sm font-bold text-slate-700">{t('movements.reason')} *</label>
                    <input type="text" {...register('reason')} className="input-field" placeholder="Ex: Réception fournisseur, Casse, etc." />
                    {errors.reason && <p className="text-xs text-red-500 font-medium">{errors.reason.message}</p>}
                </div>

                <div className="space-y-2">
                    <label className="text-sm font-bold text-slate-700">Note Additionnelle</label>
                    <textarea {...register('note')} className="input-field min-h-[100px]" placeholder="Détails supplémentaires..."></textarea>
                </div>

                <div className="pt-6 border-t border-slate-100 flex justify-end gap-3">
                    <button type="button" onClick={() => navigate(-1)} className="btn-secondary">
                        {t('common.cancel')}
                    </button>
                    <button type="submit" disabled={loading} className="btn-primary flex items-center gap-2">
                        {loading ? "..." : <><Save size={18} /> {t('common.save')}</>}
                    </button>
                </div>
            </motion.form>
        </div>
    );
};

export default MovementForm;
