const db = require('../config/database');

exports.getReportData = async (req, res) => {
  const { type } = req.query;

  try {
    let reportData = [];

    switch (type) {
      case 'product':
        reportData = await db.prepare(`
          SELECT p.id, p.name, p.category, p.status, 
                 u.first_name || ' ' || u.last_name as owner,
                 p.created_at, p.updated_at
          FROM products p
          JOIN users u ON p.owner_id = u.id
          ORDER BY p.id ASC
        `).all();
        break;

      case 'revision':
        reportData = await db.prepare(`
          SELECT d.id as doc_id, d.name as doc_name, d.product_id, v.version_number, 
                 u.first_name || ' ' || u.last_name as uploaded_by, 
                 v.change_description, v.created_at
          FROM document_versions v
          JOIN documents d ON v.document_id = d.id
          JOIN users u ON v.uploaded_by = u.id
          ORDER BY d.id ASC, v.id DESC
        `).all();
        break;

      case 'document':
        reportData = await db.prepare(`
          SELECT d.id, d.name, d.product_id, d.file_type, d.current_version, 
                 u.first_name || ' ' || u.last_name as uploaded_by, 
                 d.created_at
          FROM documents d
          JOIN users u ON d.uploaded_by = u.id
          ORDER BY d.id ASC
        `).all();
        break;

      case 'bom':
        reportData = await db.prepare(`
          SELECT b.bom_number, b.product_id, b.part_number, b.part_name, b.material, 
                 b.quantity, b.unit, b.supplier, b.cost, (b.quantity * b.cost) as total_part_cost
          FROM bill_of_materials b
          ORDER BY b.product_id ASC, b.id ASC
        `).all();
        break;

      case 'ecr':
        reportData = await db.prepare(`
          SELECT e.id, e.title, e.product_id, req.first_name || ' ' || req.last_name as requested_by,
                 e.priority, e.status, e.created_at, rev.first_name || ' ' || rev.last_name as reviewed_by
          FROM engineering_change_requests e
          JOIN users req ON e.requested_by = req.id
          LEFT JOIN users rev ON e.reviewed_by = rev.id
          ORDER BY e.created_at DESC
        `).all();
        break;

      case 'user_activity':
        reportData = await db.prepare(`
          SELECT l.id, u.username, l.action, l.module, l.details, l.ip_address, l.timestamp
          FROM activity_logs l
          LEFT JOIN users u ON l.user_id = u.id
          ORDER BY l.timestamp DESC
          LIMIT 200
        `).all();
        break;

      default:
        return res.status(400).json({ error: 'Invalid report type requested.' });
    }

    res.json({ reportType: type, data: reportData });
  } catch (err) {
    console.error('Get report data error:', err);
    res.status(500).json({ error: 'Failed to generate report data' });
  }
};
