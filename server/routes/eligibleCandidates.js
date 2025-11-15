const express = require('express');
const {
  addEligibleCandidate,
  getEligibleCandidates,
  removeEligibleCandidate,
  bulkAddEligibleCandidates
} = require('../controllers/eligibleCandidateController');
const auth = require('../middleware/auth');

const router = express.Router();

router.post('/', auth, addEligibleCandidate);
router.post('/bulk', auth, bulkAddEligibleCandidates);
router.get('/exam/:examId', auth, getEligibleCandidates);
router.delete('/:id', auth, removeEligibleCandidate);

module.exports = router;