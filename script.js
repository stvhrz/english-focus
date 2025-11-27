/**
 * ENGLISH FOCUS APP
 * Версія: 2.0 (Clean Code Refactoring)
 */

// --- 1. CONFIG & DATA ---
const CONFIG = {
    animationSpeed: 300,
    scrollDelay: 100
};

const DB = [
    // --- ТЕМА: There is / There are ---
    { 
        type: 'choice', 
        question: "___ a new hybrid car in the garage.", 
        options: ["There are", "There is", "Is there"], 
        correct: 1, 
        explanation: "'Car' (машина) — це однина, тому використовуємо 'There is'." 
    },
    { 
        type: 'choice', 
        question: "Look! ___ two Ferraris racing.", 
        options: ["There is", "There are", "This is"], 
        correct: 1, 
        explanation: "'Two Ferraris' — це множина, тому 'There are'." 
    },
    
    // --- ТЕМА: Quantifiers (Many/Much/Some/Any) ---
    { 
        type: 'choice', 
        question: "I don't have ___ money for games.", 
        options: ["many", "much", "some"], 
        correct: 1, 
        explanation: "Гроші (money) незлічувані, тому 'much'. У ствердженнях було б 'some'." 
    },
    { 
        type: 'choice', 
        question: "Do you have ___ friends on Steam?", 
        options: ["much", "many", "little"], 
        correct: 1, 
        explanation: "Друзі (friends) — злічувані, тому 'many'." 
    },

    // --- ТЕМА: Scramble (Складання речень) ---
    { 
        type: 'scramble', 
        question: "Склади речення: 'Там є дві машини'", 
        words: ["There", "are", "two", "cars"], 
        explanation: "Порядок слів: There + are + кількість + іменник." 
    },
    { 
        type: 'scramble', 
        question: "Склади питання: 'У тебе є ігри?'", 
        words: ["Do", "you", "have", "any", "games?"], 
        explanation: "Питання Present Simple: Do + підмет + have + any + іменник." 
    },

    // --- ТЕМА: Matching (Відповідності) ---
    { 
        type: 'matching', 
        question: "З'єднай правило з прикладом:", 
        pairs: { 
            "Many": "Games (Злічувані)", 
            "Much": "Time (Незлічувані)", 
            "Any": "Питання (?)", 
            "Some": "Ствердження (+)" 
        }, 
        explanation: "Це основні правила використання квантифікаторів." 
    },
    { 
        type: 'matching', 
        question: "Автомобільні терміни:", 
        pairs: { 
            "Engine": "Двигун", 
            "Clutch": "Зчеплення", 
            "Wheel": "Колесо", 
            "Brake": "Гальма" 
        }, 
        explanation: "Базова лексика водія." 
    }
];

// --- 2. STATE MANAGEMENT ---
const state = {
    queue: [],
    mistakes: [],
    currentIndex: 0,
    // Тимчасові змінні для інтерактивних завдань
    currentSentence: [],
    matchState: { selected: null, found: 0 }
};

// --- 3. CORE FUNCTIONS ---

function initApp(mode = 'new') {
    // Скидання UI
    ui.reset();

    if (mode === 'new') {
        // Перемішуємо всі завдання
        state.queue = [...DB].sort(() => Math.random() - 0.5);
        state.mistakes = [];
    } else if (mode === 'retry') {
        // Беремо тільки помилки
        state.queue = [...state.mistakes];
        state.mistakes = [];
    }

    state.currentIndex = 0;
    
    if (state.queue.length > 0) {
        renderTask();
    } else {
        renderResults();
    }
}

function renderTask() {
    const task = state.queue[state.currentIndex];
    
    // Оновлення заголовка і прогресу
    const gameArea = document.getElementById('game-area');
    gameArea.innerHTML = `<h2>${task.question}</h2>`;
    ui.updateProgress();

    // Вибір рендерера
    switch (task.type) {
        case 'choice': renderChoice(task, gameArea); break;
        case 'scramble': renderScramble(task, gameArea); break;
        case 'matching': renderMatching(task, gameArea); break;
    }
}

// --- 4. RENDERERS (Типи завдань) ---

// TYPE: CHOICE
function renderChoice(task, container) {
    task.options.forEach((opt, index) => {
        const btn = document.createElement('button');
        btn.className = 'option-btn';
        btn.textContent = opt;
        btn.onclick = () => handleChoice(index, btn, task);
        container.appendChild(btn);
    });
}

function handleChoice(index, btn, task) {
    const allBtns = document.querySelectorAll('.option-btn');
    allBtns.forEach(b => b.disabled = true);

    if (index === task.correct) {
        btn.classList.add('correct');
        ui.showFeedback(true, task.explanation);
    } else {
        btn.classList.add('wrong');
        allBtns[task.correct].classList.add('correct');
        state.mistakes.push(task); // Запис помилки
        ui.showFeedback(false, task.explanation);
    }
}

// TYPE: SCRAMBLE
function renderScramble(task, container) {
    state.currentSentence = [];
    
    const dropZone = document.createElement('div');
    dropZone.className = 'sentence-area';
    container.appendChild(dropZone);

    const wordBank = document.createElement('div');
    wordBank.className = 'word-bank';
    
    // Перемішуємо слова
    const shuffledWords = [...task.words].sort(() => Math.random() - 0.5);

    shuffledWords.forEach(word => {
        const chip = document.createElement('div');
        chip.className = 'word-chip';
        chip.textContent = word;
        
        chip.onclick = () => {
            // Додавання слова
            chip.classList.add('used');
            
            const placedWord = document.createElement('div');
            placedWord.className = 'word-chip';
            placedWord.textContent = word;
            
            placedWord.onclick = () => {
                // Видалення слова
                placedWord.remove();
                chip.classList.remove('used');
                state.currentSentence = state.currentSentence.filter(w => w !== word);
            };
            
            dropZone.appendChild(placedWord);
            state.currentSentence.push(word);
        };
        wordBank.appendChild(chip);
    });
    
    container.appendChild(wordBank);
    ui.showCheckBtn(() => {
        const userStr = state.currentSentence.join(" ");
        const correctStr = task.words.join(" ");
        const isCorrect = userStr === correctStr;
        
        if (!isCorrect) state.mistakes.push(task);
        
        ui.hideCheckBtn();
        ui.showFeedback(isCorrect, isCorrect ? task.explanation : `${task.explanation}<br>Правильно: <b>${correctStr}</b>`);
    });
}

// TYPE: MATCHING
function renderMatching(task, container) {
    state.matchState = { selected: null, found: 0 };
    let hasMistake = false;

    const grid = document.createElement('div');
    grid.className = 'matching-grid';

    // Генерація пар ID
    const items = [];
    let pairId = 0;
    for (const [key, val] of Object.entries(task.pairs)) {
        items.push({ text: key, id: pairId });
        items.push({ text: val, id: pairId });
        pairId++;
    }
    items.sort(() => Math.random() - 0.5);

    items.forEach(item => {
        const card = document.createElement('div');
        card.className = 'match-card';
        card.textContent = item.text;
        
        card.onclick = () => {
            if (card.classList.contains('matched') || state.matchState.selected === card) return;

            card.classList.add('selected');

            if (!state.matchState.selected) {
                // Перша картка
                state.matchState.selected = card;
            } else {
                // Друга картка
                const first = state.matchState.selected;
                
                if (first.dataset.id === String(item.id)) {
                    // Збіг
                    first.className = 'match-card matched';
                    card.className = 'match-card matched';
                    state.matchState.found++;
                    state.matchState.selected = null;

                    if (state.matchState.found === Object.keys(task.pairs).length) {
                        if (hasMistake) state.mistakes.push(task);
                        ui.showFeedback(true, task.explanation);
                    }
                } else {
                    // Помилка
                    hasMistake = true;
                    setTimeout(() => {
                        first.classList.remove('selected');
                        card.classList.remove('selected');
                        state.matchState.selected = null;
                    }, 500);
                }
            }
        };
        // Зберігаємо ID в атрибут для перевірки
        card.dataset.id = item.id;
        grid.appendChild(card);
    });

    container.appendChild(grid);
}

// --- 5. UI HELPERS ---

const ui = {
    reset: () => {
        document.getElementById('feedback').className = 'feedback hidden';
        document.getElementById('check-btn').className = 'main-btn hidden';
        document.getElementById('next-btn').className = 'main-btn hidden';
    },
    
    updateProgress: () => {
        const percent = (state.currentIndex / state.queue.length) * 100;
        document.getElementById('progress').style.width = `${percent}%`;
    },

    showFeedback: (isCorrect, text) => {
        const fb = document.getElementById('feedback');
        fb.innerHTML = (isCorrect ? "✅ " : "❌ ") + text;
        fb.className = `feedback ${isCorrect ? 'success' : 'error'}`;
        
        const nextBtn = document.getElementById('next-btn');
        nextBtn.classList.remove('hidden');
        nextBtn.onclick = () => {
            state.currentIndex++;
            if (state.currentIndex < state.queue.length) {
                renderTask();
                ui.reset();
            } else {
                renderResults();
            }
        };
        
        setTimeout(() => nextBtn.scrollIntoView({ behavior: 'smooth' }), CONFIG.scrollDelay);
    },

    showCheckBtn: (callback) => {
        const btn = document.getElementById('check-btn');
        btn.classList.remove('hidden');
        btn.onclick = callback;
    },

    hideCheckBtn: () => {
        document.getElementById('check-btn').classList.add('hidden');
    }
};

function renderResults() {
    const gameArea = document.getElementById('game-area');
    ui.reset();
    document.getElementById('progress').style.width = '100%';

    const isPerfect = state.mistakes.length === 0;
    
    let content = `
        <div class="results-container fade-in">
            <span class="emoji-score">${isPerfect ? '🔥' : '💪'}</span>
            <h2>${isPerfect ? 'Чудова робота!' : 'Тест завершено'}</h2>
            <p style="color: var(--text-muted)">
                ${isPerfect 
                    ? 'Ти відповів правильно на всі питання.' 
                    : `Ти допустив ${state.mistakes.length} помилок.`}
            </p>
    `;

    if (!isPerfect) {
        content += `<div class="mistakes-list">`;
        state.mistakes.forEach(m => {
            content += `<div class="mistake-item"><i class="fas fa-exclamation-circle"></i> ${m.question}</div>`;
        });
        content += `</div>`;
        content += `<button class="main-btn" onclick="initApp('retry')" style="background: var(--error)">Виправити помилки</button>`;
    }

    content += `<button class="main-btn" onclick="initApp('new')" style="margin-top: 12px; background: var(--text-muted)">Почати заново</button></div>`;
    
    gameArea.innerHTML = content;
}

// --- 6. THEME SWITCHER ---
const themeBtn = document.getElementById('theme-toggle');
themeBtn.onclick = () => {
    const isDark = document.body.getAttribute('data-theme') === 'dark';
    document.body.setAttribute('data-theme', isDark ? 'light' : 'dark');
    themeBtn.querySelector('i').className = isDark ? 'fas fa-moon' : 'fas fa-sun';
};

// Start App
initApp('new');