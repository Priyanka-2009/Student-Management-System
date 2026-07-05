const Course = require('../models/Course');
const asyncHandler = require('../middleware/asyncHandler');
const ErrorResponse = require('../utils/errorResponse');

/**
 * @desc    Get all courses
 * @route   GET /api/courses
 * @access  Private
 */
exports.getCourses = asyncHandler(async (req, res) => {
  const { department, semester, search, page = 1, limit = 10 } = req.query;
  const filter = { isActive: true };
  if (department) filter.department = department;
  if (semester) filter.semester = Number(semester);
  if (search) filter.$or = [
    { courseName: { $regex: search, $options: 'i' } },
    { courseCode: { $regex: search, $options: 'i' } },
  ];

  const total = await Course.countDocuments(filter);
  const courses = await Course.find(filter)
    .populate('faculty', 'firstName lastName email')
    .sort('-createdAt')
    .skip((page - 1) * limit)
    .limit(Number(limit));

  res.status(200).json({
    success: true,
    count: courses.length,
    total,
    totalPages: Math.ceil(total / limit),
    currentPage: Number(page),
    data: courses,
  });
});

/**
 * @desc    Get single course
 * @route   GET /api/courses/:id
 * @access  Private
 */
exports.getCourse = asyncHandler(async (req, res, next) => {
  const course = await Course.findById(req.params.id)
    .populate('faculty', 'firstName lastName email')
    .populate('students', 'firstName lastName studentId');
  if (!course) return next(new ErrorResponse('Course not found', 404));
  res.status(200).json({ success: true, data: course });
});

/**
 * @desc    Create course
 * @route   POST /api/courses
 * @access  Private/Admin
 */
exports.createCourse = asyncHandler(async (req, res) => {
  const course = await Course.create(req.body);
  res.status(201).json({ success: true, data: course });
});

/**
 * @desc    Update course
 * @route   PUT /api/courses/:id
 * @access  Private/Admin
 */
exports.updateCourse = asyncHandler(async (req, res, next) => {
  const course = await Course.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true,
  });
  if (!course) return next(new ErrorResponse('Course not found', 404));
  res.status(200).json({ success: true, data: course });
});

/**
 * @desc    Delete course
 * @route   DELETE /api/courses/:id
 * @access  Private/Admin
 */
exports.deleteCourse = asyncHandler(async (req, res, next) => {
  const course = await Course.findByIdAndUpdate(req.params.id, { isActive: false }, { new: true });
  if (!course) return next(new ErrorResponse('Course not found', 404));
  res.status(200).json({ success: true, message: 'Course deleted successfully' });
});

/**
 * @desc    Assign students to a course
 * @route   PUT /api/courses/:id/assign
 * @access  Private/Admin
 */
exports.assignStudents = asyncHandler(async (req, res, next) => {
  const { studentIds } = req.body;
  const course = await Course.findByIdAndUpdate(
    req.params.id,
    { $addToSet: { students: { $each: studentIds } } },
    { new: true }
  ).populate('students', 'firstName lastName studentId');
  if (!course) return next(new ErrorResponse('Course not found', 404));
  res.status(200).json({ success: true, data: course });
});
