import React, { useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { PlusIcon, MagnifyingGlassIcon, PencilIcon, TrashIcon, EyeIcon } from '@heroicons/react/24/outline';
import toast from 'react-hot-toast';
import { studentService } from '../services/studentService';
import useFetch from '../hooks/useFetch';
import usePagination from '../hooks/usePagination';
import LoadingSpinner from '../components/common/LoadingSpinner';
import Pagination from '../components/common/Pagination';
import ConfirmDialog from '../components/common/ConfirmDialog';
import Modal from '../components/common/Modal';
import StudentForm from '../components/students/StudentForm';

const DEPARTMENTS = ['Computer Science', 'Electronics', 'Mechanical', 'Civil', 'Electrical', 'IT'];

export default function Students() {
  const { page, goToPage, reset } = usePagination();
  const [search, setSearch] = useState('');
  const [department, setDepartment] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editStudent, setEditStudent] = useState(null);
  const [deleteId, setDeleteId] = useState(null);
  const [deleteLoading, setDeleteLoading] = useState(false);

  const { data, loading, refetch } = useFetch(
    () => studentService.getAll({ page, limit: 10, search, department }),
    [page, search, department]
  );

  const students = data?.data || [];
  const totalPages = data?.totalPages || 1;

  const handleSearch = (e) => { setSearch(e.target.value); reset(); };
  const handleDeptFilter = (e) => { setDepartment(e.target.value); reset(); };

  const handleDelete = async () => {
    setDeleteLoading(true);
    try {
      await studentService.delete(deleteId);
      toast.success('Student deleted');
      refetch();
    } catch {
      toast.error('Failed to delete student');
    } finally {
      setDeleteLoading(false);
      setDeleteId(null);
    }
  };

  const openEdit = (student) => { setEditStudent(student); setModalOpen(true); };
  const openAdd = () => { setEditStudent(null); setModalOpen(true); };
  const closeModal = () => { setModalOpen(false); setEditStudent(null); };

  const onFormSuccess = () => { closeModal(); refetch(); };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-gray-900 dark:text-white">Students</h1>
          <p className="text-sm text-gray-500">{data?.total ?? 0} total students</p>
        </div>
        <button onClick={openAdd} className="btn-primary gap-2">
          <PlusIcon className="w-4 h-4" /> Add Student
        </button>
      </div>

      {/* Filters */}
      <div className="card p-4 flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <MagnifyingGlassIcon className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            placeholder="Search by name, ID, email..."
            value={search}
            onChange={handleSearch}
            className="input pl-9"
          />
        </div>
        <select value={department} onChange={handleDeptFilter} className="input sm:w-48">
          <option value="">All Departments</option>
          {DEPARTMENTS.map((d) => <option key={d} value={d}>{d}</option>)}
        </select>
      </div>

      {/* Table */}
      <div className="card overflow-hidden">
        {loading ? <LoadingSpinner /> : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm" role="table">
              <thead className="bg-gray-50 dark:bg-gray-700/50">
                <tr>
                  {['Student ID', 'Name', 'Department', 'Year', 'Email', 'Status', 'Actions'].map((h) => (
                    <th key={h} className="table-header">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 dark:divide-gray-700">
                {students.length === 0 ? (
                  <tr><td colSpan={7} className="table-cell text-center text-gray-400 py-8">No students found</td></tr>
                ) : students.map((s) => (
                  <tr key={s._id} className="hover:bg-gray-50 dark:hover:bg-gray-700/30">
                    <td className="table-cell font-mono">{s.studentId}</td>
                    <td className="table-cell font-medium">{s.firstName} {s.lastName}</td>
                    <td className="table-cell">{s.department}</td>
                    <td className="table-cell">Year {s.year}</td>
                    <td className="table-cell">{s.email}</td>
                    <td className="table-cell">
                      <span className={s.isActive ? 'badge-success' : 'badge-danger'}>
                        {s.isActive ? 'Active' : 'Inactive'}
                      </span>
                    </td>
                    <td className="table-cell">
                      <div className="flex items-center gap-1">
                        <Link to={`/students/${s._id}`} className="p-1.5 rounded hover:bg-blue-50 text-blue-500" title="View">
                          <EyeIcon className="w-4 h-4" />
                        </Link>
                        <button onClick={() => openEdit(s)} className="p-1.5 rounded hover:bg-yellow-50 text-yellow-500" title="Edit">
                          <PencilIcon className="w-4 h-4" />
                        </button>
                        <button onClick={() => setDeleteId(s._id)} className="p-1.5 rounded hover:bg-red-50 text-red-500" title="Delete">
                          <TrashIcon className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        <div className="p-4 border-t border-gray-100 dark:border-gray-700">
          <Pagination currentPage={page} totalPages={totalPages} onPageChange={goToPage} />
        </div>
      </div>

      {/* Add/Edit Modal */}
      <Modal isOpen={modalOpen} onClose={closeModal} title={editStudent ? 'Edit Student' : 'Add Student'} size="lg">
        <StudentForm student={editStudent} onSuccess={onFormSuccess} onCancel={closeModal} />
      </Modal>

      {/* Delete Confirm */}
      <ConfirmDialog
        isOpen={!!deleteId}
        onClose={() => setDeleteId(null)}
        onConfirm={handleDelete}
        title="Delete Student"
        message="Are you sure you want to delete this student? This action cannot be undone."
        loading={deleteLoading}
      />
    </div>
  );
}
