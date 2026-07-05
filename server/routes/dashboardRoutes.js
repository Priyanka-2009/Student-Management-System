const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middleware/auth');
const { getDashboardStats } = require('../controllers/dashboardController');

router.use(protect);
router.get('/stats', authorize('admin'), getDashboardStats);

module.exports = router;
