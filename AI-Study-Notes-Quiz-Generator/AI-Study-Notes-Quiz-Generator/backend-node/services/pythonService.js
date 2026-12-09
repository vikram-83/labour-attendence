const axios = require('axios');
const fs = require('fs');
const FormData = require('form-data');
const { AppError } = require('../utils/apiResponse');

const client = axios.create({
  baseURL: process.env.PYTHON_SERVICE_URL || 'http://127.0.0.1:8000',
  timeout: parseInt(process.env.PYTHON_TIMEOUT_MS || '300000', 10),
  maxBodyLength: Infinity,
});

const handleError = (err) => {
  if (err.response) {
    const detail = err.response.data && err.response.data.detail;
    const msg = typeof detail === 'string' ? detail : 'AI service rejected the request';
    return new AppError(msg, err.response.status >= 500 ? 502 : err.response.status);
  }
  if (err.code === 'ECONNREFUSED') return new AppError('AI service is not running. Start backend-python on port 8000.', 503);
  if (err.code === 'ECONNABORTED') return new AppError('AI service timed out. Try a smaller document.', 504);
  return new AppError(`AI service error: ${err.message}`, 502);
};

exports.generateFromPdf = async (filePath, originalName, { numQuestions, title }) => {
  try {
    const form = new FormData();
    form.append('file', fs.createReadStream(filePath), { filename: originalName, contentType: 'application/pdf' });
    form.append('num_questions', String(numQuestions));
    if (title) form.append('title', title);
    const { data } = await client.post('/api/generate/pdf', form, { headers: form.getHeaders() });
    return data;
  } catch (err) {
    throw handleError(err);
  }
};

exports.generateFromText = async (text, { numQuestions, title }) => {
  try {
    const { data } = await client.post('/api/generate/text', { text, title: title || null, numQuestions });
    return data;
  } catch (err) {
    throw handleError(err);
  }
};
