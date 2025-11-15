const express = require('express');
const {
  createExam,
  getExams,
  getExam,
  updateExam,
  deleteExam,
  getActiveExams
} = require('../controllers/examController');
const auth = require('../middleware/auth');

const router = express.Router();

router.route('/')
  .post(auth, createExam)
  .get(auth, getExams);

router.route('/active')
  .get(auth, getActiveExams);

router.route('/:id')
  .get(auth, getExam)
  .put(auth, updateExam)
  .delete(auth, deleteExam);

module.exports = router;