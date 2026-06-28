# 📚 StudyMentor — Premium Study Planner

<div align="center">

![StudyMentor Banner](https://img.shields.io/badge/AntigravityStudy-v1.0.0-7aa2f7?style=for-the-badge&logo=bookstack&logoColor=white)
![HTML5](https://img.shields.io/badge/HTML5-E34F26?style=for-the-badge&logo=html5&logoColor=white)
![CSS3](https://img.shields.io/badge/CSS3-1572B6?style=for-the-badge&logo=css3&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black)
![License](https://img.shields.io/badge/License-MIT-green?style=for-the-badge)

**A full-featured, zero-dependency study companion with Pomodoro Timer, Flashcards, Quiz Maker, and Smart Task Planner — all in a premium glassmorphic UI.**

[🚀 Live Demo](https://gayatri58.github.io/antigravity-study-planner/) • [📖 Documentation](#-detailed-feature-guide) • [🛠️ Installation](#%EF%B8%8F-installation--local-setup)

</div>

---

## ✨ Features at a Glance

| Feature | Description |
|---------|-------------|
| 📋 **Study Planner** | Create, filter, and prioritize tasks by subject, status, and due date |
| ⏱️ **Pomodoro Timer** | Focus/Break cycle timer with custom durations and audio chimes |
| 🃏 **Flashcards** | Create decks, flip cards with 3D animation, rate difficulty |
| 🧠 **Quiz Maker** | Build MCQ quizzes, play them interactively, track your scores |
| 🔁 **Spaced Repetition** | Smart scheduling automatically reminds you when to re-review |
| 🌙 **Dark / Light Mode** | Glassmorphic dark theme by default, smooth light mode toggle |
| 💾 **Local Persistence** | All data saved in `localStorage` — no account needed |

---

## 🗂️ Project Structure

```
studymentor/
│
├── index.html              # App shell — layout, sidebar, modals, view sections
├── styles.css              # Full design system — CSS variables, animations, responsive
├── app.js                  # Router, theme, toast system, dashboard stats
│
└── components/
    ├── todo.js             # Task Manager — CRUD, filters, priorities
    ├── pomodoro.js         # Pomodoro Timer — modes, ring SVG, Web Audio chime
    ├── flashcards.js       # Flashcard Decks — editor, 3D flip, study session
    └── quiz.js             # Quiz Maker — builder, MCQ player, spaced repetition
```

---

## 🏗️ Application Architecture

```mermaid
graph TD
    A[index.html - App Shell] --> B[app.js - Main Router]
    B --> C[TodoManager]
    B --> D[PomodoroTimer]
    B --> E[FlashcardManager]
    B --> F[QuizManager]

    B --> G[(localStorage)]
    C --> G
    D --> G
    E --> G
    F --> G

    B --> H[Dashboard Stats]
    H --> C
    H --> D
    H --> E
    H --> F

    style A fill:#7aa2f7,color:#fff
    style B fill:#bb9af7,color:#fff
    style G fill:#9ece6a,color:#fff
    style H fill:#f7768e,color:#fff
```

---

## 🔄 Application Flow

### Startup & Initialization

```mermaid
flowchart TD
    Start([Browser Opens index.html]) --> LoadCSS[Load styles.css Design System]
    LoadCSS --> LoadScripts[Load Component Scripts]
    LoadScripts --> AppInit[app.js: App.init called]
    AppInit --> Theme[Detect & Apply Theme\ndark/light from localStorage]
    Theme --> Nav[Setup Sidebar Navigation]
    Nav --> InitAll[Initialize All Components]
    InitAll --> T[TodoManager.init]
    InitAll --> P[PomodoroTimer.init]
    InitAll --> F[FlashcardManager.init]
    InitAll --> Q[QuizManager.init]
    T & P & F & Q --> LoadStorage[(Load from localStorage)]
    LoadStorage --> Dashboard[Render Dashboard Stats]
    Dashboard --> Ready([App Ready ✅])

    style Start fill:#7aa2f7,color:#fff
    style Ready fill:#9ece6a,color:#fff
    style LoadStorage fill:#e0af68,color:#000
```

---

## 📋 Study Planner — Task Flow

```mermaid
flowchart LR
    A([Open Study Planner]) --> B[View Task List]
    B --> C{Filter Applied?}
    C -- Yes --> D[Filter by Status / Priority / Subject]
    C -- No --> E[Show All Tasks Sorted]
    D --> E

    E --> F{User Action}
    F -- Add Task --> G[Open Create Task Modal]
    G --> H[Fill Title, Subject, Priority, Due Date]
    H --> I[Save to localStorage]
    I --> B

    F -- Complete Task --> J[Toggle Checkbox]
    J --> K[Mark completed + Strike-through]
    K --> L[Update Dashboard Progress Ring]
    L --> B

    F -- Delete Task --> M[Remove from state]
    M --> N[Save to localStorage]
    N --> B

    style A fill:#7aa2f7,color:#fff
    style I fill:#9ece6a,color:#000
    style N fill:#f7768e,color:#fff
```

---

## ⏱️ Pomodoro Timer — Session Flow

```mermaid
stateDiagram-v2
    [*] --> Idle : App Load
    Idle --> FocusSession : User clicks Start
    FocusSession --> Paused : User clicks Pause
    Paused --> FocusSession : User clicks Resume
    FocusSession --> SessionComplete : Timer reaches 0:00
    SessionComplete --> PlayChime : Web Audio API chime
    PlayChime --> CheckCount : Count sessions today

    CheckCount --> ShortBreak : Sessions mod 4 ≠ 0
    CheckCount --> LongBreak : Every 4th session

    ShortBreak --> Idle : Break ends
    LongBreak --> Idle : Break ends

    FocusSession --> Idle : User clicks Reset
    Paused --> Idle : User clicks Reset
```

### Pomodoro Settings Logic

```mermaid
flowchart TD
    A[User edits duration inputs] --> B{Timer currently running?}
    B -- Yes --> C[Ignore change until reset]
    B -- No --> D[Update durations object]
    D --> E[Save to localStorage]
    E --> F[Reset timeLeft to new duration]
    F --> G[Re-render display]

    style D fill:#7aa2f7,color:#fff
    style E fill:#9ece6a,color:#000
```

---

## 🃏 Flashcard Study Flow

```mermaid
flowchart TD
    A([Open Flashcards]) --> B[View Deck Catalog]
    B --> C{Action}

    C -- Create Deck --> D[Open Deck Modal]
    D --> E[Enter Name + Subject]
    E --> F[Deck Created & Saved]
    F --> B

    C -- Open Deck --> G[Deck Editor View]
    G --> H{Action}
    H -- Add Card --> I[Enter Front & Back text]
    I --> J[Card saved to Deck]
    J --> G
    H -- Delete Card --> K[Remove from deck]
    K --> G
    H -- Back --> B

    C -- Study Deck --> L[Shuffle Cards]
    L --> M[Show Card Front - QUESTION]
    M --> N{User Action}
    N -- Click Card / Show Answer --> O[Flip Card 3D - Show BACK]
    O --> P{Rate Difficulty}
    P -- Hard --> Q[Next Card]
    P -- Good --> Q
    P -- Easy --> Q
    Q --> R{More Cards?}
    R -- Yes --> M
    R -- No --> S[Session Complete 🎉]
    S --> T[Update Flashcards Reviewed Counter]
    T --> B

    style A fill:#7aa2f7,color:#fff
    style S fill:#9ece6a,color:#000
    style O fill:#bb9af7,color:#fff
```

---

## 🧠 Quiz Maker — Complete Workflow

```mermaid
flowchart TD
    A([Open Quiz Maker]) --> B[Quiz Catalog View]
    B --> C{Action}

    C -- Create Quiz --> D[Quiz Designer Panel]
    D --> E[Enter Title + Subject]
    E --> F[Add Questions Dynamically]
    F --> G[Each Question: text + 4 options + correct radio]
    G --> H[Save Quiz]
    H --> I[Stored in localStorage]
    I --> B

    C -- Start Quiz --> J[Quiz Player Overlay Opens]
    J --> K[Load Question 1]
    K --> L[User Selects an Answer]
    L --> M{Correct?}
    M -- Yes ✅ --> N[Green highlight + Score++]
    M -- No ❌ --> O[Red highlight + Show correct]
    N & O --> P[Show Next Question button]
    P --> Q{Last Question?}
    Q -- No --> R[Load Next Question]
    R --> L
    Q -- Yes --> S[Calculate Final Score %]
    S --> T[Show Results Card]
    T --> U[Compute Spaced Repetition Date]
    U --> V{Score %}
    V -- 100% --> W[Next review in 5 days]
    V -- 70-99% --> X[Next review in 3 days]
    V -- Below 70% --> Y[Next review tomorrow]
    W & X & Y --> Z[Save nextReview to quiz]
    Z --> AA[Dashboard reminder scheduled]

    style A fill:#7aa2f7,color:#fff
    style T fill:#9ece6a,color:#000
    style U fill:#e0af68,color:#000
    style AA fill:#f7768e,color:#fff
```

---

## 🔁 Spaced Repetition Algorithm

```mermaid
flowchart LR
    A[Quiz Completed] --> B[Calculate Score %]
    B --> C{Score Threshold}
    C -->|100%| D[Schedule: +5 days]
    C -->|70% - 99%| E[Schedule: +3 days]
    C -->|Below 70%| F[Schedule: +1 day]
    D & E & F --> G[Save nextReview timestamp]
    G --> H[Dashboard checks on load]
    H --> I{Current time >= nextReview?}
    I -->|Yes| J[Show Review Reminder Card]
    I -->|No| K[Show countdown date]
    J --> L[User clicks Review → Quiz starts]

    style A fill:#bb9af7,color:#fff
    style J fill:#f7768e,color:#fff
    style D fill:#9ece6a,color:#000
```

---

## 🎨 Design System

### Color Palette (Dark Mode)

| Token | Value | Use |
|-------|-------|-----|
| `--color-primary` | `#7aa2f7` | Buttons, active states, rings |
| `--color-secondary` | `#bb9af7` | Accents, gradients |
| `--color-accent` | `#f7768e` | Danger, error, delete |
| `--color-green` | `#9ece6a` | Success, correct answers |
| `--color-yellow` | `#e0af68` | Warnings, trophy |
| `--color-orange` | `#ff9e64` | Medium priority |
| `--bg-primary` | `#0b0d19` | Page background |
| `--bg-card` | `rgba(22,28,54,0.45)` | Glass card background |

### Typography
- **Font**: [Outfit](https://fonts.google.com/specimen/Outfit) (Google Fonts)
- **Weights used**: 300, 400, 500, 600, 700, 800

### Glassmorphism Pattern
```css
.glass-panel {
  background: rgba(22, 28, 54, 0.45);
  backdrop-filter: blur(16px);
  border: 1px solid rgba(255, 255, 255, 0.08);
  box-shadow: 0 8px 32px 0 rgba(0, 0, 0, 0.37);
  border-radius: 16px;
}
```

---

## 🛠️ Installation & Local Setup

### Prerequisites
- Any modern web browser (Chrome, Firefox, Edge, Safari)
- A local HTTP server (Python, Node, or VS Code Live Server)

### Option 1 — Python (Recommended)
```bash
# Clone the repository
git clone https://github.com/gayatri58/antigravity-study-planner.git
cd antigravity-study-planner

# Start local server
python -m http.server 8000

# Open in browser
# http://localhost:8000
```

### Option 2 — Node.js `serve`
```bash
npx serve .
```

### Option 3 — VS Code Live Server
1. Install the **Live Server** extension in VS Code
2. Right-click `index.html` → **Open with Live Server**

---

## 💾 Data Persistence

All data is stored in the browser's `localStorage` with these keys:

| Key | Stored Data |
|-----|-------------|
| `study_tasks` | Array of all planner tasks |
| `study_decks` | Array of flashcard decks + cards |
| `study_quizzes` | Array of quizzes + questions + review dates |
| `pomodoro_sessions_today` | Count of today's focus sessions |
| `pomodoro_last_date` | Date string to detect day change |
| `pomodoro_durations` | Custom focus/break duration settings |
| `flashcards_reviewed_total` | Cumulative flashcards reviewed counter |
| `quizzes_taken_total` | Cumulative quizzes completed counter |
| `study_theme` | `'dark'` or `'light'` |

> **Note:** Data is browser-local only. Clearing browser storage will reset the app. For cross-device sync, a backend would be required (future enhancement).

---

## 🧩 Component API Reference

### `TodoManager`
| Method | Description |
|--------|-------------|
| `init()` | Bootstrap tasks from localStorage and render |
| `addTask(title, subject, priority, dueDate)` | Create a new task |
| `toggleTask(id)` | Toggle completed state of a task |
| `deleteTask(id)` | Remove a task by ID |
| `clearCompleted()` | Remove all completed tasks |
| `getSubjects()` | Returns unique subject strings array |
| `render()` | Re-render the full task list |

### `PomodoroTimer`
| Method | Description |
|--------|-------------|
| `init()` | Load saved settings and bind UI controls |
| `startTimer()` | Begin the countdown using `Date.now()` drift-free method |
| `stopTimer()` | Pause/clear interval |
| `resetTimer()` | Reset to mode duration |
| `setMode(mode)` | Switch between `'pomodoro'`, `'shortBreak'`, `'longBreak'` |
| `playChime()` | Synthesize bell chime via Web Audio API |
| `updateDisplay()` | Sync time string, SVG ring, and document title |

### `FlashcardManager`
| Method | Description |
|--------|-------------|
| `init()` | Load decks from storage and render catalog |
| `createDeck(title, subject)` | Create a new empty deck |
| `deleteDeck(id)` | Delete a deck and all its cards |
| `addCard(deckId, front, back)` | Append a card to a deck |
| `deleteCard(deckId, index)` | Remove a card by index |
| `startStudy(deckId)` | Shuffle cards and open study overlay |
| `toggleCardFlip()` | 3D-flip the active card |
| `submitCardRating(rating)` | Log difficulty and advance to next card |
| `renderDecks()` | Re-render the deck catalog grid |

### `QuizManager`
| Method | Description |
|--------|-------------|
| `init()` | Load quizzes from storage and render catalog |
| `saveCustomQuiz()` | Parse designer form and create quiz object |
| `deleteQuiz(id)` | Remove a quiz from storage |
| `startQuiz(id)` | Open player overlay and load question 1 |
| `selectOption(index)` | Grade the user's answer, show feedback |
| `handleNextQuestion()` | Advance to next question or end session |
| `endQuizSession()` | Calculate score, apply spaced rep, show results |
| `getReadyForReviewQuizzes()` | Return quizzes whose `nextReview <= now` |

---

## 🔮 Planned Future Enhancements

- [ ] **Backend sync** — Firebase/Supabase for multi-device data persistence
- [ ] **PDF Import** — Auto-generate flashcards from uploaded study notes
- [ ] **Study Analytics** — Weekly charts for focus time and task completion rates
- [ ] **Collaborative Decks** — Share flashcard decks via shareable link
- [ ] **Offline PWA** — Service worker for full offline support
- [ ] **Pomodoro Log** — Historical session tracker with graphs
- [ ] **AI Quiz Generator** — Auto-generate MCQs from a topic name using LLM APIs

---

## 📄 License

This project is licensed under the **MIT License** — see the [LICENSE](LICENSE) file for details.

---

## 👩‍💻 Author

| 🐙 **GitHub Repo** | [github.com/gayatri58/antigravity-study-planner](https://github.com/gayatri58/antigravity-study-planner) |
| 🌐 **Live Demo** | [gayatri58.github.io/antigravity-study-planner](https://gayatri58.github.io/antigravity-study-planner/) |

**Gayatri** — [@gayatri58](https://github.com/gayatri58)

> *"The secret of getting ahead is getting started." — Mark Twain*

---

<div align="center">
Made with 💜 and lots of ☕ | Built for focused learners everywhere
</div>
