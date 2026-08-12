import { store } from './store.js';
import { returnToLevels } from './chapters.js';

export function showLevelCompleteCard(avgPercent, xpEarnedThisRun, onRetry) {
  const isPerfect = avgPercent >= 100;
  const icon = isPerfect ? '✦' : '↻';
  const title = isPerfect ? 'Level Complete' : 'Try Again?';
  const xpLine =
    xpEarnedThisRun > 0
      ? `<p class="score-highlight">+${xpEarnedThisRun} XP earned</p>`
      : '';
  const totalXpLine = `<p class="total-xp">Total XP: ${store.state.xp}</p>`;
  const actions = isPerfect
    ? `<button type="button" data-action="continue">Continue</button>`
    : `
      <button type="button" data-action="retry">Retry Now</button>
      <button type="button" data-action="continue" class="btn-secondary">Back to Levels</button>
    `;

  const overlay = document.createElement('div');
  overlay.className = 'celebration-overlay level-complete-overlay';
  overlay.innerHTML = `
    <div class="celebration-card level-complete-card">
      <span class="celebration-icon">${icon}</span>
      <h3>${title}</h3>
      <p class="score-percent">${avgPercent}%</p>
      ${xpLine}
      ${totalXpLine}
      <div class="level-complete-actions">${actions}</div>
    </div>
  `;

  overlay.addEventListener('click', (evt) => {
    const action = evt.target.getAttribute?.('data-action');
    if (!action) return;
    overlay.remove();
    if (action === 'retry') onRetry();
    else returnToLevels();
  });

  document.body.appendChild(overlay);
}
