const mongoose = require('mongoose');

const examAttemptSchema = new mongoose.Schema({
  student: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Student',
    required: true
  },
  exam: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Exam',
    required: true
  },
  examSet: {
    type: String,
    required: true
  },
  answers: [{
    questionIndex: Number,
    selectedAnswer: String,
    isCorrect: Boolean,
    marksObtained: Number
  }],
  startTime: {
    type: Date,
    required: true
  },
  endTime: {
    type: Date
  },
  totalMarksObtained: {
    type: Number,
    default: 0
  },
  status: {
    type: String,
    enum: ['in_progress', 'completed', 'submitted'],
    default: 'in_progress'
  },
  ipAddress: String,
  userAgent: String
}, {
  timestamps: true
});

examAttemptSchema.index({ student: 1, exam: 1 }, { unique: true });

module.exports = mongoose.model('ExamAttempt', examAttemptSchema);