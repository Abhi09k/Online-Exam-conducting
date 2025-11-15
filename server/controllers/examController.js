const Exam = require('../models/Exam');

const createExam = async (req, res, next) => {
  try {
    const { examName, course, semester, subject, date, duration, sets } = req.body;

    if (!examName || !course || !semester || !subject || !date || !duration || !sets) {
      return res.status(400).json({
        success: false,
        message: 'Please provide all required fields'
      });
    }

    if (!Array.isArray(sets) || sets.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'At least one exam set is required'
      });
    }

    for (let set of sets) {
      if (!set.questions || set.questions.length === 0) {
        return res.status(400).json({
          success: false,
          message: `Set ${set.setName} must have at least one question`
        });
      }

      for (let question of set.questions) {
        if (!question.options || question.options.length !== 4) {
          return res.status(400).json({
            success: false,
            message: `Each question must have exactly 4 options`
          });
        }
      }
    }

    const exam = new Exam({
      examName: examName.trim(),
      course: course.trim(),
      semester: semester.trim(),
      subject: subject.trim(),
      date: new Date(date),
      duration: parseInt(duration),
      sets: sets
    });

    await exam.save();

    res.status(201).json({
      success: true,
      data: exam,
      message: 'Exam created successfully'
    });

  } catch (error) {
    next(error);
  }
};

const getExams = async (req, res, next) => {
  try {
    const exams = await Exam.find().sort({ createdAt: -1 });

    res.json({
      success: true,
      count: exams.length,
      data: exams
    });

  } catch (error) {
    next(error);
  }
};

const getExam = async (req, res, next) => {
  try {
    const exam = await Exam.findById(req.params.id);

    if (!exam) {
      return res.status(404).json({
        success: false,
        message: 'Exam not found'
      });
    }

    res.json({
      success: true,
      data: exam
    });

  } catch (error) {
    next(error);
  }
};

const updateExam = async (req, res, next) => {
  try {
    let exam = await Exam.findById(req.params.id);

    if (!exam) {
      return res.status(404).json({
        success: false,
        message: 'Exam not found'
      });
    }

    exam = await Exam.findByIdAndUpdate(
      req.params.id,
      req.body,
      {
        new: true,
        runValidators: true
      }
    );

    res.json({
      success: true,
      data: exam,
      message: 'Exam updated successfully'
    });

  } catch (error) {
    next(error);
  }
};

const deleteExam = async (req, res, next) => {
  try {
    const exam = await Exam.findById(req.params.id);

    if (!exam) {
      return res.status(404).json({
        success: false,
        message: 'Exam not found'
      });
    }

    await Exam.findByIdAndDelete(req.params.id);

    res.json({
      success: true,
      message: 'Exam deleted successfully'
    });

  } catch (error) {
    next(error);
  }
};

const getActiveExams = async (req, res, next) => {
  try {
    const currentDate = new Date();
    const exams = await Exam.find({
      date: { $gte: currentDate },
      isActive: true
    }).sort({ date: 1 });

    res.json({
      success: true,
      count: exams.length,
      data: exams
    });

  } catch (error) {
    next(error);
  }
};

module.exports = {
  createExam,
  getExams,
  getExam,
  updateExam,
  deleteExam,
  getActiveExams
};