const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middleware/auth');
const { getCourses, getCourse, createCourse, updateCourse, deleteCourse, assignStudents } = require('../controllers/courseController');

router.use(protect);

router.route('/')
  .get(getCourses)
  .post(authorize('admin'), createCourse);

router.route('/:id')
  .get(getCourse)
  .put(authorize('admin'), updateCourse)
  .delete(authorize('admin'), deleteCourse);

router.put('/:id/assign', authorize('admin'), assignStudents);

module.exports = router;
