import { CHAPTERS } from './data.js';
import { store } from './store.js';

export const average = (values) => {
  const filtered = values.filter((v) => v !== null && v !== undefined);
  if (!filtered.length) return 0;
  return Math.round(filtered.reduce((a, b) => a + b, 0) / filtered.length);
};

export const chapterAverage = (chapterId) =>
  average(Object.values(store.chapterProgress(chapterId).scores));

export function renderProgressDashboard() {
  const container = document.getElementById('progressBars');
  if (!container) return;
  container.innerHTML = CHAPTERS.map((c) => {
    const pct = chapterAverage(c.id);
    return `
      <div class="progress-item">
        <span class="progress-label">Ch.${c.id}: ${c.name}</span>
        <div class="bar-track"><div class="bar-fill" style="width:${pct}%"></div></div>
        <span class="progress-percent">${pct}%</span>
      </div>
    `;
  }).join('');
}

export function refreshXpDisplay() {
  const label = document.getElementById('xpTotal');
  if (label) label.textContent = String(store.state.xp);
}
