import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import { studentService } from '../../services/studentService';

const DEPARTMENTS = ['Computer Science', 'Electronics', 'Mechanical', 'Civil', 'Electrical', 'IT'];

export default function StudentForm({ student, onSuccess, onCancel }) {
  const [loading, setLoading] = useState(false);
  const isEdit = !!student;

  const { register, handleSubmit, formState: { errors } } = useForm({
    defaultValues: student
      ? {
          firstName: student.firstName,
          lastName: student.lastName,
          email: student.email,
          phone: student.phone,
          gender: student.gender,
          dateOfBirth: student.dateOfBirth?.slice(0, 10),
          department: student.department,
          year: student.year,
          'address.city': student.address?.city,
          'address.state': student.address?.state,
        }
      : {},
  });

  const onSubmit = async (data) => {
    setLoading(true);
    try {
      const formData = new FormData();
      Object.entries(data).forEach(([k, v]) => { if (v !== undefined && v !== '') formData.append(k, v); });
      if (data.profileImage?.[0]) formData.set('profileImage', data.profileImage[0]);

      if (isEdit) {
        await studentService.update(student._id, formData);
        toast.success('Student updated successfully');
      } else {
        await studentService.create(formData);
        toast.success('Student added successfully');
      }
      onSuccess();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Operation failed');
    } finally {
      setLoading(false);
    }
  };

  const Field = ({ label, name, type = 'text', required, options, ...props }) => (
    <div>
      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
        {label} {required && <span className="text-red-500">*</span>}
      </label>
      {options ? (
        <select
          className={`input ${errors[name] ? 'border-red-400' : ''}`}
          {...register(name, required ? { required: `${label} is required` } : {})}
        >
          <option value="">Select {label}</option>
          {options.map((o) => <option key={o} value={o}>{o}</option>)}
        </select>
      ) : (
        <input
          type={type}
          className={`input ${errors[name] ? 'border-red-400' : ''}`}
          {...register(name, required ? { required: `${label} is required` } : {})}
          {...props}
        />
      )}
      {errors[name] && <p className="text-xs text-red-500 mt-1">{errors[name].message}</p>}
    </div>
  );

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <Field label="First Name" name="firstName" required />
        <Field label="Last Name" name="lastName" required />
        <Field label="Email" name="email" type="email" required />
        <Field label="Phone" name="phone" type="tel" />
        <Field label="Gender" name="gender" required options={['Male', 'Female', 'Other']} />
        <Field label="Date of Birth" name="dateOfBirth" type="date" required />
        <Field label="Department" name="department" required options={DEPARTMENTS} />
        <Field label="Year" name="year" type="number" required min={1} max={4} />
        <Field label="City" name="address.city" />
        <Field label="State" name="address.state" />
      </div>

      {/* Profile Image */}
      <div>
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Profile Image</label>
        <input type="file" accept="image/*" className="input" {...register('profileImage')} />
      </div>

      {/* Actions */}
      <div className="flex gap-3 pt-2">
        <button type="button" onClick={onCancel} className="btn-secondary flex-1">Cancel</button>
        <button type="submit" className="btn-primary flex-1" disabled={loading}>
          {loading ? 'Saving...' : isEdit ? 'Update Student' : 'Add Student'}
        </button>
      </div>
    </form>
  );
}
