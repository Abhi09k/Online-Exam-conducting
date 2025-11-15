const ExamAttempt = require('../models/OnlineExam');
const Exam = require('../models/Exam');
const Student = require('../models/Student');
const EligibleCandidate = require('../models/EligibleCandidate');
const QRCode = require('qrcode');

const startOnlineExam = async (req, res, next) => {
  try {
    const { examId } = req.body;
    const studentId = req.user.studentId;

    const student = await Student.findOne({ studentId });
    const exam = await Exam.findById(examId);

    if (!exam) {
      return res.status(404).json({
        success: false,
        message: 'Exam not found'
      });
    }

    // Check eligibility
    const isEligible = await EligibleCandidate.findOne({
      exam: examId,
      student: student._id,
      isEligible: true
    });

    if (!isEligible) {
      return res.status(403).json({
        success: false,
        message: 'You are not eligible for this exam'
      });
    }

    // Check if exam has already been attempted
    const existingAttempt = await ExamAttempt.findOne({
      exam: examId,
      student: student._id
    });

    if (existingAttempt && existingAttempt.status === 'completed') {
      return res.status(400).json({
        success: false,
        message: 'You have already completed this exam'
      });
    }

    // Assign random exam set
    const randomSet = exam.sets[Math.floor(Math.random() * exam.sets.length)];
    
    let examAttempt;
    
    if (existingAttempt) {
      // Resume existing attempt
      examAttempt = existingAttempt;
    } else {
      // Create new attempt
      examAttempt = new ExamAttempt({
        student: student._id,
        exam: examId,
        examSet: randomSet.setName,
        startTime: new Date(),
        status: 'in_progress',
        ipAddress: req.ip,
        userAgent: req.get('User-Agent')
      });
      await examAttempt.save();
    }

    // Generate exam access QR code
    const qrData = JSON.stringify({
      studentId: student.studentId,
      examId: examId,
      attemptId: examAttempt._id,
      timestamp: new Date().toISOString()
    });

    const qrCode = await QRCode.toDataURL(qrData);

    const populatedAttempt = await ExamAttempt.findById(examAttempt._id)
      .populate('student')
      .populate('exam');

    res.json({
      success: true,
      data: {
        examAttempt: populatedAttempt,
        examSet: randomSet,
        qrCode: qrCode,
        duration: exam.duration,
        totalQuestions: randomSet.questions.length
      },
      message: 'Exam started successfully'
    });

  } catch (error) {
    next(error);
  }
};

const submitAnswer = async (req, res, next) => {
  try {
    const { attemptId, questionIndex, selectedAnswer } = req.body;

    const examAttempt = await ExamAttempt.findById(attemptId)
      .populate('exam')
      .populate('student');

    if (!examAttempt) {
      return res.status(404).json({
        success: false,
        message: 'Exam attempt not found'
      });
    }

    if (examAttempt.status === 'completed') {
      return res.status(400).json({
        success: false,
        message: 'Exam has already been completed'
      });
    }

    const exam = await Exam.findById(examAttempt.exam._id);
    const examSet = exam.sets.find(set => set.setName === examAttempt.examSet);
    const question = examSet.questions[questionIndex];

    const isCorrect = selectedAnswer === question.correctAnswer;
    const marksObtained = isCorrect ? question.marks : 0;

    // Update or add answer
    const existingAnswerIndex = examAttempt.answers.findIndex(
      ans => ans.questionIndex === questionIndex
    );

    if (existingAnswerIndex > -1) {
      examAttempt.answers[existingAnswerIndex] = {
        questionIndex,
        selectedAnswer,
        isCorrect,
        marksObtained
      };
    } else {
      examAttempt.answers.push({
        questionIndex,
        selectedAnswer,
        isCorrect,
        marksObtained
      });
    }

    // Recalculate total marks
    examAttempt.totalMarksObtained = examAttempt.answers.reduce(
      (total, answer) => total + answer.marksObtained, 0
    );

    await examAttempt.save();

    res.json({
      success: true,
      data: {
        isCorrect,
        marksObtained,
        correctAnswer: question.correctAnswer
      },
      message: 'Answer submitted successfully'
    });

  } catch (error) {
    next(error);
  }
};

const submitExam = async (req, res, next) => {
  try {
    const { attemptId } = req.body;

    const examAttempt = await ExamAttempt.findById(attemptId);

    if (!examAttempt) {
      return res.status(404).json({
        success: false,
        message: 'Exam attempt not found'
      });
    }

    if (examAttempt.status === 'completed') {
      return res.status(400).json({
        success: false,
        message: 'Exam has already been completed'
      });
    }

    examAttempt.status = 'completed';
    examAttempt.endTime = new Date();
    
    await examAttempt.save();

    const populatedAttempt = await ExamAttempt.findById(attemptId)
      .populate('student')
      .populate('exam');

    res.json({
      success: true,
      data: populatedAttempt,
      message: 'Exam submitted successfully'
    });

  } catch (error) {
    next(error);
  }
};

const getExamAttempt = async (req, res, next) => {
  try {
    const { attemptId } = req.params;

    const examAttempt = await ExamAttempt.findById(attemptId)
      .populate('student')
      .populate('exam');

    if (!examAttempt) {
      return res.status(404).json({
        success: false,
        message: 'Exam attempt not found'
      });
    }

    res.json({
      success: true,
      data: examAttempt
    });

  } catch (error) {
    next(error);
  }
};

const getStudentExamAttempts = async (req, res, next) => {
  try {
    const student = await Student.findOne({ studentId: req.user.studentId });

    const examAttempts = await ExamAttempt.find({ student: student._id })
      .populate('exam')
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      count: examAttempts.length,
      data: examAttempts
    });

  } catch (error) {
    next(error);
  }
};

const getExamResults = async (req, res, next) => {
  try {
    const { examId } = req.params;

    const examAttempts = await ExamAttempt.find({ exam: examId, status: 'completed' })
      .populate('student')
      .populate('exam')
      .sort({ totalMarksObtained: -1 });

    const exam = await Exam.findById(examId);
    const totalMarks = exam.sets[0].totalMarks; // Assuming all sets have same total marks

    res.json({
      success: true,
      data: {
        examAttempts,
        totalMarks,
        averageMarks: examAttempts.length > 0 ? 
          examAttempts.reduce((sum, attempt) => sum + attempt.totalMarksObtained, 0) / examAttempts.length : 0
      }
    });

  } catch (error) {
    next(error);
  }
};

module.exports = {
  startOnlineExam,
  submitAnswer,
  submitExam,
  getExamAttempt,
  getStudentExamAttempts,
  getExamResults
};