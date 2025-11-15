const express = require('express');
const {
  generateHallTicket,
  getHallTicketsByStudent,
  getAllHallTickets,
  verifyHallTicket,
  getHallTicket,
  getHallTicketStats
} = require('../controllers/hallTicketController');
const auth = require('../middleware/auth');

const router = express.Router();

router.post('/generate', auth, generateHallTicket);
router.post('/verify', auth, verifyHallTicket);
router.get('/stats', auth, getHallTicketStats);
router.get('/student/:studentId', auth, getHallTicketsByStudent);
router.get('/', auth, getAllHallTickets);
router.get('/:id', auth, getHallTicket);

module.exports = router;