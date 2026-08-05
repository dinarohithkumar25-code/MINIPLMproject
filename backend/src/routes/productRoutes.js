const express = require('express');
const router = express.Router();
const productController = require('../controllers/productController');
const { authenticateToken } = require('../middleware/authMiddleware');
const { requireEngineerOrAdmin } = require('../middleware/rbacMiddleware');

router.get('/', authenticateToken, productController.getProducts);
router.get('/:id', authenticateToken, productController.getProductById);
router.post('/', authenticateToken, requireEngineerOrAdmin, productController.createProduct);
router.put('/:id', authenticateToken, requireEngineerOrAdmin, productController.updateProduct);
router.delete('/:id', authenticateToken, requireEngineerOrAdmin, productController.deleteProduct);

module.exports = router;
