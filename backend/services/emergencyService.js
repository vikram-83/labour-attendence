exports.createAlert = (payload = {}) => ({ ...payload, status: "open", createdAt: new Date() });
