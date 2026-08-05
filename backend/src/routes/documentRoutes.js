const express = require('express');
const router = express.Router();
const documentController = require('../controllers/documentController');
const { authenticateToken } = require('../middleware/authMiddleware');
const { requireEngineerOrAdmin } = require('../middleware/rbacMiddleware');
const upload = require('../middleware/uploadMiddleware');

router.get('/', authenticateToken, documentController.getDocuments);
router.get('/:id', authenticateToken, documentController.getDocumentById);
router.get('/:id/download', authenticateToken, documentController.downloadDocument);
router.post('/upload', authenticateToken, requireEngineerOrAdmin, upload.single('file'), documentController.uploadDocument);
router.post('/:id/version', authenticateToken, requireEngineerOrAdmin, upload.single('file'), documentController.replaceDocumentVersion);
router.post('/:id/restore/:versionId', authenticateToken, requireEngineerOrAdmin, documentController.restoreVersion);
router.delete('/:id', authenticateToken, requireEngineerOrAdmin, documentController.deleteDocument);

module.exports = router;
