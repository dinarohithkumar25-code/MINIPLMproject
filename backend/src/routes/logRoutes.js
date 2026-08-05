const express = require('express');
const router = express.Router();
const logController = require('../controllers/logController');
const { authenticateToken } = require('../middleware/authMiddleware');

router.get('/', authenticateToken, logController.getActivityLogs);
router.get('/search', authenticateToken, logController.globalSearch);

module.exports = router;
