const StudySession = require('../models/StudySession');
const QuizResult = require('../models/QuizResult');
const { success } = require('../utils/apiResponse');

exports.getHistory = async (req, res, next) => {
  try {
    const sessions = await StudySession.find({ userId: req.user._id })
      .select('title sourceType originalFileName createdAt keyConcepts questions')
      .sort('-createdAt')
      .lean();

    const results = await QuizResult.find({ userId: req.user._id }).sort('-createdAt').lean();
    const bySession = {};
    results.forEach((r) => {
      const k = String(r.sessionId);
      (bySession[k] = bySession[k] || []).push(r);
    });

    const history = sessions.map((s) => {
      const attempts = bySession[String(s._id)] || [];
      return {
        _id: s._id,
        title: s.title,
        sourceType: s.sourceType,
        originalFileName: s.originalFileName,
        createdAt: s.createdAt,
        conceptCount: s.keyConcepts.length,
        questionCount: s.questions.length,
        attempts: attempts.length,
        bestScore: attempts.length ? Math.max(...attempts.map((a) => a.percentage)) : null,
        lastScore: attempts.length ? attempts[0].percentage : null,
      };
    });

    const recentResults = results.slice(0, 10).map((r) => ({
      ...r,
      sessionTitle: (sessions.find((s) => String(s._id) === String(r.sessionId)) || {}).title || 'Deleted session',
    }));

    return success(res, { history, recentResults });
  } catch (err) {
    next(err);
  }
};
