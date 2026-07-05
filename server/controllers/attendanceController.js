const Attendance = require('../models/Attendance');
const Student = require('../models/Student');
const asyncHandler = require('../middleware/asyncHandler');
const ErrorResponse = require('../utils/errorResponse');

/**
 * @desc    Mark attendance for multiple students
 * @route   POST /api/attendance/mark
 * @access  Private/Admin/Faculty
 */
exports.markAttendance = asyncHandler(async (req, res, next) => {
  const { courseId, date, attendanceData } = req.body;
  // attendanceData: [{ studentId, status, remarks }]

  const operations = attendanceData.map((item) => ({
    updateOne: {
      filter: { student: item.studentId, course: courseId, date: new Date(date) },
      update: {
        $set: {
          status: item.status,
          remarks: item.remarks || '',
          markedBy: req.user.id,
        },
      },
      upsert: true,
    },
  }));

  await Attendance.bulkWrite(operations);
  res.status(200).json({ success: true, message: 'Attendance marked successfully' });
});

/**
 * @desc    Get attendance by course and date
 * @route   GET /api/attendance
 * @access  Private
 */
exports.getAttendance = asyncHandler(async (req, res) => {
  const { courseId, date, studentId, startDate, endDate } = req.query;
  const filter = {};
  if (courseId) filter.course = courseId;
  if (studentId) filter.student = studentId;
  if (date) filter.date = new Date(date);
  if (startDate && endDate) filter.date = { $gte: new Date(startDate), $lte: new Date(endDate) };

  const attendance = await Attendance.find(filter)
    .populate('student', 'firstName lastName studentId')
    .populate('course', 'courseName courseCode')
    .sort('-date');

  res.status(200).json({ success: true, count: attendance.length, data: attendance });
});

/**
 * @desc    Get student attendance summary
 * @route   GET /api/attendance/summary/:studentId
 * @access  Private
 */
exports.getStudentAttendanceSummary = asyncHandler(async (req, res) => {
  const summary = await Attendance.aggregate([
    { $match: { student: require('mongoose').Types.ObjectId(req.params.studentId) } },
    {
      $group: {
        _id: '$course',
        total: { $sum: 1 },
        present: { $sum: { $cond: [{ $eq: ['$status', 'Present'] }, 1, 0] } },
        absent: { $sum: { $cond: [{ $eq: ['$status', 'Absent'] }, 1, 0] } },
        late: { $sum: { $cond: [{ $eq: ['$status', 'Late'] }, 1, 0] } },
      },
    },
    {
      $lookup: { from: 'courses', localField: '_id', foreignField: '_id', as: 'course' },
    },
    { $unwind: '$course' },
    {
      $project: {
        courseName: '$course.courseName',
        courseCode: '$course.courseCode',
        total: 1,
        present: 1,
        absent: 1,
        late: 1,
        percentage: { $multiply: [{ $divide: ['$present', '$total'] }, 100] },
      },
    },
  ]);

  res.status(200).json({ success: true, data: summary });
});
