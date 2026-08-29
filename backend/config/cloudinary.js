const upload = async (file) => ({
  url: file?.path || file?.url || null,
  publicId: file?.filename || null
});

module.exports = { upload };
