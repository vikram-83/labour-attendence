if (requireAuth()) {
  renderNav('upload.html');

  let mode = 'pdf';
  let selectedFile = null;
  const MAX_MB = 20;

  const tabs = document.querySelectorAll('[data-tab]');
  const panes = { pdf: document.getElementById('pane-pdf'), text: document.getElementById('pane-text') };
  const dz = document.getElementById('dropzone');
  const fileInput = document.getElementById('file-input');
  const pill = document.getElementById('file-pill');
  const errBox = document.getElementById('form-error');

  tabs.forEach((t) => t.addEventListener('click', () => {
    mode = t.dataset.tab;
    tabs.forEach((x) => x.classList.toggle('active', x === t));
    Object.entries(panes).forEach(([k, el]) => (el.hidden = k !== mode));
    errBox.hidden = true;
  }));

  dz.addEventListener('click', () => fileInput.click());
  dz.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); fileInput.click(); } });
  ['dragenter', 'dragover'].forEach((ev) => dz.addEventListener(ev, (e) => { e.preventDefault(); dz.classList.add('drag'); }));
  ['dragleave', 'drop'].forEach((ev) => dz.addEventListener(ev, (e) => { e.preventDefault(); dz.classList.remove('drag'); }));
  dz.addEventListener('drop', (e) => setFile(e.dataTransfer.files[0]));
  fileInput.addEventListener('change', () => setFile(fileInput.files[0]));
  document.getElementById('remove-file').addEventListener('click', () => setFile(null));

  function setFile(file) {
    errBox.hidden = true;
    if (file) {
      if (!file.name.toLowerCase().endsWith('.pdf')) return showError('Only PDF files are supported.');
      if (file.size > MAX_MB * 1024 * 1024) return showError(`File is larger than ${MAX_MB} MB.`);
    }
    selectedFile = file || null;
    pill.hidden = !selectedFile;
    dz.hidden = !!selectedFile;
    if (selectedFile) document.getElementById('file-name').textContent = `${selectedFile.name} (${(selectedFile.size / 1048576).toFixed(2)} MB)`;
  }

  const textArea = document.getElementById('text-input');
  const counter = document.getElementById('char-count');
  textArea.addEventListener('input', () => (counter.textContent = `${textArea.value.length.toLocaleString()} characters`));

  function showError(msg) { errBox.textContent = msg; errBox.hidden = false; }

  document.getElementById('upload-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    errBox.hidden = true;
    const fd = new FormData();
    fd.append('numQuestions', document.getElementById('num-questions').value);
    const title = document.getElementById('title').value.trim();
    if (title) fd.append('title', title);

    if (mode === 'pdf') {
      if (!selectedFile) return showError('Choose a PDF to upload.');
      fd.append('file', selectedFile);
    } else {
      const text = textArea.value.trim();
      if (text.length < 200) return showError('Paste at least 200 characters of text.');
      fd.append('text', text);
    }

    const btn = document.getElementById('submit-btn');
    btn.disabled = true;
    showLoading('Building your study set…', 'Reading the material, writing notes and drafting questions. This can take up to a minute.');
    try {
      const { session } = mode === 'pdf' ? await api.generateFromPdf(fd) : await api.generateFromText(fd);
      window.location.href = `notes.html?id=${session._id}`;
    } catch (err) {
      hideLoading();
      btn.disabled = false;
      showError(err.message);
    }
  });
}
