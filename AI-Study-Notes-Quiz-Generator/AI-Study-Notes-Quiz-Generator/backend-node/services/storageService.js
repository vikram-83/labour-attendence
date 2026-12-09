const fs = require('fs/promises');

/** Delete a temporary uploaded file; never throws. */
exports.deleteFile = async (filePath) => {
  if (!filePath) return;
  try {
    await fs.unlink(filePath);
  } catch (err) {
    if (err.code !== 'ENOENT') console.warn('Could not delete temp file:', err.message);
  }
};
