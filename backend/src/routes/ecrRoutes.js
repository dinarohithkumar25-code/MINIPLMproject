const express = require('express');
const router = express.Router();
const ecrController = require('../controllers/ecrController');
const { authenticateToken } = require('../middleware/authMiddleware');
const { requireEngineerOrAdmin, requireManagerOrAdmin } = require('../middleware/rbacMiddleware');

router.get('/', authenticateToken, ecrController.getECRs);
router.get('/:id', authenticateToken, ecrController.getECRById);
router.post('/', authenticateToken, requireEngineerOrAdmin, ecrController.createECR);
router.put('/:id/review', authenticateToken, requireManagerOrAdmin, ecrController.reviewECR);

module.exports = router;
