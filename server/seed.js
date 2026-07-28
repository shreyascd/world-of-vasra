const { initDB } = require('./src/config/database');
const bcrypt = require('bcryptjs');

async function runSeed() {
  console.log('📦 Initializing database schema...');
  const db = await initDB();
  console.log('✅ Database schema loaded');

  // Temporarily disable foreign keys for clean overwrite
  db.pragma('foreign_keys = OFF');
  db.exec('DELETE FROM users');
  db.exec('DELETE FROM categories');
  db.exec('DELETE FROM products');
  db.exec('DELETE FROM settings');
  db.exec("DELETE FROM sqlite_sequence WHERE name IN ('users', 'categories', 'products')");
  db.pragma('foreign_keys = ON');

  // ═══ SEED USERS ═══
  const adminHash = bcrypt.hashSync('admin123', 10);
  const custHash = bcrypt.hashSync('customer123', 10);
  db.prepare('INSERT INTO users (name,email,password_hash,role,is_verified) VALUES(?,?,?,?,?)').run('Admin Vasra','admin@vasra.com',adminHash,'owner',1);
  db.prepare('INSERT INTO users (name,email,password_hash,phone,role,is_verified) VALUES(?,?,?,?,?,?)').run('John Doe','john@vasra.com',custHash,'+91 98765 43210','customer',1);
  db.prepare('INSERT INTO users (name,email,password_hash,phone,role,is_verified) VALUES(?,?,?,?,?,?)').run('Jane Smith','jane@vasra.com',custHash,'+91 87654 32109','customer',1);
  console.log('✅ Users seeded');

  // ═══ SEED CATEGORIES ═══
  db.prepare('INSERT INTO categories (name,slug) VALUES(?,?)').run('Men','men');
  db.prepare('INSERT INTO categories (name,slug) VALUES(?,?)').run('Women','women');
  db.prepare('INSERT INTO categories (name,slug) VALUES(?,?)').run('Accessories','accessories');
  console.log('✅ Categories seeded');

  // ═══ SEED PRODUCTS ═══
  const ins = db.prepare('INSERT INTO products (title,slug,description,category_id,base_price,sale_price,sizes,colors,stock,rating,review_count,tags,image_url) VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?)');
  const products = [
    ['Classic White Tee','classic-white-tee','A timeless essential crafted from premium Egyptian cotton.',1,29.99,null,'["S","M","L","XL"]','["#FFFFFF","#080808","#C9A441"]',42,4.5,28,'["basics","cotton","bestseller"]','https://placehold.co/400x530/141414/C9A441?text=White+Tee'],
    ['Denim Jacket','denim-jacket','Rugged yet refined heavyweight denim jacket.',1,89.99,79.99,'["S","M","L"]','["#2C3E6B","#080808"]',18,4.8,45,'["outerwear","denim","trending"]','https://placehold.co/400x530/141414/C9A441?text=Denim+Jacket'],
    ['Summer Dress','summer-dress','Effortless elegance in breathable linen.',2,59.99,49.99,'["XS","S","M","L"]','["#E8D5B7","#D4524A","#080808"]',3,4.7,32,'["dresses","linen","sale"]','https://placehold.co/400x530/141414/C9A441?text=Summer+Dress'],
    ['Silk Blouse','silk-blouse','Pure mulberry silk with a subtle sheen.',2,79.99,null,'["XS","S","M","L","XL"]','["#F5E6D3","#C9A441","#2C1810"]',24,4.6,19,'["blouses","silk","premium"]','https://placehold.co/400x530/141414/C9A441?text=Silk+Blouse'],
    ['Tailored Chinos','tailored-chinos','Precision-cut from brushed cotton twill.',1,54.99,null,'["S","M","L","XL","XXL"]','["#3B3024","#141414","#D4C3A5"]',35,4.4,22,'["pants","cotton","smart-casual"]','https://placehold.co/400x530/141414/C9A441?text=Chinos'],
    ['Cashmere Sweater','cashmere-sweater','Mongolian cashmere knitted to cloud-like softness.',1,129.99,99.99,'["M","L","XL"]','["#2C2C2C","#8B7355","#EEEEEE"]',12,4.9,67,'["knitwear","cashmere","premium","bestseller"]','https://placehold.co/400x530/141414/C9A441?text=Cashmere'],
    ['Leather Belt','leather-belt','Full-grain Italian leather with hand-polished brass buckle.',3,39.99,null,'["S","M","L"]','["#3B2518","#080808"]',56,4.3,14,'["accessories","leather","essentials"]','https://placehold.co/400x530/141414/C9A441?text=Belt'],
    ['Wrap Skirt','wrap-skirt','Flowing viscose with a hand-painted print.',2,44.99,null,'["XS","S","M","L"]','["#C9A441","#8B4513"]',20,4.5,11,'["skirts","prints","new"]','https://placehold.co/400x530/141414/C9A441?text=Wrap+Skirt'],
    ['Oversized Hoodie','oversized-hoodie','Heavyweight 400GSM French terry with brushed interior.',1,64.99,null,'["M","L","XL","XXL"]','["#080808","#2C2C2C","#3B3024"]',30,4.7,38,'["hoodies","streetwear","comfort"]','https://placehold.co/400x530/141414/C9A441?text=Hoodie'],
    ['Linen Blazer','linen-blazer','Unstructured Italian linen with naturally lived-in texture.',1,149.99,119.99,'["S","M","L","XL"]','["#D4C3A5","#2C2C2C"]',8,4.8,25,'["blazers","linen","premium","sale"]','https://placehold.co/400x530/141414/C9A441?text=Blazer'],
    ['Gold Chain Necklace','gold-chain-necklace','18k gold-plated stainless steel minimalist figaro chain.',3,34.99,null,'["One Size"]','["#C9A441"]',45,4.6,31,'["accessories","jewelry","gold"]','https://placehold.co/400x530/141414/C9A441?text=Necklace'],
    ['Pleated Trousers','pleated-trousers','Wide-leg pleated trousers in fluid crepe.',2,69.99,null,'["XS","S","M","L"]','["#080808","#D4C3A5"]',15,4.4,16,'["pants","formal","elegant"]','https://placehold.co/400x530/141414/C9A441?text=Trousers'],
  ];
  for (const p of products) ins.run(...p);
  console.log('✅ Products seeded (' + products.length + ')');

  // Seed default settings
  db.exec(`
    INSERT INTO settings (key, value) VALUES 
      ('storeReviews', 'true'),
      ('storeGuestCheckout', 'true'),
      ('storeTaxDisplay', 'true'),
      ('taxRate', '18'),
      ('storeEmail', 'vasra0618@gmail.com'),
      ('storePhone', '+91 63602 78269'),
      ('storeAddress', 'World of Vasra HQ, Bangalore, India')
  `);
  console.log('✅ Default settings seeded');

  console.log('\n📊 Database Summary:');
  console.log('  Users:', db.prepare('SELECT COUNT(*) as c FROM users').get().c);
  console.log('  Categories:', db.prepare('SELECT COUNT(*) as c FROM categories').get().c);
  console.log('  Products:', db.prepare('SELECT COUNT(*) as c FROM products').get().c);
  console.log('  Settings:', db.prepare('SELECT COUNT(*) as c FROM settings').get().c);

  db.close();
  console.log('\n🎉 Seed complete!');
}

runSeed().catch(console.error);
