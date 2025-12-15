const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

const scoreEl = document.getElementById('score');
const livesEl = document.getElementById('lives');
const startScreen = document.getElementById('startScreen');
const gameOverScreen = document.getElementById('gameOverScreen');
const finalScoreEl = document.getElementById('finalScore');
const restartBtn = document.getElementById('restartBtn');
const gameOverTitle = document.getElementById('gameOverTitle');

// Game Constants
const PADDLE_WIDTH = 100;
const PADDLE_HEIGHT = 15;
const BALL_RADIUS = 8;
const BRICK_ROW_COUNT = 5;
const BRICK_COLUMN_COUNT = 8;
const BRICK_WIDTH = 80;
const BRICK_HEIGHT = 25;
const BRICK_PADDING = 15;
const BRICK_OFFSET_TOP = 50;
const BRICK_OFFSET_LEFT = 25; // Adjusted to center better: (800 - (8*80 + 7*15)) / 2 approx

// Colors
const BRICK_COLORS = ["#ffb7b2", "#ffdac1", "#e2f0cb", "#b5ead7", "#c7ceea"];
const POWERUP_COLOR = "#fdcb6e";

let gameRunning = false;
let score = 0;
let lives = 3;

// Input
let rightPressed = false;
let leftPressed = false;

document.addEventListener("keydown", keyDownHandler, false);
document.addEventListener("keyup", keyUpHandler, false);
restartBtn.addEventListener("click", resetGame);
document.addEventListener("keydown", (e) => {
    if (e.code === "Space" && !gameRunning && lives > 0) {
        if (!startScreen.classList.contains('hidden')) startGame();
    }
});

function keyDownHandler(e) {
    if (e.key === "Right" || e.key === "ArrowRight") rightPressed = true;
    else if (e.key === "Left" || e.key === "ArrowLeft") leftPressed = true;
}

function keyUpHandler(e) {
    if (e.key === "Right" || e.key === "ArrowRight") rightPressed = false;
    else if (e.key === "Left" || e.key === "ArrowLeft") leftPressed = false;
}

// Objects
const paddle = {
    x: canvas.width / 2 - PADDLE_WIDTH / 2,
    y: canvas.height - 30,
    width: PADDLE_WIDTH,
    height: PADDLE_HEIGHT,
    dx: 7,
    color: "#6c5ce7"
};

let balls = [];
let bricks = [];
let particles = [];
let powerUps = [];

function createBall(x, y, dx, dy) {
    return {
        x: x,
        y: y,
        dx: dx,
        dy: dy,
        radius: BALL_RADIUS,
        color: "#4a4a4a"
    };
}

function initBricks() {
    bricks = []; // Clear proper
    for (let c = 0; c < BRICK_COLUMN_COUNT; c++) {
        bricks[c] = [];
        for (let r = 0; r < BRICK_ROW_COUNT; r++) {
            // Chance to be a "special" brick containing a powerup
            const isPowerUp = Math.random() < 0.15; // 15% chance
            bricks[c][r] = {
                x: 0,
                y: 0,
                status: 1,
                color: BRICK_COLORS[r % BRICK_COLORS.length],
                hasPowerUp: isPowerUp
            };
        }
    }
}

// --- Particles ---
class Particle {
    constructor(x, y, color) {
        this.x = x;
        this.y = y;
        this.size = Math.random() * 5 + 3;
        this.speedX = (Math.random() - 0.5) * 6;
        this.speedY = (Math.random() - 0.5) * 6;
        this.color = color;
        this.alpha = 1;
        this.decay = Math.random() * 0.02 + 0.01;
    }
    update() {
        this.x += this.speedX;
        this.y += this.speedY;
        this.alpha -= this.decay;
        this.size *= 0.95;
    }
    draw() {
        ctx.globalAlpha = this.alpha;
        ctx.fillStyle = this.color;
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalAlpha = 1.0;
    }
}

function createExplosion(x, y, color) {
    for (let i = 0; i < 15; i++) {
        particles.push(new Particle(x, y, color));
    }
}

// --- Power Ups ---
class PowerUp {
    constructor(x, y) {
        this.x = x;
        this.y = y;
        this.width = 20;
        this.height = 20;
        this.dy = 3;
        this.type = 'multiball';
    }
    update() {
        this.y += this.dy;
    }
    draw() {
        ctx.beginPath();
        ctx.fillStyle = POWERUP_COLOR;
        ctx.arc(this.x, this.y, 8, 0, Math.PI * 2);
        ctx.fill();
        // Inner text or symbol
        ctx.fillStyle = "#fff";
        ctx.font = "12px Arial";
        ctx.fillText("M", this.x - 5, this.y + 4);
        ctx.closePath();
    }
}

function spawnPowerUp(x, y) {
    powerUps.push(new PowerUp(x + BRICK_WIDTH / 2, y + BRICK_HEIGHT / 2));
}

function splitBalls() {
    if (balls.length === 0) return;

    // Take the first ball and duplicate it with different angles
    const baseBall = balls[0];
    const newBall1 = createBall(baseBall.x, baseBall.y, -baseBall.dx, baseBall.dy);
    const newBall2 = createBall(baseBall.x, baseBall.y, baseBall.dx * 0.5, baseBall.dy * 1.2);

    balls.push(newBall1);
    balls.push(newBall2);
}

// --- Drawing ---
function drawPaddle() {
    ctx.beginPath();
    ctx.roundRect(paddle.x, paddle.y, paddle.width, paddle.height, 10);
    ctx.fillStyle = paddle.color;
    ctx.fill();
    ctx.closePath();
}

function drawBalls() {
    balls.forEach(ball => {
        ctx.beginPath();
        ctx.arc(ball.x, ball.y, ball.radius, 0, Math.PI * 2);
        ctx.fillStyle = ball.color;
        ctx.fill();
        ctx.closePath();
    });
}

function drawBricks() {
    for (let c = 0; c < BRICK_COLUMN_COUNT; c++) {
        for (let r = 0; r < BRICK_ROW_COUNT; r++) {
            const b = bricks[c][r];
            if (b.status === 1) {
                const brickX = (c * (BRICK_WIDTH + BRICK_PADDING)) + BRICK_OFFSET_LEFT;
                const brickY = (r * (BRICK_HEIGHT + BRICK_PADDING)) + BRICK_OFFSET_TOP;
                b.x = brickX;
                b.y = brickY;

                ctx.beginPath();
                ctx.roundRect(brickX, brickY, BRICK_WIDTH, BRICK_HEIGHT, 5);
                ctx.fillStyle = b.color;
                ctx.fill();

                // Indication of powerup (Star Icon)
                if (b.hasPowerUp) {
                    ctx.fillStyle = "rgba(255,255,255,0.7)";
                    ctx.font = "14px Arial";
                    ctx.fillText("★", brickX + BRICK_WIDTH / 2 - 5, brickY + BRICK_HEIGHT / 2 + 5);
                }
                ctx.closePath();
            }
        }
    }
}

function drawParticles() {
    particles.forEach((p, index) => {
        if (p.alpha <= 0) {
            particles.splice(index, 1);
        } else {
            p.update();
            p.draw();
        }
    });
}

function drawPowerUps() {
    powerUps.forEach((p, index) => {
        p.update();
        p.draw();
        // Off screen removal
        if (p.y > canvas.height) {
            powerUps.splice(index, 1);
        }
    });
}

// --- Logic ---
function collisionDetection() {
    balls.forEach(ball => {
        for (let c = 0; c < BRICK_COLUMN_COUNT; c++) {
            for (let r = 0; r < BRICK_ROW_COUNT; r++) {
                const b = bricks[c][r];
                if (b.status === 1) {
                    if (ball.x > b.x && ball.x < b.x + BRICK_WIDTH && ball.y > b.y && ball.y < b.y + BRICK_HEIGHT) {
                        ball.dy = -ball.dy;
                        b.status = 0;
                        score++;
                        scoreEl.textContent = `Puntuación: ${score}`;
                        createExplosion(b.x + BRICK_WIDTH / 2, b.y + BRICK_HEIGHT / 2, b.color);

                        if (b.hasPowerUp) {
                            spawnPowerUp(b.x, b.y);
                        }

                        if (score % (BRICK_ROW_COUNT * BRICK_COLUMN_COUNT) === 0) {
                            endGame(true);
                        }
                    }
                }
            }
        }
    });
}

function updatePowerUps() {
    powerUps.forEach((p, index) => {
        // Paddle collision
        if (p.y + 10 >= paddle.y && p.y - 10 <= paddle.y + paddle.height &&
            p.x >= paddle.x && p.x <= paddle.x + paddle.width) {
            // Powerup collected
            splitBalls();
            powerUps.splice(index, 1);
        }
    });
}

function movePaddle() {
    if (rightPressed && paddle.x < canvas.width - paddle.width) {
        paddle.x += paddle.dx;

        // If holding ball (waiting to start), move ball with paddle
        if (!gameRunning && balls.length > 0) {
            balls[0].x = paddle.x + paddle.width / 2;
        }
    } else if (leftPressed && paddle.x > 0) {
        paddle.x -= paddle.dx;

        // If holding ball (waiting to start), move ball with paddle
        if (!gameRunning && balls.length > 0) {
            balls[0].x = paddle.x + paddle.width / 2;
        }
    }
}

function moveBalls() {
    // Only move balls if game is running
    if (!gameRunning) return;

    for (let i = balls.length - 1; i >= 0; i--) {
        const ball = balls[i];

        // Walls
        if (ball.x + ball.dx > canvas.width - ball.radius || ball.x + ball.dx < ball.radius) {
            ball.dx = -ball.dx;
        }
        if (ball.y + ball.dy < ball.radius) {
            ball.dy = -ball.dy;
        }
        // Paddle
        else if (ball.y + ball.dy + ball.radius >= paddle.y) {
            if (ball.x > paddle.x && ball.x < paddle.x + paddle.width) {
                ball.dy = -ball.dy;
                // Add some angle variation based on where it hit the paddle
                const hitPoint = ball.x - (paddle.x + paddle.width / 2);
                ball.dx = hitPoint * 0.15;
                ball.y = paddle.y - ball.radius;
            } else if (ball.y + ball.dy > canvas.height - ball.radius) {
                // Ball died
                balls.splice(i, 1);
            }
        }

        ball.x += ball.dx;
        ball.y += ball.dy;
    }

    // Life lost logic
    if (balls.length === 0) {
        lives--;
        livesEl.textContent = `Vidas: ${lives}`;
        if (lives <= 0) {
            endGame(false);
        } else {
            // Auto relaunch
            resetBall();
        }
    }
}

function resetBall() {
    balls = [];
    // Start balanced
    balls.push(createBall(paddle.x + PADDLE_WIDTH / 2, paddle.y - BALL_RADIUS, 4 * (Math.random() > 0.5 ? 1 : -1), -4));
    powerUps = [];
}

function loop() {
    // Always clear and draw, but only update logic if running or allow limited updates
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    drawBricks();
    drawPowerUps();
    drawParticles();
    drawPaddle();
    drawBalls();

    // Logic updates
    if (gameRunning) {
        collisionDetection();
        moveBalls(); // contains 'gameRunning' check inside too, but redundant is fine
        updatePowerUps();
    }

    movePaddle(); // Allow paddle movement even when waiting!

    requestAnimationFrame(loop);
}

function startGame() {
    startScreen.classList.add('hidden');
    gameOverScreen.classList.add('hidden');

    if (lives === 3 && score === 0) {
        // Full restart
        initBricks();
        score = 0;
        lives = 3;
        scoreEl.textContent = `Puntuación: ${score}`;
        livesEl.textContent = `Vidas: ${lives}`;
        resetBall();
    }

    gameRunning = true;
    // loop() is already running if we change how we start.
    // gameRunning = true; // wait for space

    // Ensure loop is running for animation
    loop();
}

function resetGame() {
    // Reload page or full reset
    location.reload();
}

function endGame(win) {
    gameRunning = false;
    gameOverScreen.classList.remove('hidden');
    finalScoreEl.textContent = score;
    gameOverTitle.textContent = win ? "¡Ganaste!" : "Fin del Juego";
}

// Initial
initBricks();
resetBall();
drawBricks();
drawPaddle();
drawBalls();
// START THE LOOP IMMEDIATELY for idle animation
loop();
