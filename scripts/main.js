import { store } from './store.js';
import { switchView, switchChapterTab, refreshResumeBanner } from './views.js';
import {
  renderChapterGrid,
  renderLevelGrid,
  handleChapterGridClick,
  handleLevelGridClick
} from './chapters.js';
import { renderBookmarksList, handleBookmarksListClick } from './bookmarks.js';
import { renderProgressDashboard, refreshXpDisplay } from './progress.js';
import { renderQuestion } from './quiz.js';
import { showWelcomeIfNeeded, refreshGreeting } from './welcome.js';

const VIEW_RENDERERS = {
  'hub-view': refreshResumeBanner,
  'chapters-view': () => {
    renderChapterGrid();
    if (store.state.currentTab === 'bookmarks') renderBookmarksList();
  },
  'levels-view': renderLevelGrid,
  'quiz-play-view': renderQuestion,
  'progress-view': renderProgressDashboard
};

function subscribeObservers() {
  store.on('view', ({ currentView }) => VIEW_RENDERERS[currentView]?.());
  store.on('xp', refreshXpDisplay);
  store.on('user', refreshGreeting);
  store.on('bookmarks', () => {
    if (store.state.currentTab === 'bookmarks') renderBookmarksList();
  });
  store.on('session', () => {
    if (store.state.currentView === 'hub-view') refreshResumeBanner();
  });
}

function bindGlobalHandlers() {
  document.querySelectorAll('[data-nav]').forEach((el) => {
    el.addEventListener('click', () => switchView(el.getAttribute('data-nav')));
  });
  document.querySelectorAll('.tab-btn').forEach((btn) => {
    btn.addEventListener('click', () => switchChapterTab(btn.getAttribute('data-tab')));
  });
  document.getElementById('chapterGrid')?.addEventListener('click', handleChapterGridClick);
  document.getElementById('levelGrid')?.addEventListener('click', handleLevelGridClick);
  document.getElementById('bookmarksList')?.addEventListener('click', handleBookmarksListClick);
}

function boot() {
  subscribeObservers();
  bindGlobalHandlers();
  showWelcomeIfNeeded();
  refreshGreeting();
  refreshXpDisplay();
  renderChapterGrid();
  refreshResumeBanner();
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', boot);
} else {
  boot();
}
