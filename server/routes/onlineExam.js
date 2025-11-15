const express = require('express');
const {
  startOnlineExam,
  submitAnswer,
  submitExam,
  getExamAttempt,
  getStudentExamAttempts,
  getExamResults
} = require('../controllers/onlineExamController');
const auth = require('../middleware/auth');

const router = express.Router();

router.post('/start', auth, startOnlineExam);
router.post('/submit-answer', auth, submitAnswer);
router.post('/submit-exam', auth, submitExam);
router.get('/attempt/:attemptId', auth, getExamAttempt);
router.get('/my-attempts', auth, getStudentExamAttempts);
router.get('/results/:examId', auth, getExamResults);

module.exports = router;