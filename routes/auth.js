const express = require('express');
const router = express.Router();
const User = require('../models/User');

// @route   POST /api/auth/register
// @desc    Yeni kullanıcı kaydı
router.post('/register', async (req, res) => {
    try {
        const { fullname, phone, email, floor, room, password } = req.body;

        // Basit validasyon
        if (!fullname || !phone || !email || !password || !floor || !room) {
            return res.status(400).json({ success: false, message: 'Lütfen tüm alanları doldurun.' });
        }

        // Email ve telefon kontrolü
        let existingUser = await User.findOne({ $or: [{ email }, { phone }] });
        if (existingUser) {
            return res.status(400).json({ success: false, message: 'Bu email veya telefon numarası zaten kayıtlı.' });
        }

        // Yeni kullanıcı oluştur (Gerçek projede şifre bcrypt ile hashlenmelidir)
        const newUser = new User({
            fullname,
            phone,
            email,
            floor,
            room,
            password // TODO: Hash password
        });

        await newUser.save();

        res.status(201).json({ success: true, message: 'Kayıt başarıyla tamamlandı!' });

    } catch (error) {
        console.error('Register error:', error);
        res.status(500).json({ success: false, message: 'Sunucu hatası oluştu.' });
    }
});

// @route   POST /api/auth/login
// @desc    Kullanıcı girişi
router.post('/login', async (req, res) => {
    try {
        const { phone, password } = req.body;

        if (!phone || !password) {
            return res.status(400).json({ success: false, message: 'Lütfen telefon ve şifrenizi girin.' });
        }

        // Kullanıcıyı bul
        const user = await User.findOne({ phone });
        if (!user) {
            return res.status(400).json({ success: false, message: 'Bu numaraya ait bir kayıt bulunamadı.' });
        }

        // Şifre kontrolü
        if (user.password !== password) {
            return res.status(400).json({ success: false, message: 'Hatalı şifre girdiniz.' });
        }

        // Başarılı
        res.status(200).json({ 
            success: true, 
            message: 'Giriş başarılı!',
            user: {
                id: user._id,
                fullname: user.fullname,
                phone: user.phone,
                email: user.email
            }
        });

    } catch (error) {
        console.error('Login error:', error);
        res.status(500).json({ success: false, message: 'Sunucu hatası oluştu.' });
    }
});

module.exports = router;
