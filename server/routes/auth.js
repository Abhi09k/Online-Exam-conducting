const express = require('express');
const {
  registerStudent,
  loginStudent,
  getMe
} = require('../controllers/authController');
const auth = require('../middleware/auth');

const router = express.Router();

router.post('/register', registerStudent);
router.post('/login', loginStudent);
router.get('/me', auth, getMe);

module.exports = router;