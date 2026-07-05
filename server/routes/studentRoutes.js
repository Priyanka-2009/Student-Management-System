const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middleware/auth');
const upload = require('../middleware/upload');
const {
  getStudents, getStudent, createStudent, updateStudent, deleteStudent,
} = require('../controllers/studentController');

router.use(protect);

router.route('/')
  .get(getStudents)
  .post(authorize('admin'), upload.single('profileImage'), createStudent);

router.route('/:id')
  .get(getStudent)
  .put(authorize('admin'), upload.single('profileImage'), updateStudent)
  .delete(authorize('admin'), deleteStudent);

module.exports = router;
