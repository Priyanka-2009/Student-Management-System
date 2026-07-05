const Student = require('../models/Student');
const asyncHandler = require('../middleware/asyncHandler');
const ErrorResponse = require('../utils/errorResponse');
const { buildQuery, paginate } = require('../utils/queryHelper');

/**
 * @desc    Get all students
 * @route   GET /api/students
 * @access  Private
 */
exports.getStudents = asyncHandler(async (req, res) => {
  const { search, department, year, page = 1, limit = 10, sort = '-createdAt' } = req.query;

  const filter = { isActive: true };
  if (department) filter.department = department;
  if (year) filter.year = Number(year);
  if (search) {
    filter.$or = [
      { firstName: { $regex: search, $options: 'i' } },
      { lastName: { $regex: search, $options: 'i' } },
      { email: { $regex: search, $options: 'i' } },
      { studentId: { $regex: search, $options: 'i' } },
    ];
  }

  const total = await Student.countDocuments(filter);
  const students = await Student.find(filter)
    .sort(sort)
    .skip((page - 1) * limit)
    .limit(Number(limit));

  res.status(200).json({
    success: true,
    count: students.length,
    total,
    totalPages: Math.ceil(total / limit),
    currentPage: Number(page),
    data: students,
  });
});

/**
 * @desc    Get single student
 * @route   GET /api/students/:id
 * @access  Private
 */
exports.getStudent = asyncHandler(async (req, res, next) => {
  const student = await Student.findById(req.params.id).populate('user', 'name email');
  if (!student) return next(new ErrorResponse('Student not found', 404));
  res.status(200).json({ success: true, data: student });
});

/**
 * @desc    Create student
 * @route   POST /api/students
 * @access  Private/Admin
 */
exports.createStudent = asyncHandler(async (req, res, next) => {
  // Auto-generate student ID if not provided
  if (!req.body.studentId) {
    const count = await Student.countDocuments();
    req.body.studentId = `STU${String(count + 1).padStart(4, '0')}`;
  }

  // Handle uploaded profile image
  if (req.file) {
    req.body.profileImage = `/uploads/${req.file.filename}`;
  }

  const student = await Student.create(req.body);
  res.status(201).json({ success: true, data: student });
});

/**
 * @desc    Update student
 * @route   PUT /api/students/:id
 * @access  Private/Admin
 */
exports.updateStudent = asyncHandler(async (req, res, next) => {
  if (req.file) {
    req.body.profileImage = `/uploads/${req.file.filename}`;
  }

  const student = await Student.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true,
  });
  if (!student) return next(new ErrorResponse('Student not found', 404));
  res.status(200).json({ success: true, data: student });
});

/**
 * @desc    Delete student (soft delete)
 * @route   DELETE /api/students/:id
 * @access  Private/Admin
 */
exports.deleteStudent = asyncHandler(async (req, res, next) => {
  const student = await Student.findByIdAndUpdate(
    req.params.id,
    { isActive: false },
    { new: true }
  );
  if (!student) return next(new ErrorResponse('Student not found', 404));
  res.status(200).json({ success: true, message: 'Student deleted successfully' });
});
