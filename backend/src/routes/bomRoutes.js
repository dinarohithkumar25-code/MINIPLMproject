const express = require('express');
const router = express.Router();
const bomController = require('../controllers/bomController');
const { authenticateToken } = require('../middleware/authMiddleware');
const { requireEngineerOrAdmin } = require('../middleware/rbacMiddleware');

router.get('/', authenticateToken, bomController.getBOM);
router.post('/', authenticateToken, requireEngineerOrAdmin, bomController.createBOMItem);
router.put('/:id', authenticateToken, requireEngineerOrAdmin, bomController.updateBOMItem);
router.delete('/:id', authenticateToken, requireEngineerOrAdmin, bomController.deleteBOMItem);

module.exports = router;
