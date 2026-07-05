const mongoose = require('mongoose');

const marksSchema = new mongoose.Schema(
  {
    student: { type: mongoose.Schema.Types.ObjectId, ref: 'Student', required: true },
    course: { type: mongoose.Schema.Types.ObjectId, ref: 'Course', required: true },
    examType: {
      type: String,
      enum: ['Internal 1', 'Internal 2', 'Mid-Term', 'Final', 'Assignment'],
      required: true,
    },
    marksObtained: { type: Number, required: true, min: 0 },
    totalMarks: { type: Number, required: true, min: 1 },
    grade: { type: String },
    gradePoint: { type: Number },
    semester: { type: Number, required: true, min: 1, max: 8 },
    academicYear: { type: String, required: true },
    markedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    remarks: { type: String, trim: true },
  },
  { timestamps: true }
);

// Auto-calculate grade before saving
marksSchema.pre('save', function (next) {
  const percentage = (this.marksObtained / this.totalMarks) * 100;
  if (percentage >= 90) { this.grade = 'O'; this.gradePoint = 10; }
  else if (percentage >= 80) { this.grade = 'A+'; this.gradePoint = 9; }
  else if (percentage >= 70) { this.grade = 'A'; this.gradePoint = 8; }
  else if (percentage >= 60) { this.grade = 'B+'; this.gradePoint = 7; }
  else if (percentage >= 50) { this.grade = 'B'; this.gradePoint = 6; }
  else if (percentage >= 40) { this.grade = 'C'; this.gradePoint = 5; }
  else { this.grade = 'F'; this.gradePoint = 0; }
  next();
});

module.exports = mongoose.model('Marks', marksSchema);
