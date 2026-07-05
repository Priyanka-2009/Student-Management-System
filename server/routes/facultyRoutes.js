const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middleware/auth');
const upload = require('../middleware/upload');
const { getFaculties, getFaculty, createFaculty, updateFaculty, deleteFaculty } = require('../controllers/facultyController');

router.use(protect);

router.route('/')
  .get(getFaculties)
  .post(authorize('admin'), upload.single('profileImage'), createFaculty);

router.route('/:id')
  .get(getFaculty)
  .put(authorize('admin'), upload.single('profileImage'), updateFaculty)
  .delete(authorize('admin'), deleteFaculty);

module.exports = router;
