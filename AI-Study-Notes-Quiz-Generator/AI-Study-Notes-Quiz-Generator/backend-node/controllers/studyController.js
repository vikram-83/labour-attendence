const StudySession = require('../models/StudySession');
const QuizResult = require('../models/QuizResult');
const pythonService = require('../services/pythonService');
const { deleteFile } = require('../services/storageService');
const { success, failure } = require('../utils/apiResponse');

const clampQuestions = (n) => Math.max(3, Math.min(30, parseInt(n, 10) || 10));

exports.generate = async (req, res, next) => {
  const file = req.file;
  try {
    const numQuestions = clampQuestions(req.body.numQuestions);
    const title = (req.body.title || '').trim();
    const text = (req.body.text || '').trim();

    let generated;
    if (file) {
      generated = await pythonService.generateFromPdf(file.path, file.originalname, { numQuestions, title });
    } else if (text) {
      if (text.length < 200) return failure(res, 'Please provide at least 200 characters of text', 400);
      generated = await pythonService.generateFromText(text, { numQuestions, title });
    } else {
      return failure(res, 'Upload a PDF or paste some text', 400);
    }

    const session = await StudySession.create({
      userId: req.user._id,
      title: generated.title,
      sourceType: file ? 'pdf' : 'text',
      originalFileName: file ? file.originalname : '',
      summary: generated.summary,
      keyConcepts: generated.keyConcepts,
      questions: generated.questions,
    });

    return success(res, { session }, 'Study session created', 201);
  } catch (err) {
    next(err);
  } finally {
    await deleteFile(file && file.path); // always remove the temp upload
  }
};

exports.getSession = async (req, res, next) => {
  try {
    const session = await StudySession.findOne({ _id: req.params.id, userId: req.user._id });
    if (!session) return failure(res, 'Study session not found', 404);
    return success(res, { session });
  } catch (err) {
    next(err);
  }
};

exports.deleteSession = async (req, res, next) => {
  try {
    const session = await StudySession.findOneAndDelete({ _id: req.params.id, userId: req.user._id });
    if (!session) return failure(res, 'Study session not found', 404);
    await QuizResult.deleteMany({ sessionId: session._id });
    return success(res, {}, 'Study session deleted');
  } catch (err) {
    next(err);
  }
};
