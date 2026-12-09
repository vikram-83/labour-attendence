const router = require('express').Router();
const { getHistory } = require('../controllers/historyController');
const protect = require('../middleware/authMiddleware');

router.get('/', protect, getHistory);

module.exports = router;
