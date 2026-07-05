import React from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeftIcon, UserCircleIcon } from '@heroicons/react/24/outline';
import useFetch from '../hooks/useFetch';
import { studentService } from '../services/studentService';
import LoadingSpinner from '../components/common/LoadingSpinner';
import { format } from 'date-fns';

export default function StudentDetail() {
  const { id } = useParams();
  const { data, loading } = useFetch(() => studentService.getById(id), [id]);
  const student = data?.data;

  if (loading) return <LoadingSpinner />;
  if (!student) return <div className="text-center py-8 text-gray-400">Student not found</div>;

  const InfoRow = ({ label, value }) => (
    <div className="flex flex-col sm:flex-row gap-1">
      <span className="text-sm font-medium text-gray-500 w-36 flex-shrink-0">{label}</span>
      <span className="text-sm text-gray-900 dark:text-white">{value || '—'}</span>
    </div>
  );

  return (
    <div className="space-y-5">
      <Link to="/students" className="inline-flex items-center gap-2 text-sm text-primary-600 hover:underline">
        <ArrowLeftIcon className="w-4 h-4" /> Back to Students
      </Link>

      <div className="card p-6">
        <div className="flex items-start gap-4 mb-6">
          {student.profileImage ? (
            <img src={student.profileImage} alt="Profile" className="w-20 h-20 rounded-full object-cover ring-2 ring-primary-200" />
          ) : (
            <div className="w-20 h-20 rounded-full bg-primary-100 dark:bg-primary-900/30 flex items-center justify-center">
              <UserCircleIcon className="w-12 h-12 text-primary-400" />
            </div>
          )}
          <div>
            <h1 className="text-xl font-bold text-gray-900 dark:text-white">
              {student.firstName} {student.lastName}
            </h1>
            <p className="text-sm text-gray-500">{student.studentId}</p>
            <span className={`badge mt-1 ${student.isActive ? 'badge-success' : 'badge-danger'}`}>
              {student.isActive ? 'Active' : 'Inactive'}
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-3">
            <h2 className="text-sm font-semibold text-gray-700 dark:text-gray-300 uppercase tracking-wide">Personal Info</h2>
            <InfoRow label="Email" value={student.email} />
            <InfoRow label="Phone" value={student.phone} />
            <InfoRow label="Gender" value={student.gender} />
            <InfoRow label="Date of Birth" value={student.dateOfBirth ? format(new Date(student.dateOfBirth), 'dd MMM yyyy') : null} />
          </div>
          <div className="space-y-3">
            <h2 className="text-sm font-semibold text-gray-700 dark:text-gray-300 uppercase tracking-wide">Academic Info</h2>
            <InfoRow label="Department" value={student.department} />
            <InfoRow label="Year" value={`Year ${student.year}`} />
            <InfoRow label="Enrolled" value={student.enrollmentDate ? format(new Date(student.enrollmentDate), 'dd MMM yyyy') : null} />
            <InfoRow label="Address" value={[student.address?.city, student.address?.state, student.address?.country].filter(Boolean).join(', ')} />
          </div>
        </div>
      </div>
    </div>
  );
}
