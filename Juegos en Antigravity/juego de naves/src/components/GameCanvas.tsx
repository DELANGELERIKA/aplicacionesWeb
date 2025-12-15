import { useEffect, useRef, useState } from 'react';
import { InputHandler } from '../engine/InputHandler';

interface Player {
    x: number;
    y: number;
    vx: number;
    vy: number;
    width: number;
    height: number;
}

interface Projectile {
    x: number;
    y: number;
    vx: number;
    vy: number;
    radius: number;
    color: string;
}

interface Enemy {
    x: number;
    y: number;
    vx: number;
    vy: number;
    width: number;
    height: number;
    color: string;
}

interface Particle {
    x: number;
    y: number;
    vx: number;
    vy: number;
    life: number;
    color: string;
}

const GameCanvas = () => {
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const [gameOver, setGameOver] = useState(false);

    // Game State Refs (Mutable for loop)
    // We store these in refs so they persist across re-renders (if any) and are accessible in the loop
    const projectiles = useRef<Projectile[]>([]);
    const enemies = useRef<Enemy[]>([]);
    const particles = useRef<Particle[]>([]);
    const scoreRef = useRef(0);

    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;

        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        // Resize handler
        const resize = () => {
            canvas.width = window.innerWidth;
            canvas.height = window.innerHeight;
        };
        window.addEventListener('resize', resize);
        resize();

        // Game State Init
        const input = new InputHandler();
        const player: Player = {
            x: canvas.width / 2,
            y: canvas.height - 100,
            vx: 0,
            vy: 0,
            width: 30,
            height: 40
        };

        // Constants
        const FRICTION = 0.92;
        const ACCELERATION = 0.5;
        const MAX_SPEED = 8;
        const PROJECTILE_SPEED = 10;
        const FIRE_RATE = 150;

        let lastShotTime = 0;
        let lastSpawnTime = 0;
        let spawnRate = 1000;
        // score is tracked in scoreRef.current mainly, but we can use a local var for speed if we sync it
        let loopScore = 0;

        let animationId: number;

        const render = (time: number) => {
            // 1. Update Player
            if (input.isDown('ArrowLeft') || input.isDown('KeyA')) player.vx -= ACCELERATION;
            if (input.isDown('ArrowRight') || input.isDown('KeyD')) player.vx += ACCELERATION;
            if (input.isDown('ArrowUp') || input.isDown('KeyW')) player.vy -= ACCELERATION;
            if (input.isDown('ArrowDown') || input.isDown('KeyS')) player.vy += ACCELERATION;

            // Shooting
            if (input.isDown('Space') && time - lastShotTime > FIRE_RATE) {
                projectiles.current.push({
                    x: player.x,
                    y: player.y - player.height / 2,
                    vx: 0,
                    vy: -PROJECTILE_SPEED,
                    radius: 3,
                    color: '#ff00ff'
                });
                lastShotTime = time;
            }

            // Player Physics
            player.vx *= FRICTION;
            player.vy *= FRICTION;

            // Clamp Speed
            const speed = Math.sqrt(player.vx * player.vx + player.vy * player.vy);
            if (speed > MAX_SPEED) {
                const ratio = MAX_SPEED / speed;
                player.vx *= ratio;
                player.vy *= ratio;
            }

            player.x += player.vx;
            player.y += player.vy;

            // Player Boundaries
            if (player.x < 0) { player.x = 0; player.vx = 0; }
            if (player.x > canvas.width) { player.x = canvas.width; player.vx = 0; }
            if (player.y < 0) { player.y = 0; player.vy = 0; }
            if (player.y > canvas.height) { player.y = canvas.height; player.vy = 0; }

            // 2. Spawn Enemies
            if (time - lastSpawnTime > spawnRate) {
                const size = 30 + Math.random() * 20;
                enemies.current.push({
                    x: Math.random() * (canvas.width - size),
                    y: -50,
                    vx: (Math.random() - 0.5) * 2,
                    vy: 2 + Math.random() * 2,
                    width: size,
                    height: size,
                    color: '#ff0055'
                });
                lastSpawnTime = time;
                spawnRate = Math.max(200, spawnRate - 5);
            }

            // Update Entities
            projectiles.current.forEach(p => { p.x += p.vx; p.y += p.vy; });
            enemies.current.forEach(e => { e.x += e.vx; e.y += e.vy; });

            // Cleanup off-screen
            projectiles.current = projectiles.current.filter(p => p.y > -100 && p.y < canvas.height + 100);
            enemies.current = enemies.current.filter(e => e.y < canvas.height + 100);

            // Collision Detection
            // Projectile vs Enemy
            for (let i = projectiles.current.length - 1; i >= 0; i--) {
                const p = projectiles.current[i];
                for (let j = enemies.current.length - 1; j >= 0; j--) {
                    const e = enemies.current[j];
                    if (
                        p.x > e.x &&
                        p.x < e.x + e.width &&
                        p.y > e.y &&
                        p.y < e.y + e.height
                    ) {
                        projectiles.current.splice(i, 1);
                        enemies.current.splice(j, 1);
                        loopScore += 10;
                        scoreRef.current = loopScore;

                        // Spawn Particles
                        for (let k = 0; k < 15; k++) {
                            particles.current.push({
                                x: e.x + e.width / 2,
                                y: e.y + e.height / 2,
                                vx: (Math.random() - 0.5) * 10,
                                vy: (Math.random() - 0.5) * 10,
                                life: 1.0,
                                color: e.color
                            });
                        }
                        break;
                    }
                }
            }

            // Enemy vs Player
            for (let i = enemies.current.length - 1; i >= 0; i--) {
                const e = enemies.current[i];
                if (
                    player.x + player.width / 2 > e.x &&
                    player.x - player.width / 2 < e.x + e.width &&
                    player.y + player.height / 2 > e.y &&
                    player.y - player.height / 2 < e.y + e.height
                ) {
                    // Game Over
                    console.log("Game Over! Score:", loopScore);
                    setGameOver(true); // Trigger UI
                    animationId = requestAnimationFrame(() => { }); // Dummy frame or just cancel?
                    cancelAnimationFrame(animationId);
                    return; // Stop loop
                }
            }

            // Update Particles
            particles.current.forEach(p => {
                p.x += p.vx;
                p.y += p.vy;
                p.life -= 0.05;
                p.vy += 0.1;
            });
            particles.current = particles.current.filter(p => p.life > 0);

            // Draw
            ctx.fillStyle = '#050510';
            ctx.fillRect(0, 0, canvas.width, canvas.height);

            // Grid
            ctx.strokeStyle = 'rgba(0, 243, 255, 0.1)';
            ctx.lineWidth = 1;
            for (let x = 0; x < canvas.width; x += 50) {
                ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, canvas.height); ctx.stroke();
            }
            for (let y = 0; y < canvas.height; y += 50) {
                ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(canvas.width, y); ctx.stroke();
            }

            // Draw Entities
            ctx.shadowBlur = 5;
            projectiles.current.forEach(p => {
                ctx.fillStyle = p.color;
                ctx.shadowColor = p.color;
                ctx.beginPath(); ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2); ctx.fill();
            });

            enemies.current.forEach(e => {
                ctx.shadowColor = e.color;
                ctx.strokeStyle = e.color;
                ctx.lineWidth = 2;
                ctx.strokeRect(e.x, e.y, e.width, e.height);
                ctx.fillStyle = e.color;
                ctx.globalAlpha = 0.2;
                ctx.fillRect(e.x, e.y, e.width, e.height);
                ctx.globalAlpha = 1.0;
            });

            particles.current.forEach(p => {
                ctx.globalAlpha = p.life;
                ctx.fillStyle = p.color;
                ctx.beginPath(); ctx.arc(p.x, p.y, 2, 0, Math.PI * 2); ctx.fill();
            });
            ctx.globalAlpha = 1.0;
            ctx.shadowBlur = 0;

            // Player
            ctx.save();
            ctx.translate(player.x, player.y);
            ctx.strokeStyle = '#00f3ff';
            ctx.lineWidth = 2;
            ctx.shadowBlur = 10;
            ctx.shadowColor = '#00f3ff';
            ctx.beginPath();
            ctx.moveTo(0, -player.height / 2);
            ctx.lineTo(player.width / 2, player.height / 2);
            ctx.lineTo(0, player.height / 2 - 5);
            ctx.lineTo(-player.width / 2, player.height / 2);
            ctx.closePath();
            ctx.stroke();

            // Flame
            if (Math.abs(player.vy) > 0.1 || Math.abs(player.vx) > 0.1 || input.isDown('ArrowUp') || input.isDown('KeyW')) {
                ctx.beginPath();
                ctx.moveTo(-5, player.height / 2 + 2);
                ctx.lineTo(0, player.height / 2 + 10 + Math.random() * 15);
                ctx.lineTo(5, player.height / 2 + 2);
                ctx.strokeStyle = '#ff00ff';
                ctx.stroke();
            }
            ctx.restore();

            // Score HUD
            ctx.fillStyle = '#ffffff';
            ctx.font = '20px "Segoe UI", sans-serif';
            ctx.textAlign = 'left';
            ctx.fillText(`Score: ${loopScore}`, 20, 40);

            animationId = requestAnimationFrame(render);
        };

        animationId = requestAnimationFrame(render);

        return () => {
            window.removeEventListener('resize', resize);
            input.destroy();
            cancelAnimationFrame(animationId);
        };
    }, []); // Run once on mount

    return (
        <div style={{ position: 'relative', width: '100%', height: '100%' }}>
            <canvas ref={canvasRef} style={{ display: 'block' }} />
            {gameOver && (
                <div style={{
                    position: 'absolute',
                    top: 0, left: 0, width: '100%', height: '100%',
                    display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
                    background: 'rgba(0,0,0,0.85)',
                    color: '#fff',
                    fontFamily: 'sans-serif',
                    zIndex: 10
                }}>
                    <h1 style={{ fontSize: '4rem', color: '#ff00ff', textShadow: '0 0 20px #ff00ff', margin: '0 0 20px 0' }}>GAME OVER</h1>
                    <h2 style={{ fontSize: '2rem', marginBottom: '40px' }}>Final Score: {scoreRef.current}</h2>
                    <button
                        onClick={() => window.location.reload()}
                        style={{
                            padding: '15px 40px',
                            fontSize: '1.5rem',
                            fontWeight: 'bold',
                            background: '#00f3ff',
                            color: '#050510',
                            border: 'none',
                            borderRadius: '5px',
                            cursor: 'pointer',
                            boxShadow: '0 0 20px #00f3ff',
                            textTransform: 'uppercase'
                        }}
                    >
                        Try Again
                    </button>
                </div>
            )}
        </div>
    );
};

export default GameCanvas;
