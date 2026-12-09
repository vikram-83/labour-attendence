exports.success = (res, data = {}, message = 'OK', status = 200) =>
  res.status(status).json({ success: true, message, data });

exports.failure = (res, message = 'Something went wrong', status = 400, errors) =>
  res.status(status).json({ success: false, message, ...(errors ? { errors } : {}) });

exports.AppError = class AppError extends Error {
  constructor(message, status = 400) {
    super(message);
    this.status = status;
  }
};
