import React, { useState } from 'react';
import { PlusIcon, PencilIcon, TrashIcon } from '@heroicons/react/24/outline';
import toast from 'react-hot-toast';
import { useForm } from 'react-hook-form';
import { courseService } from '../services/courseService';
import useFetch from '../hooks/useFetch';
import LoadingSpinner from '../components/common/LoadingSpinner';
import Modal from '../components/common/Modal';
import ConfirmDialog from '../components/common/ConfirmDialog';
import Pagination from '../components/common/Pagination';
import usePagination from '../hooks/usePagination';
import api from '../services/api';

const DEPARTMENTS = ['Computer Science', 'Electronics', 'Mechanical', 'Civil', 'Electrical', 'IT'];

function CourseForm({ course, onSuccess, onCancel }) {
  const [loading, setLoading] = useState(false);
  const { register, handleSubmit, formState: { errors } } = useForm({
    defaultValues: course || {},
  });

  const onSubmit = async (data) => {
    setLoading(true);
    try {
      if (course) { await courseService.update(course._id, data); toast.success('Course updated'); }
      else { await courseService.create(data); toast.success('Course created'); }
      onSuccess();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Operation failed');
    } finally { setLoading(false); }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium mb-1">Course Code *</label>
          <input className="input" {...register('courseCode', { required: 'Required' })} />
          {errors.courseCode && <p className="text-xs text-red-500 mt-1">{errors.courseCode.message}</p>}
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">Course Name *</label>
          <input className="input" {...register('courseName', { required: 'Required' })} />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">Department *</label>
          <select className="input" {...register('department', { required: 'Required' })}>
            <option value="">Select</option>
            {DEPARTMENTS.map((d) => <option key={d} value={d}>{d}</option>)}
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">Semester *</label>
          <input type="number" min={1} max={8} className="input" {...register('semester', { required: 'Required' })} />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">Credits *</label>
          <input type="number" min={1} max={6} className="input" {...register('credits', { required: 'Required' })} />
        </div>
      </div>
      <div>
        <label className="block text-sm font-medium mb-1">Description</label>
        <textarea rows={2} className="input" {...register('description')} />
      </div>
      <div className="flex gap-3">
        <button type="button" onClick={onCancel} className="btn-secondary flex-1">Cancel</button>
        <button type="submit" className="btn-primary flex-1" disabled={loading}>
          {loading ? 'Saving...' : course ? 'Update' : 'Create Course'}
        </button>
      </div>
    </form>
  );
}

export default function Courses() {
  const { page, goToPage, reset } = usePagination();
  const [modalOpen, setModalOpen] = useState(false);
  const [editCourse, setEditCourse] = useState(null);
  const [deleteId, setDeleteId] = useState(null);
  const [deleteLoading, setDeleteLoading] = useState(false);

  const { data, loading, refetch } = useFetch(
    () => courseService.getAll({ page, limit: 10 }),
    [page]
  );

  const courses = data?.data || [];

  const handleDelete = async () => {
    setDeleteLoading(true);
    try { await courseService.delete(deleteId); toast.success('Course deleted'); refetch(); }
    catch { toast.error('Failed to delete'); }
    finally { setDeleteLoading(false); setDeleteId(null); }
  };

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-gray-900 dark:text-white">Courses</h1>
          <p className="text-sm text-gray-500">{data?.total ?? 0} total courses</p>
        </div>
        <button onClick={() => { setEditCourse(null); setModalOpen(true); }} className="btn-primary gap-2">
          <PlusIcon className="w-4 h-4" /> Add Course
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {loading ? <div className="col-span-3"><LoadingSpinner /></div> :
          courses.length === 0 ? <p className="col-span-3 text-center text-gray-400 py-8">No courses found</p> :
          courses.map((c) => (
            <div key={c._id} className="card p-4 space-y-2">
              <div className="flex items-start justify-between">
                <div>
                  <span className="badge-info">{c.courseCode}</span>
                  <h3 className="font-semibold text-gray-900 dark:text-white mt-1">{c.courseName}</h3>
                </div>
                <div className="flex gap-1">
                  <button onClick={() => { setEditCourse(c); setModalOpen(true); }} className="p-1.5 hover:bg-yellow-50 rounded text-yellow-500">
                    <PencilIcon className="w-4 h-4" />
                  </button>
                  <button onClick={() => setDeleteId(c._id)} className="p-1.5 hover:bg-red-50 rounded text-red-500">
                    <TrashIcon className="w-4 h-4" />
                  </button>
                </div>
              </div>
              <div className="text-xs text-gray-500 space-y-1">
                <p>{c.department} · Semester {c.semester} · {c.credits} Credits</p>
                {c.faculty && <p>Faculty: {c.faculty.firstName} {c.faculty.lastName}</p>}
                <p>{c.students?.length || 0} students enrolled</p>
              </div>
            </div>
          ))}
      </div>

      <Pagination currentPage={page} totalPages={data?.totalPages || 1} onPageChange={goToPage} />

      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title={editCourse ? 'Edit Course' : 'Add Course'} size="md">
        <CourseForm course={editCourse} onSuccess={() => { setModalOpen(false); refetch(); }} onCancel={() => setModalOpen(false)} />
      </Modal>

      <ConfirmDialog isOpen={!!deleteId} onClose={() => setDeleteId(null)} onConfirm={handleDelete}
        title="Delete Course" message="Are you sure you want to delete this course?" loading={deleteLoading} />
    </div>
  );
}
