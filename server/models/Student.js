const mongoose = require('mongoose');

/**
 * @swagger
 * components:
 *   schemas:
 *     Student:
 *       type: object
 *       required:
 *         - studentId
 *         - firstName
 *         - lastName
 *         - email
 *         - department
 *       properties:
 *         studentId:
 *           type: string
 *         firstName:
 *           type: string
 *         lastName:
 *           type: string
 *         email:
 *           type: string
 */
const studentSchema = new mongoose.Schema(
  {
    studentId: { type: String, required: true, unique: true, trim: true },
    firstName: { type: String, required: [true, 'First name is required'], trim: true },
    lastName: { type: String, required: [true, 'Last name is required'], trim: true },
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      lowercase: true,
      match: [/^\S+@\S+\.\S+$/, 'Please enter a valid email'],
    },
    phone: { type: String, trim: true },
    gender: { type: String, enum: ['Male', 'Female', 'Other'], required: true },
    dateOfBirth: { type: Date, required: [true, 'Date of birth is required'] },
    department: {
      type: String,
      required: [true, 'Department is required'],
      enum: ['Computer Science', 'Electronics', 'Mechanical', 'Civil', 'Electrical', 'IT'],
    },
    year: { type: Number, required: true, min: 1, max: 4 },
    address: {
      street: String,
      city: String,
      state: String,
      zipCode: String,
      country: { type: String, default: 'India' },
    },
    profileImage: { type: String, default: '' },
    enrollmentDate: { type: Date, default: Date.now },
    isActive: { type: Boolean, default: true },
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  },
  { timestamps: true }
);

// Indexes for faster queries
studentSchema.index({ studentId: 1 });
studentSchema.index({ email: 1 });
studentSchema.index({ department: 1 });

module.exports = mongoose.model('Student', studentSchema);
