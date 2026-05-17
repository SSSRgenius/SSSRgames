/* ============================================
   ☭ ИГРЫ ЗОНЫ — ПОЛНЫЙ script.js ☭
   ============================================ */

let bestScores = { stalker: 0, pong: 0, frog: 0 };
let animFrameId = null;

// Загрузка рекордов
if (localStorage.getItem('sovietGames')) {
    try {
        const saved = JSON.parse(localStorage.getItem('sovietGames'));
        bestScores = { ...bestScores, ...saved };
        updateUIStats();
    } catch(e) {}
}

function updateUIStats() {
    document.getElementById('bestStalker').innerText = Math.floor(bestScores.stalker);
    document.getElementById('bestPong').innerText = Math.floor(bestScores.pong);
    document.getElementById('bestFrog').innerText = Math.floor(bestScores.frog);
}

function updateStats(game, score) {
    if (score > bestScores[game]) {
        bestScores[game] = Math.floor(score);
        updateUIStats();
        localStorage.setItem('sovietGames', JSON.stringify(bestScores));
    }
}

function stopAll() {
    if (animFrameId) cancelAnimationFrame(animFrameId);
    animFrameId = null;
    document.onkeydown = null;
    document.onkeyup = null;
    document.querySelectorAll('canvas').forEach(c => {
        c.onmousemove = null;
        c.onclick = null;
    });
}

/* === НАВИГАЦИЯ === */
const gamesList = [
    {id: 'home', name: 'Главная'},
    {id: 'stalker', name: 'S.T.A.L.K.E.R.'},
    {id: 'pong', name: 'Пинг-Понг'},
    {id: 'frog', name: 'Froggy Jump'}
];

function initNav() {
    const container = document.getElementById('tagsContainer');
    gamesList.forEach(g => {
        let btn = document.createElement('div');
        btn.className = 'tag';
        btn.innerText = g.name;
        btn.onclick = () => switchPage(g.id);
        container.appendChild(btn);
    });
}

function switchPage(id) {
    stopAll();
    document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
    document.querySelectorAll('.tag').forEach(t => t.classList.remove('active'));
    document.getElementById('page-' + id)?.classList.add('active');
    gamesList.forEach((g, i) => {
        const tags = document.querySelectorAll('.tag');
        if(g.id === id && tags[i]) tags[i].classList.add('active');
    });
}

/* =========================================
   1. S.T.A.L.K.E.R. RUN
   ========================================= */
let stalkerCtx, stalkerRunning = false;
let player, obstacles, particles, stalkerScore, stalkerSpeed, frameCount;

function startStalker() {
    stopAll();
    const cvs = document.getElementById('stalkerCanvas');
    stalkerCtx = cvs.getContext('2d');
    stalkerCtx.imageSmoothingEnabled = false;
    
    player = {x: 50, y: 230, w: 20, h: 30, dy: 0, grounded: true};
    obstacles = [];
    particles = []; 
    stalkerScore = 0;
    stalkerSpeed = 5;
    frameCount = 0;
    stalkerRunning = true;
    document.getElementById('stalkerScore').innerText = "Дистанция: 0м";
    
    document.onkeydown = (e) => {
        if((e.code === 'Space' || e.code === 'ArrowUp') && player.grounded) {
            e.preventDefault();
            player.dy = -13;
            player.grounded = false;
        }
    };
    cvs.onclick = () => { if(player.grounded) { player.dy = -13; player.grounded = false; } };
    
    loopStalker();
}

function loopStalker() {
    if(!stalkerRunning) return;
    frameCount++;
    
    let grad = stalkerCtx.createLinearGradient(0, 0, 0, 300);
    grad.addColorStop(0, '#1a1a1a');
    grad.addColorStop(1, '#2f3528');
    stalkerCtx.fillStyle = grad;
    stalkerCtx.fillRect(0, 0, 600, 300);
    
    stalkerCtx.fillStyle = '#111';
    stalkerCtx.fillRect(100 - (frameCount % 200), 200, 40, 100);
    stalkerCtx.fillRect(300 - (frameCount/2 % 400), 180, 60, 120);
    stalkerCtx.fillRect(500 - (frameCount % 300), 220, 30, 80);

    stalkerCtx.fillStyle = '#1a1510';
    stalkerCtx.fillRect(0, 260, 600, 40);
    stalkerCtx.fillStyle = '#2a2015';
    for(let i=0; i<10; i++) {
        stalkerCtx.fillRect((i*60 - frameCount*stalkerSpeed)%600, 260, 30, 5);
    }

    if(Math.random() < 0.3) {
        particles.push({x: Math.random()*600, y: -10, l: 5 + Math.random()*10, s: 10 + Math.random()*5});
    }
    stalkerCtx.strokeStyle = 'rgba(150, 160, 170, 0.3)';
    stalkerCtx.lineWidth = 1;
    stalkerCtx.beginPath();
    for(let i=particles.length-1; i>=0; i--) {
        let p = particles[i];
        p.y += p.s;
        p.x -= 2;
        stalkerCtx.moveTo(p.x, p.y);
        stalkerCtx.lineTo(p.x - 2, p.y + p.l);
        if(p.y > 300) particles.splice(i, 1);
    }
    stalkerCtx.stroke();

    player.dy += 0.6;
    player.y += player.dy;
    if(player.y >= 230) { player.y = 230; player.dy = 0; player.grounded = true; }
    
    drawPixelStalker(player.x, player.y, frameCount);

    if(frameCount % 90 === 0) {
        obstacles.push({x: 600, type: Math.random()>0.5 ? 'pipe' : 'wire'});
    }
    
    for(let i = obstacles.length - 1; i >= 0; i--) {
        let obs = obstacles[i];
        obs.x -= stalkerSpeed;
        
        if(obs.type === 'pipe') {
            stalkerCtx.fillStyle = '#5c4033';
            stalkerCtx.fillRect(Math.floor(obs.x), 230, 20, 30);
            stalkerCtx.fillStyle = '#3e2b22';
            stalkerCtx.fillRect(Math.floor(obs.x)+4, 230, 4, 30);
            if(checkCollision(player, {x:obs.x, y:230, w:20, h:30})) { gameOverStalker(); return; }
        } else {
            stalkerCtx.fillStyle = '#888';
            stalkerCtx.beginPath();
            stalkerCtx.moveTo(obs.x, 260);
            stalkerCtx.lineTo(obs.x+10, 240);
            stalkerCtx.lineTo(obs.x+20, 260);
            stalkerCtx.fill();
            if(checkCollision(player, {x:obs.x, y:240, w:20, h:20})) { gameOverStalker(); return; }
        }
        
        if(obs.x < -50) obstacles.splice(i, 1);
    }
    
    stalkerScore += 0.1;
    stalkerSpeed = 5 + stalkerScore * 0.01;
    document.getElementById('stalkerScore').innerText = "Дистанция: " + Math.floor(stalkerScore) + "м";
    
    animFrameId = requestAnimationFrame(loopStalker);
}

function drawPixelStalker(x, y, frame) {
    let legOffset = (player.grounded && Math.floor(frame/5)%2===0) ? 4 : 0;
    stalkerCtx.fillStyle = '#4a3728'; 
    stalkerCtx.fillRect(Math.floor(x), Math.floor(y), 20, 25);
    stalkerCtx.fillStyle = '#2f2218';
    stalkerCtx.fillRect(Math.floor(x)-4, Math.floor(y)+5, 4, 15);
    stalkerCtx.fillStyle = '#3a2a1d';
    stalkerCtx.fillRect(Math.floor(x)+2, Math.floor(y)-8, 16, 12);
    stalkerCtx.fillStyle = '#111';
    stalkerCtx.fillRect(Math.floor(x)+6, Math.floor(y)-4, 10, 8);
    stalkerCtx.fillStyle = '#222';
    stalkerCtx.fillRect(Math.floor(x)+14, Math.floor(y), 4, 6);
    stalkerCtx.fillStyle = '#ccffcc';
    stalkerCtx.fillRect(Math.floor(x)+7, Math.floor(y)-3, 3, 2);
    stalkerCtx.fillStyle = '#222';
    stalkerCtx.fillRect(Math.floor(x)+2, Math.floor(y)+25, 6, 5-legOffset);
    stalkerCtx.fillRect(Math.floor(x)+12, Math.floor(y)+25, 6, 5+legOffset);
}

function checkCollision(p, o) {
    return p.x < o.x + o.w && p.x + p.w > o.x && p.y < o.y + o.h && p.y + p.h > o.y;
}

function gameOverStalker() {
    stalkerRunning = false;
    updateStats('stalker', stalkerScore);
    stalkerCtx.fillStyle = 'rgba(0,0,0,0.8)';
    stalkerCtx.fillRect(0,0,600,300);
    stalkerCtx.fillStyle = '#cc0000';
    stalkerCtx.font = 'bold 30px Oswald';
    stalkerCtx.textAlign = 'center';
    stalkerCtx.fillText('ВЫ ПОГИБЛИ В ЗОНЕ', 300, 140);
    stalkerCtx.fillStyle = '#fff';
    stalkerCtx.font = '16px monospace';
    stalkerCtx.fillText('Дистанция: ' + Math.floor(stalkerScore) + 'м', 300, 170);
}

/* =========================================
   2. ПИНГ-ПОНГ
   ========================================= */
let pongCtx, pongRunning = false;
let ball, pY, aiY, pScore, aiScore;
const PADDLE_W = 8, PADDLE_H = 48, BALL_S = 8;

function startPong() {
    stopAll();
    const cvs = document.getElementById('pongCanvas');
    pongCtx = cvs.getContext('2d');
    pongCtx.imageSmoothingEnabled = false;
    
    pScore = 0; aiScore = 0;
    resetBall();
    pY = 126; aiY = 126;
    pongRunning = true;
    document.getElementById('pongScoreDisplay').innerText = "0 : 0";
    
    cvs.onmousemove = (e) => {
        if(!pongRunning) return;
        const rect = cvs.getBoundingClientRect();
        pY = e.clientY - rect.top - PADDLE_H/2;
        pY = Math.max(0, Math.min(300 - PADDLE_H, pY));
    };
    
    loopPong();
}

function resetBall() {
    ball = { x: 196, y: 146, dx: Math.random() > 0.5 ? 3 : -3, dy: (Math.random() - 0.5) * 4 };
}

function loopPong() {
    if(!pongRunning) return;
    pongCtx.fillStyle = '#000'; pongCtx.fillRect(0, 0, 400, 300);
    
    pongCtx.fillStyle = '#333';
    for(let y = 0; y < 300; y += 20) pongCtx.fillRect(198, y, 4, 12);
    
    ball.x += ball.dx; ball.y += ball.dy;
    if(ball.y <= 0 || ball.y >= 300 - BALL_S) ball.dy *= -1;
    
    const aiCenter = aiY + PADDLE_H/2;
    if(aiCenter < ball.y) aiY += 2.5; else if(aiCenter > ball.y) aiY -= 2.5;
    aiY = Math.max(0, Math.min(300 - PADDLE_H, aiY));
    
    if(ball.x <= 16 && ball.y + BALL_S >= pY && ball.y <= pY + PADDLE_H) { ball.dx = Math.abs(ball.dx)*1.05; ball.x=16; }
    if(ball.x >= 376 && ball.y + BALL_S >= aiY && ball.y <= aiY + PADDLE_H) { ball.dx = -Math.abs(ball.dx)*1.05; ball.x=376; }
    
    if(ball.x < 0) { aiScore++; resetBall(); }
    if(ball.x > 400) { pScore++; resetBall(); }
    
    document.getElementById('pongScoreDisplay').innerText = pScore + ' : ' + aiScore;
    
    if(pScore >= 5 || aiScore >= 5) {
        pongRunning = false;
        updateStats('pong', Math.max(pScore, aiScore) * 10);
        pongCtx.fillStyle = 'rgba(0,0,0,0.9)'; pongCtx.fillRect(0,0,400,300);
        pongCtx.fillStyle = '#FFD700'; pongCtx.font = 'bold 20px monospace'; pongCtx.textAlign = 'center';
        pongCtx.fillText(pScore > aiScore ? '☭ ПОБЕДА ☭' : 'ПОРАЖЕНИЕ', 200, 130);
        return;
    }
    
    pongCtx.fillStyle = '#CC0000';
    pongCtx.fillRect(4, Math.floor(pY), PADDLE_W, PADDLE_H);
    pongCtx.fillRect(388, Math.floor(aiY), PADDLE_W, PADDLE_H);
    pongCtx.fillStyle = '#FFD700';
    pongCtx.fillRect(Math.floor(ball.x), Math.floor(ball.y), BALL_S, BALL_S);
    
    animFrameId = requestAnimationFrame(loopPong);
}

/* =========================================
   3. FROGGY JUMP
   ========================================= */
let frogCtx, frogRunning = false;
let frog, platforms, frogScore, cameraY;
const FROG_W = 24, FROG_H = 24;

function startFrog() {
    stopAll();
    const cvs = document.getElementById('frogCanvas');
    frogCtx = cvs.getContext('2d');
    frogCtx.imageSmoothingEnabled = false; 
    
    frog = { x: 188, y: 400, w: FROG_W, h: FROG_H, vx: 0, vy: 0 };
    platforms = [];
    platforms.push({x: 150, y: 460, w: 100, h: 12, type: 'static'});
    for(let i = 0; i < 8; i++) {
        platforms.push(generatePlatform(460 - i * 70));
    }
    
    frogScore = 0;
    cameraY = 0;
    frogRunning = true;
    document.getElementById('frogScore').innerText = "Высота: 0";
    
    document.onkeydown = (e) => {
        if(e.code === 'ArrowLeft') frog.vx = -4;
        if(e.code === 'ArrowRight') frog.vx = 4;
    };
    document.onkeyup = (e) => {
        if(e.code === 'ArrowLeft' || e.code === 'ArrowRight') frog.vx = 0;
    };
    
    loopFrog();
}

function generatePlatform(yPos) {
    return {
        x: Math.floor(Math.random() * 340),
        y: yPos,
        w: 60 + Math.floor(Math.random() * 40),
        h: 12,
        type: Math.random() > 0.8 ? 'moving' : 'static',
        dir: Math.random() > 0.5 ? 2 : -2
    };
}

function loopFrog() {
    if(!frogRunning) return;
    
    frogCtx.fillStyle = '#050510';
    frogCtx.fillRect(0, 0, 400, 500);
    
    frogCtx.fillStyle = '#FFF';
    for(let i=0; i<20; i++) {
        let sx = (i*37)%400;
        let sy = ((i*23) + cameraY*0.5) % 500;
        frogCtx.fillRect(sx, sy, 2, 2);
    }
    
    frog.vy += 0.5;
    frog.x += frog.vx;
    frog.y += frog.vy;
    
    if(frog.x > 400) frog.x = -FROG_W;
    if(frog.x < -FROG_W) frog.x = 400;
    
    if(frog.y < 250 && frog.vy < 0) {
        let diff = 250 - frog.y;
        frog.y = 250;
        cameraY += diff;
        platforms.forEach(p => p.y += diff);
        frogScore = Math.floor(cameraY / 10);
        document.getElementById('frogScore').innerText = "Высота: " + frogScore;
        
        let highestY = Math.min(...platforms.map(p => p.y));
        if(highestY > 50) {
             platforms.push(generatePlatform(highestY - 60 - Math.random()*30));
        }
    }
    
    platforms = platforms.filter(p => p.y < 550);
    
    if(frog.vy > 0) {
        platforms.forEach(p => {
            if(frog.x + frog.w > p.x && frog.x < p.x + p.w &&
               frog.y + frog.h >= p.y && frog.y + frog.h <= p.y + 15) {
                frog.vy = -11;
            }
        });
    }
    
    platforms.forEach(p => {
        if(p.type === 'moving') {
            p.x += p.dir;
            if(p.x <= 0 || p.x + p.w >= 400) p.dir *= -1;
        }
    });
    
    if(frog.y > 500) {
        gameOverFrog();
        return;
    }
    
    drawFrogWorld();
    animFrameId = requestAnimationFrame(loopFrog);
}

function drawFrogWorld() {
    platforms.forEach(p => {
        frogCtx.fillStyle = p.type === 'moving' ? '#556B2F' : '#6b8e23';
        frogCtx.fillRect(Math.floor(p.x), Math.floor(p.y), Math.floor(p.w), Math.floor(p.h));
        frogCtx.fillStyle = '#222';
        frogCtx.fillRect(Math.floor(p.x)+2, Math.floor(p.y)+2, 2, 2);
        frogCtx.fillRect(Math.floor(p.x)+p.w-4, Math.floor(p.y)+2, 2, 2);
        frogCtx.fillStyle = '#8FBC8F';
        frogCtx.fillRect(Math.floor(p.x), Math.floor(p.y), Math.floor(p.w), 2);
    });
    
    let fx = Math.floor(frog.x);
    let fy = Math.floor(frog.y);
    
    frogCtx.fillStyle = '#32CD32';
    frogCtx.fillRect(fx+4, fy+8, 16, 14);
    frogCtx.fillStyle = '#FFF';
    frogCtx.fillRect(fx+4, fy+2, 6, 6);
    frogCtx.fillRect(fx+14, fy+2, 6, 6);
    frogCtx.fillStyle = '#000';
    frogCtx.fillRect(fx+6, fy+4, 2, 2);
    frogCtx.fillRect(fx+16, fy+4, 2, 2);
    frogCtx.strokeStyle = '#FFD700';
    frogCtx.lineWidth = 2;
    frogCtx.strokeRect(fx+2, fy, 20, 12);
    frogCtx.fillStyle = '#FFD700';
    frogCtx.fillRect(fx+11, fy-6, 2, 6);
}

function gameOverFrog() {
    frogRunning = false;
    updateStats('frog', frogScore);
    frogCtx.fillStyle = 'rgba(0,0,0,0.9)';
    frogCtx.fillRect(0, 0, 400, 500);
    frogCtx.fillStyle = '#FFD700';
    frogCtx.font = 'bold 20px monospace';
    frogCtx.textAlign = 'center';
    frogCtx.fillText('☭ МИССИЯ ПРЕРВАНА ☭', 200, 230);
    frogCtx.fillStyle = '#fff';
    frogCtx.font = '14px monospace';
    frogCtx.fillText('Высота: ' + frogScore + 'м', 200, 260);
}

/* === ЗАПУСК === */
document.addEventListener('DOMContentLoaded', initNav);