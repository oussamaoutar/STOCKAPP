import mongoose from 'mongoose';
import dotenv from 'dotenv';
import User from './models/User.js';
import Product from './models/Product.js';
import Order from './models/Order.js';
import StockMovement from './models/StockMovement.js';
import connectDB from './config/db.js';

dotenv.config();

connectDB();

const seedData = async () => {
    try {
        // Clear existing data
        await User.deleteMany();
        await Product.deleteMany();
        await Order.deleteMany();
        await StockMovement.deleteMany();

        // 1. Create Users
        const admin = await User.create({
            username: 'admin',
            passwordHash: 'admin123',
            role: 'admin'
        });

        const seller = await User.create({
            username: 'vendeur',
            passwordHash: 'vendeur123',
            role: 'seller'
        });

        console.log('✅ Users Created');

        // 2. Create Products
        const products = await Product.insertMany([
            {
                name: 'Filtre à Huile - Premium / فلتر زيت - ممتاز',
                sku: 'OIL-FLT-001',
                category: 'Filtres',
                brand: 'Bosch',
                purchasePrice: 45,
                sellingPrice: 85,
                currentStock: 50,
                minStockAlert: 10,
                isActive: true
            },
            {
                name: 'Plaquettes de Frein Avant / تيل فرامل أمامي',
                sku: 'BRK-PAD-002',
                category: 'Freinage',
                brand: 'Brembo',
                purchasePrice: 120,
                sellingPrice: 250,
                currentStock: 15,
                minStockAlert: 5,
                isActive: true
            },
            {
                name: 'Batterie 70Ah 12V / بطارية 70 أمبير',
                sku: 'BAT-70AH-003',
                category: 'Électricité',
                brand: 'Varta',
                purchasePrice: 650,
                sellingPrice: 950,
                currentStock: 4, // Low stock alert
                minStockAlert: 5,
                isActive: true
            },
            {
                name: 'Bougie d\'allumage Iridium / شمعة احتراق إيريديوم',
                sku: 'SPK-PLG-004',
                category: 'Moteur',
                brand: 'NGK',
                purchasePrice: 25,
                sellingPrice: 65,
                currentStock: 100,
                minStockAlert: 20,
                isActive: true
            }
        ]);

        console.log('✅ Products Created');

        // 3. Create Initial Stock Movements
        const movements = [];
        for (const p of products) {
            movements.push({
                type: 'IN',
                product: p._id,
                quantity: p.currentStock,
                reason: 'Stock Initial',
                createdBy: admin._id,
                date: new Date()
            });
        }
        await StockMovement.insertMany(movements);
        console.log('✅ Initial Movements Created');

        // 4. Create Mock Orders
        const order1 = await Order.create({
            orderNumber: `ORD-1001`,
            customerName: 'Oussama Auto',
            customerPhone: '0612345678',
            status: 'delivered',
            items: [
                {
                    product: products[0]._id,
                    quantity: 2,
                    sellingPriceSnapshot: products[0].sellingPrice
                },
                {
                    product: products[1]._id,
                    quantity: 1,
                    sellingPriceSnapshot: products[1].sellingPrice
                }
            ],
            subtotal: (products[0].sellingPrice * 2) + products[1].sellingPrice,
            total: (products[0].sellingPrice * 2) + products[1].sellingPrice,
            note: 'Client fidèle'
        });

        const order2 = await Order.create({
            orderNumber: `ORD-1002`,
            customerName: 'Garage Hassan',
            status: 'pending',
            items: [
                {
                    product: products[3]._id,
                    quantity: 4,
                    sellingPriceSnapshot: products[3].sellingPrice
                }
            ],
            subtotal: products[3].sellingPrice * 4,
            total: products[3].sellingPrice * 4
        });

        console.log('✅ Orders Created');

        console.log('🚀 Database Seeded successfully!');
        process.exit();
    } catch (error) {
        console.error(`❌ Error seeding data: ${error}`);
        process.exit(1);
    }
};

seedData();
