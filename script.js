const wordsList = [
    "the", "be", "of", "and", "a", "to", "in", "he", "have", "it", "that", "for", "they", "i", "with", "as", "not", "on", "she", "at", "by", "this", "we", "you", "do", "but", "from", "or", "which", "one", "would", "all", "will", "there", "say", "who", "make", "when", "can", "more", "if", "no", "man", "out", "other", "so", "what", "time", "up", "go", "about", "than", "into", "could", "state", "only", "new", "year", "some", "take", "come", "these", "know", "see", "use", "get", "like", "then", "first", "any", "work", "now", "may", "such", "give", "over", "think", "most", "even", "find", "day", "also", "after", "way", "many", "must", "look", "before", "great", "back", "through", "long", "where", "much", "should", "well", "people", "down", "own", "just", "because", "good", "each", "those", "feel", "seem", "how", "high", "too", "place", "little", "world", "very", "still", "nation", "hand", "old", "life", "tell", "write", "become", "here", "show", "house", "both", "between", "need", "mean", "call", "develop", "under", "last", "right", "move", "thing", "general", "school", "never", "same", "another", "begin", "while", "number", "part", "turn", "real", "leave", "might", "want", "point", "form", "off", "child", "few", "small", "since", "against", "ask", "late", "home", "interest", "large", "person", "end", "open", "public", "follow", "during", "present", "without", "again", "hold", "govern", "around", "possible", "head", "consider", "word", "program", "problem", "however", "lead", "system", "set", "order", "eye", "plan", "run", "keep", "face", "fact", "group", "play", "stand", "increase", "early", "course", "change", "help", "line"
];

const app = {
    config: {
        time: 60,
        mode: 'mixed' // mixed, caps, numbers, random
    },
    state: {
        timeLeft: 60,
        timerRunning: false,
        timerInterval: null,
        words: [],
        currentWordIndex: 0,
        currentCharIndex: 0,
        correctChars: 0,
        incorrectChars: 0,
        extraChars: 0,
        missedChars: 0,
        startTime: null,
        wpmHistory: [],
        chart: null
    },
    elements: {
        timer: document.getElementById('timer'),
        wordsContainer: document.getElementById('words'),
        input: document.getElementById('wordsInput'),
        keyboard: document.getElementById('keyboard'),
        resultsScreen: document.getElementById('results-screen'),
        restartBtn: document.getElementById('restart-btn'),
        themeBtn: document.getElementById('theme-btn'),
        modeBtns: document.querySelectorAll('#mode-config .config-btn'),
        timeBtns: document.querySelectorAll('#time-config .config-btn'),
        wpmVal: document.getElementById('wpm-val'),
        accVal: document.getElementById('acc-val'),
        rawVal: document.getElementById('raw-val'),
        charVal: document.getElementById('char-val'),
        timeVal: document.getElementById('time-val'),
        ctx: document.getElementById('wpmChart').getContext('2d')
    },

    init() {
        this.setupEventListeners();
        this.startNewGame();
    },

    setupEventListeners() {
        // Config Buttons
        this.elements.modeBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                this.setConfig('mode', btn.dataset.mode);
                this.updateActiveConfig(this.elements.modeBtns, btn);
                this.startNewGame();
            });
        });

        this.elements.timeBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                this.setConfig('time', parseInt(btn.dataset.time));
                this.updateActiveConfig(this.elements.timeBtns, btn);
                this.startNewGame();
            });
        });

        // Theme Toggle
        this.elements.themeBtn.addEventListener('click', () => {
            document.body.classList.toggle('light-theme');
            this.elements.input.focus();
        });

        // Typing Input
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Tab') {
                e.preventDefault();
                this.startNewGame();
                return;
            }
            this.elements.input.focus();
        });

        this.elements.input.addEventListener('keydown', (e) => this.handleTyping(e));
        this.elements.input.addEventListener('keyup', (e) => this.handleKeyUp(e));

        // Restart
        this.elements.restartBtn.addEventListener('click', () => {
            this.elements.resultsScreen.classList.add('hidden');
            this.startNewGame();
        });

        // Focus input on click anywhere
        document.addEventListener('click', (e) => {
            if (!e.target.closest('button') && !e.target.closest('.config-bar')) {
                this.elements.input.focus();
            }
        });
    },

    setConfig(key, value) {
        this.config[key] = value;
    },

    updateActiveConfig(buttons, activeBtn) {
        buttons.forEach(btn => btn.classList.remove('active'));
        activeBtn.classList.add('active');
    },

    generateWords() {
        const count = 100; // Generate enough words
        let words = [];

        for (let i = 0; i < count; i++) {
            let word = wordsList[Math.floor(Math.random() * wordsList.length)];

            if (this.config.mode === 'caps') {
                word = word.charAt(0).toUpperCase() + word.slice(1);
            } else if (this.config.mode === 'numbers') {
                if (Math.random() > 0.7) {
                    word = Math.floor(Math.random() * 1000).toString();
                }
            } else if (this.config.mode === 'mixed') {
                if (Math.random() > 0.8) {
                    word = word.charAt(0).toUpperCase() + word.slice(1);
                } else if (Math.random() > 0.9) {
                    word = Math.floor(Math.random() * 1000).toString();
                } else if (Math.random() > 0.85) {
                    // Add punctuation
                    const punct = ['.', ',', '!', '?'];
                    word += punct[Math.floor(Math.random() * punct.length)];
                }
            } else if (this.config.mode === 'random') {
                // Generate random string
                const length = Math.floor(Math.random() * 5) + 3;
                let result = '';
                const characters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
                for (let j = 0; j < length; j++) {
                    result += characters.charAt(Math.floor(Math.random() * characters.length));
                }
                word = result;
            }

            words.push(word);
        }
        return words;
    },

    renderWords() {
        this.elements.wordsContainer.innerHTML = '';
        this.state.words.forEach(word => {
            const wordDiv = document.createElement('div');
            wordDiv.className = 'word';
            word.split('').forEach(char => {
                const charSpan = document.createElement('span');
                charSpan.className = 'letter';
                charSpan.textContent = char;
                wordDiv.appendChild(charSpan);
            });
            this.elements.wordsContainer.appendChild(wordDiv);
        });
        this.updateCaret();
    },

    startNewGame() {
        this.resetTimer();
        this.state.words = this.generateWords();
        this.state.currentWordIndex = 0;
        this.state.currentCharIndex = 0;
        this.state.correctChars = 0;
        this.state.incorrectChars = 0;
        this.state.extraChars = 0;
        this.state.wpmHistory = [];
        this.elements.input.value = '';
        this.elements.input.focus();
        this.renderWords();
        this.elements.resultsScreen.classList.add('hidden');
    },

    resetTimer() {
        clearInterval(this.state.timerInterval);
        this.state.timerRunning = false;
        this.state.timeLeft = this.config.time;
        this.elements.timer.textContent = this.state.timeLeft;
    },

    startTimer() {
        this.state.timerRunning = true;
        this.state.startTime = Date.now();
        this.state.timerInterval = setInterval(() => {
            this.state.timeLeft--;
            this.elements.timer.textContent = this.state.timeLeft;

            // Record WPM stats every second
            this.recordStats();

            if (this.state.timeLeft <= 0) {
                this.endGame();
            }
        }, 1000);
    },

    recordStats() {
        const timeElapsed = (this.config.time - this.state.timeLeft) / 60;
        if (timeElapsed > 0) {
            const wpm = Math.round((this.state.correctChars / 5) / timeElapsed);
            this.state.wpmHistory.push(wpm);
        }
    },

    endGame() {
        clearInterval(this.state.timerInterval);
        this.state.timerRunning = false;
        this.showResults();
    },

    handleTyping(e) {
        if (this.state.timeLeft <= 0) return;

        // Start timer on first keypress
        if (!this.state.timerRunning && !['Control', 'Alt', 'Shift', 'CapsLock', 'Tab'].includes(e.key)) {
            this.startTimer();
        }

        // Highlight keyboard
        const keyEl = document.querySelector(`.key[data-key="${e.key.toLowerCase()}"]`);
        if (keyEl) {
            keyEl.classList.add('active');
        } else if (e.key === ' ') {
            document.querySelector('.space-key').classList.add('active');
        }

        const currentWordEl = this.elements.wordsContainer.children[this.state.currentWordIndex];
        const currentWord = this.state.words[this.state.currentWordIndex];

        // Handle Backspace
        if (e.key === 'Backspace') {
            if (this.state.currentCharIndex > 0) {
                this.state.currentCharIndex--;
                const charEl = currentWordEl.children[this.state.currentCharIndex];
                charEl.className = 'letter'; // Reset class
            } else if (this.state.currentWordIndex > 0) {
                // Go back to previous word if allowed (simplified: only if previous word has errors or just to fix)
                // For this implementation, we'll just stop at word boundary for simplicity or allow going back
                // Let's allow going back to previous word
                this.state.currentWordIndex--;
                this.state.currentCharIndex = this.state.words[this.state.currentWordIndex].length;
                // We need to re-evaluate the previous word state if we want full backspace support
                // For now, let's just stick to current word backspace for simplicity in MVP
                this.state.currentWordIndex++; // Revert
                this.state.currentCharIndex = 0; // Revert
            }
            this.updateCaret();
            return;
        }

        // Ignore non-char keys
        if (e.key.length > 1) return;

        e.preventDefault(); // Prevent input value from actually filling up (we handle logic manually)

        const char = e.key;

        if (char === ' ') {
            // Space pressed - move to next word
            if (this.state.currentCharIndex > 0) { // Only if we typed something
                // Mark remaining chars in word as incorrect/missed if any
                // (Optional: Monkeytype style doesn't mark missed, just moves on)

                this.state.currentWordIndex++;
                this.state.currentCharIndex = 0;

                // Scroll if needed
                const nextWord = this.elements.wordsContainer.children[this.state.currentWordIndex];
                if (nextWord && nextWord.offsetTop > this.elements.wordsContainer.children[this.state.currentWordIndex - 1].offsetTop) {
                    // Simple scroll logic: keep current line in view
                    const lineHeight = 45; // Approx
                    if (nextWord.offsetTop > lineHeight * 2) {
                        // Scroll logic here if we had a scrollable container, 
                        // but we are using flex wrap. We might need to hide previous words.
                        // For MVP, let's just hide completed words or shift them.
                        // Let's implement a simple "hide previous line" logic
                        this.cleanupOldWords();
                    }
                }
            }
        } else {
            // Character typed
            if (this.state.currentCharIndex < currentWord.length) {
                const charEl = currentWordEl.children[this.state.currentCharIndex];
                if (char === currentWord[this.state.currentCharIndex]) {
                    charEl.classList.add('correct');
                    this.state.correctChars++;
                } else {
                    charEl.classList.add('incorrect');
                    this.state.incorrectChars++;
                }
                this.state.currentCharIndex++;
            } else {
                // Extra characters
                this.state.extraChars++;
                // Visual feedback for extra chars could be added here
            }
        }
        this.updateCaret();
    },

    handleKeyUp(e) {
        const keyEl = document.querySelector(`.key[data-key="${e.key.toLowerCase()}"]`);
        if (keyEl) {
            keyEl.classList.remove('active');
        } else if (e.key === ' ') {
            document.querySelector('.space-key').classList.remove('active');
        }
    },

    updateCaret() {
        // Remove active class from all letters
        document.querySelectorAll('.letter.active').forEach(el => el.classList.remove('active'));

        const currentWordEl = this.elements.wordsContainer.children[this.state.currentWordIndex];
        if (currentWordEl) {
            if (this.state.currentCharIndex < currentWordEl.children.length) {
                currentWordEl.children[this.state.currentCharIndex].classList.add('active');
            } else {
                // Caret at end of word
                // We can append a temporary cursor or style the last char
                // For now, let's just style the last char's right side or use a specific cursor element
                // The CSS uses .letter.active::before, so we need to target a specific letter.
                // If we are at the end, we might need to target the last letter and change caret position?
                // Or better, move the global #caret element
            }

            // Move global caret
            const charEl = currentWordEl.children[this.state.currentCharIndex] || currentWordEl.lastElementChild;
            if (charEl) {
                const rect = charEl.getBoundingClientRect();
                const containerRect = this.elements.wordsContainer.getBoundingClientRect();
                // This part requires precise positioning logic which is complex.
                // Simplified approach: Use the class-based caret on letters as defined in CSS
            }
        }
    },

    cleanupOldWords() {
        // Remove words from previous lines to keep the current line at top
        // This is a bit complex to do perfectly without a proper scroll engine.
        // Alternative: Just scroll the container
        const currentWordEl = this.elements.wordsContainer.children[this.state.currentWordIndex];
        if (currentWordEl.offsetTop > 60) { // Assuming line height is around 40-50px
            // We are on a new line (approx 2nd or 3rd line)
            // Let's just remove the first few words from DOM to shift everything up
            // BUT this messes up indices.
            // Better: Scroll scrollTop
            const container = document.querySelector('.typing-area-container');
            // container.scrollTop = currentWordEl.offsetTop; 
            // But we set overflow: hidden.

            // Let's try to just scroll the word container using transform
            // this.elements.wordsContainer.style.transform = `translateY(-${currentWordEl.offsetTop}px)`;
            // This is easier.

            // Find the offset of the current line
            const lineHeight = 50; // approximate
            const lines = Math.floor(currentWordEl.offsetTop / lineHeight);
            if (lines > 1) {
                // Scroll to show current line as first or second
                // this.elements.wordsContainer.style.marginTop = `-${(lines - 1) * lineHeight}px`;

                // Actually, Monkeytype just fades out top lines.
                // Let's just remove completed words from the DOM? No, stats need them.
                // Let's just hide them visually.
                for (let i = 0; i < this.state.currentWordIndex; i++) {
                    const el = this.elements.wordsContainer.children[i];
                    if (el.offsetTop < currentWordEl.offsetTop - lineHeight) {
                        el.style.display = 'none';
                    }
                }
            }
        }
    },

    showResults() {
        const timeElapsed = (this.config.time - this.state.timeLeft) / 60; // Should be full time usually
        const totalTime = this.config.time / 60;

        // Calculate WPM
        // Standard: (All typed entries / 5) / Time (min)
        // Net WPM: ((All - Uncorrected Errors) / 5) / Time

        const grossWPM = Math.round(((this.state.correctChars + this.state.incorrectChars) / 5) / totalTime);
        const netWPM = Math.round((this.state.correctChars / 5) / totalTime);
        const accuracy = Math.round((this.state.correctChars / (this.state.correctChars + this.state.incorrectChars)) * 100) || 0;

        this.elements.wpmVal.textContent = netWPM;
        this.elements.accVal.textContent = accuracy + '%';
        this.elements.rawVal.textContent = grossWPM;
        this.elements.charVal.textContent = `${this.state.correctChars}/${this.state.incorrectChars}/${this.state.extraChars}/${this.state.missedChars}`;
        this.elements.timeVal.textContent = this.config.time + 's';

        this.elements.resultsScreen.classList.remove('hidden');
        this.renderChart();
    },

    renderChart() {
        if (this.state.chart) {
            this.state.chart.destroy();
        }

        const labels = this.state.wpmHistory.map((_, i) => i + 1);
        const data = this.state.wpmHistory;

        this.state.chart = new Chart(this.elements.ctx, {
            type: 'line',
            data: {
                labels: labels,
                datasets: [{
                    label: 'WPM',
                    data: data,
                    borderColor: '#e2b714',
                    tension: 0.4,
                    pointBackgroundColor: '#e2b714'
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                scales: {
                    y: {
                        beginAtZero: true,
                        grid: {
                            color: '#323437'
                        }
                    },
                    x: {
                        grid: {
                            display: false
                        }
                    }
                },
                plugins: {
                    legend: {
                        display: false
                    }
                }
            }
        });
    }
};

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    app.init();
});
