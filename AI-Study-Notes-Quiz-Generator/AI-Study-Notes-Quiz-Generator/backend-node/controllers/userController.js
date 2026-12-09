const User = require('../models/User');
const StudySession = require('../models/StudySession');
const QuizResult = require('../models/QuizResult');
const { success, failure } = require('../utils/apiResponse');

exports.getProfile = async (req, res, next) => {
  try {
    const [sessions, results] = await Promise.all([
      StudySession.countDocuments({ userId: req.user._id }),
      QuizResult.find({ userId: req.user._id }).select('percentage').lean(),
    ]);
    const avg = results.length ? Math.round(results.reduce((s, r) => s + r.percentage, 0) / results.length) : 0;
    const best = results.length ? Math.max(...results.map((r) => r.percentage)) : 0;
    const u = req.user;
    return success(res, {
      user: { id: u._id, name: u.name, email: u.email, createdAt: u.createdAt },
      stats: { sessions, quizzesTaken: results.length, averageScore: avg, bestScore: best },
    });
  } catch (err) {
    next(err);
  }
};

exports.updateProfile = async (req, res, next) => {
  try {
    const { name, email } = req.body;
    if (name) req.user.name = name;
    if (email && email.toLowerCase() !== req.user.email) {
      if (await User.findOne({ email: email.toLowerCase() })) return failure(res, 'Email already in use', 409);
      req.user.email = email;
    }
    await req.user.save();
    return success(res, { user: { id: req.user._id, name: req.user.name, email: req.user.email } }, 'Profile updated');
  } catch (err) {
    next(err);
  }
};

exports.changePassword = async (req, res, next) => {
  try {
    const { currentPassword, newPassword } = req.body;
    if (!currentPassword || !newPassword) return failure(res, 'Both passwords are required', 400);
    if (newPassword.length < 6) return failure(res, 'New password must be at least 6 characters', 400);

    const user = await User.findById(req.user._id).select('+password');
    if (!(await user.matchPassword(currentPassword))) return failure(res, 'Current password is incorrect', 401);
    user.password = newPassword;
    await user.save();
    return success(res, {}, 'Password changed');
  } catch (err) {
    next(err);
  }
};

exports.deleteAccount = async (req, res, next) => {
  try {
    await Promise.all([
      QuizResult.deleteMany({ userId: req.user._id }),
      StudySession.deleteMany({ userId: req.user._id }),
      User.deleteOne({ _id: req.user._id }),
    ]);
    return success(res, {}, 'Account deleted');
  } catch (err) {
    next(err);
  }
};
