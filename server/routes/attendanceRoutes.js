const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middleware/auth');
const { markAttendance, getAttendance, getStudentAttendanceSummary } = require('../controllers/attendanceController');

router.use(protect);

router.get('/', getAttendance);
router.post('/mark', authorize('admin', 'faculty'), markAttendance);
router.get('/summary/:studentId', getStudentAttendanceSummary);

module.exports = router;
