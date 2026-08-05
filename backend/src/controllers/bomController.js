const db = require('../config/database');
const { logActivity } = require('../utils/logger');

exports.getBOM = async (req, res) => {
  const { product_id, search, limit = 100, offset = 0 } = req.query;

  try {
    let sql = `
      SELECT b.*, 
             p.name as product_name,
             p.category as product_category,
             u.first_name || ' ' || u.last_name as creator_name
      FROM bill_of_materials b
      JOIN products p ON b.product_id = p.id
      JOIN users u ON b.created_by = u.id
      WHERE 1=1
    `;

    const params = [];

    if (product_id) {
      sql += ` AND b.product_id = ?`;
      params.push(product_id);
    }

    if (search) {
      sql += ` AND (b.bom_number LIKE ? OR b.part_number LIKE ? OR b.part_name LIKE ? OR b.material LIKE ? OR b.supplier LIKE ?)`;
      const term = `%${search}%`;
      params.push(term, term, term, term, term);
    }

    sql += ` ORDER BY b.product_id ASC, b.id ASC LIMIT ? OFFSET ?`;
    params.push(parseInt(limit), parseInt(offset));

    const bomItems = await db.prepare(sql).all(...params);
    const totalComponents = bomItems.length;
    const totalEstimatedCost = bomItems.reduce((sum, item) => sum + (item.cost * item.quantity), 0);

    const countRow = await db.prepare('SELECT COUNT(*) as total FROM bill_of_materials').get();
    const total = countRow ? countRow.total : 0;

    res.json({
      bomItems,
      totalComponents,
      totalEstimatedCost: parseFloat(totalEstimatedCost.toFixed(2)),
      total
    });
  } catch (err) {
    console.error('Get BOM error:', err);
    res.status(500).json({ error: 'Failed to fetch BOM items' });
  }
};

exports.createBOMItem = async (req, res) => {
  const { product_id, part_number, part_name, material, quantity, unit, supplier, cost } = req.body;

  if (!product_id || !part_name || !material) {
    return res.status(400).json({ error: 'Product ID, Part Name, and Material are required' });
  }

  try {
    const product = await db.prepare('SELECT id FROM products WHERE id = ?').get(product_id);
    if (!product) {
      return res.status(404).json({ error: 'Associated Product not found' });
    }

    const bomNumber = `BOM-${product_id}-01`;
    const partNo = part_number || `PART-${Math.floor(10000 + Math.random() * 90000)}`;

    const result = await db.prepare(`
      INSERT INTO bill_of_materials (bom_number, product_id, part_number, part_name, material, quantity, unit, supplier, cost, created_by)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      bomNumber,
      product_id,
      partNo,
      part_name,
      material,
      parseFloat(quantity) || 1.0,
      unit || 'pcs',
      supplier || 'Internal',
      parseFloat(cost) || 0.0,
      req.user.id
    );

    await logActivity(req.user.id, 'BOM Created', 'BOM', `Added BOM item ${partNo} (${part_name}) to ${product_id}`, req);

    const newItem = await db.prepare('SELECT * FROM bill_of_materials WHERE id = ?').get(result.lastInsertRowid);
    res.status(201).json({ message: 'BOM item created successfully', bomItem: newItem });
  } catch (err) {
    console.error('Create BOM item error:', err);
    res.status(500).json({ error: 'Failed to create BOM item' });
  }
};

exports.updateBOMItem = async (req, res) => {
  const { id } = req.params;
  const { part_number, part_name, material, quantity, unit, supplier, cost } = req.body;

  try {
    const existing = await db.prepare('SELECT * FROM bill_of_materials WHERE id = ?').get(id);
    if (!existing) {
      return res.status(404).json({ error: 'BOM item not found' });
    }

    await db.prepare(`
      UPDATE bill_of_materials
      SET part_number = ?, part_name = ?, material = ?, quantity = ?, unit = ?, supplier = ?, cost = ?, updated_at = CURRENT_TIMESTAMP
      WHERE id = ?
    `).run(
      part_number || existing.part_number,
      part_name || existing.part_name,
      material || existing.material,
      quantity !== undefined ? parseFloat(quantity) : existing.quantity,
      unit || existing.unit,
      supplier !== undefined ? supplier : existing.supplier,
      cost !== undefined ? parseFloat(cost) : existing.cost,
      id
    );

    await logActivity(req.user.id, 'BOM Modified', 'BOM', `Updated BOM item ID ${id} (${existing.part_number})`, req);

    const updated = await db.prepare('SELECT * FROM bill_of_materials WHERE id = ?').get(id);
    res.json({ message: 'BOM item updated successfully', bomItem: updated });
  } catch (err) {
    console.error('Update BOM item error:', err);
    res.status(500).json({ error: 'Failed to update BOM item' });
  }
};

exports.deleteBOMItem = async (req, res) => {
  const { id } = req.params;

  try {
    const existing = await db.prepare('SELECT * FROM bill_of_materials WHERE id = ?').get(id);
    if (!existing) {
      return res.status(404).json({ error: 'BOM item not found' });
    }

    await db.prepare('DELETE FROM bill_of_materials WHERE id = ?').run(id);

    await logActivity(req.user.id, 'BOM Deleted', 'BOM', `Deleted BOM item ${existing.part_number}`, req);

    res.json({ message: `BOM item ${existing.part_number} deleted successfully` });
  } catch (err) {
    console.error('Delete BOM item error:', err);
    res.status(500).json({ error: 'Failed to delete BOM item' });
  }
};
