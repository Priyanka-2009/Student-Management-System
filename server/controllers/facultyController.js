const Faculty = require('../models/Faculty');
const asyncHandler = require('../middleware/asyncHandler');
const ErrorResponse = require('../utils/errorResponse');

exports.getFaculties = asyncHandler(async (req, res) => {
  const { department, search, page = 1, limit = 10 } = req.query;
  const filter = { isActive: true };
  if (department) filter.department = department;
  if (search) filter.$or = [
    { firstName: { $regex: search, $options: 'i' } },
    { lastName: { $regex: search, $options: 'i' } },
    { email: { $regex: search, $options: 'i' } },
  ];

  const total = await Faculty.countDocuments(filter);
  const faculties = await Faculty.find(filter)
    .populate('courses', 'courseName courseCode')
    .sort('-createdAt')
    .skip((page - 1) * limit)
    .limit(Number(limit));

  res.status(200).json({ success: true, count: faculties.length, total, data: faculties });
});

exports.getFaculty = asyncHandler(async (req, res, next) => {
  const faculty = await Faculty.findById(req.params.id).populate('courses', 'courseName courseCode');
  if (!faculty) return next(new ErrorResponse('Faculty not found', 404));
  res.status(200).json({ success: true, data: faculty });
});

exports.createFaculty = asyncHandler(async (req, res) => {
  if (!req.body.facultyId) {
    const count = await Faculty.countDocuments();
    req.body.facultyId = `FAC${String(count + 1).padStart(4, '0')}`;
  }
  if (req.file) req.body.profileImage = `/uploads/${req.file.filename}`;
  const faculty = await Faculty.create(req.body);
  res.status(201).json({ success: true, data: faculty });
});

exports.updateFaculty = asyncHandler(async (req, res, next) => {
  if (req.file) req.body.profileImage = `/uploads/${req.file.filename}`;
  const faculty = await Faculty.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
  if (!faculty) return next(new ErrorResponse('Faculty not found', 404));
  res.status(200).json({ success: true, data: faculty });
});

exports.deleteFaculty = asyncHandler(async (req, res, next) => {
  const faculty = await Faculty.findByIdAndUpdate(req.params.id, { isActive: false }, { new: true });
  if (!faculty) return next(new ErrorResponse('Faculty not found', 404));
  res.status(200).json({ success: true, message: 'Faculty deleted successfully' });
});
