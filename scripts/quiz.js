import { LEVEL_INFO, PASS_THRESHOLD, XP_MULTIPLIER, getQuestions } from './data.js';
import { store } from './store.js';
import { showCelebration } from './celebration.js';
import { toggleBookmark } from './bookmarks.js';
import { average } from './progress.js';
import { showLevelCompleteCard } from './levelComplete.js';

const currentQuestion = () => {
  const qs = getQuestions(store.state.currentChapter, store.state.currentLevel);
  return qs[store.state.currentQuestionIndex] || null;
};

const promptText = (q) => q?.question || 'Question';

function buildHeader(question) {
  const { currentChapter, currentLevel, currentQuestionIndex } = store.state;
  const questions = getQuestions(currentChapter, currentLevel);
  const bookmarked = store.isBookmarked(currentChapter, currentLevel, currentQuestionIndex);
  const bookmarkCls = bookmarked ? 'btn-bookmark bookmarked' : 'btn-bookmark';
  const bookmarkLabel = bookmarked ? '★ Bookmarked' : '☆ Bookmark';
  return `
    <div class="quiz-info">
      <span class="level-name">${LEVEL_INFO[currentLevel].name}</span>
      <span class="question-counter">${currentQuestionIndex + 1}/${questions.length}</span>
    </div>
    <div class="question-header">
      <div class="question-text">${promptText(question)}</div>
      <button class="${bookmarkCls}" id="bookmarkBtn" type="button">${bookmarkLabel}</button>
    </div>
  `;
}

const BODY_BUILDERS = {
  mcq: (q) => `
    <div class="options-grid" id="optionsGrid">
      ${(q.options || [])
        .map(
          (opt, idx) => `
        <button class="option-btn" type="button" data-option-index="${idx}">
          ${String.fromCharCode(65 + idx)}. ${opt}
        </button>
      `
        )
        .join('')}
    </div>
  `,
  fill: (q) => `
    <div class="fill-sentence">
      ${(q.sentence || [])
        .map((w) => (w === '___' ? '<span class="fill-blank" id="blankSlot">&nbsp;</span>' : `<span>${w}</span>`))
        .join(' ')}
    </div>
    <div class="word-bank" id="wordBank">
      ${(q.wordBank || []).map((w) => `<span class="word-chip" data-word="${w}">${w}</span>`).join('')}
    </div>
    <button class="back-btn" id="clearFillBtn" type="button">Clear</button>
  `,
  written: () => `
    <textarea class="cam-textarea" id="camAnswer" placeholder="Write your answer..."></textarea>
    <button class="btn-primary" id="submitWrittenBtn" type="button" style="width:auto;">Submit</button>
  `
};

const bodyFor = (q) => {
  const type = LEVEL_INFO[store.state.currentLevel].type;
  return (BODY_BUILDERS[type] || BODY_BUILDERS.written)(q);
};

function buildFooter() {
  const { currentChapter, currentLevel, currentQuestionIndex } = store.state;
  const total = getQuestions(currentChapter, currentLevel).length;
  const isLast = currentQuestionIndex >= total - 1;
  const btnId = isLast ? 'finishBtn' : 'nextQBtn';
  const label = isLast ? 'Complete Level' : 'Next →';
  return `
    <div class="feedback-box" id="feedbackBox" hidden></div>
    <div class="explanation-box" id="explanationBox" hidden>
      <div class="exp-label">Explanation</div>
      <div class="exp-text" id="explanationText"></div>
    </div>
    <button class="btn-primary" id="${btnId}" type="button" hidden>${label}</button>
  `;
}

export function renderQuestion() {
  const panel = document.getElementById('quizPanel');
  if (!panel) return;
  const { currentChapter, currentLevel, currentQuestionIndex } = store.state;
  const questions = getQuestions(currentChapter, currentLevel);
  if (!questions.length) {
    panel.innerHTML =
      '<p class="empty-state">No questions available for this level yet.<br>' +
      'Edit <code>scripts/data.js</code> to add more.</p>';
    return;
  }
  if (currentQuestionIndex >= questions.length) return finishLevel();

  const question = currentQuestion();
  panel.innerHTML = `
    <div class="quiz-area">
      ${buildHeader(question)}
      ${bodyFor(question)}
      ${buildFooter()}
    </div>
  `;
  attachDelegate(panel, question);
  saveResumeSession();
}

function saveResumeSession() {
  store.update(
    {
      session: {
        chapter: store.state.currentChapter,
        level: store.state.currentLevel,
        questionIndex: store.state.currentQuestionIndex
      }
    },
    'session'
  );
}

function attachDelegate(panel, question) {
  panel.addEventListener(
    'click',
    (evt) => {
      const t = evt.target;
      if (t.id === 'bookmarkBtn') {
        return toggleBookmark(
          store.state.currentChapter,
          store.state.currentLevel,
          store.state.currentQuestionIndex,
          promptText(question)
        );
      }
      if (t.id === 'nextQBtn') return goToNext();
      if (t.id === 'finishBtn') return finishLevel();
      if (t.id === 'clearFillBtn') return clearFillWord();
      if (t.id === 'submitWrittenBtn') return submitWritten();

      const opt = t.closest?.('[data-option-index]');
      if (opt && !opt.disabled) return submitMcq(Number(opt.getAttribute('data-option-index')), question);

      const chip = t.closest?.('[data-word]');
      if (chip && !chip.classList.contains('used')) return submitFill(chip.getAttribute('data-word'), question);
    },
    { once: false }
  );
}

function submitMcq(chosen, question) {
  const correctIdx = typeof question.correct === 'number' ? question.correct : 0;
  document.querySelectorAll('#optionsGrid .option-btn').forEach((btn, idx) => {
    btn.disabled = true;
    if (idx === correctIdx) btn.classList.add('correct');
    else if (idx === chosen) btn.classList.add('wrong');
  });
  const correct = chosen === correctIdx;
  recordAnswer(correct, correct ? 100 : 0, question.explanation || '');
}

function submitFill(word, question) {
  const slot = document.getElementById('blankSlot');
  if (slot) slot.textContent = word;
  document.querySelectorAll('.word-chip').forEach((c) => c.classList.add('used'));
  const correct = word === question.correct;
  recordAnswer(correct, correct ? 100 : 0, question.explanation || '');
}

function clearFillWord() {
  const slot = document.getElementById('blankSlot');
  if (slot) slot.textContent = ' ';
  document.querySelectorAll('.word-chip').forEach((c) => c.classList.remove('used'));
}

function submitWritten() {
  const question = currentQuestion();
  const textarea = document.getElementById('camAnswer');
  const answer = textarea ? textarea.value.trim() : '';
  if (answer.length < 5) {
    showFeedback('Please provide a more detailed answer.');
    return;
  }
  const keywords = question.markscheme || [];
  const hits = keywords.filter((kw) => answer.toLowerCase().includes(kw.toLowerCase()));
  const score = keywords.length ? Math.round((hits.length / keywords.length) * 100) : 0;
  const symbol = score >= PASS_THRESHOLD ? '✓' : '!';
  showFeedback(`<strong>${symbol} ${score}%</strong> · Keywords matched: ${hits.join(', ') || 'none'}`);
  recordAnswer(score >= PASS_THRESHOLD, score, question.explanation || '');
}

function showFeedback(html) {
  const box = document.getElementById('feedbackBox');
  if (!box) return;
  box.hidden = false;
  box.innerHTML = html;
}

function showExplanation(text) {
  if (!text) return;
  const box = document.getElementById('explanationBox');
  const target = document.getElementById('explanationText');
  if (!box || !target) return;
  target.textContent = text;
  box.hidden = false;
}

function recordAnswer(isCorrect, scorePercent, explanationText) {
  const feedback = document.getElementById('feedbackBox');
  if (feedback?.hidden) {
    feedback.hidden = false;
    feedback.innerHTML = isCorrect ? 'Correct.' : 'Incorrect.';
  }
  showExplanation(explanationText);

  if (isCorrect) {
    const { currentChapter, currentLevel, currentQuestionIndex } = store.state;
    const alreadyAwarded = store.hasXpAwarded(currentChapter, currentLevel, currentQuestionIndex);
    let xpGained = 0;
    if (!alreadyAwarded) {
      xpGained = Math.round(scorePercent * XP_MULTIPLIER);
      store.markXpAwarded(currentChapter, currentLevel, currentQuestionIndex);
      store.update(
        {
          xp: store.state.xp + xpGained,
          xpThisRun: store.state.xpThisRun + xpGained
        },
        'xp'
      );
    }
    showCelebration(scorePercent, xpGained);
  }
  store.state.questionScores.push(scorePercent);
  store.persist();

  const advance = document.getElementById('nextQBtn') || document.getElementById('finishBtn');
  if (advance) advance.hidden = false;
}

function goToNext() {
  store.state.currentQuestionIndex += 1;
  renderQuestion();
}

function retryLevel() {
  store.update(
    { currentQuestionIndex: 0, questionScores: [], xpThisRun: 0, session: null },
    'session'
  );
  renderQuestion();
}

function finishLevel() {
  const avg = average(store.state.questionScores);
  const { currentChapter, currentLevel, xpThisRun } = store.state;
  const chapter = store.chapterProgress(currentChapter);
  const previousBest = chapter.scores[currentLevel];
  if (previousBest == null || avg > previousBest) chapter.scores[currentLevel] = avg;
  if (avg >= PASS_THRESHOLD && currentLevel < 4) {
    chapter.unlockedLevels = Math.max(chapter.unlockedLevels, currentLevel + 1);
  }
  store.update({ questionScores: [], xpThisRun: 0, session: null }, 'session');
  showLevelCompleteCard(avg, xpThisRun, retryLevel);
}
