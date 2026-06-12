// ==========================================
// 【重要】後からここを書き換えてカスタマイズします！
// ==========================================
// ==========================================
// 【養鶏テーマ】数字を絵文字と背景色にカスタム！
// ==========================================
// ==========================================
// 【新・進化テーマ】
// 普通の卵から巨大養鶏、そして恐竜・ドラゴンへ！
// ==========================================
const TILE_THEME = {
    2:    { text: "🥚", color: "#000", bg: "#f3eedd", image: "" }, // 2：たまご
    4:    { text: "🐣", color: "#000", bg: "#fcedc7", image: "" }, // 4：ひよこ
    8:    { text: "🐦", color: "#000", bg: "#fae09c", image: "" }, // 8：ウズラ（小型の養鶏）
    16:   { text: "🐓", color: "#000", bg: "#fcd66d", image: "" }, // 16：赤鶏（ロードアイランド）
    32:   { text: "🐔", color: "#000", bg: "#fcc73a", image: "" }, // 32：巨大白鶏（ブロイラー）
    64:   { text: "🦅", color: "#fff", bg: "#bfa17a", image: "" }, // 64：天草大王（日本最大の巨大地鶏）
    128:  { text: "🦉", color: "#fff", bg: "#8a6d4d", image: "" }, // 128：ブラマ（世界最大の恐竜っぽい鶏）
    256:  { text: "🦩", color: "#fff", bg: "#4a7c59", image: "" }, // 256：ダチョウ（家禽の限界＝始祖鳥へ）
    512:  { text: "🦖", color: "#fff", bg: "#365c41", image: "" }, // 512：肉食恐竜（ティラノ）
    1024: { text: "🦇", color: "#fff", bg: "#523c54", image: "" }, // 1024：翼竜（プテラノドン）
    2048: { text: "🐉", color: "#fff", bg: "#1f1f2e", image: "" }  // 2048：最終進化ドラゴン！！

};



let board = Array(16).fill(0);
let score = 0;
let bestScore = localStorage.getItem('pwa2048_best') || 0;

const gridElement = document.getElementById('grid');
const scoreElement = document.getElementById('score');
const bestElement = document.getElementById('best');
const overlay = document.getElementById('overlay');

// ゲーム初期化
function initGame() {
    board = Array(16).fill(0);
    score = 0;
    overlay.style.display = 'none';
    bestElement.textContent = bestScore;
    updateScore(0);
    addRandomTile();
    addRandomTile();
    render();
}

// 空きマスに新しいタイルを出現させる
function addRandomTile() {
    const emptyCells = board.map((val, idx) => val === 0 ? idx : null).filter(val => val !== null);
    if (emptyCells.length === 0) return;
    const randomIdx = emptyCells[Math.floor(Math.random() * emptyCells.length)];
    board[randomIdx] = Math.random() < 0.9 ? 2 : 4;
}

// 画面の描画処理
function render() {
    gridElement.innerHTML = '';
    board.forEach(value => {
        const cell = document.createElement('div');
        cell.classList.add('cell');
        
        if (value > 0) {
            const theme = TILE_THEME[value] || { text: value, color: "#fff", bg: "#3c3a32", image: "" };
            
            if (theme.image) {
                cell.style.backgroundImage = `url(${theme.image})`;
                cell.textContent = '';
            } else {
                cell.textContent = theme.text;
                cell.style.backgroundColor = theme.bg;
                cell.style.color = theme.color;
            }
        }
        gridElement.appendChild(cell);
    });
}

function updateScore(amount) {
    score += amount;
    scoreElement.textContent = score;
    if (score > bestScore) {
        bestScore = score;
        bestElement.textContent = bestScore;
        localStorage.setItem('pwa2048_best', bestScore);
    }
}

// 移動時の計算ロジック
function slideRow(row) {
    let filtered = row.filter(val => val !== 0);
    let missing = 4 - filtered.length;
    let zeros = Array(missing).fill(0);
    return filtered.concat(zeros);
}

function combineRow(row) {
    for (let i = 0; i < 3; i++) {
        if (row[i] !== 0 && row[i] === row[i + 1]) {
            row[i] = row[i] * 2;
            updateScore(row[i]);
            row[i + 1] = 0;
        }
    }
    return row;
}

function operateRow(row) {
    row = slideRow(row);
    row = combineRow(row);
    row = slideRow(row);
    return row;
}

// タイルの移動処理
function move(direction) {
    let oldBoard = [...board];
    
    for (let i = 0; i < 4; i++) {
        let row = [];
        for (let j = 0; j < 4; j++) {
            if (direction === 'LEFT')  row.push(board[i * 4 + j]);
            if (direction === 'RIGHT') row.push(board[i * 4 + (3 - j)]);
            if (direction === 'UP')    row.push(board[j * 4 + i]);
            if (direction === 'DOWN')  row.push(board[(3 - j) * 4 + i]);
        }

        row = operateRow(row);

        for (let j = 0; j < 4; j++) {
            if (direction === 'LEFT')  board[i * 4 + j] = row[j];
            if (direction === 'RIGHT') board[i * 4 + (3 - j)] = row[j];
            if (direction === 'UP')    board[j * 4 + i] = row[j];
            if (direction === 'DOWN')  board[(3 - j) * 4 + i] = row[j];
        }
    }

    if (oldBoard.join(',') !== board.join(',')) {
        addRandomTile();
        render();
        checkGameOver();
    }
}

// ゲームオーバー判定
function checkGameOver() {
    if (board.includes(0)) return;
    
    for (let i = 0; i < 4; i++) {
        for (let j = 0; j < 4; j++) {
            let current = board[i * 4 + j];
            if (j < 3 && current === board[i * 4 + (j + 1)]) return;
            if (i < 3 && current === board[(i + 1) * 4 + j]) return;
        }
    }
    overlay.style.display = 'flex';
}

// キーボード操作の登録
window.addEventListener('keydown', e => {
    if (e.key === 'ArrowUp')    move('UP');
    if (e.key === 'ArrowDown')  move('DOWN');
    if (e.key === 'ArrowLeft')  move('LEFT');
    if (e.key === 'ArrowRight') move('RIGHT');
});

// スマホスワイプ操作の登録
let touchStartX = 0;
let touchStartY = 0;

window.addEventListener('touchstart', e => {
    touchStartX = e.touches.clientX;
    touchStartY = e.touches.clientY;
}, { passive: true });

window.addEventListener('touchend', e => {
    if (!touchStartX || !touchStartY) return;
    let diffX = e.changedTouches.clientX - touchStartX;
    let diffY = e.changedTouches.clientY - touchStartY;

    if (Math.max(Math.abs(diffX), Math.abs(diffY)) > 30) {
        if (Math.abs(diffX) > Math.abs(diffY)) {
            move(diffX > 0 ? 'RIGHT' : 'LEFT');
        } else {
            move(diffY > 0 ? 'DOWN' : 'UP');
        }
    }
    touchStartX = 0; touchStartY = 0;
}, { passive: true });

// ボタンのイベント登録
document.getElementById('restart-btn').addEventListener('click', initGame);
document.getElementById('retry-btn').addEventListener('click', initGame);

// ゲーム開始
initGame();

// Service Worker の登録処理
if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
        navigator.serviceWorker.register('service-worker.js')
            .then(reg => console.log('SW registered.', reg))
            .catch(err => console.log('SW registration failed.', err));
    });
}
