import React, { useState } from 'react';
import { PlusIcon, PencilIcon, TrashIcon } from '@heroicons/react/24/outline';
import toast from 'react-hot-toast';
import { useForm } from 'react-hook-form';
import useFetch from '../hooks/useFetch';
import LoadingSpinner from '../components/common/LoadingSpinner';
import Modal from '../components/common/Modal';
import ConfirmDialog from '../components/common/ConfirmDialog';
import api from '../services/api';

const EXAM_TYPES = ['Internal 1', 'Internal 2', 'Mid-Term', 'Final', 'Assignment'];

function MarksForm({ mark, onSuccess, onCancel }) {
  const [loading, setLoading] = useState(false);
  const { data: studentsData } = useFetch(() => api.get('/students', { params: { limit: 200 } }));
  const { data: coursesData } = useFetch(() => api.get('/courses', { params: { limit: 200 } }));

  const { register, handleSubmit } = useForm({ defaultValues: mark || {} });

  const onSubmit = async (data) => {
    setLoading(true);
    try {
      if (mark) { await api.put(`/marks/${mark._id}`, data); toast.success('Marks updated'); }
      else { await api.post('/marks', data); toast.success('Marks added'); }
      onSuccess();
    } catch (err) { toast.error(err.response?.data?.message || 'Failed'); }
    finally { setLoading(false); }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium mb-1">Student *</label>
          <select className="input" {...register('student', { required: true })}>
            <option value="">Select</option>
            {studentsData?.data?.data?.map((s) => (
              <option key={s._id} value={s._id}>{s.firstName} {s.lastName} ({s.studentId})</option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">Course *</label>
          <select className="input" {...register('course', { required: true })}>
            <option value="">Select</option>
            {coursesData?.data?.data?.map((c) => (
              <option key={c._id} value={c._id}>{c.courseCode} – {c.courseName}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">Exam Type *</label>
          <select className="input" {...register('examType', { required: true })}>
            <option value="">Select</option>
            {EXAM_TYPES.map((e) => <option key={e} value={e}>{e}</option>)}
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">Semester *</label>
          <input type="number" min={1} max={8} className="input" {...register('semester', { required: true })} />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">Marks Obtained *</label>
          <input type="number" min={0} className="input" {...register('marksObtained', { required: true })} />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">Total Marks *</label>
          <input type="number" min={1} className="input" {...register('totalMarks', { required: true })} />
        </div>
        <div className="col-span-2">
          <label className="block text-sm font-medium mb-1">Academic Year *</label>
          <input placeholder="e.g. 2024-25" className="input" {...register('academicYear', { required: true })} />
        </div>
      </div>
      <div className="flex gap-3">
        <button type="button" onClick={onCancel} className="btn-secondary flex-1">Cancel</button>
        <button type="submit" className="btn-primary flex-1" disabled={loading}>
          {loading ? 'Saving...' : mark ? 'Update' : 'Add Marks'}
        </button>
      </div>
    </form>
  );
}

export default function Marks() {
  const [modalOpen, setModalOpen] = useState(false);
  const [editMark, setEditMark] = useState(null);
  const [deleteId, setDeleteId] = useState(null);
  const [deleteLoading, setDeleteLoading] = useState(false);

  const { data, loading, refetch } = useFetch(() => api.get('/marks'));
  const marks = data?.data?.data || [];

  const handleDelete = async () => {
    setDeleteLoading(true);
    try { await api.delete(`/marks/${deleteId}`); toast.success('Marks deleted'); refetch(); }
    catch { toast.error('Failed to delete'); }
    finally { setDeleteLoading(false); setDeleteId(null); }
  };

  const gradeColor = (grade) => {
    if (!grade) return '';
    if (grade === 'O' || grade === 'A+' || grade === 'A') return 'text-green-600';
    if (grade === 'B+' || grade === 'B') return 'text-blue-600';
    if (grade === 'C') return 'text-yellow-600';
    return 'text-red-600';
  };

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-gray-900 dark:text-white">Marks</h1>
          <p className="text-sm text-gray-500">{marks.length} records</p>
        </div>
        <button onClick={() => { setEditMark(null); setModalOpen(true); }} className="btn-primary gap-2">
          <PlusIcon className="w-4 h-4" /> Add Marks
        </button>
      </div>

      <div className="card overflow-hidden">
        {loading ? <LoadingSpinner /> : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 dark:bg-gray-700/50">
                <tr>
                  {['Student', 'Course', 'Exam Type', 'Marks', 'Grade', 'GPA', 'Actions'].map((h) => (
                    <th key={h} className="table-header">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 dark:divide-gray-700">
                {marks.length === 0 ? (
                  <tr><td colSpan={7} className="table-cell text-center text-gray-400 py-8">No marks records</td></tr>
                ) : marks.map((m) => (
                  <tr key={m._id} className="hover:bg-gray-50 dark:hover:bg-gray-700/30">
                    <td className="table-cell">{m.student?.firstName} {m.student?.lastName}</td>
                    <td className="table-cell">{m.course?.courseCode}</td>
                    <td className="table-cell">{m.examType}</td>
                    <td className="table-cell">{m.marksObtained}/{m.totalMarks}</td>
                    <td className={`table-cell font-bold ${gradeColor(m.grade)}`}>{m.grade}</td>
                    <td className="table-cell">{m.gradePoint}</td>
                    <td className="table-cell">
                      <div className="flex gap-1">
                        <button onClick={() => { setEditMark(m); setModalOpen(true); }} className="p-1.5 hover:bg-yellow-50 rounded text-yellow-500">
                          <PencilIcon className="w-4 h-4" />
                        </button>
                        <button onClick={() => setDeleteId(m._id)} className="p-1.5 hover:bg-red-50 rounded text-red-500">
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
      </div>

      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title={editMark ? 'Edit Marks' : 'Add Marks'} size="lg">
        <MarksForm mark={editMark} onSuccess={() => { setModalOpen(false); refetch(); }} onCancel={() => setModalOpen(false)} />
      </Modal>

      <ConfirmDialog isOpen={!!deleteId} onClose={() => setDeleteId(null)} onConfirm={handleDelete}
        title="Delete Marks" message="Delete this marks record?" loading={deleteLoading} />
    </div>
  );
}
