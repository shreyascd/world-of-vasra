const express = require('express');
const { authMiddleware, adminMiddleware } = require('../middleware/auth');

function productRoutes(db) {
  const router = express.Router();

  // GET /api/products — public, filterable, sortable
  router.get('/', (req, res) => {
    try {
      const { search, category, sort, page = 1, limit = 20 } = req.query;
      let sql = 'SELECT p.*, c.name as category_name FROM products p LEFT JOIN categories c ON p.category_id = c.id WHERE p.is_published = 1';
      const params = [];

      if (search) {
        sql += ' AND (p.title LIKE ? OR p.description LIKE ?)';
        params.push(`%${search}%`, `%${search}%`);
      }
      if (category) {
        sql += ' AND c.name = ?';
        params.push(category);
      }

      if (sort === 'price-asc') sql += ' ORDER BY COALESCE(p.sale_price, p.base_price) ASC';
      else if (sort === 'price-desc') sql += ' ORDER BY COALESCE(p.sale_price, p.base_price) DESC';
      else if (sort === 'rating') sql += ' ORDER BY p.rating DESC';
      else if (sort === 'newest') sql += ' ORDER BY p.id DESC';
      else sql += ' ORDER BY p.id ASC';

      const offset = (parseInt(page) - 1) * parseInt(limit);
      sql += ` LIMIT ${parseInt(limit)} OFFSET ${offset}`;

      const products = db.prepare(sql).all(...params);

      // Parse JSON fields
      const parsed = products.map(p => ({
        ...p,
        sizes: JSON.parse(p.sizes || '[]'),
        colors: JSON.parse(p.colors || '[]'),
        tags: JSON.parse(p.tags || '[]'),
        price: p.base_price,
        salePrice: p.sale_price,
        category: p.category_name,
        images: [p.image_url],
        reviewCount: p.review_count
      }));

      // Count query matching filters
      let countSql = 'SELECT COUNT(*) as c FROM products p LEFT JOIN categories c ON p.category_id = c.id WHERE p.is_published = 1';
      const countParams = [];
      if (search) {
        countSql += ' AND (p.title LIKE ? OR p.description LIKE ?)';
        countParams.push(`%${search}%`, `%${search}%`);
      }
      if (category) {
        countSql += ' AND c.name = ?';
        countParams.push(category);
      }

      const total = db.prepare(countSql).get(...countParams).c;
      res.json({ products: parsed, total, page: parseInt(page), limit: parseInt(limit) });
    } catch (err) {
      console.error(err); res.status(500).json({ error: 'Internal server error' });
    }
  });

  // GET /api/products/:slug
  router.get('/:slug', (req, res) => {
    try {
      const product = db.prepare(
        'SELECT p.*, c.name as category_name FROM products p LEFT JOIN categories c ON p.category_id = c.id WHERE p.slug = ?'
      ).get(req.params.slug);

      if (!product) return res.status(404).json({ error: 'Product not found' });

      res.json({
        ...product,
        sizes: JSON.parse(product.sizes || '[]'),
        colors: JSON.parse(product.colors || '[]'),
        tags: JSON.parse(product.tags || '[]'),
        price: product.base_price,
        salePrice: product.sale_price,
        category: product.category_name,
        images: [product.image_url],
        reviewCount: product.review_count
      });
    } catch (err) {
      console.error(err); res.status(500).json({ error: 'Internal server error' });
    }
  });

  // POST /api/products — admin only
  router.post('/', authMiddleware, adminMiddleware, (req, res) => {
    try {
      const { title, slug, description, category_id, category, base_price, price, sale_price, salePrice, sizes, colors, stock, tags, image_url, images } = req.body;
      const basePriceVal = base_price !== undefined ? base_price : price;
      const salePriceVal = sale_price !== undefined ? sale_price : salePrice;
      const mainImage = image_url || (images && images[0]) || '';
      
      if (!title || basePriceVal === undefined) return res.status(400).json({ error: 'Title and price required' });

      let catId = category_id || 1;
      if (category && typeof category === 'string') {
        const catRow = db.prepare('SELECT id FROM categories WHERE name = ? OR slug = ?').get(category, category.toLowerCase());
        if (catRow) catId = catRow.id;
      }

      const productSlug = slug || title.toLowerCase().replace(/[^a-z0-9]+/g, '-');
      const result = db.prepare(`
        INSERT INTO products (title, slug, description, category_id, base_price, sale_price, sizes, colors, stock, tags, image_url)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `).run(
        title, productSlug, description || '', catId, basePriceVal, salePriceVal || null,
        JSON.stringify(sizes || []), JSON.stringify(colors || []), stock || 0,
        JSON.stringify(tags || []), mainImage
      );

      res.status(201).json({ id: result.lastInsertRowid, message: 'Product created' });
    } catch (err) {
      console.error(err); res.status(500).json({ error: 'Internal server error' });
    }
  });

  // PUT /api/products/:id — admin only
  router.put('/:id', authMiddleware, adminMiddleware, (req, res) => {
    try {
      const { title, description, base_price, price, sale_price, salePrice, sizes, colors, stock, tags, is_published, image_url, images, category, category_id } = req.body;
      const updates = [];
      const params = [];

      if (title !== undefined) { updates.push('title = ?'); params.push(title); }
      if (description !== undefined) { updates.push('description = ?'); params.push(description); }
      
      const finalBasePrice = base_price !== undefined ? base_price : price;
      if (finalBasePrice !== undefined) { updates.push('base_price = ?'); params.push(finalBasePrice); }

      const finalSalePrice = sale_price !== undefined ? sale_price : salePrice;
      if (finalSalePrice !== undefined) { updates.push('sale_price = ?'); params.push(finalSalePrice); }

      if (sizes !== undefined) { updates.push('sizes = ?'); params.push(JSON.stringify(sizes)); }
      if (colors !== undefined) { updates.push('colors = ?'); params.push(JSON.stringify(colors)); }
      if (stock !== undefined) { updates.push('stock = ?'); params.push(stock); }
      if (tags !== undefined) { updates.push('tags = ?'); params.push(JSON.stringify(tags)); }
      if (is_published !== undefined) { updates.push('is_published = ?'); params.push(is_published ? 1 : 0); }
      
      const finalImage = image_url !== undefined ? image_url : (images && images.length ? images[0] : undefined);
      if (finalImage !== undefined) { updates.push('image_url = ?'); params.push(finalImage); }

      if (category || category_id) {
        let catId = category_id;
        if (category && typeof category === 'string') {
          const catRow = db.prepare('SELECT id FROM categories WHERE name = ? OR slug = ?').get(category, category.toLowerCase());
          if (catRow) catId = catRow.id;
        }
        if (catId) { updates.push('category_id = ?'); params.push(catId); }
      }

      if (updates.length === 0) return res.status(400).json({ error: 'No fields to update' });

      params.push(req.params.id);
      db.prepare(`UPDATE products SET ${updates.join(', ')} WHERE id = ?`).run(...params);
      res.json({ message: 'Product updated' });
    } catch (err) {
      console.error(err); res.status(500).json({ error: 'Internal server error' });
    }
  });

  // DELETE /api/products/:id — admin only
  router.delete('/:id', authMiddleware, adminMiddleware, (req, res) => {
    try {
      db.prepare('DELETE FROM products WHERE id = ?').run(req.params.id);
      res.json({ message: 'Product deleted' });
    } catch (err) {
      console.error(err); res.status(500).json({ error: 'Internal server error' });
    }
  });

  return router;
}

module.exports = productRoutes;
