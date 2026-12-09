const multer = require('multer');
const path = require('path');
const crypto = require('crypto');
const fs = require('fs');

const uploadDir = path.join(__dirname, '..', 'uploads');
fs.mkdirSync(uploadDir, { recursive: true });

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, uploadDir),
  filename: (req, file, cb) => cb(null, `${Date.now()}-${crypto.randomBytes(6).toString('hex')}.pdf`),
});

const fileFilter = (req, file, cb) => {
  const isPdf = file.mimetype === 'application/pdf' && file.originalname.toLowerCase().endsWith('.pdf');
  if (!isPdf) return cb(new Error('Only PDF files are allowed'));
  cb(null, true);
};

const maxMb = parseInt(process.env.MAX_FILE_SIZE_MB || '20', 10);

module.exports = multer({ storage, fileFilter, limits: { fileSize: maxMb * 1024 * 1024, files: 1 } }).single('file');
