const mongoose = require('mongoose');

const answerSchema = new mongoose.Schema(
  {
    questionIndex: Number,
    selected: { type: Number, default: -1 }, // -1 = unanswered
    correct: Number,
    isCorrect: Boolean,
  },
  { _id: false }
);

const quizResultSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    sessionId: { type: mongoose.Schema.Types.ObjectId, ref: 'StudySession', required: true, index: true },
    score: { type: Number, required: true },
    totalQuestions: { type: Number, required: true },
    percentage: { type: Number, required: true },
    timeTakenSeconds: { type: Number, default: 0 },
    answers: [answerSchema],
  },
  { timestamps: true }
);

module.exports = mongoose.model('QuizResult', quizResultSchema);
