const PomodoroTimer = {
  // Timer configurations (in seconds)
  durations: {
    pomodoro: 25 * 60,
    shortBreak: 5 * 60,
    longBreak: 15 * 60
  },
  
  currentMode: 'pomodoro',
  timeLeft: 25 * 60,
  totalTime: 25 * 60,
  isRunning: false,
  timerInterval: null,
  completedSessionsToday: 0,
  dailyGoal: 4,
  endTime: null, // For drift-free calculations

  init() {
    this.loadStats();
    this.setupEventListeners();
    this.updateDisplay();
    this.syncSettingsInputs();
  },

  loadStats() {
    const savedSessions = localStorage.getItem('pomodoro_sessions_today');
    const savedDate = localStorage.getItem('pomodoro_last_date');
    const today = new Date().toDateString();

    if (savedDate === today) {
      this.completedSessionsToday = parseInt(savedSessions || '0', 10);
    } else {
      this.completedSessionsToday = 0;
      localStorage.setItem('pomodoro_last_date', today);
      localStorage.setItem('pomodoro_sessions_today', '0');
    }

    // Load custom settings
    const savedDurations = localStorage.getItem('pomodoro_durations');
    if (savedDurations) {
      try {
        const parsed = JSON.parse(savedDurations);
        this.durations.pomodoro = (parsed.pomodoro || 25) * 60;
        this.durations.shortBreak = (parsed.shortBreak || 5) * 60;
        this.durations.longBreak = (parsed.longBreak || 15) * 60;
        this.totalTime = this.durations[this.currentMode];
        this.timeLeft = this.totalTime;
      } catch (e) {
        console.error('Failed to parse saved pomodoro durations', e);
      }
    }

    this.updateStatsDisplay();
  },

  saveStats() {
    localStorage.setItem('pomodoro_sessions_today', this.completedSessionsToday.toString());
    if (window.app) {
      window.app.updateDashboard();
    }
  },

  setupEventListeners() {
    // Mode Buttons
    document.querySelectorAll('.mode-btn').forEach(btn => {
      btn.onclick = (e) => {
        if (this.isRunning) {
          if (!confirm('A focus session is active. Switch modes and reset the timer?')) {
            return;
          }
        }
        document.querySelectorAll('.mode-btn').forEach(b => b.classList.remove('active'));
        e.target.classList.add('active');
        this.setMode(e.target.dataset.mode);
      };
    });

    // Play / Pause controls
    const playBtn = document.getElementById('pomodoro-play-btn');
    const resetBtn = document.getElementById('pomodoro-reset-btn');
    const skipBtn = document.getElementById('pomodoro-skip-btn');

    if (playBtn) {
      playBtn.onclick = () => this.toggleTimer();
    }
    if (resetBtn) {
      resetBtn.onclick = () => this.resetTimer();
    }
    if (skipBtn) {
      skipBtn.onclick = () => this.skipSession();
    }

    // Settings Inputs
    const focusInput = document.getElementById('input-focus-time');
    const shortInput = document.getElementById('input-short-break');
    const longInput = document.getElementById('input-long-break');

    const updateDurations = () => {
      const pVal = parseInt(focusInput.value, 10) || 25;
      const sVal = parseInt(shortInput.value, 10) || 5;
      const lVal = parseInt(longInput.value, 10) || 15;

      this.durations.pomodoro = pVal * 60;
      this.durations.shortBreak = sVal * 60;
      this.durations.longBreak = lVal * 60;

      localStorage.setItem('pomodoro_durations', JSON.stringify({
        pomodoro: pVal,
        shortBreak: sVal,
        longBreak: lVal
      }));

      if (!this.isRunning) {
        this.totalTime = this.durations[this.currentMode];
        this.timeLeft = this.totalTime;
        this.updateDisplay();
      }
    };

    if (focusInput) focusInput.onchange = updateDurations;
    if (shortInput) shortInput.onchange = updateDurations;
    if (longInput) longInput.onchange = updateDurations;

    // Connect Dashboard Widget Controls
    const widgetPlay = document.getElementById('widget-timer-play-btn');
    const widgetReset = document.getElementById('widget-timer-reset-btn');

    if (widgetPlay) {
      widgetPlay.onclick = () => this.toggleTimer();
    }
    if (widgetReset) {
      widgetReset.onclick = () => this.resetTimer();
    }
  },

  syncSettingsInputs() {
    const focusInput = document.getElementById('input-focus-time');
    const shortInput = document.getElementById('input-short-break');
    const longInput = document.getElementById('input-long-break');

    if (focusInput) focusInput.value = this.durations.pomodoro / 60;
    if (shortInput) shortInput.value = this.durations.shortBreak / 60;
    if (longInput) longInput.value = this.durations.longBreak / 60;
  },

  setMode(mode) {
    this.stopTimer();
    this.currentMode = mode;
    this.totalTime = this.durations[mode];
    this.timeLeft = this.totalTime;

    // Update labels
    const modeLabel = document.getElementById('pomodoro-mode-label');
    if (modeLabel) {
      if (mode === 'pomodoro') modeLabel.textContent = 'Focus Time';
      else if (mode === 'shortBreak') modeLabel.textContent = 'Short Break';
      else if (mode === 'longBreak') modeLabel.textContent = 'Long Break';
    }

    // Sync mode button state
    document.querySelectorAll('.mode-btn').forEach(btn => {
      if (btn.dataset.mode === mode) {
        btn.classList.add('active');
      } else {
        btn.classList.remove('active');
      }
    });

    this.updateDisplay();
  },

  toggleTimer() {
    if (this.isRunning) {
      this.stopTimer();
    } else {
      this.startTimer();
    }
  },

  startTimer() {
    this.isRunning = true;
    this.endTime = Date.now() + this.timeLeft * 1000;
    
    // Update play button text/icons
    this.updateControlButtons();

    // Start tick loop
    this.timerInterval = setInterval(() => this.tick(), 100);

    if (window.app) {
      window.app.showToast('Timer started!', 'info');
    }
  },

  stopTimer() {
    this.isRunning = false;
    if (this.timerInterval) {
      clearInterval(this.timerInterval);
      this.timerInterval = null;
    }
    this.updateControlButtons();
  },

  resetTimer() {
    this.stopTimer();
    this.timeLeft = this.totalTime;
    this.updateDisplay();
    if (window.app) {
      window.app.showToast('Timer reset.', 'info');
    }
  },

  skipSession() {
    if (confirm('Skip this focus session/break?')) {
      this.sessionCompleted(true); // Complete without counting stats if skipped
    }
  },

  tick() {
    if (!this.isRunning) return;

    const remaining = Math.max(0, Math.round((this.endTime - Date.now()) / 1000));
    this.timeLeft = remaining;

    this.updateDisplay();

    if (this.timeLeft <= 0) {
      this.sessionCompleted(false);
    }
  },

  sessionCompleted(skipped = false) {
    this.stopTimer();
    this.playChime();

    if (!skipped) {
      if (this.currentMode === 'pomodoro') {
        this.completedSessionsToday++;
        this.saveStats();
        if (window.app) {
          window.app.showToast('Fantastic job! Focus session completed.', 'success');
        }
      } else {
        if (window.app) {
          window.app.showToast('Break completed! Ready to focus?', 'success');
        }
      }
    }

    // Auto-switch mode
    if (this.currentMode === 'pomodoro') {
      if (this.completedSessionsToday % 4 === 0 && this.completedSessionsToday > 0) {
        this.setMode('longBreak');
      } else {
        this.setMode('shortBreak');
      }
    } else {
      this.setMode('pomodoro');
    }

    this.updateStatsDisplay();
  },

  updateStatsDisplay() {
    const targetDisplay = document.getElementById('pomodoro-target-display');
    if (targetDisplay) {
      targetDisplay.textContent = `${this.completedSessionsToday}/${this.dailyGoal} sessions`;
    }
  },

  updateControlButtons() {
    const playBtn = document.getElementById('pomodoro-play-btn');
    const widgetPlayBtn = document.getElementById('widget-timer-play-btn');

    const playHtml = `<i data-lucide="play"></i> Start Session`;
    const pauseHtml = `<i data-lucide="pause"></i> Pause Session`;

    const widgetPlayHtml = `<i data-lucide="play"></i> Start`;
    const widgetPauseHtml = `<i data-lucide="pause"></i> Pause`;

    if (playBtn) {
      playBtn.innerHTML = this.isRunning ? pauseHtml : playHtml;
      if (this.isRunning) {
        playBtn.classList.remove('btn-primary');
        playBtn.classList.add('btn-secondary');
      } else {
        playBtn.classList.remove('btn-secondary');
        playBtn.classList.add('btn-primary');
      }
    }

    if (widgetPlayBtn) {
      widgetPlayBtn.innerHTML = this.isRunning ? widgetPauseHtml : widgetPlayHtml;
    }

    lucide.createIcons();
  },

  formatTime(seconds) {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  },

  updateDisplay() {
    const timeFormatted = this.formatTime(this.timeLeft);

    // Main layout updates
    const display = document.getElementById('pomodoro-time-display');
    if (display) display.textContent = timeFormatted;

    const topStatus = document.getElementById('active-pomodoro-status');
    if (topStatus) {
      if (this.isRunning) {
        const modeText = this.currentMode === 'pomodoro' ? 'Focusing' : 'On Break';
        topStatus.textContent = `${modeText} (${timeFormatted})`;
        topStatus.parentElement.classList.add('active');
      } else {
        topStatus.textContent = 'Timer Idle';
        topStatus.parentElement.classList.remove('active');
      }
    }

    // Dashboard Widget updates
    const widgetDisplay = document.getElementById('widget-timer-time');
    if (widgetDisplay) widgetDisplay.textContent = timeFormatted;

    // SVG Ring fill updates
    const ringBar = document.getElementById('pomodoro-progress-bar');
    if (ringBar) {
      const radius = 130;
      const circumference = 2 * Math.PI * radius; // ~816.81
      const progress = this.timeLeft / this.totalTime;
      const strokeDashoffset = circumference - (progress * circumference);
      ringBar.style.strokeDashoffset = strokeDashoffset;
    }

    // Document title update (helpful productivity feature!)
    const statusText = this.currentMode === 'pomodoro' ? 'Focus' : 'Break';
    document.title = this.isRunning 
      ? `(${timeFormatted}) ${statusText} | Antigravity Study` 
      : 'Antigravity Study - Premium Study Planner';
  },

  playChime() {
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      
      const ctx = new AudioCtx();
      
      // Synthesize a double chime (bell chime)
      const playTone = (time, pitch, duration) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        
        osc.connect(gain);
        gain.connect(ctx.destination);
        
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(pitch, time);
        
        gain.gain.setValueAtTime(0, time);
        gain.gain.linearRampToValueAtTime(0.4, time + 0.05);
        gain.gain.exponentialRampToValueAtTime(0.001, time + duration);
        
        osc.start(time);
        osc.stop(time + duration);
      };

      const now = ctx.currentTime;
      playTone(now, 523.25, 1.2); // C5
      playTone(now + 0.15, 659.25, 1.5); // E5
      playTone(now + 0.3, 783.99, 1.8); // G5
    } catch (e) {
      console.warn('Web Audio playback failed or blocked by autoplay limits:', e);
    }
  }
};
