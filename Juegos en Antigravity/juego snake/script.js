/**
 * Modern Snake Game
 * High-performance game loop, state management, and particle effects.
 */

// Canvas & Context
const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

// Game Settings
const CELL_SIZE = 20;
const GRID_WIDTH = canvas.width / CELL_SIZE;
const GRID_HEIGHT = canvas.height / CELL_SIZE;
const GAME_SPEED = 100; // ms per game tick

// Game State
let snake = [];
let direction = { x: 0, y: 0 };
let nextDirection = { x: 0, y: 0 };
let food = { x: 0, y: 0 };
let score = 0;
let highScore = localStorage.getItem('snakeHighScore') || 0;
let isPlaying = false;
let lastTime = 0;
let dropCounter = 0;

// Particles
let particles = [];

// UI Elements
const uiStart = document.getElementById('start-screen');
const uiGameOver = document.getElementById('game-over-screen');
const uiHud = document.getElementById('hud');
const elScore = document.getElementById('score');
const elFinalScore = document.getElementById('final-score');
const elHighScore = document.getElementById('high-score');
const btnStart = document.getElementById('start-btn');
const btnRestart = document.getElementById('restart-btn');

// --- Particle System ---
class Particle {
    constructor(x, y, color) {
        this.x = x;
        this.y = y;
        this.color = color;
        // Random velocity
        const angle = Math.random() * Math.PI * 2;
        const speed = Math.random() * 2 + 1;
        this.vx = Math.cos(angle) * speed;
        this.vy = Math.sin(angle) * speed;
        this.life = 1.0; // Opacity/Life
        this.decay = Math.random() * 0.03 + 0.02;
    }

    update() {
        this.x += this.vx;
        this.y += this.vy;
        this.life -= this.decay;
    }

    draw(ctx) {
        ctx.globalAlpha = this.life;
        ctx.fillStyle = this.color;
        ctx.beginPath();
        ctx.arc(this.x, this.y, 3, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalAlpha = 1.0; // Reset
    }
}

function createExplosion(x, y, color) {
    for (let i = 0; i < 12; i++) {
        particles.push(new Particle(x, y, color));
    }
}

// --- Initialization ---
function init() {
    elHighScore.innerText = highScore;

    window.addEventListener('keydown', handleInput);
    btnStart.addEventListener('click', startGame);
    btnRestart.addEventListener('click', startGame);

    // Start Render Loop immediately for UI effects if needed, 
    // but for now just start it when game starts or run continuously?
    // Let's run continuously for particles even in menu?
    requestAnimationFrame(gameLoop);
}

function startGame() {
    snake = [
        { x: 10, y: 10 },
        { x: 10, y: 11 },
        { x: 10, y: 12 }
    ];
    direction = { x: 0, y: -1 };
    nextDirection = { x: 0, y: -1 };
    score = 0;
    particles = [];
    updateScore(0);
    spawnFood();

    isPlaying = true;
    lastTime = 0;
    dropCounter = 0;

    uiStart.classList.add('hidden');
    uiGameOver.classList.add('hidden');
    uiHud.classList.remove('hidden');
}

function gameOver() {
    isPlaying = false;

    if (score > highScore) {
        highScore = score;
        localStorage.setItem('snakeHighScore', highScore);
        elHighScore.innerText = highScore;
    }

    elFinalScore.innerText = score;
    uiGameOver.classList.remove('hidden');
    uiHud.classList.add('hidden');
}

function spawnFood() {
    let valid = false;
    while (!valid) {
        food = {
            x: Math.floor(Math.random() * GRID_WIDTH),
            y: Math.floor(Math.random() * GRID_HEIGHT)
        };
        // Check overlap
        valid = !snake.some(segment => segment.x === food.x && segment.y === food.y);
    }
}

function handleInput(e) {
    if (!isPlaying) return;

    switch (e.key) {
        case 'ArrowUp':
            if (direction.y === 0) nextDirection = { x: 0, y: -1 };
            break;
        case 'ArrowDown':
            if (direction.y === 0) nextDirection = { x: 0, y: 1 };
            break;
        case 'ArrowLeft':
            if (direction.x === 0) nextDirection = { x: -1, y: 0 };
            break;
        case 'ArrowRight':
            if (direction.x === 0) nextDirection = { x: 1, y: 0 };
            break;
    }
}

// --- Game Loop ---
function gameLoop(time) {
    const deltaTime = time - lastTime;
    lastTime = time;

    // Always render (for particles, smooth animations)
    draw();

    // Update Particles
    particles.forEach((p, index) => {
        p.update();
        if (p.life <= 0) particles.splice(index, 1);
    });

    if (isPlaying) {
        dropCounter += deltaTime;
        if (dropCounter > GAME_SPEED) {
            updateLogic();
            dropCounter = 0;
        }
    }

    requestAnimationFrame(gameLoop);
}

function updateLogic() {
    direction = nextDirection;

    const head = { x: snake[0].x + direction.x, y: snake[0].y + direction.y };

    // Wall Collision
    if (head.x < 0 || head.x >= GRID_WIDTH || head.y < 0 || head.y >= GRID_HEIGHT) {
        createExplosion(snake[0].x * CELL_SIZE + CELL_SIZE / 2, snake[0].y * CELL_SIZE + CELL_SIZE / 2, '#fff'); // Death effect
        gameOver();
        return;
    }

    // Self Collision
    for (let segment of snake) {
        if (head.x === segment.x && head.y === segment.y) {
            createExplosion(snake[0].x * CELL_SIZE + CELL_SIZE / 2, snake[0].y * CELL_SIZE + CELL_SIZE / 2, '#fff');
            gameOver();
            return;
        }
    }

    snake.unshift(head);

    // Food Collision
    if (head.x === food.x && head.y === food.y) {
        score += 10;
        updateScore(score);

        // Particle Effect at food position
        createExplosion(
            food.x * CELL_SIZE + CELL_SIZE / 2,
            food.y * CELL_SIZE + CELL_SIZE / 2,
            '#ff4081'
        );

        spawnFood();
    } else {
        snake.pop();
    }
}

function draw() {
    // Clear
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Draw Particles
    particles.forEach(p => p.draw(ctx));

    // Draw Food
    if (isPlaying) {
        ctx.fillStyle = '#ff4081';
        ctx.shadowBlur = 15;
        ctx.shadowColor = '#ff4081';
        ctx.beginPath();
        ctx.arc(
            food.x * CELL_SIZE + CELL_SIZE / 2,
            food.y * CELL_SIZE + CELL_SIZE / 2,
            CELL_SIZE / 2 - 2,
            0, Math.PI * 2
        );
        ctx.fill();
        ctx.shadowBlur = 0;
    }

    // Draw Snake
    snake.forEach((segment, index) => {
        ctx.fillStyle = index === 0 ? '#ffffff' : '#64ffda';
        const padding = 1;

        // Optional: Smooth head movement could be added here by interpolating based on dropCounter/GAME_SPEED
        // For now, grid-based rendering is classic and fine.

        ctx.fillRect(
            segment.x * CELL_SIZE + padding,
            segment.y * CELL_SIZE + padding,
            CELL_SIZE - padding * 2,
            CELL_SIZE - padding * 2
        );
    });
}

function updateScore(val) {
    elScore.innerText = val;
}

init();
