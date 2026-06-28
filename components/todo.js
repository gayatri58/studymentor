const TodoManager = {
  tasks: [],
  activeFilters: {
    status: 'all',
    priority: 'all',
    subject: 'all'
  },

  init() {
    this.loadTasks();
    this.setupEventListeners();
    this.render();
    this.renderFilters();
  },

  loadTasks() {
    const saved = localStorage.getItem('study_tasks');
    if (saved) {
      try {
        this.tasks = JSON.parse(saved);
      } catch (e) {
        console.error('Failed to load tasks', e);
        this.tasks = [];
      }
    } else {
      // Default initial tasks
      this.tasks = [
        { id: '1', title: 'Review Chapter 3: Cells & Organelles', subject: 'Biology', priority: 'High', dueDate: new Date(Date.now() + 86400000).toISOString().slice(0, 16), completed: false, createdAt: Date.now() },
        { id: '2', title: 'Complete calculus problem set 4', subject: 'Mathematics', priority: 'Medium', dueDate: new Date(Date.now() + 172800000).toISOString().slice(0, 16), completed: false, createdAt: Date.now() },
        { id: '3', title: 'Prepare quiz cards for History Exam', subject: 'History', priority: 'Low', dueDate: '', completed: true, createdAt: Date.now() }
      ];
      this.saveTasks();
    }
  },

  saveTasks() {
    localStorage.setItem('study_tasks', JSON.stringify(this.tasks));
    if (window.app) {
      window.app.updateDashboard();
    }
  },

  setupEventListeners() {
    // Open Add Task Modal
    const openBtn = document.getElementById('open-add-task-btn');
    const modal = document.getElementById('task-modal');
    const closeBtn = document.getElementById('close-task-modal-btn');
    const cancelBtn = document.getElementById('cancel-task-btn');
    const form = document.getElementById('task-form');

    if (openBtn) openBtn.onclick = () => this.showModal(true);
    if (closeBtn) closeBtn.onclick = () => this.showModal(false);
    if (cancelBtn) cancelBtn.onclick = () => this.showModal(false);

    if (form) {
      form.onsubmit = (e) => {
        e.preventDefault();
        const title = document.getElementById('task-title-input').value;
        const subject = document.getElementById('task-subject-input').value;
        const priority = document.getElementById('task-priority-input').value;
        const dateVal = document.getElementById('task-date-input').value;

        this.addTask(title, subject, priority, dateVal);
        this.showModal(false);
        form.reset();
      };
    }

    // Clear completed tasks button
    const clearBtn = document.getElementById('clear-completed-btn');
    if (clearBtn) {
      clearBtn.onclick = () => this.clearCompleted();
    }

    // Status & Priority Filters
    document.querySelectorAll('.filter-btn[data-filter-status]').forEach(btn => {
      btn.onclick = (e) => {
        document.querySelectorAll('.filter-btn[data-filter-status]').forEach(b => b.classList.remove('active'));
        e.target.classList.add('active');
        this.activeFilters.status = e.target.dataset.filterStatus;
        this.render();
      };
    });

    document.querySelectorAll('.filter-btn[data-filter-priority]').forEach(btn => {
      btn.onclick = (e) => {
        document.querySelectorAll('.filter-btn[data-filter-priority]').forEach(b => b.classList.remove('active'));
        e.target.classList.add('active');
        this.activeFilters.priority = e.target.dataset.filterPriority;
        this.render();
      };
    });
  },

  showModal(show) {
    const modal = document.getElementById('task-modal');
    if (modal) {
      if (show) {
        modal.classList.remove('hidden');
        // Reset datetime input to default (tomorrow)
        const dateInput = document.getElementById('task-date-input');
        if (dateInput) {
          const tomorrow = new Date();
          tomorrow.setDate(tomorrow.getDate() + 1);
          tomorrow.setMinutes(tomorrow.getMinutes() - tomorrow.getTimezoneOffset());
          dateInput.value = tomorrow.toISOString().slice(0, 16);
        }
      } else {
        modal.classList.add('hidden');
      }
    }
  },

  addTask(title, subject, priority, dueDate) {
    if (!title.trim() || !subject.trim()) return;

    const newTask = {
      id: Date.now().toString(),
      title: title.trim(),
      subject: subject.trim(),
      priority: priority,
      dueDate: dueDate || '',
      completed: false,
      createdAt: Date.now()
    };

    this.tasks.push(newTask);
    this.saveTasks();
    this.render();
    this.renderFilters();
    if (window.app) {
      window.app.showToast('Task added successfully!', 'success');
    }
  },

  toggleTask(id) {
    const task = this.tasks.find(t => t.id === id);
    if (task) {
      task.completed = !task.completed;
      this.saveTasks();
      this.render();
      
      if (window.app) {
        const status = task.completed ? 'Completed: ' : 'Reopened: ';
        window.app.showToast(status + task.title, 'info');
      }
    }
  },

  deleteTask(id) {
    const index = this.tasks.findIndex(t => t.id === id);
    if (index > -1) {
      const task = this.tasks[index];
      this.tasks.splice(index, 1);
      this.saveTasks();
      this.render();
      this.renderFilters();
      if (window.app) {
        window.app.showToast('Task deleted: ' + task.title, 'info');
      }
    }
  },

  clearCompleted() {
    const initialCount = this.tasks.length;
    this.tasks = this.tasks.filter(t => !t.completed);
    const diff = initialCount - this.tasks.length;
    if (diff > 0) {
      this.saveTasks();
      this.render();
      if (window.app) {
        window.app.showToast(`Cleared ${diff} completed tasks.`, 'success');
      }
    }
  },

  getSubjects() {
    const subjects = new Set();
    this.tasks.forEach(t => subjects.add(t.subject));
    return Array.from(subjects);
  },

  renderFilters() {
    const listContainer = document.getElementById('subject-filter-list');
    if (!listContainer) return;

    const subjects = this.getSubjects();
    let html = `<div class="subject-pill ${this.activeFilters.subject === 'all' ? 'active' : ''}" data-subject="all">
      <span>All Subjects</span>
      <span class="subject-count">${this.tasks.length}</span>
    </div>`;

    subjects.forEach(subject => {
      const count = this.tasks.filter(t => t.subject === subject).length;
      html += `<div class="subject-pill ${this.activeFilters.subject === subject ? 'active' : ''}" data-subject="${subject}">
        <span>${subject}</span>
        <span class="subject-count">${count}</span>
      </div>`;
    });

    listContainer.innerHTML = html;

    // Attach click events
    listContainer.querySelectorAll('.subject-pill').forEach(pill => {
      pill.onclick = (e) => {
        const target = e.currentTarget;
        listContainer.querySelectorAll('.subject-pill').forEach(p => p.classList.remove('active'));
        target.classList.add('active');
        this.activeFilters.subject = target.dataset.subject;
        this.render();
      };
    });
  },

  render() {
    const container = document.getElementById('todo-items-list');
    const countDisplay = document.getElementById('todo-count-display');
    if (!container) return;

    // Filter Tasks
    const filteredTasks = this.tasks.filter(task => {
      // Status filter
      if (this.activeFilters.status === 'pending' && task.completed) return false;
      if (this.activeFilters.status === 'completed' && !task.completed) return false;

      // Priority filter
      if (this.activeFilters.priority !== 'all' && task.priority !== this.activeFilters.priority) return false;

      // Subject filter
      if (this.activeFilters.subject !== 'all' && task.subject !== this.activeFilters.subject) return false;

      return true;
    });

    if (countDisplay) {
      countDisplay.textContent = `Showing ${filteredTasks.length} Task${filteredTasks.length === 1 ? '' : 's'}`;
    }

    if (filteredTasks.length === 0) {
      container.innerHTML = `
        <div class="empty-state">
          <i data-lucide="check-circle-2"></i>
          <p>No study tasks found matching the active filters. Go ahead and add some!</p>
        </div>
      `;
      lucide.createIcons();
      return;
    }

    // Sort tasks: pending first, then by priority (High -> Medium -> Low), then by due date
    const priorityOrder = { 'High': 1, 'Medium': 2, 'Low': 3 };
    filteredTasks.sort((a, b) => {
      if (a.completed !== b.completed) {
        return a.completed ? 1 : -1;
      }
      const pA = priorityOrder[a.priority] || 3;
      const pB = priorityOrder[b.priority] || 3;
      if (pA !== pB) return pA - pB;
      if (a.dueDate && b.dueDate) return new Date(a.dueDate) - new Date(b.dueDate);
      if (a.dueDate) return -1;
      if (b.dueDate) return 1;
      return b.createdAt - a.createdAt;
    });

    container.innerHTML = filteredTasks.map(task => {
      let dateString = 'No due date';
      let isOverdue = false;
      if (task.dueDate) {
        const dueDate = new Date(task.dueDate);
        const options = { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' };
        dateString = dueDate.toLocaleDateString(undefined, options);
        if (dueDate < new Date() && !task.completed) {
          isOverdue = true;
        }
      }

      return `
        <div class="todo-item ${task.completed ? 'completed' : ''}" data-id="${task.id}">
          <div class="todo-item-left">
            <div class="custom-checkbox" onclick="TodoManager.toggleTask('${task.id}')">
              <i data-lucide="check"></i>
            </div>
            <div class="todo-item-info">
              <span class="todo-title">${task.title}</span>
              <div class="todo-metadata">
                <span class="todo-tag" style="color: var(--color-primary); font-weight:600;">${task.subject}</span>
                <span class="metadata-dot"></span>
                <span style="${isOverdue ? 'color: var(--color-red); font-weight: 600;' : ''}">
                  ${isOverdue ? 'Overdue: ' : ''}${dateString}
                </span>
              </div>
            </div>
          </div>
          <div class="todo-item-right">
            <span class="priority-badge ${task.priority}">${task.priority}</span>
            <div class="delete-task-btn" onclick="TodoManager.deleteTask('${task.id}')">
              <i data-lucide="trash-2"></i>
            </div>
          </div>
        </div>
      `;
    }).join('');

    lucide.createIcons();
  }
};
