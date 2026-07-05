const mongoose = require('mongoose');

const courseSchema = new mongoose.Schema(
  {
    courseCode: { type: String, required: [true, 'Course code is required'], unique: true, uppercase: true, trim: true },
    courseName: { type: String, required: [true, 'Course name is required'], trim: true },
    description: { type: String, trim: true },
    credits: { type: Number, required: [true, 'Credits are required'], min: 1, max: 6 },
    department: {
      type: String,
      required: [true, 'Department is required'],
      enum: ['Computer Science', 'Electronics', 'Mechanical', 'Civil', 'Electrical', 'IT'],
    },
    semester: { type: Number, required: true, min: 1, max: 8 },
    faculty: { type: mongoose.Schema.Types.ObjectId, ref: 'Faculty' },
    students: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Student' }],
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Course', courseSchema);
