const User = require('../models/User');
const generateToken = require('../utils/generateToken');
const { success, failure } = require('../utils/apiResponse');

const publicUser = (u) => ({ id: u._id, name: u.name, email: u.email, createdAt: u.createdAt });

exports.register = async (req, res, next) => {
  try {
    const { name, email, password } = req.body;
    if (!name || !email || !password) return failure(res, 'Name, email and password are required', 400);
    if (password.length < 6) return failure(res, 'Password must be at least 6 characters', 400);

    if (await User.findOne({ email: email.toLowerCase() })) return failure(res, 'Email already registered', 409);

    const user = await User.create({ name, email, password });
    return success(res, { token: generateToken(user._id), user: publicUser(user) }, 'Registered successfully', 201);
  } catch (err) {
    next(err);
  }
};

exports.login = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) return failure(res, 'Email and password are required', 400);

    const user = await User.findOne({ email: email.toLowerCase() }).select('+password');
    if (!user || !(await user.matchPassword(password))) return failure(res, 'Invalid email or password', 401);

    return success(res, { token: generateToken(user._id), user: publicUser(user) }, 'Logged in');
  } catch (err) {
    next(err);
  }
};

exports.me = async (req, res) => success(res, { user: publicUser(req.user) });
