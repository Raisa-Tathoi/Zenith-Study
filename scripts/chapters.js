import { CHAPTERS, LEVEL_INFO, getChapter, getQuestions } from './data.js';
import { store } from './store.js';
import { chapterAverage } from './progress.js';
import { switchView } from './views.js';

const chapterQuestionCount = (id) =>
  [1, 2, 3, 4].reduce((sum, level) => sum + getQuestions(id, level).length, 0);

export function renderChapterGrid() {
  const grid = document.getElementById('chapterGrid');
  if (!grid) return;
  grid.innerHTML = CHAPTERS.map((c) => {
    const pct = chapterAverage(c.id);
    return `
      <div class="chapter-card" data-chapter-id="${c.id}">
        <span class="chapter-num">Chapter ${c.id}</span>
        <h4>${c.name}</h4>
        <div class="mini-bar">
          <div class="mini-bar-track"><div class="mini-bar-fill" style="width:${pct}%"></div></div>
          <span class="mini-bar-percent">${pct}%</span>
        </div>
        <p class="card-meta">${chapterQuestionCount(c.id)} questions</p>
      </div>
    `;
  }).join('');
}

export function handleChapterGridClick(evt) {
  const card = evt.target.closest('[data-chapter-id]');
  if (!card) return;
  const chapterId = Number(card.getAttribute('data-chapter-id'));
  if (!getChapter(chapterId)) return;
  store.state.currentChapter = chapterId;
  switchView('levels-view');
}

const levelStatus = (unlocked, score) => {
  if (!unlocked) return 'Locked';
  if (score == null) return 'Available';
  if (score >= 100) return '✓ Complete · 100%';
  return `Best: ${score}%`;
};

export function renderLevelGrid() {
  const grid = document.getElementById('levelGrid');
  const title = document.getElementById('chapterTitle');
  if (!grid) return;

  const chapterId = store.state.currentChapter;
  const chapter = getChapter(chapterId);
  const progress = store.chapterProgress(chapterId);
  if (title && chapter) title.textContent = `Chapter ${chapterId}: ${chapter.name}`;

  grid.innerHTML = [1, 2, 3, 4]
    .map((level) => {
      const info = LEVEL_INFO[level];
      const unlocked = level <= progress.unlockedLevels;
      const status = levelStatus(unlocked, progress.scores[level]);
      const clickAttr = unlocked ? `data-level="${level}"` : '';
      return `
        <div class="level-card ${info.tier} ${unlocked ? '' : 'locked'}" ${clickAttr}>
          <span class="level-badge badge-${info.tier}">${info.label}</span>
          <h4>${info.name}</h4>
          <p class="card-meta">${status} · ${getQuestions(chapterId, level).length} q</p>
        </div>
      `;
    })
    .join('');
}

export function handleLevelGridClick(evt) {
  const card = evt.target.closest('[data-level]');
  if (!card) return;
  store.update(
    {
      currentLevel: Number(card.getAttribute('data-level')),
      currentQuestionIndex: 0,
      questionScores: [],
      session: null
    },
    'session'
  );
  switchView('quiz-play-view');
}

export function returnToLevels() {
  store.update({ session: null }, 'session');
  switchView('levels-view');
}
