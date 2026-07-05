import React from 'react';
import {
  UserGroupIcon, AcademicCapIcon, BookOpenIcon, ChartBarIcon,
} from '@heroicons/react/24/outline';
import { Bar, Doughnut } from 'react-chartjs-2';
import {
  Chart as ChartJS, CategoryScale, LinearScale, BarElement,
  ArcElement, Tooltip, Legend, Title,
} from 'chart.js';
import StatCard from '../components/common/StatCard';
import LoadingSpinner from '../components/common/LoadingSpinner';
import useFetch from '../hooks/useFetch';
import api from '../services/api';

ChartJS.register(CategoryScale, LinearScale, BarElement, ArcElement, Tooltip, Legend, Title);

export default function Dashboard() {
  const { data, loading } = useFetch(() => api.get('/dashboard/stats'));

  if (loading) return <LoadingSpinner />;

  const stats = data?.data || {};

  // Department bar chart
  const deptChart = {
    labels: stats.departmentStats?.map((d) => d._id) || [],
    datasets: [{
      label: 'Students',
      data: stats.departmentStats?.map((d) => d.count) || [],
      backgroundColor: 'rgba(59,130,246,0.7)',
      borderRadius: 6,
    }],
  };

  // Year doughnut chart
  const yearChart = {
    labels: stats.yearStats?.map((y) => `Year ${y._id}`) || [],
    datasets: [{
      data: stats.yearStats?.map((y) => y.count) || [],
      backgroundColor: ['#3b82f6', '#10b981', '#f59e0b', '#ef4444'],
    }],
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-bold text-gray-900 dark:text-white">Dashboard</h1>
        <p className="text-sm text-gray-500 dark:text-gray-400">Overview of your institution</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard title="Total Students" value={stats.totalStudents} icon={UserGroupIcon} color="blue" />
        <StatCard title="Total Faculty" value={stats.totalFaculty} icon={AcademicCapIcon} color="green" />
        <StatCard title="Total Courses" value={stats.totalCourses} icon={BookOpenIcon} color="purple" />
        <StatCard title="Attendance %" value={`${stats.attendancePercentage}%`} icon={ChartBarIcon} color="yellow" />
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="card p-5 lg:col-span-2">
          <h2 className="text-sm font-semibold mb-4 text-gray-700 dark:text-gray-300">Students by Department</h2>
          <Bar
            data={deptChart}
            options={{
              responsive: true,
              plugins: { legend: { display: false } },
              scales: { y: { beginAtZero: true, ticks: { stepSize: 1 } } },
            }}
          />
        </div>

        <div className="card p-5">
          <h2 className="text-sm font-semibold mb-4 text-gray-700 dark:text-gray-300">Students by Year</h2>
          <Doughnut
            data={yearChart}
            options={{ responsive: true, plugins: { legend: { position: 'bottom' } } }}
          />
        </div>
      </div>
    </div>
  );
}
