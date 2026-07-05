const Student = require('../models/Student');
const Faculty = require('../models/Faculty');
const Course = require('../models/Course');
const Attendance = require('../models/Attendance');
const Marks = require('../models/Marks');
const asyncHandler = require('../middleware/asyncHandler');

/**
 * @desc    Get dashboard statistics
 * @route   GET /api/dashboard/stats
 * @access  Private/Admin
 */
exports.getDashboardStats = asyncHandler(async (req, res) => {
  const [totalStudents, totalFaculty, totalCourses, attendanceData] = await Promise.all([
    Student.countDocuments({ isActive: true }),
    Faculty.countDocuments({ isActive: true }),
    Course.countDocuments({ isActive: true }),
    Attendance.aggregate([
      {
        $group: {
          _id: null,
          total: { $sum: 1 },
          present: { $sum: { $cond: [{ $eq: ['$status', 'Present'] }, 1, 0] } },
        },
      },
    ]),
  ]);

  const attendancePercentage =
    attendanceData.length > 0
      ? ((attendanceData[0].present / attendanceData[0].total) * 100).toFixed(1)
      : 0;

  // Department-wise student distribution
  const departmentStats = await Student.aggregate([
    { $match: { isActive: true } },
    { $group: { _id: '$department', count: { $sum: 1 } } },
    { $sort: { count: -1 } },
  ]);

  // Year-wise student distribution
  const yearStats = await Student.aggregate([
    { $match: { isActive: true } },
    { $group: { _id: '$year', count: { $sum: 1 } } },
    { $sort: { _id: 1 } },
  ]);

  // Monthly enrollment trend (last 6 months)
  const sixMonthsAgo = new Date();
  sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);
  const enrollmentTrend = await Student.aggregate([
    { $match: { createdAt: { $gte: sixMonthsAgo }, isActive: true } },
    {
      $group: {
        _id: { month: { $month: '$createdAt' }, year: { $year: '$createdAt' } },
        count: { $sum: 1 },
      },
    },
    { $sort: { '_id.year': 1, '_id.month': 1 } },
  ]);

  res.status(200).json({
    success: true,
    data: {
      totalStudents,
      totalFaculty,
      totalCourses,
      attendancePercentage: Number(attendancePercentage),
      departmentStats,
      yearStats,
      enrollmentTrend,
    },
  });
});
