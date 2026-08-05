const db = require('../config/database');

exports.getDashboardMetrics = async (req, res) => {
  try {
    const totalProductsRow = await db.prepare('SELECT COUNT(*) as count FROM products').get();
    const activeProductsRow = await db.prepare("SELECT COUNT(*) as count FROM products WHERE status = 'Approved'").get();
    const totalDocumentsRow = await db.prepare('SELECT COUNT(*) as count FROM documents').get();
    const totalBOMsRow = await db.prepare('SELECT COUNT(DISTINCT bom_number) as count FROM bill_of_materials').get();
    const pendingECRsRow = await db.prepare("SELECT COUNT(*) as count FROM engineering_change_requests WHERE status IN ('Pending', 'Under Review')").get();
    const approvedECRsRow = await db.prepare("SELECT COUNT(*) as count FROM engineering_change_requests WHERE status = 'Approved'").get();

    const recentDocuments = await db.prepare(`
      SELECT d.*, p.name as product_name, u.first_name || ' ' || u.last_name as uploader_name
      FROM documents d
      JOIN products p ON d.product_id = p.id
      JOIN users u ON d.uploaded_by = u.id
      ORDER BY d.created_at DESC
      LIMIT 5
    `).all();

    const recentProducts = await db.prepare(`
      SELECT p.*, u.first_name || ' ' || u.last_name as owner_name
      FROM products p
      JOIN users u ON p.owner_id = u.id
      ORDER BY p.updated_at DESC
      LIMIT 5
    `).all();

    const recentActivity = await db.prepare(`
      SELECT l.*, u.first_name || ' ' || u.last_name as user_name
      FROM activity_logs l
      LEFT JOIN users u ON l.user_id = u.id
      ORDER BY l.timestamp DESC
      LIMIT 8
    `).all();

    const productsByCategory = await db.prepare(`
      SELECT category, COUNT(*) as count
      FROM products
      GROUP BY category
      ORDER BY count DESC
    `).all();

    const productsByStatus = await db.prepare(`
      SELECT status, COUNT(*) as count
      FROM products
      GROUP BY status
    `).all();

    const ecrByStatus = await db.prepare(`
      SELECT status, COUNT(*) as count
      FROM engineering_change_requests
      GROUP BY status
    `).all();

    res.json({
      kpis: {
        totalProducts: totalProductsRow ? totalProductsRow.count : 0,
        activeProducts: activeProductsRow ? activeProductsRow.count : 0,
        totalDocuments: totalDocumentsRow ? totalDocumentsRow.count : 0,
        totalBOMs: totalBOMsRow ? totalBOMsRow.count : 0,
        pendingECRs: pendingECRsRow ? pendingECRsRow.count : 0,
        approvedECRs: approvedECRsRow ? approvedECRsRow.count : 0
      },
      recentDocuments,
      recentProducts,
      recentActivity,
      charts: {
        productsByCategory,
        productsByStatus,
        ecrByStatus
      }
    });
  } catch (err) {
    console.error('Dashboard metrics error:', err);
    res.status(500).json({ error: 'Failed to load dashboard metrics' });
  }
};
