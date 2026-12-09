if (requireAuth()) {
  renderNav('history.html');
  const body = document.getElementById('history-body');

  async function load() {
    try {
      const { history, recentResults } = await api.getHistory();
      if (!history.length) {
        body.innerHTML = `<div class="empty"><h3>Nothing here yet</h3><p>Your study sets and quiz scores will show up here.</p><a class="btn btn-primary" href="upload.html">Create notes</a></div>`;
        return;
      }
      body.innerHTML = `
        <div class="card table-wrap"><table class="table">
          <thead><tr><th>Study set</th><th>Source</th><th>Created</th><th>Attempts</th><th>Best</th><th></th></tr></thead>
          <tbody>${history.map((s) => `<tr>
            <td><strong>${esc(s.title)}</strong><div class="small muted">${s.conceptCount} concepts · ${s.questionCount} questions</div></td>
            <td><span class="badge badge-${esc(s.sourceType)}">${s.sourceType === 'pdf' ? 'PDF' : 'Text'}</span></td>
            <td>${fmtDate(s.createdAt)}</td><td>${s.attempts}</td>
            <td>${s.bestScore === null ? '—' : `<span class="score-chip ${scoreClass(s.bestScore)}">${s.bestScore}%</span>`}</td>
            <td style="white-space:nowrap"><a class="btn btn-sm" href="notes.html?id=${s._id}">Notes</a>
              <a class="btn btn-sm btn-primary" href="quiz.html?id=${s._id}">Quiz</a>
              <button class="btn btn-sm btn-danger" data-del="${s._id}" type="button">Delete</button></td></tr>`).join('')}</tbody></table></div>
        <h2 style="margin-top:2.5rem">Recent quiz results</h2>
        ${recentResults.length ? `<div class="card table-wrap"><table class="table"><thead><tr><th>Study set</th><th>Score</th><th>Time</th><th>Date</th></tr></thead><tbody>
          ${recentResults.map((r) => `<tr><td>${esc(r.sessionTitle)}</td><td><span class="score-chip ${scoreClass(r.percentage)}">${r.score}/${r.totalQuestions} (${r.percentage}%)</span></td><td>${r.timeTakenSeconds || 0}s</td><td>${fmtDate(r.createdAt)}</td></tr>`).join('')}
        </tbody></table></div>` : '<p class="muted">No quizzes taken yet.</p>'}`;

      body.querySelectorAll('[data-del]').forEach((b) => b.addEventListener('click', async () => {
        if (!confirm('Delete this study set and its quiz results?')) return;
        try { await api.deleteSession(b.dataset.del); toast('Study set deleted'); load(); } catch (err) { toast(err.message, 'error'); }
      }));
    } catch (err) { body.innerHTML = `<div class="alert alert-error">${esc(err.message)}</div>`; }
  }
  load();
}
