const QuizManager = {
  quizzes: [],
  activeQuizId: null,
  designerQuestions: [],
  playerState: {
    quiz: null,
    currentIndex: 0,
    score: 0,
    answers: [], // user selections
    secondsElapsed: 0,
    timerInterval: null,
    hasAnswered: false
  },

  init() {
    this.loadQuizzes();
    this.setupEventListeners();
    this.renderQuizzes();
  },

  loadQuizzes() {
    const saved = localStorage.getItem('study_quizzes');
    if (saved) {
      try {
        this.quizzes = JSON.parse(saved);
      } catch (e) {
        console.error('Failed to load quizzes', e);
        this.quizzes = [];
      }
    } else {
      // Pre-load default 10-question quiz on Learning Science
      this.quizzes = [
        {
          id: 'default_learning_quiz',
          title: 'Learning Science & Cognitive Psychology',
          subject: 'Learning Science',
          lastTaken: null,
          nextReview: null,
          highScore: null,
          questions: [
            {
              question: 'Which technique is defined as reviewing information at increasing time intervals to solidify long-term storage?',
              options: [
                'Cramming',
                'Spaced Repetition',
                'Passively Re-reading',
                'Highlighting notes'
              ],
              correctIndex: 1
            },
            {
              question: 'What is the "forgetting curve" hypothesis?',
              options: [
                'Memory decays exponentially over time if no active review takes place',
                'Memory stays flat forever once learned',
                'Memory improves over time automatically',
                'Forgetting only happens during sleep'
              ],
              correctIndex: 0
            },
            {
              question: 'What does "active recall" entail during study?',
              options: [
                'Passively looking at index cards and saying "I know this"',
                'Staring at highlighted text for 10 minutes',
                'Testing your memory to retrieve facts without looking at the answer',
                'Listening to recorded lectures in the background while coding'
              ],
              correctIndex: 2
            },
            {
              question: 'Which method represents "interleaving" during a math study session?',
              options: [
                'Doing 50 algebra problems, then taking a break',
                'Mixing algebra, calculus, and geometry problems in one study block',
                'Studying algebra only for 4 hours straight',
                'Reading the answers to algebra problems repeatedly'
              ],
              correctIndex: 1
            },
            {
              question: 'How does teaching a concept to someone else consolidate your own knowledge?',
              options: [
                'It is known as the Protégé Effect, forcing active translation and recall',
                'It has no effect on memory consolidation',
                'It only benefits the person listening, not you',
                'It decreases your focus levels'
              ],
              correctIndex: 0
            },
            {
              question: 'What is the Zeigarnik Effect?',
              options: [
                'We remember completed tasks better than incomplete ones',
                'We remember incomplete or interrupted tasks better than completed ones',
                'We forget everything studied in the morning',
                'A tendency to sleep longer after deep learning'
              ],
              correctIndex: 1
            },
            {
              question: 'What happens during deep sleep that is critical for learning?',
              options: [
                'The brain resets and erases everything learned',
                'The brain replicates and doubles target brain cells',
                'Brain patterns consolidate memories, transferring them to long-term storage',
                'It has no cognitive function related to memory'
              ],
              correctIndex: 2
            },
            {
              question: 'Which study method has research consistently graded as having the LOWEST utility for long-term retention?',
              options: [
                'Practice testing / Mock exams',
                'Spaced retrieval practice',
                'Passively re-reading and highlighting textbook pages',
                'Elaborative interrogation'
              ],
              correctIndex: 2
            },
            {
              question: 'What is the standard setup of the Pomodoro Technique?',
              options: [
                'Study for 2 hours, break for 30 minutes',
                'Study for 25 minutes, break for 5 minutes',
                'Study for 10 minutes, break for 10 minutes',
                'Study for 50 minutes, break for 50 minutes'
              ],
              correctIndex: 1
            },
            {
              question: 'What does the term "elaboration" mean when studying a history chapter?',
              options: [
                'Reading the text as fast as possible',
                'Memorizing every word without knowing the context',
                'Connecting new facts to existing knowledge and explaining "why" in your own words',
                'Writing down summary cards with incorrect definitions'
              ],
              correctIndex: 2
            }
          ]
        }
      ];
      this.saveQuizzes();
    }
  },

  saveQuizzes() {
    localStorage.setItem('study_quizzes', JSON.stringify(this.quizzes));
    if (window.app) {
      window.app.updateDashboard();
    }
  },

  setupEventListeners() {
    // Open Create Quiz Panel
    const openCreateBtn = document.getElementById('open-create-quiz-btn');
    const closeDesignerBtn = document.getElementById('quiz-designer-back-btn');
    const cancelDesignerBtn = document.getElementById('cancel-quiz-btn');
    const builderForm = document.getElementById('quiz-builder-form');
    const addQuestionBtn = document.getElementById('designer-add-question-btn');

    if (openCreateBtn) openCreateBtn.onclick = () => this.showDesigner(true);
    if (closeDesignerBtn) closeDesignerBtn.onclick = () => this.showDesigner(false);
    if (cancelDesignerBtn) cancelDesignerBtn.onclick = () => this.showDesigner(false);

    if (addQuestionBtn) {
      addQuestionBtn.onclick = () => this.addDesignerQuestionField();
    }

    if (builderForm) {
      builderForm.onsubmit = (e) => {
        e.preventDefault();
        this.saveCustomQuiz();
      };
    }

    // Quiz Player Panel Close
    const closePlayerBtn = document.getElementById('close-quiz-player-btn');
    if (closePlayerBtn) {
      closePlayerBtn.onclick = () => {
        if (confirm('Exit quiz? Progress will not be saved.')) {
          this.endQuizSession(true);
        }
      };
    }

    // Next Question Button
    const playerNextBtn = document.getElementById('player-next-btn');
    if (playerNextBtn) {
      playerNextBtn.onclick = () => this.handleNextQuestion();
    }

    // Results Done
    const resultsDoneBtn = document.getElementById('results-done-btn');
    if (resultsDoneBtn) {
      resultsDoneBtn.onclick = () => {
        document.getElementById('quiz-results-overlay').classList.add('hidden');
      };
    }
  },

  showDesigner(show) {
    const grid = document.getElementById('quizzes-grid');
    const panel = document.getElementById('quiz-designer-panel');

    if (show) {
      grid.classList.add('hidden');
      panel.classList.remove('hidden');
      this.designerQuestions = [];
      document.getElementById('designer-questions-container').innerHTML = '';
      document.getElementById('quiz-builder-form').reset();
      // Start with 1 question ready
      this.addDesignerQuestionField();
    } else {
      panel.classList.add('hidden');
      grid.classList.remove('hidden');
    }
  },

  addDesignerQuestionField() {
    const container = document.getElementById('designer-questions-container');
    if (!container) return;

    const qIndex = container.children.length;
    const qRow = document.createElement('div');
    qRow.className = 'designer-question-row';
    qRow.dataset.index = qIndex;

    qRow.innerHTML = `
      <div class="designer-question-header">
        <span class="designer-question-title">Question ${qIndex + 1}</span>
        ${qIndex > 0 ? `<div class="designer-remove-question-btn" onclick="this.closest('.designer-question-row').remove(); QuizManager.renumberQuestionFields();"><i data-lucide="minus-circle"></i></div>` : ''}
      </div>
      <div class="form-field" style="margin-bottom: 12px;">
        <label>Question Text</label>
        <input type="text" class="question-text-input" required placeholder="e.g. What is the speed of light?">
      </div>
      <label class="form-field-label" style="font-size:0.85rem; font-weight:600; color:var(--text-secondary);">Options & Correct Choice</label>
      <div class="options-builder-grid">
        <div class="option-input-wrapper">
          <input type="radio" name="correct_${qIndex}" value="0" required checked>
          <input type="text" class="option-text-input" placeholder="Option A" required>
        </div>
        <div class="option-input-wrapper">
          <input type="radio" name="correct_${qIndex}" value="1">
          <input type="text" class="option-text-input" placeholder="Option B" required>
        </div>
        <div class="option-input-wrapper">
          <input type="radio" name="correct_${qIndex}" value="2">
          <input type="text" class="option-text-input" placeholder="Option C" required>
        </div>
        <div class="option-input-wrapper">
          <input type="radio" name="correct_${qIndex}" value="3">
          <input type="text" class="option-text-input" placeholder="Option D" required>
        </div>
      </div>
    `;

    container.appendChild(qRow);
    lucide.createIcons();
  },

  renumberQuestionFields() {
    const container = document.getElementById('designer-questions-container');
    if (!container) return;

    Array.from(container.children).forEach((row, qIndex) => {
      row.dataset.index = qIndex;
      row.querySelector('.designer-question-title').textContent = `Question ${qIndex + 1}`;
      
      // Update radio names
      row.querySelectorAll('input[type="radio"]').forEach(radio => {
        radio.name = `correct_${qIndex}`;
      });
    });
  },

  saveCustomQuiz() {
    const title = document.getElementById('quiz-title-input').value;
    const subject = document.getElementById('quiz-subject-input').value;
    const questionRows = document.querySelectorAll('.designer-question-row');

    if (questionRows.length === 0) {
      alert('Please add at least one question.');
      return;
    }

    const questions = [];
    let isValid = true;

    questionRows.forEach(row => {
      const qText = row.querySelector('.question-text-input').value.trim();
      const optionInputs = row.querySelectorAll('.option-text-input');
      const correctRadio = row.querySelector('input[type="radio"]:checked');

      if (!qText) isValid = false;

      const options = [];
      optionInputs.forEach(opt => {
        if (!opt.value.trim()) isValid = false;
        options.push(opt.value.trim());
      });

      if (!correctRadio) isValid = false;
      const correctIndex = parseInt(correctRadio.value, 10);

      questions.push({
        question: qText,
        options: options,
        correctIndex: correctIndex
      });
    });

    if (!isValid) {
      alert('Please fill out all questions and answers.');
      return;
    }

    const newQuiz = {
      id: 'quiz_' + Date.now(),
      title: title.trim(),
      subject: subject.trim(),
      questions: questions,
      lastTaken: null,
      nextReview: null,
      highScore: null
    };

    this.quizzes.push(newQuiz);
    this.saveQuizzes();
    this.showDesigner(false);
    this.renderQuizzes();
    
    if (window.app) {
      window.app.showToast(`Quiz "${title}" created successfully!`, 'success');
    }
  },

  deleteQuiz(id, event) {
    if (event) event.stopPropagation();
    if (!confirm('Are you sure you want to delete this quiz?')) return;

    const index = this.quizzes.findIndex(q => q.id === id);
    if (index > -1) {
      const quiz = this.quizzes[index];
      this.quizzes.splice(index, 1);
      this.saveQuizzes();
      this.renderQuizzes();
      
      if (window.app) {
        window.app.showToast(`Deleted quiz: ${quiz.title}`, 'info');
      }
    }
  },

  // ACTIVE PLAYBACK
  startQuiz(id, event) {
    if (event) event.stopPropagation();
    const quiz = this.quizzes.find(q => q.id === id);
    if (!quiz) return;

    if (quiz.questions.length === 0) {
      alert('This quiz has no questions!');
      return;
    }

    // Set up player state
    this.playerState.quiz = quiz;
    this.playerState.currentIndex = 0;
    this.playerState.score = 0;
    this.playerState.answers = [];
    this.playerState.secondsElapsed = 0;
    this.playerState.hasAnswered = false;

    // Open overlay UI
    document.getElementById('player-quiz-name').textContent = quiz.title;
    document.getElementById('player-quiz-subject').textContent = quiz.subject;
    document.getElementById('quiz-player-overlay').classList.remove('hidden');

    this.loadQuestion();
    
    // Start timer
    document.getElementById('player-timer-label').innerHTML = `<i data-lucide="hourglass"></i> Time: 0s`;
    lucide.createIcons();

    if (this.playerState.timerInterval) clearInterval(this.playerState.timerInterval);
    this.playerState.timerInterval = setInterval(() => {
      this.playerState.secondsElapsed++;
      document.getElementById('player-timer-label').innerHTML = `<i data-lucide="hourglass"></i> Time: ${this.playerState.secondsElapsed}s`;
      lucide.createIcons();
    }, 1000);
  },

  loadQuestion() {
    const state = this.playerState;
    const qIndex = state.currentIndex;
    const questionsCount = state.quiz.questions.length;

    if (qIndex >= questionsCount) {
      this.endQuizSession(false);
      return;
    }

    const q = state.quiz.questions[qIndex];
    state.hasAnswered = false;

    // Update Progress Bar
    const progressFill = document.getElementById('player-quiz-progress-fill');
    const ratioLabel = document.getElementById('player-question-number-label');
    const percentage = (qIndex / questionsCount) * 100;
    
    if (progressFill) progressFill.style.width = `${percentage}%`;
    if (ratioLabel) ratioLabel.textContent = `Question ${qIndex + 1} of ${questionsCount}`;

    // Load Question Text
    document.getElementById('player-question-text').textContent = q.question;

    // Load Options
    const optionsList = document.getElementById('player-options-list');
    if (optionsList) {
      const letters = ['A', 'B', 'C', 'D'];
      optionsList.innerHTML = q.options.map((option, idx) => `
        <button class="option-btn" onclick="QuizManager.selectOption(${idx})">
          <span class="option-letter">${letters[idx]}</span>
          <span>${option}</span>
        </button>
      `).join('');
    }

    // Hide Next buttons
    document.getElementById('player-next-btn').classList.add('hidden');
    document.getElementById('player-feedback-text').classList.add('hidden');
  },

  selectOption(optionIndex) {
    const state = this.playerState;
    if (state.hasAnswered) return; // Prevent double answering

    state.hasAnswered = true;
    state.answers.push(optionIndex);

    const q = state.quiz.questions[state.currentIndex];
    const isCorrect = optionIndex === q.correctIndex;
    if (isCorrect) state.score++;

    // Highlight button visuals
    const optionBtns = document.querySelectorAll('.option-btn');
    optionBtns.forEach((btn, idx) => {
      btn.style.cursor = 'default';
      if (idx === q.correctIndex) {
        btn.classList.add('correct');
      } else if (idx === optionIndex && !isCorrect) {
        btn.classList.add('incorrect');
      }
    });

    // Display feedback
    const feedbackText = document.getElementById('player-feedback-text');
    if (feedbackText) {
      feedbackText.classList.remove('hidden');
      if (isCorrect) {
        feedbackText.textContent = 'Correct Answer!';
        feedbackText.className = 'answer-feedback-text correct';
      } else {
        feedbackText.textContent = `Incorrect. Correct: ${['A', 'B', 'C', 'D'][q.correctIndex]}`;
        feedbackText.className = 'answer-feedback-text incorrect';
      }
    }

    // Show Next Question
    const nextBtn = document.getElementById('player-next-btn');
    if (nextBtn) {
      nextBtn.classList.remove('hidden');
      const isLast = state.currentIndex === state.quiz.questions.length - 1;
      nextBtn.innerHTML = isLast 
        ? `Finish Quiz <i data-lucide="check"></i>`
        : `Next Question <i data-lucide="arrow-right"></i>`;
      lucide.createIcons();
    }
  },

  handleNextQuestion() {
    this.playerState.currentIndex++;
    const questionsCount = this.playerState.quiz.questions.length;
    
    if (this.playerState.currentIndex >= questionsCount) {
      this.endQuizSession(false);
    } else {
      this.loadQuestion();
    }
  },

  endQuizSession(cancelled = false) {
    if (this.playerState.timerInterval) {
      clearInterval(this.playerState.timerInterval);
      this.playerState.timerInterval = null;
    }

    document.getElementById('quiz-player-overlay').classList.add('hidden');

    if (cancelled) {
      this.playerState.quiz = null;
      return;
    }

    // Calculate score
    const quiz = this.playerState.quiz;
    const score = this.playerState.score;
    const total = quiz.questions.length;
    const pct = Math.round((score / total) * 100);

    // Save history / Spaced Repetition stats
    quiz.lastTaken = Date.now();
    
    // Spaced repetition schedule based on rating
    let daysToAdd = 1;
    if (pct === 100) {
      daysToAdd = 5; // Perfect recall, review in 5 days
    } else if (pct >= 70) {
      daysToAdd = 3; // Good recall, review in 3 days
    }
    quiz.nextReview = Date.now() + (daysToAdd * 24 * 60 * 60 * 1000);

    if (quiz.highScore === null || pct > quiz.highScore) {
      quiz.highScore = pct;
    }

    this.saveQuizzes();
    this.renderQuizzes();

    // Increment completed quizzes in global stats
    const totalTaken = parseInt(localStorage.getItem('quizzes_taken_total') || '0', 10);
    localStorage.setItem('quizzes_taken_total', (totalTaken + 1).toString());

    // Show Results Card
    document.getElementById('results-score-badge').textContent = `${score}/${total}`;
    document.getElementById('results-percentage-badge').textContent = `${pct}%`;
    
    const commentEl = document.getElementById('results-comment');
    if (pct === 100) {
      commentEl.textContent = 'Flawless score! You have completely mastered this subject.';
    } else if (pct >= 70) {
      commentEl.textContent = 'Great work! You have a solid grasp of this material.';
    } else {
      commentEl.textContent = 'Keep practicing! Reviewing these concepts will help commit them to memory.';
    }

    // Spaced Rep text
    const schedEl = document.getElementById('spaced-rep-schedule-text');
    schedEl.textContent = `Next review set for ${new Date(quiz.nextReview).toLocaleDateString(undefined, {month: 'short', day: 'numeric'})}. We'll remind you in the dashboard!`;

    document.getElementById('quiz-results-overlay').classList.remove('hidden');

    if (window.app) {
      window.app.updateDashboard();
    }
  },

  getReadyForReviewQuizzes() {
    const now = Date.now();
    return this.quizzes.filter(q => q.nextReview && now >= q.nextReview);
  },

  renderQuizzes() {
    const container = document.getElementById('quizzes-grid');
    if (!container) return;

    if (this.quizzes.length === 0) {
      container.innerHTML = `
        <div class="empty-state">
          <i data-lucide="graduation-cap"></i>
          <p>No quizzes created. Click "Make New Quiz" to test your knowledge!</p>
        </div>
      `;
      lucide.createIcons();
      return;
    }

    container.innerHTML = this.quizzes.map(quiz => {
      const isReviewReady = quiz.nextReview && Date.now() >= quiz.nextReview;
      const progressLabel = quiz.highScore !== null ? `Best Score: ${quiz.highScore}%` : 'Not taken yet';
      
      let statusHtml = '';
      if (isReviewReady) {
        statusHtml = `<span class="quiz-status-indicator ready"><span class="pulse-dot"></span> Ready for Review</span>`;
      } else if (quiz.nextReview) {
        const reviewDate = new Date(quiz.nextReview).toLocaleDateString(undefined, {month: 'short', day: 'numeric'});
        statusHtml = `<span class="quiz-status-indicator waiting"><i data-lucide="calendar" style="width:12px;"></i> Next: ${reviewDate}</span>`;
      } else {
        statusHtml = `<span class="quiz-status-indicator waiting">Fresh Deck</span>`;
      }

      return `
        <div class="quiz-card glass-panel" onclick="QuizManager.startQuiz('${quiz.id}')">
          <div class="quiz-card-header">
            <span class="quiz-subject">${quiz.subject}</span>
            ${quiz.id !== 'default_learning_quiz' ? `
              <div class="quiz-delete-btn" onclick="QuizManager.deleteQuiz('${quiz.id}', event)">
                <i data-lucide="trash-2" style="width:16px;"></i>
              </div>
            ` : '<span>Preloaded</span>'}
          </div>
          <h4 class="quiz-title">${quiz.title}</h4>
          <p class="quiz-stats">${quiz.questions.length} questions • ${progressLabel}</p>
          <div class="quiz-card-footer">
            ${statusHtml}
            <button class="btn btn-primary btn-sm" onclick="QuizManager.startQuiz('${quiz.id}', event)">
              <i data-lucide="play" style="width:12px;"></i> Start
            </button>
          </div>
        </div>
      `;
    }).join('');

    lucide.createIcons();
  }
};
