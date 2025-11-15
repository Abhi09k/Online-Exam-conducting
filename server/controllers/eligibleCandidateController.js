const EligibleCandidate = require('../models/EligibleCandidate');
const Student = require('../models/Student');
const Exam = require('../models/Exam');

const addEligibleCandidate = async (req, res, next) => {
  try {
    const { examId, studentId, eligibilityReason } = req.body;

    const exam = await Exam.findById(examId);
    if (!exam) {
      return res.status(404).json({
        success: false,
        message: 'Exam not found'
      });
    }

    const student = await Student.findOne({ studentId });
    if (!student) {
      return res.status(404).json({
        success: false,
        message: 'Student not found'
      });
    }

    const existingEligibility = await EligibleCandidate.findOne({
      exam: examId,
      student: student._id
    });

    if (existingEligibility) {
      return res.status(400).json({
        success: false,
        message: 'Student is already marked as eligible for this exam'
      });
    }

    const eligibleCandidate = new EligibleCandidate({
      exam: examId,
      student: student._id,
      eligibilityReason: eligibilityReason || 'Regular Student',
      addedBy: req.user.id
    });

    await eligibleCandidate.save();

    const populatedCandidate = await EligibleCandidate.findById(eligibleCandidate._id)
      .populate('student')
      .populate('exam');

    res.status(201).json({
      success: true,
      data: populatedCandidate,
      message: 'Student added to eligible candidates list'
    });

  } catch (error) {
    next(error);
  }
};

const getEligibleCandidates = async (req, res, next) => {
  try {
    const { examId } = req.params;

    const eligibleCandidates = await EligibleCandidate.find({ exam: examId })
      .populate('student')
      .populate('exam')
      .populate('addedBy', 'name studentId')
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      count: eligibleCandidates.length,
      data: eligibleCandidates
    });

  } catch (error) {
    next(error);
  }
};

const removeEligibleCandidate = async (req, res, next) => {
  try {
    const { id } = req.params;

    const eligibleCandidate = await EligibleCandidate.findById(id);

    if (!eligibleCandidate) {
      return res.status(404).json({
        success: false,
        message: 'Eligible candidate record not found'
      });
    }

    await EligibleCandidate.findByIdAndDelete(id);

    res.json({
      success: true,
      message: 'Student removed from eligible candidates list'
    });

  } catch (error) {
    next(error);
  }
};

const bulkAddEligibleCandidates = async (req, res, next) => {
  try {
    const { examId, studentIds } = req.body;

    const exam = await Exam.findById(examId);
    if (!exam) {
      return res.status(404).json({
        success: false,
        message: 'Exam not found'
      });
    }

    const students = await Student.find({ studentId: { $in: studentIds } });
    
    const eligibleCandidates = [];
    const errors = [];

    for (const studentId of studentIds) {
      const student = students.find(s => s.studentId === studentId);
      
      if (!student) {
        errors.push(`Student ${studentId} not found`);
        continue;
      }

      const existing = await EligibleCandidate.findOne({
        exam: examId,
        student: student._id
      });

      if (!existing) {
        const eligibleCandidate = new EligibleCandidate({
          exam: examId,
          student: student._id,
          eligibilityReason: 'Bulk Upload',
          addedBy: req.user.id
        });
        eligibleCandidates.push(eligibleCandidate);
      }
    }

    if (eligibleCandidates.length > 0) {
      await EligibleCandidate.insertMany(eligibleCandidates);
    }

    res.json({
      success: true,
      data: {
        added: eligibleCandidates.length,
        errors: errors,
        totalProcessed: studentIds.length
      },
      message: `Successfully added ${eligibleCandidates.length} students to eligible candidates`
    });

  } catch (error) {
    next(error);
  }
};

module.exports = {
  addEligibleCandidate,
  getEligibleCandidates,
  removeEligibleCandidate,
  bulkAddEligibleCandidates
};