import { store } from './store.js';
import { getChapter, LEVEL_INFO } from './data.js';

export function switchView(viewId) {
  document.querySelectorAll('.view-section').forEach((v) => v.classList.remove('active'));
  document.getElementById(viewId)?.classList.add('active');
  store.state.currentView = viewId;
  store.emit('view');
}

export function switchChapterTab(tabName) {
  store.state.currentTab = tabName;
  document.querySelectorAll('.tab-btn').forEach((btn) => {
    btn.classList.toggle('active', btn.getAttribute('data-tab') === tabName);
  });
  const showChapters = tabName === 'chapters';
  document.getElementById('chaptersContent').hidden = !showChapters;
  document.getElementById('bookmarksContent').hidden = showChapters;
  store.emit('tab');
}

export function refreshResumeBanner() {
  const banner = document.getElementById('resumeBanner');
  if (!banner) return;
  const session = store.state.session;
  const chapter = session ? getChapter(session.chapter) : null;
  if (!session || !chapter) {
    banner.hidden = true;
    return;
  }
  const levelName = LEVEL_INFO[session.level]?.name ?? '';
  banner.hidden = false;
  banner.innerHTML = `
    <div class="resume-info">
      <strong>Resume Quiz</strong><br>
      Chapter ${session.chapter}: ${chapter.name} ·
      ${levelName} · Question ${session.questionIndex + 1}
    </div>
    <button class="btn-primary" id="resumeBtn" type="button"
            style="width:auto; white-space:nowrap;">Resume →</button>
  `;
  document.getElementById('resumeBtn')?.addEventListener('click', resumeSavedSession);
}

function resumeSavedSession() {
  const session = store.state.session;
  if (!session) return;
  store.update(
    {
      currentChapter: session.chapter,
      currentLevel: session.level,
      currentQuestionIndex: session.questionIndex,
      session: null
    },
    'session'
  );
  switchView('quiz-play-view');
}
