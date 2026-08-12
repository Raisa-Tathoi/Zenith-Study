import { CHAPTERS } from './data.js';

const STORAGE_KEY = 'zenith';
const LEVELS = [1, 2, 3, 4];
const emptyXpAwarded = () => Object.fromEntries(LEVELS.map((lv) => [lv, []]));
const emptyChapter = () => ({
  scores: { 1: null, 2: null, 3: null, 4: null },
  unlockedLevels: 1,
  xpAwarded: emptyXpAwarded()
});
const emptyProgress = () => Object.fromEntries(CHAPTERS.map((c) => [c.id, emptyChapter()]));

class Store {
  #listeners = new Map();

  constructor() {
    if (Store.instance) return Store.instance;
    Store.instance = this;

    const saved = this.#readPersisted();
    this.state = {
      userName: saved.userName ?? '',
      xp: saved.xp ?? 0,
      progress: { ...emptyProgress(), ...(saved.progress ?? {}) },
      bookmarks: saved.bookmarks ?? [],
      session: saved.session ?? null,
      currentView: 'hub-view',
      currentChapter: 1,
      currentLevel: 1,
      currentQuestionIndex: 0,
      currentTab: 'chapters',
      questionScores: [],
      xpThisRun: 0
    };
  }

  on(event, cb) {
    if (!this.#listeners.has(event)) this.#listeners.set(event, new Set());
    this.#listeners.get(event).add(cb);
    return () => this.#listeners.get(event).delete(cb);
  }

  emit(event) {
    this.#listeners.get(event)?.forEach((cb) => cb(this.state));
  }

  update(patch, ...events) {
    Object.assign(this.state, patch);
    this.persist();
    events.forEach((e) => this.emit(e));
  }

  persist() {
    const { userName, xp, progress, bookmarks, session } = this.state;
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({ userName, xp, progress, bookmarks, session })
    );
  }

  chapterProgress(chapterId) {
    if (!this.state.progress[chapterId]) this.state.progress[chapterId] = emptyChapter();
    const p = this.state.progress[chapterId];
    if (!p.xpAwarded) p.xpAwarded = emptyXpAwarded();
    LEVELS.forEach((lv) => {
      if (!Array.isArray(p.xpAwarded[lv])) p.xpAwarded[lv] = [];
    });
    return p;
  }

  hasXpAwarded(chapterId, level, index) {
    return this.chapterProgress(chapterId).xpAwarded[level].includes(index);
  }

  markXpAwarded(chapterId, level, index) {
    const arr = this.chapterProgress(chapterId).xpAwarded[level];
    if (!arr.includes(index)) arr.push(index);
  }

  isBookmarked(chapter, level, index) {
    return this.state.bookmarks.some(
      (b) => b.chapter === chapter && b.level === level && b.index === index
    );
  }

  #readPersisted() {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEY)) ?? {};
    } catch {
      return {};
    }
  }
}

export const store = new Store();
