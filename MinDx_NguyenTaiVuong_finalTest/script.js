// Số cột và hàng
const COLS = 4;
const ROWS = 3;

let board = [];
let blank = { r: ROWS - 1, c: COLS - 1 };
let timer = null;
let elapsed = 0;
let steps = 0;
let playing = false;
let gameCount = 0;

const boardEl = document.getElementById('board');
const startBtn = document.getElementById('startBtn');
const timeEl = document.getElementById('time');
const winEl = document.getElementById('win');
const playAgainBtn = document.getElementById('playAgain');
const historyBody = document.getElementById('historyBody');

function makeSolved() {
  board = [];
  let k = 1;
  for (let r = 0; r < ROWS; r++) {
    const row = [];
    for (let c = 0; c < COLS; c++) {
      if (r === ROWS - 1 && c === COLS - 1) {
        row.push(0); // ô trống
      } else {
        row.push(k++);
      }
    }
    board.push(row);
  }
  blank = { r: ROWS - 1, c: COLS - 1 };
}

function render() {
  boardEl.innerHTML = '';
  let idx = 0;
  for (let r = 0; r < ROWS; r++) {
    for (let c = 0; c < COLS; c++) {
      const val = board[r][c];
      const div = document.createElement('div');
      div.className = 'tile ' + (val === 0 ? 'blank' : pastelClass(val));
      div.textContent = val === 0 ? '' : String(val);
      div.setAttribute('data-index', idx++);
      boardEl.appendChild(div);
    }
  }
}

function pastelClass(n) {
  const classes = ['pastel1', 'pastel2', 'pastel3', 'pastel4', 'pastel5', 'pastel6', 'pastel7', 'pastel8', 'pastel9', 'pastel10', 'pastel11'];
  return classes[(n - 1) % classes.length];
}

function formatTime(sec) {
  const m = Math.floor(sec / 60).toString().padStart(2, '0');
  const s = (sec % 60).toString().padStart(2, '0');
  return `${m}:${s}`;
}

function startTimer() {
  stopTimer();
  elapsed = 0;
  timeEl.textContent = '00:00';
  timer = setInterval(() => {
    elapsed++;
    timeEl.textContent = formatTime(elapsed);
  }, 1000);
}

function stopTimer() {
  if (timer) {
    clearInterval(timer);
    timer = null;
  }
}

const DIRS = {
  'ArrowUp': { dr: -1, dc: 0 },
  'ArrowDown': { dr: 1, dc: 0 },
  'ArrowLeft': { dr: 0, dc: -1 },
  'ArrowRight': { dr: 0, dc: 1 },
  'w': { dr: -1, dc: 0 }, 'W': { dr: -1, dc: 0 },
  's': { dr: 1, dc: 0 }, 'S': { dr: 1, dc: 0 },
  'a': { dr: 0, dc: -1 }, 'A': { dr: 0, dc: -1 },
  'd': { dr: 0, dc: 1 }, 'D': { dr: 0, dc: 1 }
};

function canMove(r, c) {
  return r >= 0 && r < ROWS && c >= 0 && c < COLS;
}

function moveBlank(dr, dc) {
  const nr = blank.r + dr, nc = blank.c + dc;
  if (!canMove(nr, nc)) return false;
  board[blank.r][blank.c] = board[nr][nc];
  board[nr][nc] = 0;
  blank = { r: nr, c: nc };
  steps++;
  render();
  checkWin();
  return true;
}

function shuffle(times = 100) {
  const moves = [{ dr: -1, dc: 0 }, { dr: 1, dc: 0 }, { dr: 0, dc: -1 }, { dr: 0, dc: 1 }];
  let last = null;
  for (let i = 0; i < times; i++) {
    let options = moves.filter(m => {
      const nr = blank.r + m.dr, nc = blank.c + m.dc;
      if (!canMove(nr, nc)) return false;
      if (last && (last.dr === -m.dr && last.dc === -m.dc)) return false;
      return true;
    });
    const pick = options[Math.floor(Math.random() * options.length)];
    moveBlank(pick.dr, pick.dc);
    steps--;
    last = pick;
  }
}

function startGame() {
  makeSolved();
  render();
  steps = 0;
  startTimer();
  playing = true;
  startBtn.textContent = 'Kết thúc';
  shuffle(100);
}

function endGame(resetBoard = true) {
  stopTimer();
  playing = false;
  startBtn.textContent = 'Bắt đầu';
  if (resetBoard) {
    makeSolved();
    render();
    timeEl.textContent = '00:00';
    steps = 0;
  }
}

function isSolved() {
  let expect = 1;
  for (let r = 0; r < ROWS; r++) {
    for (let c = 0; c < COLS; c++) {
      if (r === ROWS - 1 && c === COLS - 1) return board[r][c] === 0;
      if (board[r][c] !== expect) return false;
      expect++;
    }
  }
  return true;
}

function checkWin() {
  if (isSolved()) {
    stopTimer();
    playing = false;
    gameCount++;
    addHistory(gameCount, steps, formatTime(elapsed));
    winEl.style.display = 'flex';
    startBtn.textContent = 'Bắt đầu';
  }
}

function addHistory(idx, stepCount, timeStr) {
  const tr = document.createElement('tr');
  tr.innerHTML = `<td>${idx}</td><td>${stepCount}</td><td>${timeStr}</td>`;
  historyBody.prepend(tr);
}

startBtn.addEventListener('click', () => {
  if (playing) {
    endGame(true);
  } else {
    startGame();
  }
});

playAgainBtn.addEventListener('click', () => {
  winEl.style.display = 'none';
  startGame();
});

document.addEventListener('keydown', (e) => {
  if (!playing) return;
  const dir = DIRS[e.key];
  if (!dir) return;
  const moved = moveBlank(dir.dr, dir.dc);
  if (moved) e.preventDefault();
}, { passive: false });

makeSolved();
render();
