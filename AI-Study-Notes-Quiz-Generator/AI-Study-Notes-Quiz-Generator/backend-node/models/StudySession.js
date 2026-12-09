const mongoose = require('mongoose');

const keyConceptSchema = new mongoose.Schema(
  { title: { type: String, required: true }, description: { type: String, required: true } },
  { _id: false }
);

const questionSchema = new mongoose.Schema(
  {
    question: { type: String, required: true },
    options: {
      type: [String],
      validate: { validator: (v) => v.length === 4, message: 'Each question needs exactly 4 options' },
    },
    correctAnswer: { type: Number, required: true, min: 0, max: 3 },
    explanation: { type: String, default: '' },
  },
  { _id: false }
);

const studySessionSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    title: { type: String, required: true, trim: true },
    sourceType: { type: String, enum: ['pdf', 'text'], required: true },
    originalFileName: { type: String, default: '' },
    summary: { type: String, required: true },
    keyConcepts: { type: [keyConceptSchema], default: [] },
    questions: { type: [questionSchema], default: [] },
  },
  { timestamps: true }
);

module.exports = mongoose.model('StudySession', studySessionSchema);
