// ==========================================
// CONFIGURACIÓN DE SUPABASE (CONECTADO)
// ==========================================
const SUPABASE_URL = "https://ahkomkverolyhmzyvhgq.supabase.co"; 
const SUPABASE_ANON_KEY = "sb_publishable_tzTqs0uY6GRRvErA67p87Q_mxWJljKo";

// Inicializamos el cliente de Supabase
const supabase = supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

// ==========================================
// FUNCIÓN PARA GUARDAR PUNTAJES EN LA NUBE
// ==========================================
async function saveScoreToSupabase(username, score, gameType) {
    // Si el usuario cancela o deja vacío el prompt
    if (!username || username.trim() === "") {
        username = "Anónimo";
    }

    const { data, error } = await supabase
        .from('scores')
        .insert([
            { username: username.trim(), score: parseInt(score), game_type: gameType }
        ]);

    if (error) {
        console.error("Error guardando en Supabase:", error);
    } else {
        console.log(`¡Puntaje de ${gameType} guardado con éxito para ${username}!`);
    }
}

// ==========================================
// VARIABLES GLOBALES DE CONTROL
// ==========================================
let snakeInterval;
let pacmanAnimationId; 

// BASE DE DATOS LOCAL CON PREGUNTAS FÁCILES DE IA Y CIENCIA DE DATOS
const quizData = [
    {
        question: "¿Qué significa la sigla 'IA' en el mundo de la tecnología?",
        a: "Internet Avanzado",
        b: "Inteligencia Artificial",
        c: "Información Automática",
        d: "Ingeniería de Archivos",
        correct: "b"
    },
    {
        question: "¿Cuál de las siguientes es una IA diseñada para conversar y responder preguntas?",
        a: "ChatGPT",
        b: "Spotify",
        c: "Netflix",
        d: "Photoshop",
        correct: "a"
    },
    {
        question: "En Ciencia de Datos, ¿cuál es la materia prima principal con la que se trabaja?",
        a: "Los cables de red",
        b: "Los datos (información)",
        c: "Las pantallas de las computadoras",
        d: "Los teclados mecánicos",
        correct: "b"
    },
    {
        question: "¿Cómo se llama el proceso en el que una IA aprende por sí misma usando ejemplos y datos?",
        a: "Aprendizaje Automático (Machine Learning)",
        b: "Copiado y pegado automático",
        c: "Formateo de disco",
        d: "Navegación incógnita",
        correct: "a"
    },
    {
        question: "¿Qué suele hacer un asistente de voz inteligente como Alexa o Siri?",
        a: "Limpiar físicamente la habitación",
        b: "Cocinar el almuerzo",
        c: "Entender órdenes por voz y dar información o poner música",
        d: "Escribir código de programación por su cuenta",
        correct: "c"
    },
    {
        question: "¿Cuál de estos programas es una herramienta muy común y básica para ordenar datos en filas y columnas?",
        a: "Microsoft Paint",
        b: "Microsoft Excel",
        c: "Windows Media Player",
        d: "Adobe Reader",
        correct: "b"
    },
    {
        question: "Cuando Netflix o YouTube te sugieren una película o video que podría gustarte, ¿qué están usando?",
        a: "Un sistema de recomendación basado en tus datos de visualización",
        b: "Una persona que adivina desde sus oficinas",
        c: "El azar (es completamente aleatorio)",
        d: "Un sistema que lee la mente a través de la cámara",
        correct: "a"
    },
    {
        question: "¿Cuál es el lenguaje de programación más popular y amigable para trabajar en Inteligencia Artificial y Ciencia de Datos?",
        a: "HTML",
        b: "C++",
        c: "Python",
        d: "CSS",
        correct: "c"
    },
    {
        question: "¿Qué es un 'Bot' en internet?",
        a: "Un virus que rompe la computadora",
        b: "Un programa informático que imita el comportamiento humano de forma automática",
        c: "Un tipo de monitor de alta resolución",
        d: "Un cable para conectar el router",
        correct: "b"
    },
    {
        question: "¿Cuál es el objetivo principal de la Ciencia de Datos?",
        a: "Hacer que las computadoras pesen menos",
        b: "Analizar datos para descubrir patrones útiles y tomar decisiones inteligentes",
        c: "Fabricar procesadores más rápidos",
        d: "Diseñar páginas web con muchos colores",
        correct: "b"
    }
]; 

// ==========================================
// 1. MANEJO DE VISTAS (NAVEGACIÓN)
// ==========================================
const navButtons = document.querySelectorAll('.nav-btn');
const views = document.querySelectorAll('.view-section');

navButtons.forEach(btn => {
    btn.addEventListener('click', () => {
        navButtons.forEach(b => b.classList.remove('active'));
        views.forEach(v => v.classList.remove('active'));
        
        btn.classList.add('active');
        const targetView = document.getElementById(btn.getAttribute('data-target'));
        if (targetView) targetView.classList.add('active');

        clearInterval(snakeInterval);
        cancelAnimationFrame(pacmanAnimationId);
    });
});

// ==========================================
// 2. LÓGICA DEL CUESTIONARIO CON RETROALIMENTACIÓN DE COLOR
// ==========================================
const quizContainer = document.getElementById('quiz');
const questionEl = document.getElementById('question');
const questionNumberEl = document.getElementById('question-number');
const progressBar = document.getElementById('progress');
const optionBtns = document.querySelectorAll('.option-btn');
const nextBtn = document.getElementById('next-btn');

let currentQuiz = 0; 
let score = 0; 
let selectedAnswer = null;
let feedbackShown = false; 

function loadQuiz() {
    deselectAnswers();
    feedbackShown = false;
    nextBtn.disabled = true;
    nextBtn.innerText = "Validar"; 

    optionBtns.forEach(btn => {
        btn.disabled = false;
        btn.style.backgroundColor = ""; 
        btn.style.color = "";
        btn.style.borderColor = "";
    });

    const currentQuizData = quizData[currentQuiz];
    
    questionNumberEl.innerText = `PREGUNTA ${currentQuiz + 1} DE ${quizData.length}`;
    questionEl.innerText = currentQuizData.question;
    document.getElementById('optA').innerText = "A) " + currentQuizData.a;
    document.getElementById('optB').innerText = "B) " + currentQuizData.b;
    document.getElementById('optC').innerText = "C) " + currentQuizData.c;
    document.getElementById('optD').innerText = "D) " + currentQuizData.d;
    
    progressBar.style.width = `${(currentQuiz / quizData.length) * 100}%`;
}

function deselectAnswers() { 
    optionBtns.forEach(btn => btn.classList.remove('selected')); 
    selectedAnswer = null; 
}

optionBtns.forEach(btn => {
    btn.addEventListener('click', (e) => {
        if (feedbackShown) return; 
        deselectAnswers();
        e.target.classList.add('selected');
        selectedAnswer = e.target.id.replace('opt', '').toLowerCase();
        nextBtn.disabled = false;
    });
});

nextBtn.addEventListener('click', () => {
    if (!feedbackShown) {
        feedbackShown = true;
        const correctAnswer = quizData[currentQuiz].correct;
        
        optionBtns.forEach(btn => btn.disabled = true);

        optionBtns.forEach(btn => {
            const currentId = btn.id.replace('opt', '').toLowerCase();
            
            if (currentId === correctAnswer) {
                btn.style.backgroundColor = "#10b981";
                btn.style.color = "#ffffff";
                btn.style.borderColor = "#059669";
            } else if (currentId === selectedAnswer) {
                btn.style.backgroundColor = "#ef4444";
                btn.style.color = "#ffffff";
                btn.style.borderColor = "#dc2626";
            }
        });

        if (selectedAnswer === correctAnswer) {
            score++;
        }

        nextBtn.innerText = "Continuar";
    } 
    else {
        currentQuiz++;
        if (currentQuiz < quizData.length) { 
            loadQuiz(); 
        } else {
            progressBar.style.width = '100%';
            quizContainer.innerHTML = `
                <div style="text-align: center; padding: 10px 0;">
                    <h2 style="color: #00f0ff; margin-bottom: 10px;">¡Análisis Completado!</h2>
                    <p style="color: #8a9fc2; margin-bottom: 25px;">El cuestionario ha sido procesado con éxito.</p>
                    <div class="score-badge" style="font-size: 1.4rem; margin-bottom:30px;">Efectividad: ${score} / ${quizData.length} Aciertos</div>
                    <br>
                    <button class="control-btn" onclick="location.reload()">Re-evaluar Sistema</button>
                </div>
            `;
            
            // INTRODUCIDO: Enviar puntaje a Supabase al finalizar
            setTimeout(() => {
                const username = prompt("¡Felicidades! Completaste el cuestionario de IA. Ingresa tu nombre para guardar tu récord:") || "Anónimo";
                saveScoreToSupabase(username, score, "quiz");
            }, 500);
        }
    }
});

if (quizData.length > 0) {
    loadQuiz();
} else {
    questionEl.innerText = "Error: No se encontraron preguntas en el sistema.";
}

// ==========================================
// 3. MINIJUEGO: SNAKE (SERPIENTE)
// ==========================================
const snakeCanvas = document.getElementById('snakeCanvas');
const ctxSnake = snakeCanvas.getContext('2d');
const snakeScoreEl = document.getElementById('snake-score');
const startSnakeBtn = document.getElementById('start-snake-btn');

let snake, snakeDir, snakeFood, snakeScore;
const boxSize = 20;

startSnakeBtn.addEventListener('click', () => {
    clearInterval(snakeInterval);
    snake = [{x: 10 * boxSize, y: 10 * boxSize}];
    snakeDir = 'RIGHT';
    snakeScore = 0;
    snakeScoreEl.innerText = snakeScore;
    generateSnakeFood();
    snakeInterval = setInterval(updateSnake, 120);
});

function generateSnakeFood() {
    snakeFood = {
        x: Math.floor(Math.random() * (snakeCanvas.width / boxSize)) * boxSize,
        y: Math.floor(Math.random() * (snakeCanvas.height / boxSize)) * boxSize
    };
}

function updateSnake() {
    let headX = snake[0].x;
    let headY = snake[0].y;

    if (snakeDir === 'LEFT') headX -= boxSize;
    if (snakeDir === 'RIGHT') headX += boxSize;
    if (snakeDir === 'UP') headY -= boxSize;
    if (snakeDir === 'DOWN') headY += boxSize;

    if (headX < 0 || headX >= snakeCanvas.width || headY < 0 || headY >= snakeCanvas.height || snake.some(seg => seg.x === headX && seg.y === headY)) {
        clearInterval(snakeInterval);
        alert(`Fin del juego. Puntuación final: ${snakeScore}`);
        
        // INTRODUCIDO: Guardar puntaje de Snake en Supabase
        const username = prompt("¡Game Over en Snake! Ingresa tu nombre para registrar tu récord:") || "Anónimo";
        saveScoreToSupabase(username, snakeScore, "snake");
        return;
    }

    const newHead = {x: headX, y: headY};

    if (headX === snakeFood.x && headY === snakeFood.y) {
        snakeScore++;
        snakeScoreEl.innerText = snakeScore;
        generateSnakeFood();
    } else {
        snake.pop();
    }
    snake.unshift(newHead);

    ctxSnake.clearRect(0, 0, snakeCanvas.width, snakeCanvas.height);
    ctxSnake.fillStyle = '#ff4d4d';
    ctxSnake.fillRect(snakeFood.x, snakeFood.y, boxSize, boxSize);
    
    snake.forEach((seg, index) => {
        ctxSnake.fillStyle = index === 0 ? '#00f0ff' : '#7000ff';
        ctxSnake.fillRect(seg.x, seg.y, boxSize - 1, boxSize - 1);
    });
}

// ==========================================
// 4. MINIJUEGO: PACMAN (FLUIDEZ 60 FPS)
// ==========================================
const pacmanCanvas = document.getElementById('pacmanCanvas');
const ctxPacman = pacmanCanvas.getContext('2d');
const pacmanScoreEl = document.getElementById('pacman-score');
const startPacmanBtn = document.getElementById('start-pacman-btn');

const tileSize = 20; 
let map = [], pacman = null, ghosts = [], pacmanScore = 0;
let lastTime = 0;

const initialMap = [
    [1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],
    [1,0,0,0,0,0,0,0,0,0,1,1,0,0,0,0,0,0,0,0,0,1],
    [1,0,1,1,1,0,1,1,1,0,1,1,0,1,1,1,0,1,1,1,0,1],
    [1,0,1,1,1,0,1,1,1,0,1,1,0,1,1,1,0,1,1,1,0,1],
    [1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
    [1,0,1,1,1,0,1,0,1,1,1,1,1,1,0,1,0,1,1,1,0,1],
    [1,0,0,0,0,0,1,0,0,0,1,1,0,0,0,1,0,0,0,0,0,1],
    [1,1,1,1,1,0,1,1,1,2,1,1,2,1,1,1,0,1,1,1,1,1],
    [2,2,2,2,1,0,1,2,2,2,2,2,2,2,2,1,0,1,2,2,2,2],
    [1,1,1,1,1,0,1,2,1,1,2,2,1,1,2,1,0,1,1,1,1,1],
    [2,2,2,2,2,0,2,2,1,2,2,2,2,1,2,2,0,2,2,2,2,2],
    [1,1,1,1,1,0,1,2,1,1,1,1,1,1,2,1,0,1,1,1,1,1],
    [2,2,2,2,1,0,1,2,2,2,2,2,2,2,2,1,0,1,2,2,2,2],
    [1,1,1,1,1,0,1,2,1,1,1,1,1,1,2,1,0,1,1,1,1,1],
    [1,0,0,0,0,0,0,0,0,0,1,1,0,0,0,0,0,0,0,0,0,1],
    [1,0,1,1,1,0,1,1,1,0,1,1,0,1,1,1,0,1,1,1,0,1],
    [1,0,0,0,1,0,0,0,0,0,2,2,0,0,0,0,0,1,0,0,0,1],
    [1,1,1,0,1,0,1,0,1,1,1,1,1,1,0,1,0,1,0,1,1,1],
    [1,0,0,0,0,0,1,0,0,0,1,1,0,0,0,1,0,0,0,0,0,1],
    [1,0,1,1,1,1,1,1,1,0,1,1,0,1,1,1,1,1,1,1,0,1],
    [1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
    [1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1]
];

const DIR_UP = { x: 0, y: -1, angle: 1.5 * Math.PI };
const DIR_DOWN = { x: 0, y: 1, angle: 0.5 * Math.PI };
const DIR_LEFT = { x: -1, y: 0, angle: 1.0 * Math.PI };
const DIR_RIGHT = { x: 1, y: 0, angle: 0.0 * Math.PI };

startPacmanBtn.addEventListener('click', () => {
    cancelAnimationFrame(pacmanAnimationId);
    map = initialMap.map(row => [...row]);
    pacmanScore = 0;
    pacmanScoreEl.innerText = pacmanScore;

    pacman = {
        x: 10 * tileSize,
        y: 16 * tileSize,
        targetX: 10 * tileSize,
        targetY: 16 * tileSize,
        dir: DIR_RIGHT,
        nextDir: DIR_RIGHT,
        speed: 2.5, 
        mouthAngle: 0.2,
        mouthClosing: true
    };

    ghosts = [
        { x: 9 * tileSize, y: 10 * tileSize, targetX: 9 * tileSize, targetY: 10 * tileSize, dir: DIR_UP, speed: 1.8, color: '#FF0000' },
        { x: 12 * tileSize, y: 10 * tileSize, targetX: 12 * tileSize, targetY: 10 * tileSize, dir: DIR_UP, speed: 1.8, color: '#FFB8FF' },
        { x: 10 * tileSize, y: 9 * tileSize, targetX: 10 * tileSize, targetY: 9 * tileSize, dir: DIR_LEFT, speed: 1.8, color: '#00FFFF' }
    ];

    lastTime = performance.now();
    pacmanAnimationId = requestAnimationFrame(gameLoopPacman);
});

function isWall(gridX, gridY) {
    if (gridY < 0 || gridY >= map.length || gridX < 0 || gridX >= map[0].length) return true;
    return map[gridY][gridX] === 1;
}

function gameLoopPacman(timestamp) {
    updatePacmanPhysics();
    drawScene();
    
    const gameOver = ghosts.some(g => {
        const dx = Math.abs((pacman.x + tileSize/2) - (g.x + tileSize/2));
        const dy = Math.abs((pacman.y + tileSize/2) - (g.y + tileSize/2));
        return dx < tileSize * 0.7 && dy < tileSize * 0.7;
    });

    if (gameOver) {
        cancelAnimationFrame(pacmanAnimationId);
        alert("¡Game Over! El Bug te ha alcanzado.");
        
        // INTRODUCIDO: Guardar puntaje de Pacman en Supabase
        const username = prompt("¡Fin de la partida en Pacman! Ingresa tu nombre:") || "Anónimo";
        saveScoreToSupabase(username, pacmanScore, "pacman");
        return;
    }

    if (!map.some(row => row.includes(0))) {
        cancelAnimationFrame(pacmanAnimationId);
        alert("¡Felicidades! Set de datos purificado al 100%.");
        
        // INTRODUCIDO: Guardar victoria de Pacman en Supabase
        const username = prompt("¡Excelente puntaje perfecto en Pacman! Registra tu nombre:") || "Anónimo";
        saveScoreToSupabase(username, pacmanScore, "pacman");
        return;
    }

    pacmanAnimationId = requestAnimationFrame(gameLoopPacman);
}

function updatePacmanPhysics() {
    if (!pacman) return;

    if (pacman.x === pacman.targetX && pacman.y === pacman.targetY) {
        const currentGridX = pacman.x / tileSize;
        const currentGridY = pacman.y / tileSize;

        if (map[currentGridY][currentGridX] === 0) {
            map[currentGridY][currentGridX] = 2; 
            pacmanScore += 10;
            pacmanScoreEl.innerText = pacmanScore;
        }

        if (!isWall(currentGridX + pacman.nextDir.x, currentGridY + pacman.nextDir.y)) {
            pacman.dir = pacman.nextDir;
        }

        if (!isWall(currentGridX + pacman.dir.x, currentGridY + pacman.dir.y)) {
            pacman.targetX = (currentGridX + pacman.dir.x) * tileSize;
            pacman.targetY = (currentGridY + pacman.dir.y) * tileSize;
        }
    }

    moveEntityTowardTarget(pacman);

    if (pacman.mouthClosing) {
        pacman.mouthAngle -= 0.015;
        if (pacman.mouthAngle <= 0.02) pacman.mouthClosing = false;
    } else {
        pacman.mouthAngle += 0.015;
        if (pacman.mouthAngle >= 0.25) pacman.mouthClosing = true;
    }

    ghosts.forEach(ghost => {
        if (ghost.x === ghost.targetX && ghost.y === ghost.targetY) {
            const currentGridX = ghost.x / tileSize;
            const currentGridY = ghost.y / tileSize;

            let possibleDirs = [DIR_UP, DIR_DOWN, DIR_LEFT, DIR_RIGHT].filter(d => {
                if (d.x === -ghost.dir.x && d.y === -ghost.dir.y) return false;
                return !isWall(currentGridX + d.x, currentGridY + d.y);
            });

            if (possibleDirs.length === 0) {
                possibleDirs = [DIR_UP, DIR_DOWN, DIR_LEFT, DIR_RIGHT].filter(d => !isWall(currentGridX + d.x, currentGridY + d.y));
            }

            if (possibleDirs.length > 0) {
                ghost.dir = possibleDirs[Math.floor(Math.random() * possibleDirs.length)];
            }

            ghost.targetX = (currentGridX + ghost.dir.x) * tileSize;
            ghost.targetY = (currentGridY + ghost.dir.y) * tileSize;
        }

        moveEntityTowardTarget(ghost);
    });
}

function moveEntityTowardTarget(entity) {
    if (entity.x < entity.targetX) {
        entity.x = Math.min(entity.x + entity.speed, entity.targetX);
    } else if (entity.x > entity.targetX) {
        entity.x = Math.max(entity.x - entity.speed, entity.targetX);
    }

    if (entity.y < entity.targetY) {
        entity.y = Math.min(entity.y + entity.speed, entity.targetY);
    } else if (entity.y > entity.targetY) {
        entity.y = Math.max(entity.y - entity.speed, entity.targetY);
    }
}

function drawScene() {
    if (!pacman) return;
    ctxPacman.clearRect(0, 0, pacmanCanvas.width, pacmanCanvas.height);

    for (let r = 0; r < map.length; r++) {
        for (let c = 0; c < map[r].length; c++) {
            if (map[r][c] === 1) {
                ctxPacman.fillStyle = '#1919a6';
                ctxPacman.fillRect(c * tileSize, r * tileSize, tileSize - 1, tileSize - 1);
            } else if (map[r][c] === 0) {
                ctxPacman.fillStyle = '#ffb8ae';
                ctxPacman.beginPath();
                ctxPacman.arc(c * tileSize + tileSize/2, r * tileSize + tileSize/2, 3, 0, Math.PI * 2);
                ctxPacman.fill();
            }
        }
    }

    ghosts.forEach(g => {
        ctxPacman.fillStyle = g.color;
        ctxPacman.beginPath();
        ctxPacman.arc(g.x + tileSize/2, g.y + tileSize/2, tileSize/2, Math.PI, 0, false);
        ctxPacman.lineTo(g.x + tileSize, g.y + tileSize);
        ctxPacman.lineTo(g.x, g.y + tileSize);
        ctxPacman.closePath();
        ctxPacman.fill();
    });

    let px = pacman.x + tileSize/2;
    let py = pacman.y + tileSize/2;
    ctxPacman.fillStyle = '#ffff00';
    ctxPacman.beginPath();
    ctxPacman.arc(px, py, tileSize/2, pacman.dir.angle + pacman.mouthAngle * Math.PI, pacman.dir.angle + (2 - pacman.mouthAngle) * Math.PI);
    ctxPacman.lineTo(px, py);
    ctxPacman.closePath();
    ctxPacman.fill();
}

// ==========================================
// 5. CAPTURA DE TECLADO CONTEXTUAL
// ==========================================
window.addEventListener('keydown', (e) => {
    if(['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.key)) {
        e.preventDefault();
    }

    const isSnakeActive = document.getElementById('snake-view')?.classList.contains('active');
    const isPacmanActive = document.getElementById('pacman-view')?.classList.contains('active');

    if (isSnakeActive && typeof snakeDir !== 'undefined' && snakeDir) {
        if (e.key === 'ArrowUp' && snakeDir !== 'DOWN') snakeDir = 'UP';
        if (e.key === 'ArrowDown' && snakeDir !== 'UP') snakeDir = 'DOWN';
        if (e.key === 'ArrowLeft' && snakeDir !== 'RIGHT') snakeDir = 'LEFT';
        if (e.key === 'ArrowRight' && snakeDir !== 'LEFT') snakeDir = 'RIGHT';
    }
    
    if (isPacmanActive && pacman) {
        if (e.key === 'ArrowUp')    pacman.nextDir = DIR_UP;
        if (e.key === 'ArrowDown')  pacman.nextDir = DIR_DOWN;
        if (e.key === 'ArrowLeft')  pacman.nextDir = DIR_LEFT;
        if (e.key === 'ArrowRight') pacman.nextDir = DIR_RIGHT;
    }
});
