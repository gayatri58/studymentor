const FlashcardManager = {
  decks: [],
  activeDeckId: null,
  studySession: {
    cards: [],
    currentIndex: 0,
    reviewedCount: 0
  },

  init() {
    this.loadDecks();
    this.setupEventListeners();
    this.renderDecks();
  },

  loadDecks() {
    const saved = localStorage.getItem('study_decks');
    if (saved) {
      try {
        this.decks = JSON.parse(saved);
      } catch (e) {
        console.error('Failed to load decks', e);
        this.decks = [];
      }
    } else {
      // Default Decks
      this.decks = [
        {
          id: 'deck1',
          title: 'Cell Biology Essentials',
          subject: 'Biology',
          cards: [
            { front: 'What is the powerhouse of the cell?', back: 'Mitochondria' },
            { front: 'Where is ribosomal RNA (rRNA) synthesized?', back: 'Nucleolus' },
            { front: 'Which organelle is responsible for lipid synthesis?', back: 'Smooth Endoplasmic Reticulum (SER)' },
            { front: 'What is the primary function of lysosomes?', back: 'Intracellular digestion and waste breakdown' }
          ]
        },
        {
          id: 'deck2',
          title: 'Organic Chemistry Basics',
          subject: 'Chemistry',
          cards: [
            { front: 'What is a functional group with a C=O double bond called?', back: 'Carbonyl' },
            { front: 'Are alkanes saturated or unsaturated hydrocarbons?', back: 'Saturated (contain only single C-C bonds)' },
            { front: 'What is the molecular formula of Benzene?', back: 'C6H6' }
          ]
        }
      ];
      this.saveDecks();
    }
  },

  saveDecks() {
    localStorage.setItem('study_decks', JSON.stringify(this.decks));
    if (window.app) {
      window.app.updateDashboard();
    }
  },

  setupEventListeners() {
    // Open Create Deck Modal
    const openDeckBtn = document.getElementById('open-create-deck-btn');
    const closeDeckBtn = document.getElementById('close-deck-modal-btn');
    const cancelDeckBtn = document.getElementById('cancel-deck-btn');
    const deckForm = document.getElementById('deck-form');

    if (openDeckBtn) openDeckBtn.onclick = () => this.showDeckModal(true);
    if (closeDeckBtn) closeDeckBtn.onclick = () => this.showDeckModal(false);
    if (cancelDeckBtn) cancelDeckBtn.onclick = () => this.showDeckModal(false);

    if (deckForm) {
      deckForm.onsubmit = (e) => {
        e.preventDefault();
        const title = document.getElementById('deck-title-input').value;
        const subject = document.getElementById('deck-subject-input').value;
        this.createDeck(title, subject);
        this.showDeckModal(false);
        deckForm.reset();
      };
    }

    // Open/Close Add Card Modal (Inside Deck Editor)
    const openCardBtn = document.getElementById('open-add-card-btn');
    const closeCardBtn = document.getElementById('close-card-modal-btn');
    const cancelCardBtn = document.getElementById('cancel-card-btn');
    const cardForm = document.getElementById('card-form');

    if (openCardBtn) openCardBtn.onclick = () => this.showCardModal(true);
    if (closeCardBtn) closeCardBtn.onclick = () => this.showCardModal(false);
    if (cancelCardBtn) cancelCardBtn.onclick = () => this.showCardModal(false);

    if (cardForm) {
      cardForm.onsubmit = (e) => {
        e.preventDefault();
        const front = document.getElementById('card-front-input').value;
        const back = document.getElementById('card-back-input').value;
        this.addCard(this.activeDeckId, front, back);
        this.showCardModal(false);
        cardForm.reset();
      };
    }

    // Back from Deck Editor
    const editorBackBtn = document.getElementById('deck-editor-back-btn');
    if (editorBackBtn) {
      editorBackBtn.onclick = () => {
        document.getElementById('deck-editor-container').classList.add('hidden');
        document.getElementById('decks-grid').classList.remove('hidden');
        this.activeDeckId = null;
      };
    }

    // STUDY INTERACTIONS
    const flipCardEl = document.getElementById('flip-card-element');
    if (flipCardEl) {
      flipCardEl.onclick = () => this.toggleCardFlip();
    }

    const showAnswerBtn = document.getElementById('show-answer-btn');
    if (showAnswerBtn) {
      showAnswerBtn.onclick = () => this.revealAnswer();
    }

    const closeStudyBtn = document.getElementById('close-study-btn');
    if (closeStudyBtn) {
      closeStudyBtn.onclick = () => this.endStudySession(true);
    }

    // Difficulty Rating Buttons
    document.querySelectorAll('.btn-rating[data-rating]').forEach(btn => {
      btn.onclick = (e) => {
        const rating = e.currentTarget.dataset.rating;
        this.submitCardRating(rating);
      };
    });
  },

  showDeckModal(show) {
    const modal = document.getElementById('deck-modal');
    if (modal) {
      if (show) modal.classList.remove('hidden');
      else modal.classList.add('hidden');
    }
  },

  showCardModal(show) {
    const modal = document.getElementById('card-modal');
    if (modal) {
      if (show) modal.classList.remove('hidden');
      else modal.classList.add('hidden');
    }
  },

  createDeck(title, subject) {
    if (!title.trim() || !subject.trim()) return;

    const newDeck = {
      id: 'deck_' + Date.now(),
      title: title.trim(),
      subject: subject.trim(),
      cards: []
    };

    this.decks.push(newDeck);
    this.saveDecks();
    this.renderDecks();
    if (window.app) {
      window.app.showToast(`Deck "${title}" created!`, 'success');
    }
  },

  deleteDeck(id, event) {
    if (event) event.stopPropagation(); // Avoid triggering study click on card
    if (!confirm('Are you sure you want to delete this flashcard deck? All cards inside will be permanently lost.')) {
      return;
    }

    const index = this.decks.findIndex(d => d.id === id);
    if (index > -1) {
      const title = this.decks[index].title;
      this.decks.splice(index, 1);
      this.saveDecks();
      this.renderDecks();
      if (window.app) {
        window.app.showToast(`Deleted deck: ${title}`, 'info');
      }
    }
  },

  addCard(deckId, front, back) {
    const deck = this.decks.find(d => d.id === deckId);
    if (deck) {
      deck.cards.push({
        front: front.trim(),
        back: back.trim()
      });
      this.saveDecks();
      this.renderDeckEditor(deckId);
      if (window.app) {
        window.app.showToast('Flashcard added!', 'success');
      }
    }
  },

  deleteCard(deckId, index) {
    const deck = this.decks.find(d => d.id === deckId);
    if (deck && deck.cards[index]) {
      deck.cards.splice(index, 1);
      this.saveDecks();
      this.renderDeckEditor(deckId);
      if (window.app) {
        window.app.showToast('Card deleted.', 'info');
      }
    }
  },

  openDeckEditor(deckId) {
    this.activeDeckId = deckId;
    document.getElementById('decks-grid').classList.add('hidden');
    document.getElementById('deck-editor-container').classList.remove('hidden');
    this.renderDeckEditor(deckId);
  },

  renderDeckEditor(deckId) {
    const deck = this.decks.find(d => d.id === deckId);
    if (!deck) return;

    document.getElementById('editing-deck-title').textContent = `Deck Editor: ${deck.title}`;
    const body = document.getElementById('cards-list-body');
    if (!body) return;

    if (deck.cards.length === 0) {
      body.innerHTML = `
        <div class="empty-state">
          <i data-lucide="layers"></i>
          <p>No flashcards inside this deck yet. Click "Add Flashcard" to create one.</p>
        </div>
      `;
      lucide.createIcons();
      return;
    }

    body.innerHTML = deck.cards.map((card, idx) => `
      <div class="card-list-row">
        <span class="card-text-preview" title="${card.front}">${card.front}</span>
        <span class="card-text-preview" title="${card.back}">${card.back}</span>
        <div class="card-row-actions">
          <button class="text-btn" onclick="FlashcardManager.deleteCard('${deckId}', ${idx})" style="color:var(--color-red);">
            <i data-lucide="trash-2" style="width:16px;"></i> Delete
          </button>
        </div>
      </div>
    `).join('');

    lucide.createIcons();
  },

  // ACTIVE STUDY MODE
  startStudy(deckId, event) {
    if (event) event.stopPropagation(); // Avoid click triggers
    const deck = this.decks.find(d => d.id === deckId);
    if (!deck) return;

    if (deck.cards.length === 0) {
      alert('This deck is empty! Add cards before studying.');
      return;
    }

    // Set up study session state
    this.studySession.cards = [...deck.cards];
    // Shuffle cards for study variety!
    this.studySession.cards.sort(() => Math.random() - 0.5);
    this.studySession.currentIndex = 0;
    this.studySession.reviewedCount = 0;

    document.getElementById('study-deck-name').textContent = `Studying: ${deck.title}`;
    document.getElementById('study-overlay').classList.remove('hidden');
    
    this.loadCurrentStudyCard();
  },

  loadCurrentStudyCard() {
    const session = this.studySession;
    if (session.currentIndex >= session.cards.length) {
      this.endStudySession(false);
      return;
    }

    const card = session.cards[session.currentIndex];
    
    // Reset Flip state
    const cardEl = document.getElementById('flip-card-element');
    if (cardEl) cardEl.classList.remove('flipped');

    // Load Text
    document.getElementById('study-card-front-text').textContent = card.front;
    document.getElementById('study-card-back-text').textContent = card.back;
    
    // Update progress counters
    document.getElementById('study-progress-count').textContent = `Card ${session.currentIndex + 1} of ${session.cards.length}`;

    // Adjust button displays
    document.getElementById('show-answer-btn').classList.remove('hidden');
    document.getElementById('difficulty-rating-buttons').classList.add('hidden');
  },

  toggleCardFlip() {
    const cardEl = document.getElementById('flip-card-element');
    if (cardEl) {
      cardEl.classList.toggle('flipped');
      
      // If flipped to back manually, show ratings buttons
      if (cardEl.classList.contains('flipped')) {
        document.getElementById('show-answer-btn').classList.add('hidden');
        document.getElementById('difficulty-rating-buttons').classList.remove('hidden');
      }
    }
  },

  revealAnswer() {
    const cardEl = document.getElementById('flip-card-element');
    if (cardEl && !cardEl.classList.contains('flipped')) {
      cardEl.classList.add('flipped');
      document.getElementById('show-answer-btn').classList.add('hidden');
      document.getElementById('difficulty-rating-buttons').classList.remove('hidden');
    }
  },

  submitCardRating(rating) {
    this.studySession.reviewedCount++;
    this.studySession.currentIndex++;
    
    // Save to global stats
    const studiedTotal = parseInt(localStorage.getItem('flashcards_reviewed_total') || '0', 10);
    localStorage.setItem('flashcards_reviewed_total', (studiedTotal + 1).toString());

    this.loadCurrentStudyCard();
  },

  endStudySession(cancelled = false) {
    document.getElementById('study-overlay').classList.add('hidden');
    
    if (window.app) {
      window.app.updateDashboard();
    }

    if (!cancelled) {
      const count = this.studySession.reviewedCount;
      if (window.app) {
        window.app.showToast(`Finished session! Reviewed ${count} cards.`, 'success');
      }
    }
  },

  renderDecks() {
    const container = document.getElementById('decks-grid');
    if (!container) return;

    if (this.decks.length === 0) {
      container.innerHTML = `
        <div class="empty-state">
          <i data-lucide="layers"></i>
          <p>No study decks available. Click "New Study Deck" to start building flashcards!</p>
        </div>
      `;
      lucide.createIcons();
      return;
    }

    container.innerHTML = this.decks.map(deck => `
      <div class="deck-card glass-panel" onclick="FlashcardManager.openDeckEditor('${deck.id}')">
        <div class="deck-card-header">
          <span class="deck-subject">${deck.subject}</span>
          <div class="deck-delete-btn" onclick="FlashcardManager.deleteDeck('${deck.id}', event)">
            <i data-lucide="trash-2" style="width:16px;"></i>
          </div>
        </div>
        <h4 class="deck-title">${deck.title}</h4>
        <div class="deck-card-footer">
          <span><i data-lucide="copy" style="width:14px;"></i> ${deck.cards.length} cards</span>
          <button class="btn btn-primary btn-sm" onclick="FlashcardManager.startStudy('${deck.id}', event)">
            <i data-lucide="play" style="width:12px;"></i> Study
          </button>
        </div>
      </div>
    `).join('');

    lucide.createIcons();
  }
};
