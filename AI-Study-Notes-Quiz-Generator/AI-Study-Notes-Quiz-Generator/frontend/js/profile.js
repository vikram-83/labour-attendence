if (requireAuth()) {
  renderNav('profile.html');

  (async function init() {
    try {
      const { user, stats } = await api.getProfile();
      document.getElementById('p-name').value = user.name;
      document.getElementById('p-email').value = user.email;
      document.getElementById('member-since').textContent = fmtDate(user.createdAt);
      document.getElementById('s-sessions').textContent = stats.sessions;
      document.getElementById('s-quizzes').textContent = stats.quizzesTaken;
      document.getElementById('s-avg').textContent = `${stats.averageScore}%`;
      document.getElementById('s-best').textContent = `${stats.bestScore}%`;
    } catch (err) { toast(err.message, 'error'); }
  })();

  document.getElementById('profile-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    try {
      const { user } = await api.updateProfile({ name: document.getElementById('p-name').value, email: document.getElementById('p-email').value });
      Auth.save(Auth.token, { ...Auth.user, name: user.name, email: user.email });
      toast('Profile updated');
    } catch (err) { toast(err.message, 'error'); }
  });

  document.getElementById('password-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const f = e.target;
    if (f.newPassword.value !== f.confirm.value) return toast('New passwords do not match', 'error');
    try {
      await api.changePassword({ currentPassword: f.currentPassword.value, newPassword: f.newPassword.value });
      f.reset();
      toast('Password changed');
    } catch (err) { toast(err.message, 'error'); }
  });

  document.getElementById('delete-account').addEventListener('click', async () => {
    if (!confirm('Permanently delete your account and all study data? This cannot be undone.')) return;
    try { await api.deleteAccount(); Auth.clear(); window.location.href = '../index.html'; } catch (err) { toast(err.message, 'error'); }
  });
}
