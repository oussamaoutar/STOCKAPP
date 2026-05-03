import Product from '../models/Product.js';

// @desc    Fetch all products
// @route   GET /api/products
// @access  Private
const getProducts = async (req, res, next) => {
    try {
        const keyword = req.query.keyword
            ? {
                $or: [
                    { name: { $regex: req.query.keyword, $options: 'i' } },
                    { sku: { $regex: req.query.keyword, $options: 'i' } }
                ]
            }
            : {};

        const products = await Product.find({ ...keyword }).sort({ createdAt: -1 });
        res.json(products);
    } catch (error) {
        next(error);
    }
};

// @desc    Fetch single product
// @route   GET /api/products/:id
// @access  Private
const getProductById = async (req, res, next) => {
    try {
        const product = await Product.findById(req.params.id);

        if (product) {
            res.json(product);
        } else {
            res.status(404);
            throw new Error('Product not found');
        }
    } catch (error) {
        next(error);
    }
};

// @desc    Create a product
// @route   POST /api/products
// @access  Private
const createProduct = async (req, res, next) => {
    try {
        const product = new Product({
            name: req.body.name || 'Nouveau produit',
            description_fr: req.body.description_fr || '',
            description_ar: req.body.description_ar || '',
            sku: req.body.sku || `SKU-${Date.now()}`,
            category: req.body.category || 'Standard',
            brand: req.body.brand || 'Generic',
            purchasePrice: req.body.purchasePrice || 0,
            sellingPrice: req.body.sellingPrice || 0,
            currentStock: req.body.currentStock || 0,
            minStockAlert: req.body.minStockAlert || 5,
            imagePath: req.file ? `/uploads/${req.file.filename}` : '',
            isActive: true
        });

        const createdProduct = await product.save();
        res.status(201).json(createdProduct);
    } catch (error) {
        next(error);
    }
};

// @desc    Update a product
// @route   PUT /api/products/:id
// @access  Private
const updateProduct = async (req, res, next) => {
    try {
        const {
            name,
            description_fr,
            description_ar,
            sku,
            category,
            brand,
            purchasePrice,
            sellingPrice,
            currentStock,
            minStockAlert,
            isActive
        } = req.body;

        const product = await Product.findById(req.params.id);

        if (product) {
            product.name = name || product.name;
            product.description_fr = description_fr !== undefined ? description_fr : product.description_fr;
            product.description_ar = description_ar !== undefined ? description_ar : product.description_ar;
            product.sku = sku || product.sku;
            product.category = category || product.category;
            product.brand = brand || product.brand;
            product.purchasePrice = purchasePrice !== undefined ? purchasePrice : product.purchasePrice;
            product.sellingPrice = sellingPrice !== undefined ? sellingPrice : product.sellingPrice;
            product.currentStock = currentStock !== undefined ? currentStock : product.currentStock;
            product.minStockAlert = minStockAlert !== undefined ? minStockAlert : product.minStockAlert;
            product.isActive = isActive !== undefined ? isActive : product.isActive;

            if (req.file) {
                product.imagePath = `/uploads/${req.file.filename}`;
            }

            const updatedProduct = await product.save();
            res.json(updatedProduct);
        } else {
            res.status(404);
            throw new Error('Product not found');
        }
    } catch (error) {
        next(error);
    }
};

// @desc    Delete a product (Soft Delete or Hard Delete)
// @route   DELETE /api/products/:id
// @access  Private (Admin)
const deleteProduct = async (req, res, next) => {
    try {
        const product = await Product.findById(req.params.id);

        if (product) {
            await product.deleteOne();
            res.json({ message: 'Product removed permanently' });
        } else {
            res.status(404);
            throw new Error('Product not found');
        }
    } catch (error) {
        next(error);
    }
};

export {
    getProducts,
    getProductById,
    createProduct,
    updateProduct,
    deleteProduct,
};
