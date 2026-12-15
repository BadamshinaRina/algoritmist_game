const levels = [
    {
        // Этап 1: сетка 9x9, 5 слов
        gridSize: 9,
        words: ["КОД", "БАЙТ", "МЫШЬ", "ФАЙЛ", "ЭКРАН"],
        piece: "АЛГО"
    },
    {
        // Этап 2: сетка 11x11, 7 слов
        gridSize: 11,
        words: ["ПАМЯТЬ", "ПАПКА", "СЕРВЕР", "ПИКСЕЛЬ", "МОДЕМ", "РОБОТ", "ЦИКЛ"],
        piece: "РИТ"
    },
    {
        // Этап 3: сетка 14x14, 10 слов
        gridSize: 14,
        words: ["МОНИТОР", "ПРОГРАММА", "ИНТЕРНЕТ", "КЛАВИША", "ПРОЦЕССОР", "БРАУЗЕР", "ПЕРЕМЕННАЯ", "УСЛОВИЕ", "СИСТЕМА", "ДАННЫЕ"],
        piece: "МИСТ"
    }
];

const secretWord = "АЛГОРИТМИСТ";
const alphabet = "АБВГДЕЖЗИКЛМНОПРСТУФХЦЧШЩЪЫЬЭЮЯ";

let currentLevel = 0;
let grid = [];
let foundWords = [];
let collectedPieces = [];
let timeLeft = 180;
let timerInterval;

let isSelecting = false;
let startCell = null;
let selectedCells = [];

document.getElementById("start-btn").addEventListener("click", startGame);
document.getElementById("final-btn").addEventListener("click", checkFinalWord);
document.getElementById("restart-btn").addEventListener("click", () => location.reload());
document.addEventListener("mouseup", endSelection);

function startGame() {
    document.getElementById("start-screen").classList.add("hidden");
    document.getElementById("game-screen").classList.remove("hidden");
    loadLevel(0);
}

function loadLevel(index) {
    currentLevel = index;
    foundWords = [];
    timeLeft = 180;
    
    const levelData = levels[currentLevel];
    document.getElementById("level-title").innerText = `Этап ${currentLevel + 1} из ${levels.length}`;
    document.getElementById("found-count").innerText = "0";
    document.getElementById("target-count").innerText = levelData.words.length;
    document.getElementById("msg").style.color = "#4a5568";
    document.getElementById("msg").innerText = "Зажми левую кнопку мыши и проведи по слову";

    renderTargetWords(levelData.words);
    generateGrid(levelData.gridSize, levelData.words);
    renderGrid(levelData.gridSize);
    startTimer();
}

// Отрисовка списка слов, которые нужно найти
function renderTargetWords(words) {
    const listEl = document.getElementById("target-words-list");
    listEl.innerHTML = "";
    
    words.forEach(word => {
        const li = document.createElement("li");
        li.className = "word-item";
        li.id = `target-word-${word}`;
        li.innerText = word;
        listEl.appendChild(li);
    });
}

// Генерация сетки и расстановка слов
function generateGrid(size, words) {
    let success = false;
    while (!success) {
        grid = Array.from({ length: size }, () => Array(size).fill(""));
        success = true;

        const sortedWords = [...words].sort((a, b) => b.length - a.length);

        for (let word of sortedWords) {
            let placed = false;
            let attempts = 0;

            while (!placed && attempts < 200) {
                attempts++;
                const isHorizontal = Math.random() < 0.5;
                const isReverse = Math.random() < 0.4;
                const wordToPlace = isReverse ? word.split("").reverse().join("") : word;

                const row = Math.floor(Math.random() * (isHorizontal ? size : size - word.length + 1));
                const col = Math.floor(Math.random() * (isHorizontal ? size - word.length + 1 : size));

                let canPlace = true;
                for (let i = 0; i < wordToPlace.length; i++) {
                    const r = isHorizontal ? row : row + i;
                    const c = isHorizontal ? col + i : col;
                    if (grid[r][c] !== "" && grid[r][c] !== wordToPlace[i]) {
                        canPlace = false;
                        break;
                    }
                }

                if (canPlace) {
                    for (let i = 0; i < wordToPlace.length; i++) {
                        const r = isHorizontal ? row : row + i;
                        const c = isHorizontal ? col + i : col;
                        grid[r][c] = wordToPlace[i];
                    }
                    placed = true;
                }
            }

            if (!placed) {
                success = false;
                break;
            }
        }
    }

    for (let r = 0; r < size; r++) {
        for (let c = 0; c < size; c++) {
            if (grid[r][c] === "") {
                grid[r][c] = alphabet[Math.floor(Math.random() * alphabet.length)];
            }
        }
    }
}

function renderGrid(size) {
    const board = document.getElementById("grid-container");
    board.innerHTML = "";
    board.style.gridTemplateColumns = `repeat(${size}, 34px)`;

    for (let r = 0; r < size; r++) {
        for (let c = 0; c < size; c++) {
            const cell = document.createElement("div");
            cell.className = "cell";
            cell.innerText = grid[r][c];
            cell.dataset.r = r;
            cell.dataset.c = c;

            cell.addEventListener("mousedown", () => startSelection(r, c));
            cell.addEventListener("mouseenter", () => updateSelection(r, c));

            board.appendChild(cell);
        }
    }
}

function startSelection(r, c) {
    isSelecting = true;
    startCell = { r, c };
    updateSelection(r, c);
}

function updateSelection(r, c) {
    if (!isSelecting || !startCell) return;

    clearSelectingHighlight();
    selectedCells = [];

    if (startCell.r === r) {
        const minC = Math.min(startCell.c, c);
        const maxC = Math.max(startCell.c, c);
        for (let col = minC; col <= maxC; col++) {
            selectedCells.push({ r, c: col });
        }
    } else if (startCell.c === c) {
        const minR = Math.min(startCell.r, r);
        const maxR = Math.max(startCell.r, r);
        for (let row = minR; row <= maxR; row++) {
            selectedCells.push({ r: row, c });
        }
    }

    selectedCells.forEach(pos => {
        const cellEl = document.querySelector(`.cell[data-r="${pos.r}"][data-c="${pos.c}"]`);
        if (cellEl) cellEl.classList.add("selecting");
    });
}

function endSelection() {
    if (!isSelecting) return;
    isSelecting = false;

    if (selectedCells.length > 1) {
        const selectedWord = selectedCells.map(pos => grid[pos.r][pos.c]).join("");
        const reversedWord = selectedWord.split("").reverse().join("");
        const targetWords = levels[currentLevel].words;

        let matchedWord = null;
        if (targetWords.includes(selectedWord) && !foundWords.includes(selectedWord)) {
            matchedWord = selectedWord;
        } else if (targetWords.includes(reversedWord) && !foundWords.includes(reversedWord)) {
            matchedWord = reversedWord;
        }

        if (matchedWord) {
            foundWords.push(matchedWord);
            
            // Подсвечиваем клетки в сетке
            selectedCells.forEach(pos => {
                const cellEl = document.querySelector(`.cell[data-r="${pos.r}"][data-c="${pos.c}"]`);
                if (cellEl) cellEl.classList.add("found");
            });

            // Зачёркиваем слово в списке справа
            const wordItemEl = document.getElementById(`target-word-${matchedWord}`);
            if (wordItemEl) {
                wordItemEl.classList.add("crossed");
            }

            document.getElementById("found-count").innerText = foundWords.length;

            const msgEl = document.getElementById("msg");
            msgEl.style.color = "#38a169";
            msgEl.innerText = `Найдено слово: ${matchedWord}!`;

            if (foundWords.length === targetWords.length) {
                clearInterval(timerInterval);
                const piece = levels[currentLevel].piece;
                collectedPieces.push(piece);
                updatePiecesUI();
                setTimeout(() => {
                    alert(`Этап пройден! Ты получаешь кусочек слова: «${piece}»`);
                    nextStage();
                }, 300);
            }
        }
    }

    clearSelectingHighlight();
    selectedCells = [];
}

function clearSelectingHighlight() {
    document.querySelectorAll(".cell.selecting").forEach(el => el.classList.remove("selecting"));
}

function startTimer() {
    clearInterval(timerInterval);
    document.getElementById("time-left").innerText = timeLeft;
    
    timerInterval = setInterval(() => {
        timeLeft--;
        document.getElementById("time-left").innerText = timeLeft;
        
        if (timeLeft <= 0) {
            clearInterval(timerInterval);
            alert("Время вышло! На этом этапе кусочек слова не получен.");
            nextStage();
        }
    }, 1000);
}

function updatePiecesUI() {
    const container = document.getElementById("collected-pieces");
    container.innerHTML = collectedPieces.map(p => `<span class="piece">${p}</span>`).join(" ");
}

function nextStage() {
    if (currentLevel + 1 < levels.length) {
        loadLevel(currentLevel + 1);
    } else {
        finishGame();
    }
}

function finishGame() {
    document.getElementById("game-screen").classList.add("hidden");
    document.getElementById("final-screen").classList.remove("hidden");
    
    const finalPiecesEl = document.getElementById("final-pieces");
    if (collectedPieces.length === levels.length) {
        finalPiecesEl.innerHTML = collectedPieces.map(p => `<span class="piece">${p}</span>`).join(" + ");
    } else {
        document.getElementById("final-title").innerText = "Не все кусочки собраны!";
        finalPiecesEl.innerHTML = collectedPieces.length > 0 
            ? collectedPieces.map(p => `<span class="piece">${p}</span>`).join(" ") 
            : "Ни одного кусочка";
        document.getElementById("final-puzzle").classList.add("hidden");
    }
}

function checkFinalWord() {
    const answer = document.getElementById("final-input").value.trim().toUpperCase();
    const msg = document.getElementById("final-msg");
    if (answer === secretWord) {
        msg.style.color = "#38a169";
msg.innerText = "Победа! Ты успешно расшифровал финальное слово!";
} else {
msg.style.color = "#e53e3e";
msg.innerText = "Неверно, попробуй соединить кусочки иначе.";
}
}