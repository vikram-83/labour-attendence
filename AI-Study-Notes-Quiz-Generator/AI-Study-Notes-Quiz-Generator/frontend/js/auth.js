/* login + register forms */
redirectIfLoggedIn();

function bindAuthForm(formId, handler) {
  const form = document.getElementById(formId);
  if (!form) return;
  const errBox = document.getElementById('form-error');
  const btn = form.querySelector('button[type=submit]');
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    errBox.hidden = true;
    btn.disabled = true;
    const original = btn.textContent;
    btn.textContent = 'Please wait…';
    try {
      const data = await handler(Object.fromEntries(new FormData(form)));
      Auth.save(data.token, data.user);
      window.location.href = pagePath('dashboard.html');
    } catch (err) {
      errBox.textContent = err.message;
      errBox.hidden = false;
      btn.disabled = false;
      btn.textContent = original;
    }
  });
}

bindAuthForm('login-form', (v) => api.login({ email: v.email, password: v.password }));
bindAuthForm('register-form', (v) => {
  if (v.password !== v.confirm) throw new Error('Passwords do not match');
  return api.register({ name: v.name, email: v.email, password: v.password });
});
