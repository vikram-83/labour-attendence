if (requireAuth()) {
  renderNav('dashboard.html');
  (async function init() {
    document.getElementById('welcome').textContent = `Welcome back, ${(Auth.user?.name || 'student').split(' ')[0]}`;
    try {
      const [{ stats }, { history }] = await Promise.all([api.getProfile(), api.getHistory()]);
      document.getElementById('stat-sessions').textContent = stats.sessions;
      document.getElementById('stat-quizzes').textContent = stats.quizzesTaken;
      document.getElementById('stat-avg').textContent = `${stats.averageScore}%`;
      document.getElementById('stat-best').textContent = `${stats.bestScore}%`;

      const list = document.getElementById('recent');
      if (!history.length) {
        list.innerHTML = `<div class="empty" style="grid-column:1/-1"><h3>No study sets yet</h3><p>Upload a PDF or paste your notes to create your first set.</p><a class="btn btn-primary" href="upload.html">Create notes</a></div>`;
        return;
      }
      list.innerHTML = history.slice(0, 6).map(sessionCard).join('');
    } catch (err) { toast(err.message, 'error'); }
  })();
}

function sessionCard(s) {
  const score = s.lastScore === null ? '<span class="badge">Not attempted</span>' : `<span class="score-chip ${scoreClass(s.lastScore)}">Last: ${s.lastScore}%</span>`;
  return `<article class="card session-card">
    <div class="session-meta"><span class="badge badge-${esc(s.sourceType)}">${s.sourceType === 'pdf' ? 'PDF' : 'Text'}</span><span>${fmtDate(s.createdAt)}</span></div>
    <h3>${esc(s.title)}</h3>
    <div class="session-meta"><span>${s.conceptCount} concepts</span><span>${s.questionCount} questions</span>${score}</div>
    <div class="session-actions">
      <a class="btn btn-sm" href="notes.html?id=${s._id}">Read notes</a>
      <a class="btn btn-sm btn-primary" href="quiz.html?id=${s._id}">Take quiz</a>
    </div></article>`;
}
