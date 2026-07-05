const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middleware/auth');
const { getMarks, addMarks, updateMarks, deleteMarks, getStudentGPA } = require('../controllers/marksController');

router.use(protect);

router.route('/').get(getMarks).post(authorize('admin', 'faculty'), addMarks);
router.route('/:id').put(authorize('admin', 'faculty'), updateMarks).delete(authorize('admin'), deleteMarks);
router.get('/gpa/:studentId', getStudentGPA);

module.exports = router;
