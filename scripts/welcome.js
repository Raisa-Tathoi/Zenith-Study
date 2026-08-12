import { store } from './store.js';

const MIN_NAME_LENGTH = 2;

export function refreshGreeting() {
  const el = document.getElementById('greeting');
  if (!el) return;
  const name = store.state.userName;
  el.textContent = name ? `Hi, ${name}` : '';
}

export function showWelcomeIfNeeded() {
  const overlay = document.getElementById('welcome-overlay');
  const input = document.getElementById('nameInput');
  const form = document.getElementById('welcomeForm');
  const errorNote = document.getElementById('welcomeError');
  if (!overlay || !input || !form) return;

  if (store.state.userName) {
    overlay.hidden = true;
    return;
  }

  overlay.hidden = false;
  input.focus();

  form.addEventListener('submit', (evt) => {
    evt.preventDefault();
    const value = input.value.trim();
    if (value.length < MIN_NAME_LENGTH) {
      if (errorNote) errorNote.textContent = 'Please enter a name with at least 2 characters.';
      input.focus();
      return;
    }
    if (errorNote) errorNote.textContent = '';
    store.update({ userName: value }, 'user');
    overlay.hidden = true;
  });
}
