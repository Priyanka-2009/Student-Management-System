const Marks = require('../models/Marks');
const asyncHandler = require('../middleware/asyncHandler');
const ErrorResponse = require('../utils/errorResponse');
const mongoose = require('mongoose');

exports.getMarks = asyncHandler(async (req, res) => {
  const { studentId, courseId, examType, semester } = req.query;
  const filter = {};
  if (studentId) filter.student = studentId;
  if (courseId) filter.course = courseId;
  if (examType) filter.examType = examType;
  if (semester) filter.semester = Number(semester);

  const marks = await Marks.find(filter)
    .populate('student', 'firstName lastName studentId')
    .populate('course', 'courseName courseCode')
    .sort('-createdAt');

  res.status(200).json({ success: true, count: marks.length, data: marks });
});

exports.addMarks = asyncHandler(async (req, res) => {
  req.body.markedBy = req.user.id;
  const marks = await Marks.create(req.body);
  res.status(201).json({ success: true, data: marks });
});

exports.updateMarks = asyncHandler(async (req, res, next) => {
  const marks = await Marks.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
  if (!marks) return next(new ErrorResponse('Marks record not found', 404));
  res.status(200).json({ success: true, data: marks });
});

exports.deleteMarks = asyncHandler(async (req, res, next) => {
  const marks = await Marks.findByIdAndDelete(req.params.id);
  if (!marks) return next(new ErrorResponse('Marks record not found', 404));
  res.status(200).json({ success: true, message: 'Marks deleted successfully' });
});

/**
 * @desc    Get GPA for a student
 * @route   GET /api/marks/gpa/:studentId
 * @access  Private
 */
exports.getStudentGPA = asyncHandler(async (req, res) => {
  const gpa = await Marks.aggregate([
    { $match: { student: mongoose.Types.ObjectId(req.params.studentId), examType: 'Final' } },
    {
      $group: {
        _id: '$student',
        avgGradePoint: { $avg: '$gradePoint' },
        totalCourses: { $sum: 1 },
      },
    },
    { $project: { gpa: { $round: ['$avgGradePoint', 2] }, totalCourses: 1 } },
  ]);
  res.status(200).json({ success: true, data: gpa[0] || { gpa: 0, totalCourses: 0 } });
});
