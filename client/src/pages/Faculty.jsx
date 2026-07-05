import React, { useState } from 'react';
import { PlusIcon, PencilIcon, TrashIcon, UserCircleIcon } from '@heroicons/react/24/outline';
import toast from 'react-hot-toast';
import { useForm } from 'react-hook-form';
import useFetch from '../hooks/useFetch';
import usePagination from '../hooks/usePagination';
import LoadingSpinner from '../components/common/LoadingSpinner';
import Modal from '../components/common/Modal';
import ConfirmDialog from '../components/common/ConfirmDialog';
import Pagination from '../components/common/Pagination';
import api from '../services/api';

const DEPARTMENTS = ['Computer Science', 'Electronics', 'Mechanical', 'Civil', 'Electrical', 'IT'];
const DESIGNATIONS = ['Professor', 'Associate Professor', 'Assistant Professor', 'Lecturer'];

function FacultyForm({ faculty, onSuccess, onCancel }) {
  const [loading, setLoading] = useState(false);
  const { register, handleSubmit, formState: { errors } } = useForm({
    defaultValues: faculty || {},
  });

  const onSubmit = async (data) => {
    setLoading(true);
    try {
      const formData = new FormData();
      Object.entries(data).forEach(([k, v]) => { if (v !== undefined && v !== '') formData.append(k, v); });
      if (data.profileImage?.[0]) formData.set('profileImage', data.profileImage[0]);

      if (faculty) { await api.put(`/faculty/${faculty._id}`, formData, { headers: { 'Content-Type': 'multipart/form-data' } }); toast.success('Faculty updated'); }
      else { await api.post('/faculty', formData, { headers: { 'Content-Type': 'multipart/form-data' } }); toast.success('Faculty added'); }
      onSuccess();
    } catch (err) { toast.error(err.response?.data?.message || 'Failed'); }
    finally { setLoading(false); }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium mb-1">First Name *</label>
          <input className="input" {...register('firstName', { required: 'Required' })} />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">Last Name *</label>
          <input className="input" {...register('lastName', { required: 'Required' })} />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">Email *</label>
          <input type="email" className="input" {...register('email', { required: 'Required' })} />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">Phone</label>
          <input className="input" {...register('phone')} />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">Department *</label>
          <select className="input" {...register('department', { required: 'Required' })}>
            <option value="">Select</option>
            {DEPARTMENTS.map((d) => <option key={d} value={d}>{d}</option>)}
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">Designation *</label>
          <select className="input" {...register('designation', { required: 'Required' })}>
            <option value="">Select</option>
            {DESIGNATIONS.map((d) => <option key={d} value={d}>{d}</option>)}
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">Qualification</label>
          <input className="input" {...register('qualification')} />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">Experience (years)</label>
          <input type="number" min={0} className="input" {...register('experience')} />
        </div>
      </div>
      <div>
        <label className="block text-sm font-medium mb-1">Profile Image</label>
        <input type="file" accept="image/*" className="input" {...register('profileImage')} />
      </div>
      <div className="flex gap-3">
        <button type="button" onClick={onCancel} className="btn-secondary flex-1">Cancel</button>
        <button type="submit" className="btn-primary flex-1" disabled={loading}>
          {loading ? 'Saving...' : faculty ? 'Update' : 'Add Faculty'}
        </button>
      </div>
    </form>
  );
}

export default function Faculty() {
  const { page, goToPage } = usePagination();
  const [modalOpen, setModalOpen] = useState(false);
  const [editFaculty, setEditFaculty] = useState(null);
  const [deleteId, setDeleteId] = useState(null);
  const [deleteLoading, setDeleteLoading] = useState(false);

  const { data, loading, refetch } = useFetch(
    () => api.get('/faculty', { params: { page, limit: 10 } }),
    [page]
  );
  const faculties = data?.data?.data || [];

  const handleDelete = async () => {
    setDeleteLoading(true);
    try { await api.delete(`/faculty/${deleteId}`); toast.success('Faculty deleted'); refetch(); }
    catch { toast.error('Failed to delete'); }
    finally { setDeleteLoading(false); setDeleteId(null); }
  };

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-gray-900 dark:text-white">Faculty</h1>
          <p className="text-sm text-gray-500">{data?.data?.total ?? 0} total faculty</p>
        </div>
        <button onClick={() => { setEditFaculty(null); setModalOpen(true); }} className="btn-primary gap-2">
          <PlusIcon className="w-4 h-4" /> Add Faculty
        </button>
      </div>

      {loading ? <LoadingSpinner /> : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {faculties.length === 0 ? <p className="col-span-3 text-center text-gray-400 py-8">No faculty found</p> :
            faculties.map((f) => (
              <div key={f._id} className="card p-4 flex gap-3">
                {f.profileImage ? (
                  <img src={f.profileImage} alt={f.firstName} className="w-12 h-12 rounded-full object-cover flex-shrink-0" />
                ) : (
                  <div className="w-12 h-12 rounded-full bg-purple-100 dark:bg-purple-900/30 flex items-center justify-center flex-shrink-0">
                    <UserCircleIcon className="w-7 h-7 text-purple-400" />
                  </div>
                )}
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between">
                    <div>
                      <p className="font-semibold text-gray-900 dark:text-white">{f.firstName} {f.lastName}</p>
                      <p className="text-xs text-gray-500">{f.designation}</p>
                      <p className="text-xs text-gray-500">{f.department}</p>
                    </div>
                    <div className="flex gap-1">
                      <button onClick={() => { setEditFaculty(f); setModalOpen(true); }} className="p-1.5 hover:bg-yellow-50 rounded text-yellow-500">
                        <PencilIcon className="w-4 h-4" />
                      </button>
                      <button onClick={() => setDeleteId(f._id)} className="p-1.5 hover:bg-red-50 rounded text-red-500">
                        <TrashIcon className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                  <p className="text-xs text-gray-400 mt-1 truncate">{f.email}</p>
                </div>
              </div>
            ))}
        </div>
      )}

      <Pagination currentPage={page} totalPages={data?.data?.totalPages || 1} onPageChange={goToPage} />

      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title={editFaculty ? 'Edit Faculty' : 'Add Faculty'} size="lg">
        <FacultyForm faculty={editFaculty} onSuccess={() => { setModalOpen(false); refetch(); }} onCancel={() => setModalOpen(false)} />
      </Modal>

      <ConfirmDialog isOpen={!!deleteId} onClose={() => setDeleteId(null)} onConfirm={handleDelete}
        title="Delete Faculty" message="Are you sure you want to delete this faculty member?" loading={deleteLoading} />
    </div>
  );
}
