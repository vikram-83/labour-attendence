exports.toReport = (rows = []) => ({ generatedAt: new Date().toISOString(), rows });
