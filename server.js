const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const path = require('path');
require('dotenv').config();

const app = express();

// Middlewares
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Statik dosyaları sun (HTML, CSS, JS)
app.use(express.static(path.join(__dirname, 'public')));

// Routes
const authRoutes = require('./routes/auth');
const orderRoutes = require('./routes/order');
app.use('/api/auth', authRoutes);
app.use('/api/orders', orderRoutes);

// MongoDB Bağlantısı
const PORT = process.env.PORT || 3000;
const MONGO_URI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/ulucinar';

mongoose.connect(MONGO_URI)
.then(() => {
    console.log('✅ MongoDB veritabanına başarıyla bağlanıldı.');
    app.listen(PORT, () => {
        console.log(`🚀 Sunucu http://localhost:${PORT} portunda çalışıyor.`);
    });
})
.catch(err => {
    console.error('❌ MongoDB bağlantı hatası:', err);
});
