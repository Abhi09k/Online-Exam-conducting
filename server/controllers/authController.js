const Student = require('../models/Student');
const jwt = require('jsonwebtoken');

const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRE,
  });
};

const registerStudent = async (req, res, next) => {
  try {
    const { studentId, name, email, password, course, semester, rollNumber } = req.body;

    if (!studentId || !name || !email || !password || !course || !semester || !rollNumber) {
      return res.status(400).json({
        success: false,
        message: 'Please provide all required fields'
      });
    }

    const studentExists = await Student.findOne({
      $or: [
        { email: email.toLowerCase() },
        { studentId },
        { rollNumber }
      ]
    });

    if (studentExists) {
      let field = '';
      if (studentExists.email === email.toLowerCase()) field = 'Email';
      else if (studentExists.studentId === studentId) field = 'Student ID';
      else field = 'Roll Number';

      return res.status(400).json({
        success: false,
        message: `${field} already exists`
      });
    }

    const student = await Student.create({
      studentId: studentId.trim(),
      name: name.trim(),
      email: email.toLowerCase().trim(),
      password,
      course,
      semester,
      rollNumber: rollNumber.trim()
    });

    const token = generateToken(student._id);

    res.status(201).json({
      success: true,
      data: {
        _id: student._id,
        studentId: student.studentId,
        name: student.name,
        email: student.email,
        course: student.course,
        semester: student.semester,
        rollNumber: student.rollNumber,
        token: token
      },
      message: 'Student registered successfully'
    });

  } catch (error) {
    next(error);
  }
};

const loginStudent = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Please provide email and password'
      });
    }

    const student = await Student.findOne({ 
      email: email.toLowerCase().trim() 
    }).select('+password');

    if (!student) {
      return res.status(401).json({
        success: false,
        message: 'Invalid credentials'
      });
    }

    const isPasswordMatch = await student.matchPassword(password);

    if (!isPasswordMatch) {
      return res.status(401).json({
        success: false,
        message: 'Invalid credentials'
      });
    }

    const token = generateToken(student._id);

    res.json({
      success: true,
      data: {
        _id: student._id,
        studentId: student.studentId,
        name: student.name,
        email: student.email,
        course: student.course,
        semester: student.semester,
        rollNumber: student.rollNumber,
        token: token
      },
      message: 'Login successful'
    });

  } catch (error) {
    next(error);
  }
};

const getMe = async (req, res, next) => {
  try {
    const student = await Student.findById(req.user.id);

    if (!student) {
      return res.status(404).json({
        success: false,
        message: 'Student not found'
      });
    }

    res.json({
      success: true,
      data: student
    });

  } catch (error) {
    next(error);
  }
};

module.exports = {
  registerStudent,
  loginStudent,
  getMe
};