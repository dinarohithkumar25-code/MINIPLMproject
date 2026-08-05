const db = require('../config/database');

exports.getActivityLogs = async (req, res) => {
  const { module, user_id, search, limit = 100, offset = 0 } = req.query;

  try {
    let sql = `
      SELECT l.*, u.first_name || ' ' || u.last_name as user_name, u.username
      FROM activity_logs l
      LEFT JOIN users u ON l.user_id = u.id
      WHERE 1=1
    `;

    const params = [];

    if (module) {
      sql += ` AND l.module = ?`;
      params.push(module);
    }

    if (user_id) {
      sql += ` AND l.user_id = ?`;
      params.push(user_id);
    }

    if (search) {
      sql += ` AND (l.action LIKE ? OR l.details LIKE ? OR u.username LIKE ?)`;
      const term = `%${search}%`;
      params.push(term, term, term);
    }

    sql += ` ORDER BY l.timestamp DESC LIMIT ? OFFSET ?`;
    params.push(parseInt(limit), parseInt(offset));

    const logs = await db.prepare(sql).all(...params);
    const countRow = await db.prepare('SELECT COUNT(*) as total FROM activity_logs').get();
    const total = countRow ? countRow.total : 0;

    res.json({ logs, total });
  } catch (err) {
    console.error('Get activity logs error:', err);
    res.status(500).json({ error: 'Failed to fetch activity logs' });
  }
};

exports.globalSearch = async (req, res) => {
  const { q } = req.query;

  if (!q || q.trim().length === 0) {
    return res.json({ products: [], documents: [], bom: [], ecrs: [], users: [] });
  }

  const queryTerm = `%${q.trim()}%`;

  try {
    const products = await db.prepare(`
      SELECT id, name, category, status, 'product' as item_type
      FROM products
      WHERE id LIKE ? OR name LIKE ? OR description LIKE ? OR category LIKE ?
      LIMIT 10
    `).all(queryTerm, queryTerm, queryTerm, queryTerm);

    const documents = await db.prepare(`
      SELECT id, name, file_type, current_version, product_id, 'document' as item_type
      FROM documents
      WHERE id LIKE ? OR name LIKE ? OR description LIKE ? OR file_type LIKE ?
      LIMIT 10
    `).all(queryTerm, queryTerm, queryTerm, queryTerm);

    const bom = await db.prepare(`
      SELECT bom_number, product_id, part_number, part_name, supplier, 'bom' as item_type
      FROM bill_of_materials
      WHERE bom_number LIKE ? OR part_number LIKE ? OR part_name LIKE ? OR material LIKE ? OR supplier LIKE ?
      LIMIT 10
    `).all(queryTerm, queryTerm, queryTerm, queryTerm, queryTerm);

    const ecrs = await db.prepare(`
      SELECT id, title, product_id, priority, status, 'ecr' as item_type
      FROM engineering_change_requests
      WHERE id LIKE ? OR title LIKE ? OR reason LIKE ? OR status LIKE ?
      LIMIT 10
    `).all(queryTerm, queryTerm, queryTerm, queryTerm);

    const users = await db.prepare(`
      SELECT id, username, first_name, last_name, email, department, 'user' as item_type
      FROM users
      WHERE username LIKE ? OR first_name LIKE ? OR last_name LIKE ? OR email LIKE ? OR department LIKE ?
      LIMIT 10
    `).all(queryTerm, queryTerm, queryTerm, queryTerm, queryTerm);

    res.json({
      products,
      documents,
      bom,
      ecrs,
      users
    });
  } catch (err) {
    console.error('Global search error:', err);
    res.status(500).json({ error: 'Failed to execute global search' });
  }
};
