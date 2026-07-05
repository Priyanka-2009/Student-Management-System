import React, { useState } from 'react';
import toast from 'react-hot-toast';
import useFetch from '../hooks/useFetch';
import LoadingSpinner from '../components/common/LoadingSpinner';
import api from '../services/api';
import { format } from 'date-fns';

export default function Attendance() {
  const [selectedCourse, setSelectedCourse] = useState('');
  const [selectedDate, setSelectedDate] = useState(format(new Date(), 'yyyy-MM-dd'));
  const [attendanceMap, setAttendanceMap] = useState({});
  const [submitting, setSubmitting] = useState(false);

  const { data: coursesData } = useFetch(() => api.get('/courses', { params: { limit: 100 } }));
  const courses = coursesData?.data?.data || [];

  const { data: courseData, loading: courseLoading } = useFetch(
    () => selectedCourse ? api.get(`/courses/${selectedCourse}`) : Promise.resolve({ data: null }),
    [selectedCourse]
  );
  const students = courseData?.data?.data?.students || [];

  const handleStatusChange = (studentId, status) => {
    setAttendanceMap((prev) => ({ ...prev, [studentId]: status }));
  };

  const markAll = (status) => {
    const newMap = {};
    students.forEach((s) => { newMap[s._id] = status; });
    setAttendanceMap(newMap);
  };

  const handleSubmit = async () => {
    if (!selectedCourse || !selectedDate) return toast.error('Select a course and date');
    if (students.length === 0) return toast.error('No students enrolled in this course');

    const attendanceData = students.map((s) => ({
      studentId: s._id,
      status: attendanceMap[s._id] || 'Absent',
    }));

    setSubmitting(true);
    try {
      await api.post('/attendance/mark', { courseId: selectedCourse, date: selectedDate, attendanceData });
      toast.success('Attendance marked successfully');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to mark attendance');
    } finally { setSubmitting(false); }
  };

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl font-bold text-gray-900 dark:text-white">Attendance</h1>
        <p className="text-sm text-gray-500">Mark daily attendance for students</p>
      </div>

      {/* Filters */}
      <div className="card p-4 flex flex-col sm:flex-row gap-3">
        <select value={selectedCourse} onChange={(e) => setSelectedCourse(e.target.value)} className="input flex-1">
          <option value="">Select Course</option>
          {courses.map((c) => (
            <option key={c._id} value={c._id}>{c.courseCode} – {c.courseName}</option>
          ))}
        </select>
        <input
          type="date"
          value={selectedDate}
          onChange={(e) => setSelectedDate(e.target.value)}
          className="input sm:w-48"
        />
      </div>

      {/* Attendance table */}
      {selectedCourse && (
        <div className="card overflow-hidden">
          <div className="p-4 border-b border-gray-100 dark:border-gray-700 flex items-center justify-between">
            <p className="text-sm font-medium">{students.length} students enrolled</p>
            <div className="flex gap-2">
              <button onClick={() => markAll('Present')} className="btn-secondary text-xs py-1.5 px-3 text-green-600">Mark All Present</button>
              <button onClick={() => markAll('Absent')} className="btn-secondary text-xs py-1.5 px-3 text-red-600">Mark All Absent</button>
            </div>
          </div>

          {courseLoading ? <LoadingSpinner /> : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-gray-50 dark:bg-gray-700/50">
                  <tr>
                    <th className="table-header">#</th>
                    <th className="table-header">Student</th>
                    <th className="table-header">ID</th>
                    <th className="table-header">Present</th>
                    <th className="table-header">Absent</th>
                    <th className="table-header">Late</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100 dark:divide-gray-700">
                  {students.map((s, i) => (
                    <tr key={s._id} className="hover:bg-gray-50 dark:hover:bg-gray-700/30">
                      <td className="table-cell text-gray-400">{i + 1}</td>
                      <td className="table-cell font-medium">{s.firstName} {s.lastName}</td>
                      <td className="table-cell font-mono">{s.studentId}</td>
                      {['Present', 'Absent', 'Late'].map((status) => (
                        <td key={status} className="table-cell">
                          <label className="flex items-center justify-center cursor-pointer">
                            <input
                              type="radio"
                              name={`attendance-${s._id}`}
                              value={status}
                              checked={attendanceMap[s._id] === status}
                              onChange={() => handleStatusChange(s._id, status)}
                              className="sr-only"
                            />
                            <span className={`w-5 h-5 rounded-full border-2 flex items-center justify-center transition-colors ${
                              attendanceMap[s._id] === status
                                ? status === 'Present' ? 'bg-green-500 border-green-500'
                                : status === 'Absent' ? 'bg-red-500 border-red-500'
                                : 'bg-yellow-500 border-yellow-500'
                                : 'border-gray-300 dark:border-gray-600'
                            }`}>
                              {attendanceMap[s._id] === status && (
                                <span className="w-2 h-2 bg-white rounded-full" />
                              )}
                            </span>
                          </label>
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          <div className="p-4 border-t border-gray-100 dark:border-gray-700 flex justify-end">
            <button onClick={handleSubmit} className="btn-primary" disabled={submitting}>
              {submitting ? 'Submitting...' : 'Submit Attendance'}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
