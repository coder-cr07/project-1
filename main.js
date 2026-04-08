const ROWS = 20;
const COLS = 10;
const TICK_MS = 500;


const TETROMINOS = {
  I: [
    [0, 0, 0, 0],
    [1, 1, 1, 1],
    [0, 0, 0, 0],
    [0, 0, 0, 0]
  ],
  O: [
    [1, 1],
    [1, 1]
  ],
  T: [
    [0, 1, 0],
    [1, 1, 1],
    [0, 0, 0]
  ],
  S: [
    [0, 1, 1],
    [1, 1, 0],
    [0, 0, 0]
  ],
  Z: [
    [1, 1, 0],
    [0, 1, 1],
    [0, 0, 0]
  ],
  J: [
    [1, 0, 0],
    [1, 1, 1],
    [0, 0, 0]
  ],
  L: [
    [0, 0, 1],
    [1, 1, 1],
    [0, 0, 0]
  ]
};

const TYPES = Object.keys(TETROMINOS);

let board = [];
let currentPiece = null;
let nextPiece = null;
let score = 0;
let gameOver = false;
let intervalId = null;

const boardEl = document.getElementById("board");
const scoreEl = document.getElementById("score");
const messageEl = document.getElementById("message");
const nextEl = document.getElementById("next");

function createEmptyBoard() {
  const rows = [];
  for (let r = 0; r < ROWS; r++) {
    const row = new Array(COLS).fill(0);
    rows.push(row);
  }
  return rows;
}

function getRandomTetromino() {
  const type = TYPES[Math.floor(Math.random() * TYPES.length)];
  const shape = TETROMINOS[type];
  return { type, shape };
}

function rotateMatrix(shape) {
  const rows = shape.length;
  const cols = shape[0].length;
  const rotated = [];
  for (let c = 0; c < cols; c++) {
    const newRow = [];
    for (let r = rows - 1; r >= 0; r--) {
      newRow.push(shape[r][c]);
    }
    rotated.push(newRow);
  }
  return rotated;
}

function isValidPosition(shape, offsetRow, offsetCol) {
  for (let r = 0; r < shape.length; r++) {
    for (let c = 0; c < shape[r].length; c++) {
      if (!shape[r][c]) continue;
      const newRow = offsetRow + r;
      const newCol = offsetCol + c;

      if (newRow < 0 || newRow >= ROWS || newCol < 0 || newCol >= COLS) {
        return false;
      }
      if (board[newRow][newCol]) {
        return false;
      }
    }
  }
  return true;
}

function spawnPiece() {
  if (!nextPiece) {
    nextPiece = getRandomTetromino();
  }

  const { type, shape } = nextPiece;
  const startCol = Math.floor((COLS - shape[0].length) / 2);
  const startRow = 0;
  const newPiece = {
    type,
    shape,
    row: startRow,
    col: startCol
  };

  if (!isValidPosition(newPiece.shape, newPiece.row, newPiece.col)) {
    gameOver = true;
    stopGameLoop();
    messageEl.textContent = "Game Over - Press R to restart";
    return;
  }

  currentPiece = newPiece;
  nextPiece = getRandomTetromino();
  drawNext();
}

function lockPiece() {
  const { shape, row: baseRow, col: baseCol, type } = currentPiece;
  for (let r = 0; r < shape.length; r++) {
    for (let c = 0; c < shape[r].length; c++) {
      if (!shape[r][c]) continue;
      const boardRow = baseRow + r;
      const boardCol = baseCol + c;
      if (boardRow >= 0 && boardRow < ROWS && boardCol >= 0 && boardCol < COLS) {
        board[boardRow][boardCol] = type;
      }
    }
  }
  clearLines();
  spawnPiece();
}

function clearLines() {
  let linesCleared = 0;
  for (let r = ROWS - 1; r >= 0; r--) {
    const isFull = board[r].every((cell) => cell !== 0);
    if (isFull) {
      board.splice(r, 1);
      board.unshift(new Array(COLS).fill(0));
      linesCleared++;
      r++;
    }
  }

  if (linesCleared > 0) {
    const scoresByLines = {
      1: 100,
      2: 250,
      3: 400,
      4: 600
    };
    score += scoresByLines[linesCleared] || 0;
    updateScoreDisplay();
  }
}

function drawBoard() {
  boardEl.innerHTML = "";

  const tempBoard = board.map((row) => row.slice());
  if (currentPiece) {
    const { shape, row: baseRow, col: baseCol, type } = currentPiece;
    for (let r = 0; r < shape.length; r++) {
      for (let c = 0; c < shape[r].length; c++) {
        if (!shape[r][c]) continue;
        const boardRow = baseRow + r;
        const boardCol = baseCol + c;
        if (
          boardRow >= 0 &&
          boardRow < ROWS &&
          boardCol >= 0 &&
          boardCol < COLS
        ) {
          tempBoard[boardRow][boardCol] = type;
        }
      }
    }
  }

  for (let r = 0; r < ROWS; r++) {
    for (let c = 0; c < COLS; c++) {
      const cellEl = document.createElement("div");
      cellEl.classList.add("cell");
      const value = tempBoard[r][c];
      if (value) {
        cellEl.classList.add(`filled-${value}`);
      }
      boardEl.appendChild(cellEl);
    }
  }
}

function updateScoreDisplay() {
  scoreEl.textContent = String(score);
}

function drawNext() {
  if (!nextEl) return;
  nextEl.innerHTML = "";

  const size = 4;
  const preview = [];
  for (let r = 0; r < size; r++) {
    preview.push(new Array(size).fill(0));
  }

  if (nextPiece) {
    const { type, shape } = nextPiece;
    const shapeRows = shape.length;
    const shapeCols = shape[0].length;
    const offsetRow = Math.floor((size - shapeRows) / 2);
    const offsetCol = Math.floor((size - shapeCols) / 2);

    for (let r = 0; r < shapeRows; r++) {
      for (let c = 0; c < shapeCols; c++) {
        if (!shape[r][c]) continue;
        const pr = offsetRow + r;
        const pc = offsetCol + c;
        if (pr >= 0 && pr < size && pc >= 0 && pc < size) {
          preview[pr][pc] = type;
        }
      }
    }
  }

  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      const cellEl = document.createElement("div");
      cellEl.classList.add("cell");
      const value = preview[r][c];
      if (value) {
        cellEl.classList.add(`filled-${value}`);
      }
      nextEl.appendChild(cellEl);
    }
  }
}

function gameTick() {
  if (!currentPiece || gameOver) return;
  const nextRow = currentPiece.row + 1;
  if (isValidPosition(currentPiece.shape, nextRow, currentPiece.col)) {
    currentPiece.row = nextRow;
  } else {
    lockPiece();
  }
  drawBoard();
}

function startGameLoop() {
  if (intervalId !== null) return;
  intervalId = setInterval(gameTick, TICK_MS);
}

function stopGameLoop() {
  if (intervalId !== null) {
    clearInterval(intervalId);
    intervalId = null;
  }
}

function resetGame() {
  board = createEmptyBoard();
  score = 0;
  gameOver = false;
  nextPiece = null;
  messageEl.textContent = "";
  updateScoreDisplay();
  spawnPiece();
  drawBoard();
  stopGameLoop();
  startGameLoop();
}

function tryMove(deltaRow, deltaCol) {
  if (!currentPiece || gameOver) return;
  const newRow = currentPiece.row + deltaRow;
  const newCol = currentPiece.col + deltaCol;
  if (isValidPosition(currentPiece.shape, newRow, newCol)) {
    currentPiece.row = newRow;
    currentPiece.col = newCol;
    drawBoard();
  }
}

function tryRotate() {
  if (!currentPiece || gameOver) return;
  const rotated = rotateMatrix(currentPiece.shape);
  if (isValidPosition(rotated, currentPiece.row, currentPiece.col)) {
    currentPiece.shape = rotated;
    drawBoard();
  }
}

document.addEventListener("keydown", (event) => {
  if (event.key === "r" || event.key === "R") {
    resetGame();
    return;
  }

  if (gameOver || !currentPiece) {
    return;
  }

  switch (event.key) {
    case "ArrowLeft":
      event.preventDefault();
      tryMove(0, -1);
      break;
    case "ArrowRight":
      event.preventDefault();
      tryMove(0, 1);
      break;
    case "ArrowDown":
      event.preventDefault();
      tryMove(1, 0);
      break;
    case "ArrowUp":
    case " ":
      event.preventDefault();
      tryRotate();
      break;
    default:
      break;
  }
});

window.addEventListener("load", () => {
  board = createEmptyBoard();
  updateScoreDisplay();
  spawnPiece();
  drawBoard();
  drawNext();
  startGameLoop();
});

