const AUTOCLOSE_MS = 2000;

const TIERS = [
  { min: 80, icon: '✦', title: 'Excellent' },
  { min: 60, icon: '✓', title: 'Good Work' },
  { min: 0,  icon: '✧', title: 'Keep Going' }
];

const tierFor = (pct) => TIERS.find((t) => pct >= t.min);

export function showCelebration(scorePercent, xpGained) {
  const { icon, title } = tierFor(scorePercent);
  const xpLine = xpGained > 0 ? `<p class="score-highlight">+${xpGained} XP</p>` : '';
  const overlay = document.createElement('div');
  overlay.className = 'celebration-overlay';
  overlay.innerHTML = `
    <div class="celebration-card">
      <span class="celebration-icon">${icon}</span>
      <h3>${title}</h3>
      <p>${scorePercent}% on this answer</p>
      ${xpLine}
      <button type="button" data-close-celebration>Continue</button>
    </div>
  `;

  const close = () => overlay.remove();
  overlay.addEventListener('click', (evt) => {
    if (evt.target === overlay || evt.target.hasAttribute('data-close-celebration')) close();
  });
  document.body.appendChild(overlay);
  setTimeout(close, AUTOCLOSE_MS);
}
