const db = require('../config/database');
const { logActivity, createNotification } = require('../utils/logger');

exports.getECRs = async (req, res) => {
  const { product_id, status, priority, limit = 100, offset = 0 } = req.query;

  try {
    let sql = `
      SELECT e.*, 
             p.name as product_name,
             p.category as product_category,
             req.first_name || ' ' || req.last_name as requester_name,
             assign.first_name || ' ' || assign.last_name as assignee_name,
             rev.first_name || ' ' || rev.last_name as reviewer_name
      FROM engineering_change_requests e
      JOIN products p ON e.product_id = p.id
      JOIN users req ON e.requested_by = req.id
      LEFT JOIN users assign ON e.assigned_to = assign.id
      LEFT JOIN users rev ON e.reviewed_by = rev.id
      WHERE 1=1
    `;

    const params = [];

    if (product_id) {
      sql += ` AND e.product_id = ?`;
      params.push(product_id);
    }

    if (status) {
      sql += ` AND e.status = ?`;
      params.push(status);
    }

    if (priority) {
      sql += ` AND e.priority = ?`;
      params.push(priority);
    }

    sql += ` ORDER BY e.created_at DESC LIMIT ? OFFSET ?`;
    params.push(parseInt(limit), parseInt(offset));

    const ecrs = await db.prepare(sql).all(...params);
    const countRow = await db.prepare('SELECT COUNT(*) as total FROM engineering_change_requests').get();
    const total = countRow ? countRow.total : 0;

    res.json({ ecrs, total });
  } catch (err) {
    console.error('Get ECRs error:', err);
    res.status(500).json({ error: 'Failed to fetch Engineering Change Requests' });
  }
};

exports.getECRById = async (req, res) => {
  const { id } = req.params;

  try {
    const ecr = await db.prepare(`
      SELECT e.*, 
             p.name as product_name, p.category as product_category,
             req.first_name || ' ' || req.last_name as requester_name, req.email as requester_email,
             assign.first_name || ' ' || assign.last_name as assignee_name,
             rev.first_name || ' ' || rev.last_name as reviewer_name
      FROM engineering_change_requests e
      JOIN products p ON e.product_id = p.id
      JOIN users req ON e.requested_by = req.id
      LEFT JOIN users assign ON e.assigned_to = assign.id
      LEFT JOIN users rev ON e.reviewed_by = rev.id
      WHERE e.id = ?
    `).get(id);

    if (!ecr) {
      return res.status(404).json({ error: 'Engineering Change Request not found' });
    }

    const attachments = await db.prepare(`
      SELECT a.*, d.name as document_name, d.file_type, d.current_version, d.file_path
      FROM ecr_attachments a
      JOIN documents d ON a.document_id = d.id
      WHERE a.ecr_id = ?
    `).all(id);

    res.json({ ecr, attachments });
  } catch (err) {
    console.error('Get ECR by ID error:', err);
    res.status(500).json({ error: 'Failed to fetch ECR details' });
  }
};

exports.createECR = async (req, res) => {
  const { title, product_id, reason, priority, assigned_to, document_id } = req.body;

  if (!title || !product_id || !reason) {
    return res.status(400).json({ error: 'Title, Product ID, and Change Reason are required' });
  }

  try {
    const product = await db.prepare('SELECT id FROM products WHERE id = ?').get(product_id);
    if (!product) {
      return res.status(404).json({ error: 'Associated Product not found' });
    }

    const lastEcr = await db.prepare('SELECT id FROM engineering_change_requests ORDER BY rowid DESC LIMIT 1').get();
    let nextNum = 1;
    if (lastEcr && lastEcr.id.startsWith('ECR-')) {
      const currentNum = parseInt(lastEcr.id.replace('ECR-', ''), 10);
      if (!isNaN(currentNum)) nextNum = currentNum + 1;
    }
    const ecrId = `ECR-${String(nextNum).padStart(4, '0')}`;

    await db.prepare(`
      INSERT INTO engineering_change_requests (id, title, product_id, requested_by, assigned_to, reason, priority, status)
      VALUES (?, ?, ?, ?, ?, ?, ?, 'Pending')
    `).run(
      ecrId,
      title,
      product_id,
      req.user.id,
      assigned_to || null,
      reason,
      priority || 'Medium'
    );

    if (document_id) {
      await db.prepare('INSERT INTO ecr_attachments (ecr_id, document_id) VALUES (?, ?)').run(ecrId, document_id);
    }

    await logActivity(req.user.id, 'Engineering Change Submitted', 'ECR', `Submitted ECR ${ecrId}: ${title}`, req);
    await createNotification(req.user.id, 'ECR Submitted', `ECR ${ecrId} (${title}) was submitted successfully.`, 'info');

    if (assigned_to) {
      await createNotification(assigned_to, 'New ECR Pending Review', `You have been assigned to review ECR ${ecrId}.`, 'warning');
    }

    const newEcr = await db.prepare('SELECT * FROM engineering_change_requests WHERE id = ?').get(ecrId);
    res.status(201).json({ message: 'Engineering Change Request submitted successfully', ecr: newEcr });
  } catch (err) {
    console.error('Create ECR error:', err);
    res.status(500).json({ error: 'Failed to submit Engineering Change Request' });
  }
};

exports.reviewECR = async (req, res) => {
  const { id } = req.params;
  const { status, comments } = req.body;

  if (!status || !['Approved', 'Rejected', 'Under Review', 'Closed'].includes(status)) {
    return res.status(400).json({ error: 'Valid status (Approved, Rejected, Under Review, Closed) is required' });
  }

  try {
    const ecr = await db.prepare('SELECT * FROM engineering_change_requests WHERE id = ?').get(id);
    if (!ecr) {
      return res.status(404).json({ error: 'Engineering Change Request not found' });
    }

    await db.prepare(`
      UPDATE engineering_change_requests
      SET status = ?, comments = ?, reviewed_by = ?, reviewed_at = CURRENT_TIMESTAMP, updated_at = CURRENT_TIMESTAMP
      WHERE id = ?
    `).run(status, comments || ecr.comments, req.user.id, id);

    const actionText = status === 'Approved' ? 'Engineering Change Approved' : 
                       status === 'Rejected' ? 'Engineering Change Rejected' : 'ECR Status Updated';

    await logActivity(req.user.id, actionText, 'ECR', `ECR ${id} set to ${status} by ${req.user.username}`, req);
    
    await createNotification(
      ecr.requested_by, 
      `ECR ${id} ${status}`, 
      `Your ECR ${id} (${ecr.title}) has been updated to ${status}.`,
      status === 'Approved' ? 'success' : status === 'Rejected' ? 'error' : 'info'
    );

    const updatedEcr = await db.prepare('SELECT * FROM engineering_change_requests WHERE id = ?').get(id);
    res.json({ message: `ECR ${id} review completed (${status})`, ecr: updatedEcr });
  } catch (err) {
    console.error('Review ECR error:', err);
    res.status(500).json({ error: 'Failed to process ECR review' });
  }
};
