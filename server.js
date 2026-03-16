const express = require('express');
const cors = require('cors');
const path = require('path');
const db = require('./db');
const multer = require('multer');

const app = express();
const PORT = 8090;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Statik Dosyalar (HTML, CSS, JS vs.)
app.use(express.static(path.join(__dirname)));

// Upload klasörü için (Eğer lokalde dosya yüklemesi yaparsak)
const upload = multer({ dest: 'uploads/' });
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// ==========================================
// 1. HABERLER API
// ==========================================

// Yeni Haber Ekleme
app.post('/api/news', (req, res) => {
    const { title, slug, meta_title, meta_desc, focus_keyword, score, category, tags, status, content, featured_image } = req.body;
    
    const query = `INSERT INTO news (title, slug, meta_title, meta_desc, focus_keyword, score, category, tags, status, content, featured_image) 
                   VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`;
                   
    db.run(query, [title, slug, meta_title, meta_desc, focus_keyword, score, category, tags, status, content, featured_image], function(err) {
        if (err) return res.status(500).json({ error: err.message });
        res.status(201).json({ id: this.lastID, message: 'Haber başarıyla eklendi.' });
    });
});

// Tüm Haberleri Getirme
app.get('/api/news', (req, res) => {
    db.all("SELECT * FROM news ORDER BY id DESC", [], (err, rows) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(rows);
    });
});

// ==========================================
// 2. VİDEOLAR API
// ==========================================

app.post('/api/videos', (req, res) => {
    const { url, title, description, tags, status, type, is_featured, thumbnail, rel_fuar, rel_firma } = req.body;
    const query = `INSERT INTO videos (url, title, description, tags, status, type, is_featured, thumbnail, rel_fuar, rel_firma) 
                   VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`;

    db.run(query, [url, title, description, tags, status, type, is_featured, thumbnail, rel_fuar, rel_firma], function(err) {
        if (err) return res.status(500).json({ error: err.message });
        res.status(201).json({ id: this.lastID, message: 'Video başarıyla eklendi.' });
    });
});

app.get('/api/videos', (req, res) => {
    db.all("SELECT * FROM videos ORDER BY id DESC", [], (err, rows) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(rows);
    });
});

// ==========================================
// 3. FİRMALAR API
// ==========================================

app.post('/api/companies', (req, res) => {
    const { name, slug, about, email, phone, website, map_embed, address, linkedin, instagram, twitter, youtube, sector, fairs, country, status, is_premium, logo } = req.body;
    const query = `INSERT INTO companies (name, slug, about, email, phone, website, map_embed, address, linkedin, instagram, twitter, youtube, sector, fairs, country, status, is_premium, logo) 
                   VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`;

    db.run(query, [name, slug, about, email, phone, website, map_embed, address, linkedin, instagram, twitter, youtube, sector, fairs, country, status, is_premium, logo], function(err) {
        if (err) return res.status(500).json({ error: err.message });
        res.status(201).json({ id: this.lastID, message: 'Firma başarıyla eklendi.' });
    });
});

app.get('/api/companies', (req, res) => {
    db.all("SELECT * FROM companies ORDER BY id DESC", [], (err, rows) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(rows);
    });
});

// ==========================================
// 4. FUARLAR API
// ==========================================

app.post('/api/fairs', (req, res) => {
    const { name, slug, start_date, end_date, description, exhibitors_count, visitors_count, area_sqm, organizer, website, city_country, venue, sector, is_featured, has_tv, has_ticket, status, logo } = req.body;
    const query = `INSERT INTO fairs (name, slug, start_date, end_date, description, exhibitors_count, visitors_count, area_sqm, organizer, website, city_country, venue, sector, is_featured, has_tv, has_ticket, status, logo) 
                   VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`;

    db.run(query, [name, slug, start_date, end_date, description, exhibitors_count, visitors_count, area_sqm, organizer, website, city_country, venue, sector, is_featured, has_tv, has_ticket, status, logo], function(err) {
        if (err) return res.status(500).json({ error: err.message });
        res.status(201).json({ id: this.lastID, message: 'Fuar başarıyla eklendi.' });
    });
});

app.get('/api/fairs', (req, res) => {
    db.all("SELECT * FROM fairs ORDER BY start_date ASC", [], (err, rows) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(rows);
    });
});

// ==========================================
// SUNUCUYU BAŞLAT
// ==========================================
app.listen(PORT, () => {
    console.log(`Server çalışıyor: http://localhost:${PORT}`);
});
