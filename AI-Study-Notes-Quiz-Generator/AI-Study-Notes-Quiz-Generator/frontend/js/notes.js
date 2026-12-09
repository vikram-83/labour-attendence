if (requireAuth()) {
  renderNav('');
  const id = qs('id');
  let session = null;

  (async function init() {
    if (!id) return fail('No study session selected.');
    try {
      ({ session } = await api.getSession(id));
      render();
    } catch (err) { fail(err.message); }
  })();

  function fail(msg) {
    document.getElementById('content').innerHTML = `<div class="empty"><h3>Could not load notes</h3><p>${esc(msg)}</p><a class="btn" href="dashboard.html">Back to dashboard</a></div>`;
  }

  function render() {
    document.title = `${session.title} · Study Notes`;
    const paragraphs = session.summary.split(/\n{2,}|\n/).filter(Boolean).map((p) => `<p>${esc(p)}</p>`).join('');
    document.getElementById('content').innerHTML = `
      <div class="notes-head">
        <div>
          <span class="badge badge-${esc(session.sourceType)}">${session.sourceType === 'pdf' ? esc(session.originalFileName || 'PDF') : 'Pasted text'}</span>
          <h1 style="margin-top:.6rem"><span class="mark">${esc(session.title)}</span></h1>
        </div>
        <div class="actions">
          <button class="btn" id="download-btn" type="button">Download notes</button>
          <a class="btn btn-primary" href="quiz.html?id=${session._id}">Start quiz</a>
        </div>
      </div>
      <div class="notes-layout">
        <div>
          <h2>Summary</h2>
          <div class="summary">${paragraphs}</div>
          <h2 style="margin-top:2.5rem">Key concepts</h2>
          <div class="concepts">${session.keyConcepts.map((c) => `<article class="concept"><h3>${esc(c.title)}</h3><p>${esc(c.description)}</p></article>`).join('')}</div>
        </div>
        <aside class="card side-panel">
          <h3>This set</h3>
          <div class="row"><span>Key concepts</span><strong>${session.keyConcepts.length}</strong></div>
          <div class="row"><span>Quiz questions</span><strong>${session.questions.length}</strong></div>
          <div class="row"><span>Created</span><strong>${fmtDate(session.createdAt)}</strong></div>
          <a class="btn btn-dark" href="quiz.html?id=${session._id}">Test yourself</a>
          <button class="btn" type="button" onclick="window.print()">Print / save PDF</button>
        </aside>
      </div>`;
    document.getElementById('download-btn').addEventListener('click', downloadNotes);
  }

  function downloadNotes() {
    const md = [`# ${session.title}`, '', '## Summary', '', session.summary, '', '## Key concepts', '',
      ...session.keyConcepts.map((c) => `### ${c.title}\n${c.description}\n`)].join('\n');
    download(`${session.title.replace(/[^\w\- ]+/g, '').trim().replace(/\s+/g, '-') || 'notes'}.md`, md);
    toast('Notes downloaded');
  }
}
