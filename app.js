const App = {
  quotes: [
    "\"The secret of getting ahead is getting started.\" — Mark Twain",
    "\"It always seems impossible until it's done.\" — Nelson Mandela",
    "\"Focus on being productive instead of busy.\" — Tim Ferriss",
    "\"Small daily improvements over time lead to stunning results.\" — Robin Sharma",
    "\"Do what you can, with what you have, where you are.\" — Theodore Roosevelt",
    "\"The capacity to learn is a gift; the ability to learn is a skill; the willingness to learn is a choice.\" — Brian Herbert"
  ],

  init() {
    this.setupTheme();
    this.setupNavigation();
    this.setupDashboardWidget();
    this.initQuotes();
    
    // Initialize components
    TodoManager.init();
    PomodoroTimer.init();
    FlashcardManager.init();
    QuizManager.init();

    this.updateDashboard();
    
    // Initialize Lucide icons on boot
    lucide.createIcons();

    this.showToast('Welcome to Antigravity Study!', 'info');
  },

  setupTheme() {
    const themeBtn = document.getElementById('theme-toggle');
    if (!themeBtn) return;

    // Check saved theme or system preference
    const savedTheme = localStorage.getItem('study_theme');
    const systemDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    
    const setDarkTheme = (isDark) => {
      if (isDark) {
        document.body.className = 'dark-theme';
        themeBtn.querySelector('span').textContent = 'Light Mode';
        localStorage.setItem('study_theme', 'dark');
      } else {
        document.body.className = 'light-theme';
        themeBtn.querySelector('span').textContent = 'Dark Mode';
        localStorage.setItem('study_theme', 'light');
      }
      lucide.createIcons();
    };

    if (savedTheme === 'light') {
      setDarkTheme(false);
    } else if (savedTheme === 'dark') {
      setDarkTheme(true);
    } else {
      setDarkTheme(systemDark); // default to system preference
    }

    themeBtn.onclick = () => {
      const isCurrentlyDark = document.body.classList.contains('dark-theme');
      setDarkTheme(!isCurrentlyDark);
    };
  },

  setupNavigation() {
    const navItems = document.querySelectorAll('.nav-item');
    navItems.forEach(item => {
      item.onclick = (e) => {
        const tab = e.currentTarget.dataset.tab;
        this.switchTab(tab);
      };
    });
  },

  switchTab(tabId) {
    // Sync nav button states
    const navItems = document.querySelectorAll('.nav-item');
    navItems.forEach(item => {
      if (item.dataset.tab === tabId) {
        item.classList.add('active');
      } else {
        item.classList.remove('active');
      }
    });

    // Sync views container
    const views = document.querySelectorAll('.view-section');
    views.forEach(view => {
      if (view.id === `${tabId}-view`) {
        view.classList.add('active');
      } else {
        view.classList.remove('active');
      }
    });

    // Update greeting title on top bar based on active tab
    const titleEl = document.getElementById('greeting-title');
    if (titleEl) {
      switch(tabId) {
        case 'dashboard':
          titleEl.textContent = 'Dashboard & Summary';
          break;
        case 'planner':
          titleEl.textContent = 'Study Planner';
          break;
        case 'pomodoro':
          titleEl.textContent = 'Focus Pomodoro';
          break;
        case 'flashcards':
          titleEl.textContent = 'Study Flashcards';
          break;
        case 'quizzes':
          titleEl.textContent = 'Spaced Repetition Quizzes';
          break;
      }
    }

    // Special trigger actions when entering views
    if (tabId === 'dashboard') {
      this.updateDashboard();
    } else if (tabId === 'planner') {
      TodoManager.render();
      TodoManager.renderFilters();
    } else if (tabId === 'flashcards') {
      FlashcardManager.renderDecks();
      // Reset view to deck list just in case they left it on deck editor
      document.getElementById('deck-editor-container').classList.add('hidden');
      document.getElementById('decks-grid').classList.remove('hidden');
    } else if (tabId === 'quizzes') {
      QuizManager.renderQuizzes();
      document.getElementById('quiz-designer-panel').classList.add('hidden');
      document.getElementById('quizzes-grid').classList.remove('hidden');
    }

    lucide.createIcons();
  },

  initQuotes() {
    const quoteEl = document.getElementById('motivation-quote');
    if (quoteEl) {
      const idx = Math.floor(Math.random() * this.quotes.length);
      quoteEl.textContent = this.quotes[idx];
    }
  },

  setupDashboardWidget() {
    // Quick focus stats or actions
  },

  updateDashboard() {
    // 1. Core counters
    const tasksCompleted = TodoManager.tasks.filter(t => t.completed).length;
    const pomodoroSessions = PomodoroTimer.completedSessionsToday;
    const cardsStudied = localStorage.getItem('flashcards_reviewed_total') || '0';
    const quizzesTaken = localStorage.getItem('quizzes_taken_total') || '0';

    const tasksCompletedEl = document.getElementById('stats-tasks-completed');
    const pomodoroSessionsEl = document.getElementById('stats-pomodoro-sessions');
    const cardsStudiedEl = document.getElementById('stats-cards-studied');
    const quizzesTakenEl = document.getElementById('stats-quizzes-taken');

    if (tasksCompletedEl) tasksCompletedEl.textContent = tasksCompleted;
    if (pomodoroSessionsEl) pomodoroSessionsEl.textContent = pomodoroSessions;
    if (cardsStudiedEl) cardsStudiedEl.textContent = cardsStudied;
    if (quizzesTakenEl) quizzesTakenEl.textContent = quizzesTaken;

    // 2. Circular progress bar for today's tasks
    const todayTasks = TodoManager.tasks; // Simply evaluate all tasks for simplicity
    const totalCount = todayTasks.length;
    
    let percentage = 0;
    if (totalCount > 0) {
      percentage = Math.round((tasksCompleted / totalCount) * 100);
    }

    const ring = document.getElementById('dashboard-progress-ring');
    const pctText = document.getElementById('dashboard-progress-percentage');
    const ratioText = document.getElementById('dashboard-tasks-ratio');

    if (pctText) pctText.textContent = `${percentage}%`;
    if (ratioText) ratioText.textContent = `${tasksCompleted} of ${totalCount}`;

    if (ring) {
      const radius = 50;
      const circumference = 2 * Math.PI * radius; // ~314.16
      const offset = circumference - (percentage / 100) * circumference;
      ring.style.strokeDashoffset = offset;
    }

    // 3. Subject distribution badges
    const subDistContainer = document.getElementById('dashboard-subject-distribution');
    if (subDistContainer) {
      if (totalCount === 0) {
        subDistContainer.innerHTML = '';
      } else {
        const subjects = TodoManager.getSubjects();
        subDistContainer.innerHTML = subjects.map(sub => {
          const count = todayTasks.filter(t => t.subject === sub).length;
          return `<span class="subject-tag-badge">${sub} (${count})</span>`;
        }).join('');
      }
    }

    // 4. Upcoming Priority Tasks
    const priorityContainer = document.getElementById('dashboard-priority-tasks');
    if (priorityContainer) {
      const pendingTasks = TodoManager.tasks.filter(t => !t.completed);
      // Sort High -> Medium -> Low
      const priorityOrder = { 'High': 1, 'Medium': 2, 'Low': 3 };
      pendingTasks.sort((a, b) => (priorityOrder[a.priority] || 3) - (priorityOrder[b.priority] || 3));
      
      const topPriority = pendingTasks.slice(0, 3);
      if (topPriority.length === 0) {
        priorityContainer.innerHTML = `
          <div class="empty-state" style="padding: 16px 0;">
            <i data-lucide="sparkles" style="width:24px; height:24px; margin-bottom: 6px;"></i>
            <p style="font-size:0.75rem;">No pending tasks left! Create some in the Study Planner.</p>
          </div>
        `;
      } else {
        priorityContainer.innerHTML = topPriority.map(task => `
          <div class="priority-task-item ${task.priority.toLowerCase()}">
            <span class="task-summary-text">${task.title}</span>
            <span class="task-tag" style="background: rgba(var(--color-primary-rgb), 0.1); color: var(--color-primary);">${task.subject}</span>
          </div>
        `).join('');
      }
    }

    // 5. Spaced Repetition Reminders
    const reminderContainer = document.getElementById('dashboard-reminder-list');
    if (reminderContainer) {
      const readyQuizzes = QuizManager.getReadyForReviewQuizzes();
      if (readyQuizzes.length === 0) {
        reminderContainer.innerHTML = `
          <div class="empty-state" style="padding: 16px 0;">
            <i data-lucide="calendar-check" style="width:24px; height:24px; margin-bottom: 6px;"></i>
            <p style="font-size:0.75rem;">All caught up! No quizzes scheduled for review right now.</p>
          </div>
        `;
      } else {
        reminderContainer.innerHTML = readyQuizzes.map(quiz => `
          <div class="reminder-item quiz-ready">
            <div class="reminder-info">
              <h4>Review: ${quiz.title}</h4>
              <p>Subject: ${quiz.subject} • Ready for quiz review</p>
            </div>
            <button class="btn btn-primary btn-sm" onclick="App.switchTab('quizzes'); QuizManager.startQuiz('${quiz.id}')">
              Review
            </button>
          </div>
        `).join('');
      }
    }

    lucide.createIcons();
  },

  // Toast System
  showToast(message, type = 'info') {
    const container = document.getElementById('toast-container');
    if (!container) return;

    const toast = document.createElement('div');
    toast.className = `toast ${type}`;

    let iconName = 'info';
    if (type === 'success') iconName = 'check-circle-2';
    if (type === 'error') iconName = 'alert-triangle';

    toast.innerHTML = `
      <i data-lucide="${iconName}"></i>
      <span>${message}</span>
    `;

    container.appendChild(toast);
    lucide.createIcons();

    // Auto-remove toast
    setTimeout(() => {
      toast.classList.add('hide');
      toast.addEventListener('animationend', () => {
        toast.remove();
      });
    }, 3500);
  }
};

// Start the Application
window.addEventListener('DOMContentLoaded', () => {
  window.app = App;
  App.init();
});
