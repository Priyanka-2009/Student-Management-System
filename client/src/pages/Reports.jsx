import React, { useState } from 'react';
import { DocumentArrowDownIcon } from '@heroicons/react/24/outline';
import useFetch from '../hooks/useFetch';
import api from '../services/api';

export default function Reports() {
  const [reportType, setReportType] = useState('students');

  const { data: studentsData } = useFetch(() => api.get('/students', { params: { limit: 500 } }));
  const { data: attendanceData } = useFetch(() => api.get('/attendance'));
  const { data: marksData } = useFetch(() => api.get('/marks'));

  const exportCSV = (rows, filename) => {
    if (!rows.length) return;
    const headers = Object.keys(rows[0]).join(',');
    const csvRows = rows.map((r) => Object.values(r).map((v) => `"${v ?? ''}"`).join(','));
    const csv = [headers, ...csvRows].join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = filename; a.click();
    URL.revokeObjectURL(url);
  };

  const exportStudentReport = () => {
    const rows = (studentsData?.data?.data || []).map((s) => ({
      'Student ID': s.studentId,
      'First Name': s.firstName,
      'Last Name': s.lastName,
      'Email': s.email,
      'Department': s.department,
      'Year': s.year,
      'Gender': s.gender,
      'Status': s.isActive ? 'Active' : 'Inactive',
    }));
    exportCSV(rows, 'student_report.csv');
  };

  const exportAttendanceReport = () => {
    const rows = (attendanceData?.data?.data || []).map((a) => ({
      'Student': `${a.student?.firstName} ${a.student?.lastName}`,
      'Student ID': a.student?.studentId,
      'Course': a.course?.courseCode,
      'Date': new Date(a.date).toLocaleDateString(),
      'Status': a.status,
    }));
    exportCSV(rows, 'attendance_report.csv');
  };

  const exportMarksReport = () => {
    const rows = (marksData?.data?.data || []).map((m) => ({
      'Student': `${m.student?.firstName} ${m.student?.lastName}`,
      'Course': m.course?.courseCode,
      'Exam Type': m.examType,
      'Marks': `${m.marksObtained}/${m.totalMarks}`,
      'Grade': m.grade,
      'Grade Point': m.gradePoint,
    }));
    exportCSV(rows, 'marks_report.csv');
  };

  const reports = [
    {
      id: 'students',
      title: 'Student Report',
      description: 'Complete list of all students with their details',
      count: studentsData?.data?.total,
      onExport: exportStudentReport,
    },
    {
      id: 'attendance',
      title: 'Attendance Report',
      description: 'Attendance records for all students across courses',
      count: attendanceData?.data?.count,
      onExport: exportAttendanceReport,
    },
    {
      id: 'marks',
      title: 'Marks Report',
      description: 'Subject-wise marks and grade details',
      count: marksData?.data?.count,
      onExport: exportMarksReport,
    },
  ];

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl font-bold text-gray-900 dark:text-white">Reports</h1>
        <p className="text-sm text-gray-500">Generate and export reports</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {reports.map((r) => (
          <div key={r.id} className="card p-5 space-y-3">
            <div>
              <h3 className="font-semibold text-gray-900 dark:text-white">{r.title}</h3>
              <p className="text-sm text-gray-500 mt-0.5">{r.description}</p>
            </div>
            {r.count !== undefined && (
              <p className="text-2xl font-bold text-primary-600">{r.count}</p>
            )}
            <button onClick={r.onExport} className="btn-primary w-full gap-2">
              <DocumentArrowDownIcon className="w-4 h-4" /> Export CSV
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
