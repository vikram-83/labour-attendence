const router = require('express').Router();
const { generate, getSession, deleteSession } = require('../controllers/studyController');
const protect = require('../middleware/authMiddleware');
const upload = require('../middleware/uploadMiddleware');

router.use(protect);
router.post('/generate', upload, generate); // multipart: file | JSON-like fields: text
router.get('/:id', getSession);
router.delete('/:id', deleteSession);

module.exports = router;
