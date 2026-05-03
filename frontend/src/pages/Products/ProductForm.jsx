import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { useTranslation } from 'react-i18next';
import { useNavigate, useParams } from 'react-router-dom';
import api from '../../services/api';
import { Save, ArrowLeft, Image as ImageIcon } from 'lucide-react';
import { motion } from 'framer-motion';

const productSchema = z.object({
  name: z.string().min(1, 'Champ requis'),
  sku: z.string().min(1, 'SKU requis'),
  sellingPrice: z.coerce.number().min(0),
  purchasePrice: z.coerce.number().min(0),
  currentStock: z.coerce.number().min(0),
  minStockAlert: z.coerce.number().min(0),
  category: z.string().optional(),
  brand: z.string().optional(),
});

const ProductForm = () => {
    const { t } = useTranslation();
    const navigate = useNavigate();
    const { id } = useParams();
    const isEdit = !!id;

    const [loading, setLoading] = useState(false);
    const [pageLoad, setPageLoad] = useState(isEdit);
    const [imageFile, setImageFile] = useState(null);
    const [previewUrl, setPreviewUrl] = useState(null);

    const { register, handleSubmit, reset, formState: { errors } } = useForm({
        resolver: zodResolver(productSchema),
        defaultValues: {
            purchasePrice: 0,
            sellingPrice: 0,
            currentStock: 0,
            minStockAlert: 5,
        }
    });

    useEffect(() => {
        if (isEdit) {
            const fetchProduct = async () => {
                try {
                    const { data } = await api.get(`/products/${id}`);
                    reset(data);
                    if (data.imagePath) {
                        setPreviewUrl(`http://localhost:5000${data.imagePath}`);
                    }
                } catch (error) {
                    console.error("Failed to load product", error);
                } finally {
                    setPageLoad(false);
                }
            };
            fetchProduct();
        }
    }, [id, reset, isEdit]);

    const handleImageChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            setImageFile(file);
            setPreviewUrl(URL.createObjectURL(file));
        }
    };

    const onSubmit = async (data) => {
        try {
            setLoading(true);
            const formData = new FormData();
            
            // Append data
            Object.keys(data).forEach(key => {
                if (data[key] !== undefined && data[key] !== null) {
                    formData.append(key, data[key]);
                }
            });

            if (imageFile) {
                formData.append('image', imageFile);
            }

            if (isEdit) {
                await api.put(`/products/${id}`, formData);
            } else {
                await api.post('/products', formData);
            }
            navigate('/products');
        } catch (error) {
            console.error("Save error", error);
            alert("Erreur lors de la sauvegarde.");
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
                    {isEdit ? t('common.edit') : t('common.add')} Produit
                </h1>
            </div>

            <form onSubmit={handleSubmit(onSubmit)} className="card p-8 space-y-8">
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    {/* Colonne Gauche */}
                    <div className="space-y-6">
                        <div className="space-y-2">
                            <label className="text-sm font-bold text-slate-700">{t('products.name')} *</label>
                            <input {...register('name')} className="input-field" dir="auto" />
                            {errors.name && <p className="text-xs text-red-500 font-medium">{errors.name.message}</p>}
                        </div>

                        <div className="space-y-2">
                            <label className="text-sm font-bold text-slate-700">{t('products.sku')} *</label>
                            <input {...register('sku')} className="input-field uppercase font-mono" dir="ltr" />
                            {errors.sku && <p className="text-xs text-red-500 font-medium">{errors.sku.message}</p>}
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <label className="text-sm font-bold text-slate-700">{t('products.category')}</label>
                                <input {...register('category')} className="input-field" />
                            </div>
                            <div className="space-y-2">
                                <label className="text-sm font-bold text-slate-700">{t('products.brand')}</label>
                                <input {...register('brand')} className="input-field" />
                            </div>
                        </div>
                    </div>

                    {/* Colonne Droite */}
                    <div className="space-y-6">
                        
                        <div className="bg-slate-50/50 p-6 rounded-2xl border border-slate-100 flex flex-col items-center justify-center gap-4">
                            <div className={`w-32 h-32 rounded-2xl flex items-center justify-center overflow-hidden border-2 border-dashed ${previewUrl ? 'border-primary-400 bg-white' : 'border-slate-300 bg-slate-100'}`}>
                                {previewUrl ? (
                                    <img src={previewUrl} alt="Preview" className="w-full h-full object-cover" />
                                ) : (
                                    <ImageIcon size={40} className="text-slate-300" />
                                )}
                            </div>
                            <label className="btn-secondary cursor-pointer hover:bg-slate-100">
                                {t('products.choose_image')}
                                <input type="file" className="hidden" accept="image/*" onChange={handleImageChange} />
                            </label>
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <label className="text-sm font-bold text-slate-700">{t('products.purchasePrice')}</label>
                                <input type="number" step="0.01" {...register('purchasePrice')} className="input-field" />
                            </div>
                            <div className="space-y-2">
                                <label className="text-sm font-bold text-slate-700">{t('products.price')} *</label>
                                <input type="number" step="0.01" {...register('sellingPrice')} className="input-field bg-emerald-50/50 focus:bg-white" />
                            </div>
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <label className="text-sm font-bold text-slate-700">{t('products.stock')}</label>
                                <input type="number" {...register('currentStock')} className="input-field" disabled={isEdit} title={isEdit ? "Utilisez les mouvements de stock" : ""} />
                            </div>
                            <div className="space-y-2">
                                <label className="text-sm font-bold text-slate-700">{t('products.minStockAlert')}</label>
                                <input type="number" {...register('minStockAlert')} className="input-field" />
                            </div>
                        </div>

                    </div>
                </div>

                <div className="pt-6 border-t border-slate-100 flex justify-end gap-4">
                    <button type="button" className="btn-secondary" onClick={() => navigate(-1)} disabled={loading}>
                        {t('common.cancel')}
                    </button>
                    <button type="submit" className="btn-primary flex items-center gap-2" disabled={loading}>
                        {loading ? <span className="animate-pulse">Sauvegarde...</span> : <><Save size={18} /> {t('common.save')}</>}
                    </button>
                </div>

            </form>
        </motion.div>
    );
};

export default ProductForm;
