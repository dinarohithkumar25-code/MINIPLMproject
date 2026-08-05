const db = require('../config/database');
const path = require('path');
const fs = require('fs');
const { logActivity, createNotification } = require('../utils/logger');

exports.getDocuments = async (req, res) => {
  const { product_id, search, file_type, limit = 100, offset = 0 } = req.query;

  try {
    let sql = `
      SELECT d.*, 
             p.name as product_name, 
             u.first_name || ' ' || u.last_name as uploader_name,
             (SELECT COUNT(*) FROM document_versions WHERE document_id = d.id) as version_count
      FROM documents d
      JOIN products p ON d.product_id = p.id
      JOIN users u ON d.uploaded_by = u.id
      WHERE 1=1
    `;

    const params = [];

    if (product_id) {
      sql += ` AND d.product_id = ?`;
      params.push(product_id);
    }

    if (file_type) {
      sql += ` AND d.file_type = ?`;
      params.push(file_type.toUpperCase());
    }

    if (search) {
      sql += ` AND (d.id LIKE ? OR d.name LIKE ? OR d.description LIKE ? OR p.name LIKE ?)`;
      const term = `%${search}%`;
      params.push(term, term, term, term);
    }

    sql += ` ORDER BY d.created_at DESC LIMIT ? OFFSET ?`;
    params.push(parseInt(limit), parseInt(offset));

    const documents = await db.prepare(sql).all(...params);
    const countRow = await db.prepare('SELECT COUNT(*) as total FROM documents').get();
    const total = countRow ? countRow.total : 0;

    res.json({ documents, total });
  } catch (err) {
    console.error('Get documents error:', err);
    res.status(500).json({ error: 'Failed to fetch documents' });
  }
};

exports.getDocumentById = async (req, res) => {
  const { id } = req.params;

  try {
    const document = await db.prepare(`
      SELECT d.*, p.name as product_name, p.category as product_category, u.first_name || ' ' || u.last_name as uploader_name
      FROM documents d
      JOIN products p ON d.product_id = p.id
      JOIN users u ON d.uploaded_by = u.id
      WHERE d.id = ?
    `).get(id);

    if (!document) {
      return res.status(404).json({ error: 'Document not found' });
    }

    const versions = await db.prepare(`
      SELECT v.*, u.first_name || ' ' || u.last_name as uploader_name
      FROM document_versions v
      JOIN users u ON v.uploaded_by = u.id
      WHERE v.document_id = ?
      ORDER BY v.id DESC
    `).all(id);

    res.json({ document, versions });
  } catch (err) {
    console.error('Get document by ID error:', err);
    res.status(500).json({ error: 'Failed to fetch document details' });
  }
};

exports.uploadDocument = async (req, res) => {
  const { product_id, name, description } = req.body;
  const file = req.file;

  if (!product_id || !name || !file) {
    return res.status(400).json({ error: 'Product ID, Document Name, and File attachment are required' });
  }

  try {
    const product = await db.prepare('SELECT id FROM products WHERE id = ?').get(product_id);
    if (!product) {
      return res.status(404).json({ error: 'Associated Product not found' });
    }

    const lastDoc = await db.prepare('SELECT id FROM documents ORDER BY rowid DESC LIMIT 1').get();
    let nextNum = 1;
    if (lastDoc && lastDoc.id.startsWith('DOC-')) {
      const currentNum = parseInt(lastDoc.id.replace('DOC-', ''), 10);
      if (!isNaN(currentNum)) nextNum = currentNum + 1;
    }
    const docId = `DOC-${String(nextNum).padStart(4, '0')}`;

    const ext = path.extname(file.originalname).toUpperCase().replace('.', '');
    const relativeFilePath = `/uploads/${file.filename}`;
    const initialVersion = '1.0';

    await db.prepare(`
      INSERT INTO documents (id, product_id, name, description, file_type, file_path, uploaded_by, current_version)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `).run(docId, product_id, name, description || '', ext, relativeFilePath, req.user.id, initialVersion);

    await db.prepare(`
      INSERT INTO document_versions (document_id, version_number, file_path, uploaded_by, change_description, file_size)
      VALUES (?, ?, ?, ?, ?, ?)
    `).run(docId, initialVersion, relativeFilePath, req.user.id, 'Initial document upload', file.size);

    await logActivity(req.user.id, 'Document Uploaded', 'Documents', `Uploaded ${docId} V1.0 (${name}) for Product ${product_id}`, req);
    await createNotification(req.user.id, 'Document Uploaded', `Document ${docId} V1.0 (${name}) uploaded successfully.`, 'success');

    const newDoc = await db.prepare('SELECT * FROM documents WHERE id = ?').get(docId);
    res.status(201).json({ message: 'Document uploaded successfully', document: newDoc });
  } catch (err) {
    console.error('Upload document error:', err);
    res.status(500).json({ error: 'Failed to upload document' });
  }
};

exports.replaceDocumentVersion = async (req, res) => {
  const { id } = req.params;
  const { change_description } = req.body;
  const file = req.file;

  if (!file) {
    return res.status(400).json({ error: 'New replacement file attachment is required' });
  }

  try {
    const document = await db.prepare('SELECT * FROM documents WHERE id = ?').get(id);
    if (!document) {
      return res.status(404).json({ error: 'Document not found' });
    }

    const currentVersionNum = parseFloat(document.current_version) || 1.0;
    const newVersionNum = `${(currentVersionNum + 1.0).toFixed(1)}`;
    const relativeFilePath = `/uploads/${file.filename}`;

    await db.prepare(`
      UPDATE documents
      SET current_version = ?, file_path = ?, updated_at = CURRENT_TIMESTAMP
      WHERE id = ?
    `).run(newVersionNum, relativeFilePath, id);

    await db.prepare(`
      INSERT INTO document_versions (document_id, version_number, file_path, uploaded_by, change_description, file_size)
      VALUES (?, ?, ?, ?, ?, ?)
    `).run(id, newVersionNum, relativeFilePath, req.user.id, change_description || `Updated to Version ${newVersionNum}`, file.size);

    await logActivity(req.user.id, 'Version Updated', 'Documents', `Updated ${id} to Version ${newVersionNum}`, req);
    await createNotification(req.user.id, 'Document Version Updated', `Document ${id} updated to Version ${newVersionNum}.`, 'info');

    const updatedDoc = await db.prepare('SELECT * FROM documents WHERE id = ?').get(id);
    res.json({ message: `Document updated to Version ${newVersionNum}`, document: updatedDoc });
  } catch (err) {
    console.error('Replace document version error:', err);
    res.status(500).json({ error: 'Failed to update document version' });
  }
};

exports.restoreVersion = async (req, res) => {
  const { id, versionId } = req.params;

  try {
    const targetVersion = await db.prepare('SELECT * FROM document_versions WHERE id = ? AND document_id = ?').get(versionId, id);
    if (!targetVersion) {
      return res.status(404).json({ error: 'Target version record not found' });
    }

    const currentDoc = await db.prepare('SELECT current_version FROM documents WHERE id = ?').get(id);
    const newVersionNum = `${(parseFloat(currentDoc.current_version) + 1.0).toFixed(1)}`;

    await db.prepare(`
      UPDATE documents
      SET current_version = ?, file_path = ?, updated_at = CURRENT_TIMESTAMP
      WHERE id = ?
    `).run(newVersionNum, targetVersion.file_path, id);

    await db.prepare(`
      INSERT INTO document_versions (document_id, version_number, file_path, uploaded_by, change_description, file_size)
      VALUES (?, ?, ?, ?, ?, ?)
    `).run(id, newVersionNum, targetVersion.file_path, req.user.id, `Restored content from Version ${targetVersion.version_number}`, targetVersion.file_size);

    await logActivity(req.user.id, 'Version Restored', 'Documents', `Restored ${id} content from V${targetVersion.version_number} to V${newVersionNum}`, req);

    res.json({ message: `Restored Version ${targetVersion.version_number} as new Version ${newVersionNum}` });
  } catch (err) {
    console.error('Restore version error:', err);
    res.status(500).json({ error: 'Failed to restore document version' });
  }
};

exports.deleteDocument = async (req, res) => {
  const { id } = req.params;

  try {
    const doc = await db.prepare('SELECT * FROM documents WHERE id = ?').get(id);
    if (!doc) {
      return res.status(404).json({ error: 'Document not found' });
    }

    await db.prepare('DELETE FROM documents WHERE id = ?').run(id);

    await logActivity(req.user.id, 'Document Deleted', 'Documents', `Deleted Document ${id}: ${doc.name}`, req);

    res.json({ message: `Document ${id} deleted successfully` });
  } catch (err) {
    console.error('Delete document error:', err);
    res.status(500).json({ error: 'Failed to delete document' });
  }
};

exports.downloadDocument = async (req, res) => {
  const { id } = req.params;
  const { version_id } = req.query;

  try {
    let filePath;
    let fileName;

    if (version_id) {
      const v = await db.prepare('SELECT * FROM document_versions WHERE id = ? AND document_id = ?').get(version_id, id);
      if (!v) return res.status(404).json({ error: 'Version file not found' });
      filePath = v.file_path;
      fileName = `${id}_v${v.version_number}`;
    } else {
      const doc = await db.prepare('SELECT * FROM documents WHERE id = ?').get(id);
      if (!doc) return res.status(404).json({ error: 'Document not found' });
      filePath = doc.file_path;
      fileName = `${doc.name}_v${doc.current_version}`;
    }

    await logActivity(req.user?.id, 'Document Downloaded', 'Documents', `Downloaded document ${id}`, req);

    const absolutePath = path.join(__dirname, '../../', filePath);
    if (fs.existsSync(absolutePath)) {
      return res.download(absolutePath);
    } else {
      res.setHeader('Content-Type', 'text/plain');
      res.setHeader('Content-Disposition', `attachment; filename="${fileName}.txt"`);
      return res.send(`[MiniPLM Engineering File Vault]\nDocument ID: ${id}\nName: ${fileName}\nTimestamp: ${new Date().toISOString()}`);
    }
  } catch (err) {
    console.error('Download document error:', err);
    res.status(500).json({ error: 'Failed to download document' });
  }
};
