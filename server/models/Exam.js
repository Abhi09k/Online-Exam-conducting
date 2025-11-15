const mongoose = require('mongoose');

const questionSchema = new mongoose.Schema({
  questionText: {
    type: String,
    required: [true, 'Question text is required'],
    trim: true
  },
  options: [{
    type: String,
    required: [true, 'Options are required'],
    trim: true
  }],
  correctAnswer: {
    type: String,
    required: [true, 'Correct answer is required'],
    enum: ['A', 'B', 'C', 'D'],
    uppercase: true
  },
  marks: {
    type: Number,
    required: [true, 'Marks are required'],
    min: [1, 'Marks must be at least 1'],
    default: 1
  }
});

const examSetSchema = new mongoose.Schema({
  setName: {
    type: String,
    required: [true, 'Set name is required'],
    trim: true
  },
  questions: [questionSchema],
  totalMarks: {
    type: Number,
    default: 0
  }
});

examSetSchema.pre('save', function(next) {
  this.totalMarks = this.questions.reduce((total, question) => {
    return total + (question.marks || 0);
  }, 0);
  next();
});

const examSchema = new mongoose.Schema({
  examName: {
    type: String,
    required: [true, 'Exam name is required'],
    trim: true,
    maxlength: [100, 'Exam name cannot be more than 100 characters']
  },
  course: {
    type: String,
    required: [true, 'Course is required'],
    trim: true
  },
  semester: {
    type: String,
    required: [true, 'Semester is required'],
    trim: true
  },
  subject: {
    type: String,
    required: [true, 'Subject is required'],
    trim: true,
    maxlength: [50, 'Subject cannot be more than 50 characters']
  },
  date: {
    type: Date,
    required: [true, 'Exam date is required']
  },
  duration: {
    type: Number,
    required: [true, 'Duration is required'],
    min: [1, 'Duration must be at least 1 minute']
  },
  sets: [examSetSchema],
  totalStudents: {
    type: Number,
    default: 0
  },
  isActive: {
    type: Boolean,
    default: true
  }
}, {
  timestamps: true
});

examSchema.virtual('totalMarks').get(function() {
  return this.sets.reduce((total, set) => total + set.totalMarks, 0);
});

module.exports = mongoose.model('Exam', examSchema);