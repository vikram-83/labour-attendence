const StudySession = require('../models/StudySession');
const QuizResult = require('../models/QuizResult');
const { success, failure } = require('../utils/apiResponse');

exports.submit = async (req, res, next) => {
  try {
    const { sessionId, answers, timeTakenSeconds } = req.body;
    if (!sessionId || !Array.isArray(answers)) return failure(res, 'sessionId and answers[] are required', 400);

    const session = await StudySession.findOne({ _id: sessionId, userId: req.user._id });
    if (!session) return failure(res, 'Study session not found', 404);

    // score is computed on the server so it can't be tampered with
    const detailed = session.questions.map((q, i) => {
      const selected = Number.isInteger(answers[i]) ? answers[i] : -1;
      return { questionIndex: i, selected, correct: q.correctAnswer, isCorrect: selected === q.correctAnswer };
    });
    const score = detailed.filter((a) => a.isCorrect).length;
    const total = session.questions.length;

    const result = await QuizResult.create({
      userId: req.user._id,
      sessionId: session._id,
      score,
      totalQuestions: total,
      percentage: total ? Math.round((score / total) * 100) : 0,
      timeTakenSeconds: Math.max(0, parseInt(timeTakenSeconds, 10) || 0),
      answers: detailed,
    });

    return success(res, { result }, 'Quiz submitted', 201);
  } catch (err) {
    next(err);
  }
};

exports.getResultsForSession = async (req, res, next) => {
  try {
    const results = await QuizResult.find({ userId: req.user._id, sessionId: req.params.sessionId }).sort('-createdAt');
    return success(res, { results });
  } catch (err) {
    next(err);
  }
};
