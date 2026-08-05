const db = require('../config/database');
const { logActivity, createNotification } = require('../utils/logger');

exports.getProducts = async (req, res) => {
  const { search, category, status, limit = 50, offset = 0 } = req.query;

  try {
    let sql = `
      SELECT p.*, 
             u.first_name || ' ' || u.last_name as owner_name, 
             u.username as owner_username,
             (SELECT COUNT(*) FROM documents WHERE product_id = p.id) as document_count,
             (SELECT COUNT(*) FROM bill_of_materials WHERE product_id = p.id) as bom_count,
             (SELECT COUNT(*) FROM engineering_change_requests WHERE product_id = p.id) as ecr_count
      FROM products p
      JOIN users u ON p.owner_id = u.id
      WHERE 1=1
    `;

    const params = [];

    if (search) {
      sql += ` AND (p.id LIKE ? OR p.name LIKE ? OR p.description LIKE ? OR p.category LIKE ?)`;
      const term = `%${search}%`;
      params.push(term, term, term, term);
    }

    if (category) {
      sql += ` AND p.category = ?`;
      params.push(category);
    }

    if (status) {
      sql += ` AND p.status = ?`;
      params.push(status);
    }

    sql += ` ORDER BY p.created_at DESC LIMIT ? OFFSET ?`;
    params.push(parseInt(limit), parseInt(offset));

    const products = await db.prepare(sql).all(...params);

    const countRow = await db.prepare('SELECT COUNT(*) as total FROM products').get();
    const total = countRow ? countRow.total : 0;

    res.json({ products, total });
  } catch (err) {
    console.error('Get products error:', err);
    res.status(500).json({ error: 'Failed to fetch products' });
  }
};

exports.getProductById = async (req, res) => {
  const { id } = req.params;

  try {
    const product = await db.prepare(`
      SELECT p.*, u.first_name || ' ' || u.last_name as owner_name, u.email as owner_email, u.department as owner_department
      FROM products p
      JOIN users u ON p.owner_id = u.id
      WHERE p.id = ?
    `).get(id);

    if (!product) {
      return res.status(404).json({ error: 'Product not found' });
    }

    const documents = await db.prepare(`
      SELECT d.*, u.first_name || ' ' || u.last_name as uploader_name
      FROM documents d
      JOIN users u ON d.uploaded_by = u.id
      WHERE d.product_id = ?
      ORDER BY d.created_at DESC
    `).all(id);

    const bom = await db.prepare(`
      SELECT b.*, u.first_name || ' ' || u.last_name as creator_name
      FROM bill_of_materials b
      JOIN users u ON b.created_by = u.id
      WHERE b.product_id = ?
      ORDER BY b.id ASC
    `).all(id);

    const totalBomCost = bom.reduce((acc, item) => acc + (item.cost * item.quantity), 0);

    const ecrs = await db.prepare(`
      SELECT e.*, u.first_name || ' ' || u.last_name as requester_name
      FROM engineering_change_requests e
      JOIN users u ON e.requested_by = u.id
      WHERE e.product_id = ?
      ORDER BY e.created_at DESC
    `).all(id);

    const history = await db.prepare(`
      SELECT l.*, u.first_name || ' ' || u.last_name as user_name
      FROM activity_logs l
      LEFT JOIN users u ON l.user_id = u.id
      WHERE l.details LIKE ?
      ORDER BY l.timestamp DESC
      LIMIT 20
    `).all(`%${id}%`);

    res.json({
      product,
      documents,
      bom,
      totalBomCost: parseFloat(totalBomCost.toFixed(2)),
      ecrs,
      history
    });
  } catch (err) {
    console.error('Get product by ID error:', err);
    res.status(500).json({ error: 'Failed to fetch product details' });
  }
};

exports.createProduct = async (req, res) => {
  const { name, description, category, status } = req.body;
  const owner_id = req.user.id;

  if (!name || !category) {
    return res.status(400).json({ error: 'Product Name and Category are required' });
  }

  try {
    const lastPrd = await db.prepare('SELECT id FROM products ORDER BY rowid DESC LIMIT 1').get();
    let nextNum = 1;
    if (lastPrd && lastPrd.id.startsWith('PRD-')) {
      const currentNum = parseInt(lastPrd.id.replace('PRD-', ''), 10);
      if (!isNaN(currentNum)) nextNum = currentNum + 1;
    }
    const productId = `PRD-${String(nextNum).padStart(4, '0')}`;

    const productStatus = status || 'Draft';

    await db.prepare(`
      INSERT INTO products (id, name, description, category, owner_id, status)
      VALUES (?, ?, ?, ?, ?, ?)
    `).run(productId, name, description || '', category, owner_id, productStatus);

    await logActivity(owner_id, 'Product Created', 'Products', `Created Product ${productId}: ${name}`, req);
    await createNotification(owner_id, 'Product Created', `Product ${productId} (${name}) was successfully created.`, 'success');

    const newProduct = await db.prepare('SELECT * FROM products WHERE id = ?').get(productId);

    res.status(201).json({ message: 'Product created successfully', product: newProduct });
  } catch (err) {
    console.error('Create product error:', err);
    res.status(500).json({ error: 'Failed to create product' });
  }
};

exports.updateProduct = async (req, res) => {
  const { id } = req.params;
  const { name, description, category, status } = req.body;

  try {
    const existing = await db.prepare('SELECT * FROM products WHERE id = ?').get(id);
    if (!existing) {
      return res.status(404).json({ error: 'Product not found' });
    }

    await db.prepare(`
      UPDATE products
      SET name = ?, description = ?, category = ?, status = ?, updated_at = CURRENT_TIMESTAMP
      WHERE id = ?
    `).run(
      name || existing.name,
      description !== undefined ? description : existing.description,
      category || existing.category,
      status || existing.status,
      id
    );

    await logActivity(req.user.id, 'Product Updated', 'Products', `Updated Product ${id}: ${name || existing.name}`, req);

    const updated = await db.prepare('SELECT * FROM products WHERE id = ?').get(id);
    res.json({ message: 'Product updated successfully', product: updated });
  } catch (err) {
    console.error('Update product error:', err);
    res.status(500).json({ error: 'Failed to update product' });
  }
};

exports.deleteProduct = async (req, res) => {
  const { id } = req.params;

  try {
    const existing = await db.prepare('SELECT * FROM products WHERE id = ?').get(id);
    if (!existing) {
      return res.status(404).json({ error: 'Product not found' });
    }

    await db.prepare('DELETE FROM products WHERE id = ?').run(id);

    await logActivity(req.user.id, 'Product Deleted', 'Products', `Deleted Product ${id}: ${existing.name}`, req);

    res.json({ message: `Product ${id} deleted successfully` });
  } catch (err) {
    console.error('Delete product error:', err);
    res.status(500).json({ error: 'Failed to delete product' });
  }
};
