if (requireAuth()) {
  renderNav('');
  const id = qs('id');
  const root = document.getElementById('quiz-root');
  const LETTERS = ['A', 'B', 'C', 'D'];
  let session, current = 0, answers = [], startedAt = Date.now();

  (async function init() {
    if (!id) return fail('No study session selected.');
    try {
      ({ session } = await api.getSession(id));
      if (!session.questions.length) return fail('This set has no questions.');
      answers = new Array(session.questions.length).fill(-1);
      renderQuestion();
    } catch (err) { fail(err.message); }
  })();

  function fail(msg) { root.innerHTML = `<div class="empty"><h3>Quiz unavailable</h3><p>${esc(msg)}</p><a class="btn" href="dashboard.html">Back to dashboard</a></div>`; }

  function renderQuestion() {
    const q = session.questions[current];
    const total = session.questions.length;
    const picked = answers[current];
    const answered = picked !== -1; // an answer locks the question and reveals the explanation

    root.innerHTML = `
      <div class="quiz-top"><span>${esc(session.title)}</span><span>Question ${current + 1} of ${total}</span></div>
      <div class="progress" role="progressbar" aria-valuemin="0" aria-valuemax="${total}" aria-valuenow="${current + (answered ? 1 : 0)}"><span style="width:${((current + (answered ? 1 : 0)) / total) * 100}%"></span></div>
      <div class="card">
        <p class="q-text">${esc(q.question)}</p>
        <div class="options">
          ${q.options.map((o, i) => {
            let cls = '';
            if (answered) cls = i === q.correctAnswer ? 'correct' : i === picked ? 'wrong' : '';
            return `<button type="button" class="option ${cls}" data-i="${i}" ${answered ? 'disabled' : ''}><span class="letter">${LETTERS[i]}</span><span>${esc(o)}</span></button>`;
          }).join('')}
        </div>
        ${answered ? `<div class="explain"><strong>${picked === q.correctAnswer ? 'Correct.' : 'Not quite.'}</strong> ${esc(q.explanation || '')}</div>` : ''}
      </div>
      <div class="quiz-nav">
        <button class="btn" id="prev" type="button" ${current === 0 ? 'disabled' : ''}>Previous</button>
        <button class="btn btn-primary" id="next" type="button" ${answered ? '' : 'disabled'}>${current === total - 1 ? 'Finish quiz' : 'Next question'}</button>
      </div>`;

    root.querySelectorAll('.option').forEach((b) => b.addEventListener('click', () => { answers[current] = Number(b.dataset.i); renderQuestion(); }));
    document.getElementById('prev').addEventListener('click', () => { current--; renderQuestion(); });
    document.getElementById('next').addEventListener('click', () => (current === total - 1 ? finish() : (current++, renderQuestion())));
  }

  async function finish() {
    const total = session.questions.length;
    const score = answers.filter((a, i) => a === session.questions[i].correctAnswer).length; // checked against correctAnswer index
    const pct = Math.round((score / total) * 100);
    const seconds = Math.round((Date.now() - startedAt) / 1000);

    root.innerHTML = `<div class="card result">
      <p class="muted">Your score</p>
      <div class="big"><span class="mark">${score}/${total}</span></div>
      <p class="verdict">${pct}% · ${pct >= 80 ? 'Excellent work.' : pct >= 60 ? 'Solid. Review the misses below.' : 'Keep going. Re-read the notes and try again.'}</p>
      <p class="small muted" id="save-status"><span class="spinner"></span> Saving result…</p>
      <div class="result-actions">
        <a class="btn" href="notes.html?id=${id}">Review notes</a>
        <button class="btn btn-primary" id="retry" type="button">Retake quiz</button>
        <a class="btn btn-dark" href="history.html">View history</a>
      </div>
      <div class="review">${session.questions.map((q, i) => {
        const ok = answers[i] === q.correctAnswer;
        return `<div class="review-item ${ok ? '' : 'bad'}"><strong>${i + 1}. ${esc(q.question)}</strong>
          <p>Your answer: ${answers[i] === -1 ? 'none' : esc(q.options[answers[i]])}</p>
          ${ok ? '' : `<p>Correct answer: <strong>${esc(q.options[q.correctAnswer])}</strong></p>`}
          <p class="muted">${esc(q.explanation || '')}</p></div>`;
      }).join('')}</div></div>`;
    document.getElementById('retry').addEventListener('click', () => { current = 0; answers = new Array(total).fill(-1); startedAt = Date.now(); renderQuestion(); });

    const status = document.getElementById('save-status');
    try {
      await api.submitQuiz({ sessionId: id, answers, timeTakenSeconds: seconds });
      status.textContent = `Result saved · ${seconds}s`;
    } catch (err) { status.textContent = `Could not save result: ${err.message}`; }
  }
}
