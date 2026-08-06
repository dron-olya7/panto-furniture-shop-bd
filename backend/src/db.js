const sqlite3 = require('sqlite3').verbose();
const { open } = require('sqlite');
const path = require('path');
require('dotenv').config();

let db;

async function getDb() {
  if (db) return db;

  const dbDir = path.resolve(__dirname, '../../database');
  const dbPath = path.join(dbDir, 'panto.sqlite');

  console.log(`📂 Database directory: ${dbDir}`);
  console.log(`📄 Database file: ${dbPath}`);

  const fs = require('fs');
  if (!fs.existsSync(dbDir)) {
    fs.mkdirSync(dbDir, { recursive: true });
    console.log('📁 Database folder created');
  }

  db = await open({
    filename: dbPath,
    driver: sqlite3.Database
  });

  console.log('✅ Connected to SQLite');
  await initTables();
  return db;
}

async function initTables() {
  await db.exec(`
    CREATE TABLE IF NOT EXISTS products (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      category TEXT NOT NULL,
      price REAL NOT NULL,
      old_price REAL,
      rating REAL DEFAULT 0,
      reviews_count INTEGER DEFAULT 0,
      image TEXT,
      description TEXT,
      badge TEXT,
      in_stock BOOLEAN DEFAULT 1,
      colors TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  await db.exec(`
    CREATE TABLE IF NOT EXISTS reviews (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      product_id INTEGER,
      user_name TEXT NOT NULL,
      user_role TEXT,
      rating INTEGER DEFAULT 5,
      text TEXT,
      photo TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE
    )
  `);

  await db.exec(`
    CREATE TABLE IF NOT EXISTS orders (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      items TEXT NOT NULL,
      total REAL NOT NULL,
      customer_name TEXT NOT NULL,
      customer_email TEXT,
      customer_phone TEXT,
      shipping_address TEXT,
      order_notes TEXT,
      user_id INTEGER,
      status TEXT DEFAULT 'pending',
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL
    )
  `);

  try {
    await db.exec(`ALTER TABLE orders ADD COLUMN user_id INTEGER`);
    console.log('✅ user_id column added to orders');
  } catch (e) {
    // Колонка уже существует
    console.log('ℹ️ user_id column already exists');
  }

  console.log('🔨 Creating database indexes for performance...');

  // Индекс для быстрого поиска по категории
  await db.exec(`CREATE INDEX IF NOT EXISTS idx_products_category ON products(category)`);

  // Индекс для сортировки по цене
  await db.exec(`CREATE INDEX IF NOT EXISTS idx_products_price ON products(price)`);

  // Комбинированный индекс для фильтрации и сортировки (категория + цена)
  await db.exec(`CREATE INDEX IF NOT EXISTS idx_products_cat_price ON products(category, price)`);

  // Индекс для быстрого получения отзывов по товару
  await db.exec(`CREATE INDEX IF NOT EXISTS idx_reviews_product ON reviews(product_id)`);

  // Индекс для сортировки отзывов по дате
  await db.exec(`CREATE INDEX IF NOT EXISTS idx_reviews_created ON reviews(created_at DESC)`);

  console.log('✅ Indexes created successfully');

  const productCount = await db.get('SELECT COUNT(*) as count FROM products');
  console.log(`📊 Products in DB: ${productCount.count}`);

  if (productCount.count === 0) {
    console.log('🌱 Seeding database with all products...');
    await seedAllProducts();
    await seedReviews();
    console.log('✅ Database seeded successfully!');
  }

  // Добавьте в функцию initTables() после создания таблицы orders:

  await db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      email TEXT UNIQUE NOT NULL,
      password TEXT NOT NULL,
      name TEXT NOT NULL,
      role TEXT DEFAULT 'user',
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  // Создаем админа по умолчанию
  const adminExists = await db.get('SELECT * FROM users WHERE email = ?', 'admin@panto.com');
  if (!adminExists) {
    await db.run(
      'INSERT INTO users (email, password, name, role) VALUES (?, ?, ?, ?)',
      ['admin@panto.com', 'admin123', 'Administrator', 'admin']
    );
    console.log('👑 Admin user created: admin@panto.com / admin123');
  }

  console.log('✅ All tables ready');
}

async function seedAllProducts() {
  // ============================================================
  // CHAIR - 4 товара (правильные названия)
  // ============================================================
  const products = [
    // CHAIR
    {
      name: 'Sakarias Armchair',
      category: 'Chair',
      price: 392,
      old_price: 450,
      rating: 4.8,
      image: 'chair/1.png',
      description: 'Modern armchair with premium materials. Combines comfort with elegant design.',
      badge: 'New'
    },
    {
      name: 'Baltsar Chair',
      category: 'Chair',
      price: 299,
      old_price: null,
      rating: 4.6,
      image: 'chair/2.png',
      description: 'Elegant and comfortable chair with timeless design.',
      badge: null
    },
    {
      name: 'Anjay Chair',
      category: 'Chair',
      price: 519,
      old_price: null,
      rating: 4.9,
      image: 'chair/3.png',
      description: 'Luxury chair with unique design and premium comfort.',
      badge: 'Best Seller'
    },
    {
      name: 'Nyantuy Chair',
      category: 'Chair',
      price: 921,
      old_price: null,
      rating: 4.7,
      image: 'chair/4.png',
      description: 'Premium comfort chair with sophisticated style.',
      badge: null
    },

    // ============================================================
    // BEDS - 4 товара (ИСПРАВЛЕННЫЕ НАЗВАНИЯ)
    // ============================================================
    {
      name: 'Modern Bed',
      category: 'Beds',
      price: 850,
      old_price: 990,
      rating: 4.8,
      image: 'beds/1.png',
      description: 'Contemporary bed frame with clean lines and sturdy construction.',
      badge: 'Sale'
    },
    {
      name: 'Classic Bed',
      category: 'Beds',
      price: 720,
      old_price: null,
      rating: 4.5,
      image: 'beds/2.png',
      description: 'Timeless classic design with elegant details.',
      badge: null
    },
    {
      name: 'Luxury Bed',
      category: 'Beds',
      price: 1200,
      old_price: 1450,
      rating: 4.9,
      image: 'beds/3.png',
      description: 'Premium bed with luxurious materials and exceptional comfort.',
      badge: 'New'
    },
    {
      name: 'Minimalist Bed',
      category: 'Beds',
      price: 680,
      old_price: null,
      rating: 4.4,
      image: 'beds/4.png',
      description: 'Clean minimalist design for modern bedrooms.',
      badge: null
    },

    // ============================================================
    // SOFA - 4 товара (ИСПРАВЛЕННЫЕ НАЗВАНИЯ)
    // ============================================================
    {
      name: 'Luxury Sofa',
      category: 'Sofa',
      price: 1200,
      old_price: 1450,
      rating: 4.9,
      image: 'sofa/1.png',
      description: 'Premium leather sofa with exceptional comfort and style.',
      badge: 'Best Seller'
    },
    {
      name: 'Modern Sofa',
      category: 'Sofa',
      price: 980,
      old_price: null,
      rating: 4.7,
      image: 'sofa/2.png',
      description: 'Sleek modern sofa with clean design and comfort.',
      badge: null
    },
    {
      name: 'Classic Sofa',
      category: 'Sofa',
      price: 1100,
      old_price: null,
      rating: 4.6,
      image: 'sofa/3.png',
      description: 'Timeless classic sofa with elegant details.',
      badge: null
    },
    {
      name: 'Compact Sofa',
      category: 'Sofa',
      price: 750,
      old_price: null,
      rating: 4.3,
      image: 'sofa/4.png',
      description: 'Perfect for small spaces without compromising comfort.',
      badge: 'Sale'
    },

    // ============================================================
    // LAMP - 4 товара (ИСПРАВЛЕННЫЕ НАЗВАНИЯ)
    // ============================================================
    {
      name: 'Floor Lamp',
      category: 'Lamp',
      price: 180,
      old_price: null,
      rating: 4.4,
      image: 'lamp/1.png',
      description: 'Elegant floor lamp with warm ambient lighting.',
      badge: null
    },
    {
      name: 'Table Lamp',
      category: 'Lamp',
      price: 95,
      old_price: null,
      rating: 4.3,
      image: 'lamp/2.png',
      description: 'Minimalist table lamp for modern interiors.',
      badge: null
    },
    {
      name: 'Pendant Lamp',
      category: 'Lamp',
      price: 220,
      old_price: 280,
      rating: 4.6,
      image: 'lamp/3.png',
      description: 'Stylish pendant lamp for dining and living areas.',
      badge: 'Sale'
    },
    {
      name: 'Wall Lamp',
      category: 'Lamp',
      price: 130,
      old_price: null,
      rating: 4.2,
      image: 'lamp/4.png',
      description: 'Modern wall lamp for accent lighting.',
      badge: null
    },
  ];

  for (const p of products) {
    await db.run(`
      INSERT INTO products (name, category, price, old_price, rating, image, description, badge)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `, [p.name, p.category, p.price, p.old_price, p.rating, p.image, p.description, p.badge]);
  }
  console.log(`✅ ${products.length} products added (4 per category)`);
}

async function seedReviews() {
  const reviews = [
    // ===== CHAIR (1-4) =====
    {
      user_name: 'Bang Upin',
      user_role: 'Pedagang Asongan',
      rating: 5,
      text: 'Terimakasih banyak, kini ruanganku menjadi lebih mewah dan terlihat mahal. Sangat merekomendasikan Panto untuk semua orang yang ingin mempercantik interior rumah mereka.',
      product_id: 1,
      photo: 'image/review/rev-peop-1.png'
    },
    {
      user_name: 'Ibuk Sukijan',
      user_role: 'Ibu Rumah Tangga',
      rating: 4,
      text: 'Makasih Panto, aku sekarang berasa tinggal di apartment karena barang-barang yang terlihat mewah. Kualitas produk sangat baik dan sesuai dengan yang diharapkan.',
      product_id: 1,
      photo: 'image/review/rev-peop-2.png'
    },
    {
      user_name: 'Mpok Ina',
      user_role: 'Karyawan Swasta',
      rating: 5,
      text: 'Sangat terjangkau untuk kantong saya yang tidak terlalu banyak. Produk Panto memberikan nilai lebih dari yang saya bayarkan.',
      product_id: 2,
      photo: 'image/review/rev-peop-3.png'
    },
    {
      user_name: 'Ahmad Fauzi',
      user_role: 'Designer',
      rating: 5,
      text: 'Kualitas produk sangat baik, sangat recommended! Desainnya modern dan elegan, cocok untuk berbagai gaya interior.',
      product_id: 3,
      photo: 'image/review/rev-peop-default.png'
    },
    {
      user_name: 'Siti Rahma',
      user_role: 'Mahasiswa',
      rating: 4,
      text: 'Barangnya bagus dan sesuai dengan harga. Sangat puas dengan pembelian ini, akan order lagi nanti.',
      product_id: 3,
      photo: 'image/review/rev-peop-default.png'
    },
    {
      user_name: 'Budi Santoso',
      user_role: 'Pengusaha',
      rating: 5,
      text: 'Pelayanan cepat dan produk berkualitas tinggi. Sangat puas! Sudah langganan di Panto sejak lama dan tidak pernah mengecewakan.',
      product_id: 4,
      photo: 'image/review/rev-peop-default.png'
    },

    // ===== BEDS (5-8) =====
    {
      user_name: 'Dewi Lestari',
      user_role: 'Ibu Rumah Tangga',
      rating: 5,
      text: 'Rumah jadi terlihat lebih mewah dengan furniture Panto. Kualitas bahan sangat baik, tidur jadi lebih nyaman.',
      product_id: 5,
      photo: 'image/review/rev-peop-default.png'
    },
    {
      user_name: 'Rizky Ramadhan',
      user_role: 'Freelancer',
      rating: 4,
      text: 'Desain modern dan nyaman digunakan untuk bekerja. Sangat membantu produktivitas saya.',
      product_id: 6,
      photo: 'image/review/rev-peop-default.png'
    },
    {
      user_name: 'Maya Sari',
      user_role: 'Arsitek',
      rating: 5,
      text: 'Material berkualitas tinggi, sangat recommended untuk proyek. Detail pengerjaan sangat rapi dan presisi.',
      product_id: 7,
      photo: 'image/review/rev-peop-default.png'
    },
    {
      user_name: 'Andi Wijaya',
      user_role: 'Manager',
      rating: 4,
      text: 'Harga terjangkau dengan kualitas premium. Cocok untuk yang ingin tampil mewah dengan budget terbatas.',
      product_id: 8,
      photo: 'image/review/rev-peop-default.png'
    },

    // ===== SOFA (9-12) =====
    {
      user_name: 'Nina Kartika',
      user_role: 'Ibu Rumah Tangga',
      rating: 5,
      text: 'Sofa nya sangat nyaman dan elegan! Seluruh keluarga suka, bahan kulitnya premium dan mudah dibersihkan.',
      product_id: 9,
      photo: 'image/review/rev-peop-default.png'
    },
    {
      user_name: 'Hendra Gunawan',
      user_role: 'Arsitek',
      rating: 5,
      text: 'Produk sangat berkualitas, desain modern. Sangat cocok untuk ruang tamu minimalis.',
      product_id: 10,
      photo: 'image/review/rev-peop-default.png'
    },
    {
      user_name: 'Rina Wati',
      user_role: 'Designer Interior',
      rating: 4,
      text: 'Lampu nya sangat stylish, cocok untuk rumah modern. Pencahayaannya hangat dan nyaman di mata.',
      product_id: 11,
      photo: 'image/review/rev-peop-default.png'
    },
    {
      user_name: 'Tono Sugiarto',
      user_role: 'Pengusaha',
      rating: 5,
      text: 'Sangat puas dengan pelayanan dan produknya. Pengiriman cepat dan aman, barang sampai dalam kondisi sempurna.',
      product_id: 12,
      photo: 'image/review/rev-peop-default.png'
    },

    // ===== LAMP (13-16) =====
    {
      user_name: 'Anisa Putri',
      user_role: 'Mahasiswa',
      rating: 5,
      text: 'Lampu mejanya cantik banget! Sangat cocok untuk meja belajar, cahayanya tidak menyilaukan.',
      product_id: 13,
      photo: 'image/review/rev-peop-default.png'
    },
    {
      user_name: 'Bagas Pratama',
      user_role: 'Freelancer',
      rating: 4,
      text: 'Desain minimalis dan elegan, sangat cocok untuk ruang kerja. Harga juga terjangkau.',
      product_id: 14,
      photo: 'image/review/rev-peop-default.png'
    },
    {
      user_name: 'Cindy Amelia',
      user_role: 'Ibu Rumah Tangga',
      rating: 5,
      text: 'Lampu gantungnya membuat ruang makan jadi lebih mewah. Sangat suka dengan desainnya!',
      product_id: 15,
      photo: 'image/review/rev-peop-default.png'
    },
    {
      user_name: 'Dian Sastro',
      user_role: 'Designer',
      rating: 4,
      text: 'Wall lamp nya sangat artistik, memberikan aksen yang cantik di dinding. Recommended!',
      product_id: 16,
      photo: 'image/review/rev-peop-default.png'
    },

    // ===== ОБЩИЕ ОТЗЫВЫ (без продукта) =====
    {
      user_name: 'Sarah Johnson',
      user_role: 'CEO Startup',
      rating: 5,
      text: 'Panto benar-benar mengubah ruang kerja saya. Sekarang tim saya lebih produktif dan betah bekerja. Kualitas furniture sangat premium!',
      product_id: null,
      photo: 'image/review/rev-peop-default.png'
    },
    {
      user_name: 'Michael Chen',
      user_role: 'Head of Design',
      rating: 5,
      text: 'Sebagai seorang desainer, saya sangat memperhatikan detail. Panto memberikan kualitas terbaik dengan harga yang kompetitif. Sangat direkomendasikan!',
      product_id: null,
      photo: 'image/review/rev-peop-default.png'
    },
    {
      user_name: 'Emily Rodriguez',
      user_role: 'Lead Architect',
      rating: 4,
      text: 'Saya sudah menggunakan produk Panto untuk beberapa proyek klien. Semua puas dengan hasilnya. Kualitas dan desain selalu konsisten.',
      product_id: null,
      photo: 'image/review/rev-peop-default.png'
    },
    {
      user_name: 'David Kim',
      user_role: 'Customer Success',
      rating: 5,
      text: 'Pelayanan customer service Panto sangat memuaskan. Cepat tanggap dan solutif. Produk juga berkualitas tinggi!',
      product_id: null,
      photo: 'image/review/rev-peop-default.png'
    },
    {
      user_name: 'Lisa Wardani',
      user_role: 'Ibu Rumah Tangga',
      rating: 5,
      text: 'Saya sudah membeli 3 produk dari Panto dan semuanya memuaskan. Sekarang rumah saya terlihat seperti hunian mewah! Terima kasih Panto.',
      product_id: null,
      photo: 'image/review/rev-peop-default.png'
    },
    {
      user_name: 'Rudi Hartono',
      user_role: 'Pengusaha Muda',
      rating: 4,
      text: 'Kantor saya jadi lebih profesional dengan furniture dari Panto. Klien juga sering memuji desain interior kantor saya.',
      product_id: null,
      photo: 'image/review/rev-peop-default.png'
    },
    {
      user_name: 'Mega Putri',
      user_role: 'Influencer',
      rating: 5,
      text: 'Produk Panto selalu menjadi favorit di konten Instagram saya. Desainnya aesthetic dan fotogenik! Banyak followers yang nanya beli dimana.',
      product_id: null,
      photo: 'image/review/rev-peop-default.png'
    },
    {
      user_name: 'Bambang Surya',
      user_role: 'Arsitek',
      rating: 5,
      text: 'Sudah 3 tahun menggunakan produk Panto, kualitasnya masih bagus dan awet. Investasi jangka panjang yang sangat worth it!',
      product_id: null,
      photo: 'image/review/rev-peop-default.png'
    },
  ];

  for (const r of reviews) {
    await db.run(`
      INSERT INTO reviews (user_name, user_role, rating, text, product_id, photo)
      VALUES (?, ?, ?, ?, ?, ?)
    `, [r.user_name, r.user_role, r.rating, r.text, r.product_id, r.photo || null]);
  }
  console.log(`✅ ${reviews.length} reviews added`);
}

module.exports = { getDb };