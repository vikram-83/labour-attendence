const router = require('express').Router();
const { submit, getResultsForSession } = require('../controllers/quizController');
const protect = require('../middleware/authMiddleware');

router.use(protect);
router.post('/submit', submit);
router.get('/results/:sessionId', getResultsForSession);

module.exports = router;
