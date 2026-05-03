const express = require('express');
const router = express.Router();
const Order = require('../models/Order');

// @route   POST /api/orders/create
// @desc    Yeni sipariş oluştur
router.post('/create', async (req, res) => {
    try {
        const { userId, products, totalAmount } = req.body;
        
        if (!userId) {
            return res.status(401).json({ success: false, message: 'Lütfen önce giriş yapın.' });
        }

        if (!products || products.length === 0) {
            return res.status(400).json({ success: false, message: 'Sepetiniz boş.' });
        }

        const newOrder = new Order({
            userId,
            products,
            totalAmount
        });

        await newOrder.save();

        res.status(201).json({ success: true, message: 'Siparişiniz başarıyla alındı!' });

    } catch (error) {
        console.error('Order error:', error);
        res.status(500).json({ success: false, message: 'Sipariş oluşturulurken sunucu hatası.' });
    }
});

module.exports = router;
