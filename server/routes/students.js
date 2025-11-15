const express = require('express');
const {
  getStudents,
  getStudent,
  updateStudent,
  deleteStudent,
  getStudentStats
} = require('../controllers/studentController');
const auth = require('../middleware/auth');

const router = express.Router();

router.route('/')
  .get(auth, getStudents);

router.route('/stats')
  .get(auth, getStudentStats);

router.route('/:id')
  .get(auth, getStudent)
  .put(auth, updateStudent)
  .delete(auth, deleteStudent);

module.exports = router;