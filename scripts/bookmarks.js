import { store } from './store.js';
import { getChapter, LEVEL_INFO } from './data.js';
import { switchView } from './views.js';

export function updateBookmarkButton(chapter, level, index) {
  const btn = document.getElementById('bookmarkBtn');
  if (!btn) return;
  const bookmarked = store.isBookmarked(chapter, level, index);
  btn.textContent = bookmarked ? '★ Bookmarked' : '☆ Bookmark';
  btn.classList.toggle('bookmarked', bookmarked);
}

export function toggleBookmark(chapter, level, index, questionText) {
  const list = store.state.bookmarks;
  const idx = list.findIndex(
    (b) => b.chapter === chapter && b.level === level && b.index === index
  );
  if (idx >= 0) {
    list.splice(idx, 1);
  } else {
    list.push({
      chapter,
      level,
      index,
      chapterName: getChapter(chapter)?.name ?? '',
      levelName: LEVEL_INFO[level]?.name ?? '',
      questionText: (questionText || '').slice(0, 150),
      savedAt: new Date().toISOString()
    });
  }
  store.persist();
  store.emit('bookmarks');
  updateBookmarkButton(chapter, level, index);
}

export function renderBookmarksList() {
  const container = document.getElementById('bookmarksList');
  if (!container) return;
  const items = store.state.bookmarks;
  if (!items.length) {
    container.innerHTML =
      '<p class="empty-state">No bookmarked questions yet. ' +
      'Bookmark questions during quizzes to review them here.</p>';
    return;
  }
  container.innerHTML = items
    .map(
      (entry, pos) => `
    <div class="bookmark-item" data-jump-index="${pos}">
      <div>
        <div class="bm-info">${entry.questionText || 'Question'}${entry.questionText ? '...' : ''}</div>
        <div class="bm-chapter">
          Chapter ${entry.chapter}: ${entry.chapterName} · ${entry.levelName}
        </div>
      </div>
      <button class="btn-remove-bookmark" data-remove-index="${pos}" title="Remove bookmark">×</button>
    </div>
  `
    )
    .join('');
}

export function handleBookmarksListClick(evt) {
  const remove = evt.target.closest('[data-remove-index]');
  if (remove) {
    evt.stopPropagation();
    const pos = Number(remove.getAttribute('data-remove-index'));
    store.state.bookmarks.splice(pos, 1);
    store.persist();
    store.emit('bookmarks');
    return;
  }
  const item = evt.target.closest('[data-jump-index]');
  if (!item) return;
  const entry = store.state.bookmarks[Number(item.getAttribute('data-jump-index'))];
  if (!entry) return;
  store.update({
    currentChapter: entry.chapter,
    currentLevel: entry.level,
    currentQuestionIndex: entry.index
  });
  switchView('quiz-play-view');
}
