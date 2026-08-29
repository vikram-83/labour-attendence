exports.startOfDay = (date = new Date()) => new Date(new Date(date).setHours(0, 0, 0, 0));
exports.endOfDay = (date = new Date()) => new Date(new Date(date).setHours(23, 59, 59, 999));
