const mongoose = require('mongoose');

const eligibleCandidateSchema = new mongoose.Schema({
  exam: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Exam',
    required: true
  },
  student: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Student',
    required: true
  },
  isEligible: {
    type: Boolean,
    default: true
  },
  eligibilityReason: {
    type: String,
    default: 'Regular Student'
  },
  addedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Student'
  }
}, {
  timestamps: true
});

eligibleCandidateSchema.index({ exam: 1, student: 1 }, { unique: true });

module.exports = mongoose.model('EligibleCandidate', eligibleCandidateSchema);