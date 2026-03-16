const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const dbPath = path.resolve(__dirname, 'database.sqlite');
const db = new sqlite3.Database(dbPath, (err) => {
    if (err) {
        console.error('Veritabanına bağlanılamadı:', err.message);
    } else {
        console.log('SQLite veritabanına bağlandı.');
        
        // Tabloları oluştur
        db.serialize(() => {
            // Haberler Tablosu
            db.run(`CREATE TABLE IF NOT EXISTS news (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                title TEXT,
                slug TEXT,
                meta_title TEXT,
                meta_desc TEXT,
                focus_keyword TEXT,
                score INTEGER,
                category TEXT,
                tags TEXT,
                status TEXT,
                content TEXT,
                featured_image TEXT,
                created_at DATETIME DEFAULT CURRENT_TIMESTAMP
            )`);

            // Videolar Tablosu
            db.run(`CREATE TABLE IF NOT EXISTS videos (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                url TEXT,
                title TEXT,
                description TEXT,
                tags TEXT,
                status TEXT,
                type TEXT,
                is_featured INTEGER,
                thumbnail TEXT,
                rel_fuar TEXT,
                rel_firma TEXT,
                created_at DATETIME DEFAULT CURRENT_TIMESTAMP
            )`);

            // Firmalar Tablosu
            db.run(`CREATE TABLE IF NOT EXISTS companies (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                name TEXT,
                slug TEXT,
                about TEXT,
                email TEXT,
                phone TEXT,
                website TEXT,
                map_embed TEXT,
                address TEXT,
                linkedin TEXT,
                instagram TEXT,
                twitter TEXT,
                youtube TEXT,
                sector TEXT,
                fairs TEXT,
                country TEXT,
                status TEXT,
                is_premium INTEGER,
                logo TEXT,
                created_at DATETIME DEFAULT CURRENT_TIMESTAMP
            )`);

            // Fuarlar Tablosu
            db.run(`CREATE TABLE IF NOT EXISTS fairs (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                name TEXT,
                slug TEXT,
                start_date TEXT,
                end_date TEXT,
                description TEXT,
                exhibitors_count INTEGER,
                visitors_count INTEGER,
                area_sqm INTEGER,
                organizer TEXT,
                website TEXT,
                city_country TEXT,
                venue TEXT,
                sector TEXT,
                is_featured INTEGER,
                has_tv INTEGER,
                has_ticket INTEGER,
                status TEXT,
                logo TEXT,
                created_at DATETIME DEFAULT CURRENT_TIMESTAMP
            )`);

            console.log('Tablo kontrolleri tamamlandı.');
        });
    }
});

module.exports = db;
