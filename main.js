const canvas = document.getElementById("canvas");
const ctx = canvas.getContext("2d");
const modeBtn = document.getElementById("modeBtn");
const resetBtn = document.getElementById("resetBtn");

// 盤面設定 (9x9のマスに10個の爆弾)
const boardSize = 9;
const bombCount = 10;
const cellSize = 40;
canvas.width = boardSize * cellSize;
canvas.height = boardSize * cellSize;

let grid = [];
let gameOver = false;
let gameClear = false;
let inputMode = "reveal"; // "reveal"(掘る) または "flag"(旗)

// ゲームの初期化
function initGame() {
  gameOver = false;
  gameClear = false;
  grid = [];

  // 1. 空の盤面を作る
  for (let y = 0; y < boardSize; y++) {
    grid[y] = [];
    for (let x = 0; x < boardSize; x++) {
      grid[y][x] = { isBomb: false, count: 0, revealed: false, flagged: false };
    }
  }

  // 2. 爆弾をランダムに配置する
  let placedBombs = 0;
  while (placedBombs < bombCount) {
    const y = Math.floor(Math.random() * boardSize);
    const x = Math.floor(Math.random() * boardSize);
    if (!grid[y][x].isBomb) {
      grid[y][x].isBomb = true;
      placedBombs++;
    }
  }

  // 3. 各マスの周囲にある爆弾の数を計算する
  for (let y = 0; y < boardSize; y++) {
    for (let x = 0; x < boardSize; x++) {
      if (grid[y][x].isBomb) continue;
      let count = 0;
      for (let dy = -1; dy <= 1; dy++) {
        for (let dx = -1; dx <= 1; dx++) {
          const ny = y + dy;
          const nx = x + dx;
          if (ny >= 0 && ny < boardSize && nx >= 0 && nx < boardSize) {
            if (grid[ny][nx].isBomb) count++;
          }
        }
      }
      grid[y][x].count = count;
    }
  }
  draw();
}

// 画面の描画処理
function draw() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  for (let y = 0; y < boardSize; y++) {
    for (let x = 0; x < boardSize; x++) {
      const cell = grid[y][x];
      const px = x * cellSize;
      const py = y * cellSize;

      // マスの背景色
      if (cell.revealed) {
        ctx.fillStyle = cell.isBomb ? "#ff4d4d" : "#444";
      } else {
        ctx.fillStyle = "#666";
      }
      ctx.fillRect(px + 1, py + 1, cellSize - 2, cellSize - 2);

      // 文字やアイコンの描画
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.font = "20px sans-serif";

      if (cell.revealed) {
        if (cell.isBomb) {
          ctx.fillText("💣", px + cellSize / 2, py + cellSize / 2);
        } else if (cell.count > 0) {
          const colors = ["", "#00ffff", "#00ff00", "#ff00ff", "#ffff00", "#ff0000"];
          ctx.fillStyle = colors[cell.count] || "#ffffff";
          ctx.fillText(cell.count, px + cellSize / 2, py + cellSize / 2);
        }
      } else if (cell.flagged) {
        ctx.fillText("🚩", px + cellSize / 2, py + cellSize / 2);
      }
    }
  }

  // ゲーム終了時のメッセージ表示
  if (gameOver || gameClear) {
    ctx.fillStyle = "rgba(0, 0, 0, 0.8)";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = gameClear ? "#ffff00" : "#ff3333";
    ctx.font = "bold 30px sans-serif";
    ctx.fillText(gameClear ? "🎉 CLEAR! 🎉" : "💥 GAME OVER 💥", canvas.width / 2, canvas.height / 2);
  }
}

// 空白マスを連鎖して開ける（再帰処理）
function revealCell(y, x) {
  if (y < 0 || y >= boardSize || x < 0 || x >= boardSize) return;
  const cell = grid[y][x];
  if (cell.revealed || cell.flagged) return;

  cell.revealed = true;

  if (cell.count === 0 && !cell.isBomb) {
    for (let dy = -1; dy <= 1; dy++) {
      for (let dx = -1; dx <= 1; dx++) {
        revealCell(y + dy, x + dx);
      }
    }
  }
}

// クリア条件のチェック
function checkWin() {
  for (let y = 0; y < boardSize; y++) {
    for (let x = 0; x < boardSize; x++) {
      if (!grid[y][x].isBomb && !grid[y][x].revealed) return false;
    }
  }
  return true;
}

// マスクリック時のイベント
canvas.addEventListener("click", (e) => {
  if (gameOver || gameClear) return;

  const rect = canvas.getBoundingClientRect();
  const x = Math.floor((e.clientX - rect.left) / (rect.width / boardSize));
  const y = Math.floor((e.clientY - rect.top) / (rect.height / boardSize));

  const cell = grid[y][x];

  if (inputMode === "reveal") {
    if (cell.flagged || cell.revealed) return;
    if (cell.isBomb) {
      gameOver = true;
      grid.flat().forEach(c => { if (c.isBomb) c.revealed = true; });
    } else {
      revealCell(y, x);
      if (checkWin()) gameClear = true;
    }
  } else if (inputMode === "flag") {
    if (!cell.revealed) {
      cell.flagged = !cell.flagged;
    }
  }
  draw();
});

// モード切り替えボタンの動作
modeBtn.addEventListener("click", () => {
  if (inputMode === "reveal") {
    inputMode = "flag";
    modeBtn.textContent = "モード: 旗 🚩";
    modeBtn.style.background = "#ff4d4d";
  } else {
    inputMode = "reveal";
    modeBtn.textContent = "モード: 掘る ⛏️";
    modeBtn.style.background = "#0ff";
  }
});

resetBtn.addEventListener("click", initGame);

// ゲーム開始
initGame();