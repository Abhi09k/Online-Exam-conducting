const QRCode = require('qrcode');
const HallTicket = require('../models/HallTicket');
const Exam = require('../models/Exam');
const Student = require('../models/Student');

const generateHallTicket = async (req, res, next) => {
  try {
    const { studentId, examId } = req.body;

    if (!studentId || !examId) {
      return res.status(400).json({
        success: false,
        message: 'Please provide student ID and exam ID'
      });
    }

    const student = await Student.findOne({ studentId });
    if (!student) {
      return res.status(404).json({
        success: false,
        message: 'Student not found'
      });
    }

    const exam = await Exam.findById(examId);
    if (!exam) {
      return res.status(404).json({
        success: false,
        message: 'Exam not found'
      });
    }

    const existingTicket = await HallTicket.findOne({
      student: student._id,
      exam: exam._id
    });

    if (existingTicket) {
      return res.status(400).json({
        success: false,
        message: 'Hall ticket already generated for this student and exam'
      });
    }

    if (exam.sets.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'No exam sets available for this exam'
      });
    }

    const randomSetIndex = Math.floor(Math.random() * exam.sets.length);
    const assignedSet = exam.sets[randomSetIndex];

    const qrData = JSON.stringify({
      studentId: student.studentId,
      examId: exam._id.toString(),
      setName: assignedSet.setName,
      timestamp: new Date().toISOString(),
      ticketId: `${student.studentId}_${exam._id}`
    });

    const qrCode = await QRCode.toDataURL(qrData);

    const seatNumber = `S${Math.floor(Math.random() * 100).toString().padStart(2, '0')}${Math.floor(Math.random() * 10)}`;
    const roomNumber = `R${Math.floor(Math.random() * 20) + 1}`;

    const hallTicket = new HallTicket({
      student: student._id,
      exam: exam._id,
      examSet: assignedSet.setName,
      qrCode: qrCode,
      seatNumber: seatNumber,
      roomNumber: roomNumber
    });

    await hallTicket.save();

    exam.totalStudents += 1;
    await exam.save();

    const populatedTicket = await HallTicket.findById(hallTicket._id)
      .populate('student')
      .populate('exam');

    res.status(201).json({
      success: true,
      data: populatedTicket,
      message: 'Hall ticket generated successfully'
    });

  } catch (error) {
    next(error);
  }
};

const getHallTicketsByStudent = async (req, res, next) => {
  try {
    const student = await Student.findOne({ studentId: req.params.studentId });
    
    if (!student) {
      return res.status(404).json({
        success: false,
        message: 'Student not found'
      });
    }

    const hallTickets = await HallTicket.find({ student: student._id })
      .populate('exam')
      .populate('student')
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      count: hallTickets.length,
      data: hallTickets
    });

  } catch (error) {
    next(error);
  }
};

const getAllHallTickets = async (req, res, next) => {
  try {
    const hallTickets = await HallTicket.find()
      .populate('exam')
      .populate('student')
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      count: hallTickets.length,
      data: hallTickets
    });

  } catch (error) {
    next(error);
  }
};

const verifyHallTicket = async (req, res, next) => {
  try {
    const { qrData } = req.body;
    
    if (!qrData) {
      return res.status(400).json({
        success: false,
        message: 'QR data is required'
      });
    }

    let data;
    try {
      data = JSON.parse(qrData);
    } catch (parseError) {
      return res.status(400).json({
        success: false,
        message: 'Invalid QR code data format'
      });
    }

    if (!data.studentId || !data.examId) {
      return res.status(400).json({
        success: false,
        message: 'Invalid QR code data: missing required fields'
      });
    }

    const student = await Student.findOne({ studentId: data.studentId });
    if (!student) {
      return res.status(404).json({
        success: false,
        message: 'Student not found'
      });
    }

    const hallTicket = await HallTicket.findOne({
      student: student._id,
      exam: data.examId
    }).populate('student').populate('exam');

    if (!hallTicket) {
      return res.status(404).json({
        success: false,
        message: 'Hall ticket not found'
      });
    }

    if (hallTicket.isUsed) {
      return res.status(400).json({
        success: false,
        message: 'Hall ticket has already been used'
      });
    }

    const currentDate = new Date();
    const examDate = new Date(hallTicket.exam.date);

    if (currentDate > examDate) {
      return res.status(400).json({
        success: false,
        message: 'Exam date has passed. Ticket is no longer valid.'
      });
    }

    hallTicket.isUsed = true;
    hallTicket.verifiedAt = currentDate;
    hallTicket.verificationMethod = 'qr_scan';
    await hallTicket.save();

    res.json({
      success: true,
      data: {
        valid: true,
        student: hallTicket.student,
        exam: hallTicket.exam,
        examSet: hallTicket.examSet,
        seatNumber: hallTicket.seatNumber,
        roomNumber: hallTicket.roomNumber,
        verifiedAt: hallTicket.verifiedAt
      },
      message: 'Hall ticket verified successfully'
    });

  } catch (error) {
    next(error);
  }
};

const getHallTicket = async (req, res, next) => {
  try {
    const hallTicket = await HallTicket.findById(req.params.id)
      .populate('exam')
      .populate('student');

    if (!hallTicket) {
      return res.status(404).json({
        success: false,
        message: 'Hall ticket not found'
      });
    }

    res.json({
      success: true,
      data: hallTicket
    });

  } catch (error) {
    next(error);
  }
};

const getHallTicketStats = async (req, res, next) => {
  try {
    const totalTickets = await HallTicket.countDocuments();
    const usedTickets = await HallTicket.countDocuments({ isUsed: true });
    const activeTickets = await HallTicket.countDocuments({ isUsed: false });

    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const ticketsToday = await HallTicket.countDocuments({
      createdAt: { $gte: today }
    });

    res.json({
      success: true,
      data: {
        totalTickets,
        usedTickets,
        activeTickets,
        ticketsToday
      }
    });

  } catch (error) {
    next(error);
  }
};

module.exports = {
  generateHallTicket,
  getHallTicketsByStudent,
  getAllHallTickets,
  verifyHallTicket,
  getHallTicket,
  getHallTicketStats
};