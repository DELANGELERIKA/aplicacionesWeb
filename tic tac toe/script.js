// Game State
let gameState = {
    board: ['', '', '', '', '', '', '', '', ''],
    gameMode: null, // 'pvp' or 'pvc'
    currentPlayer: 'X',
    gameActive: false,
    scores: { X: 0, O: 0 }
};

// Winning Conditions
const winningLines = [
    [0, 1, 2], [3, 4, 5], [6, 7, 8], // Rows
    [0, 3, 6], [1, 4, 7], [2, 5, 8], // Columns
    [0, 4, 8], [2, 4, 6]             // Diagonals
];

// DOM Elements
const sections = {
    menu: document.getElementById('menu-screen'),
    game: document.getElementById('game-screen')
};
const boardElement = document.getElementById('board');
const cells = document.querySelectorAll('.cell');
const statusMsg = document.getElementById('status-msg');
const resultModal = document.getElementById('result-modal');
const winnerText = document.getElementById('winner-text');
const scoreElements = {
    X: document.getElementById('score-x'),
    O: document.getElementById('score-o')
};
const playerIndicators = {
    X: document.querySelector('.x-player'),
    O: document.querySelector('.o-player')
};

// Initialization
function startGame(mode) {
    gameState.gameMode = mode;
    sections.menu.classList.remove('active');
    setTimeout(() => sections.menu.classList.add('hidden'), 500);
    
    sections.game.classList.remove('hidden');
    // Small delay to allow fade out of menu
    setTimeout(() => sections.game.classList.add('active'), 50);

    resetBoard();
}

function showMenu() {
    sections.game.classList.remove('active');
    sections.game.classList.add('hidden');
    
    sections.menu.classList.remove('hidden');
    setTimeout(() => sections.menu.classList.add('active'), 10);
    
    gameState.scores = { X: 0, O: 0 };
    updateScoreBoard();
}

function resetBoard() {
    gameState.board = ['', '', '', '', '', '', '', '', ''];
    gameState.currentPlayer = 'X';
    gameState.gameActive = true;
    
    cells.forEach(cell => {
        cell.className = 'cell';
        cell.innerText = '';
    });
    
    updateStatus();
    resultModal.classList.add('hidden');
}

function restartGame() {
    resetBoard();
}

// Gameplay
boardElement.addEventListener('click', handleCellClick);

function handleCellClick(e) {
    const clickedCell = e.target;
    
    if (
        !clickedCell.classList.contains('cell') || 
        clickedCell.classList.contains('taken') || 
        !gameState.gameActive
    ) {
        return;
    }

    const clickedCellIndex = parseInt(clickedCell.getAttribute('data-index'));

    // Player Move
    makeMove(clickedCellIndex);

    // Computer Move (if PVC mode and game still active)
    if (gameState.gameMode === 'pvc' && gameState.gameActive) {
        // Disable board temporarily
        boardElement.style.pointerEvents = 'none';
        
        setTimeout(() => {
            makeComputerMove();
            boardElement.style.pointerEvents = 'all';
        }, 500); // 500ms delay for realism
    }
}

function makeMove(index) {
    gameState.board[index] = gameState.currentPlayer;
    
    const cell = cells[index];
    cell.innerText = gameState.currentPlayer;
    cell.classList.add('taken', gameState.currentPlayer.toLowerCase());

    if (checkResult()) {
        return;
    }

    gameState.currentPlayer = gameState.currentPlayer === 'X' ? 'O' : 'X';
    updateStatus();
}

function makeComputerMove() {
    if (!gameState.gameActive) return;

    // Smart AI Logic
    let moveIndex = getBestMove();
    makeMove(moveIndex);
}

function getBestMove() {
    // 1. Try to Win
    let winMove = findWinningMove('O');
    if (winMove !== -1) return winMove;

    // 2. Block Player Win
    let blockMove = findWinningMove('X');
    if (blockMove !== -1) return blockMove;

    // 3. Take Center
    if (gameState.board[4] === '') return 4;

    // 4. Random available
    let available = gameState.board.map((val, idx) => val === '' ? idx : null).filter(val => val !== null);
    return available[Math.floor(Math.random() * available.length)];
}

function findWinningMove(player) {
    for (let line of winningLines) {
        const [a, b, c] = line;
        const vals = [gameState.board[a], gameState.board[b], gameState.board[c]];
        const countPlayer = vals.filter(v => v === player).length;
        const countEmpty = vals.filter(v => v === '').length;

        if (countPlayer === 2 && countEmpty === 1) {
            if (gameState.board[a] === '') return a;
            if (gameState.board[b] === '') return b;
            if (gameState.board[c] === '') return c;
        }
    }
    return -1;
}

function checkResult() {
    let roundWon = false;

    for (let i = 0; i < winningLines.length; i++) {
        const [a, b, c] = winningLines[i];
        let valA = gameState.board[a];
        let valB = gameState.board[b];
        let valC = gameState.board[c];

        if (valA === '' || valB === '' || valC === '') continue;

        if (valA === valB && valB === valC) {
            roundWon = true;
            break;
        }
    }

    if (roundWon) {
        endGame(false);
        return true;
    }

    if (!gameState.board.includes('')) {
        endGame(true);
        return true;
    }

    return false;
}

function endGame(draw) {
    gameState.gameActive = false;
    
    if (draw) {
        winnerText.innerText = "¡Empate!";
    } else {
        winnerText.innerText = `¡${gameState.currentPlayer} Gana!`;
        gameState.scores[gameState.currentPlayer]++;
        updateScoreBoard();
    }
    
    setTimeout(() => {
        resultModal.classList.remove('hidden');
    }, 500);
}

function updateStatus() {
    statusMsg.innerText = `Turno de ${gameState.currentPlayer}`;
    if (gameState.currentPlayer === 'X') {
        playerIndicators.X.classList.add('active-turn');
        playerIndicators.O.classList.remove('active-turn');
    } else {
        playerIndicators.O.classList.add('active-turn');
        playerIndicators.X.classList.remove('active-turn');
    }
}

function updateScoreBoard() {
    scoreElements.X.innerText = gameState.scores.X;
    scoreElements.O.innerText = gameState.scores.O;
}

function closeModal() {
    resultModal.classList.add('hidden');
    resetBoard();
}
