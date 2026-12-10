import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const form = document.querySelector('#password-reset-form');
const message = document.querySelector('#reset-message');
const description = document.querySelector('#reset-description');
let supabase = null;
try {
  const cfg = await import('./config.js');
  if (cfg.SUPABASE_URL && cfg.SUPABASE_ANON_KEY) {
    supabase = createClient(cfg.SUPABASE_URL, cfg.SUPABASE_ANON_KEY);
  }
} catch {}

if (!supabase) {
  description.textContent = 'Password reset is not connected yet.';
  message.textContent = 'Customer accounts need Supabase to be connected.';
} else {
  const { data, error } = await supabase.auth.getSession();
  if (error || !data.session) {
    description.textContent = 'This reset link may have expired or already been used.';
    message.textContent = 'Request a new password reset link from the sign-in page.';
  } else {
    form.hidden = false;
  }
}

document.querySelectorAll('[data-toggle-password]').forEach(button => button.addEventListener('click', () => {
  const input = button.closest('.password-field').querySelector('input');
  const show = input.type === 'password';
  input.type = show ? 'text' : 'password';
  button.setAttribute('aria-label', show ? 'Hide password' : 'Show password');
  button.title = show ? 'Hide password' : 'Show password';
  button.querySelector('.eye-slash').hidden = show;
}));

form.addEventListener('submit', async event => {
  event.preventDefault();
  const password = form.elements.password.value;
  if (password !== form.elements.confirm_password.value) {
    message.textContent = 'The passwords do not match.';
    return;
  }
  message.textContent = 'Saving your new password…';
  const { error } = await supabase.auth.updateUser({ password });
  if (error) {
    message.textContent = error.message;
    return;
  }
  await supabase.auth.signOut({ scope: 'local' });
  form.hidden = true;
  description.textContent = 'Your password has been updated. You can now sign in with it.';
  message.textContent = 'Password updated successfully.';
});
