const mongoose = require('mongoose');

const hallTicketSchema = new mongoose.Schema({
  student: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Student',
    required: [true, 'Student reference is required']
  },
  exam: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Exam',
    required: [true, 'Exam reference is required']
  },
  examSet: {
    type: String,
    required: [true, 'Exam set is required'],
    trim: true
  },
  qrCode: {
    type: String,
    required: [true, 'QR code is required']
  },
  seatNumber: {
    type: String,
    required: [true, 'Seat number is required'],
    trim: true
  },
  roomNumber: {
    type: String,
    required: [true, 'Room number is required'],
    trim: true
  },
  isUsed: {
    type: Boolean,
    default: false
  },
  verifiedAt: {
    type: Date
  },
  verificationMethod: {
    type: String,
    enum: ['qr_scan', 'manual', 'camera'],
    default: 'qr_scan'
  }
}, {
  timestamps: true
});

hallTicketSchema.index({ student: 1, exam: 1 }, { unique: true });

hallTicketSchema.virtual('isValid').get(function() {
  if (this.isUsed) return false;
  const examDate = this.exam.date;
  const currentDate = new Date();
  return currentDate <= examDate;
});

module.exports = mongoose.model('HallTicket', hallTicketSchema);