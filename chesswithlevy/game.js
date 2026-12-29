(() => {
  const IS_ADMIN = Boolean(window.IS_ADMIN);
  const SOUND = {
    move: "assets/sounds/move.mp3",
    capture: "assets/sounds/capture.mp3"
  };
  const audio = new Audio(SOUND.move);
  audio.preload = "auto";

  function playSound(source) {
    if (audio.getAttribute("src") === source) audio.currentTime = 0;
    else audio.src = source;
    audio.play().catch(() => { });
  }

  const PIECE_NAMES = {
    wk: "White king", bk: "Black king",
    wq: "White queen", bq: "Black queen",
    wr: "White rook", br: "Black rook",
    wp: "White pawn", bp: "Black pawn",
    wb: "White bishop", bb: "Black bishop",
    wn: "White knight", bn: "Black knight",
    wnr: "White knightrider"
  };

  function setPiece(image, pieceCode) {
    image.dataset.piece = pieceCode;
    image.src = `assets/pieces/${pieceCode.toLowerCase()}.png`;
  }

  function updateSquareLabel(square) {
    const piece = square.querySelector(".piece");
    const pieceName = piece ? `${PIECE_NAMES[piece.dataset.piece.toLowerCase()]} on ` : "";
    square.setAttribute("aria-label", pieceName + square.dataset.square);
  }

  const boardTrack = document.querySelector(".board-track");
  const portraitWrap = document.getElementById("portraitWrap");
  const laserSvg = document.getElementById("laserSvg");
  const dimOverlay = document.getElementById("dimOverlay");
  const speechBubble = document.querySelector(".speech");
  const speechText = speechBubble.querySelector(".speech-text");
  const chatLog = document.getElementById("chatLog");

  let state = {
    size: 8,
    pieces: {},
    side: "white",
    rotated: false,
    charging: false,
    dim: 0,
    highlights: new Set(),
    stickers: {}
  };

  let boardElement = null;
  let squares = {};
  let selectedSquare = null;
  let laserMode = false;
  let sweepToken = 0;

  function sleep(ms) {
    return new Promise((resolve) => window.setTimeout(resolve, ms));
  }

  function showSpeech(text, holdMs = 4500) {
    speechText.textContent = text;
    speechBubble.classList.toggle("long-quote", text.length > 55);
    speechBubble.classList.add("visible");
    window.clearTimeout(showSpeech._timer);
    if (holdMs) {
      showSpeech._timer = window.setTimeout(() => {
        speechBubble.classList.remove("visible");
      }, holdMs);
    }
  }

  function appendChatLog(sender, text) {
    if (!chatLog) return;
    const line = document.createElement("div");
    line.innerHTML = `<strong>${sender}:</strong> ${text.replace(/</g, "&lt;")}`;
    chatLog.append(line);
    chatLog.scrollTop = chatLog.scrollHeight;
  }

  function fireLaserBeam(coord, durationMs = 220) {
    const targetSquare = squares[coord];
    if (!targetSquare || !portraitWrap || !laserSvg) return;

    const pRect = portraitWrap.getBoundingClientRect();
    const sRect = targetSquare.getBoundingClientRect();
    const tx = sRect.left + sRect.width / 2;
    const ty = sRect.top + sRect.height / 2;

    const leftEyeX = pRect.left + pRect.width * 0.39;
    const rightEyeX = pRect.left + pRect.width * 0.60;
    const eyeY = pRect.top + pRect.height * 0.41;

    laserSvg.innerHTML = `
      <line x1="${leftEyeX}" y1="${eyeY}" x2="${tx}" y2="${ty}" stroke="#ff1e42" stroke-width="10" stroke-linecap="round" opacity="0.85" />
      <line x1="${leftEyeX}" y1="${eyeY}" x2="${tx}" y2="${ty}" stroke="#ffffff" stroke-width="3" stroke-linecap="round" />
      <line x1="${rightEyeX}" y1="${eyeY}" x2="${tx}" y2="${ty}" stroke="#ff1e42" stroke-width="10" stroke-linecap="round" opacity="0.85" />
      <line x1="${rightEyeX}" y1="${eyeY}" x2="${tx}" y2="${ty}" stroke="#ffffff" stroke-width="3" stroke-linecap="round" />
      <circle cx="${tx}" cy="${ty}" r="22" fill="#ff1e42" opacity="0.7" />
    `;
    window.clearTimeout(fireLaserBeam._timer);
    fireLaserBeam._timer = window.setTimeout(() => {
      laserSvg.innerHTML = "";
    }, durationMs);
  }

  function renderHighlights() {
    for (const [coord, sq] of Object.entries(squares)) {
      sq.classList.toggle("highlight-red", state.highlights.has(coord));
    }
  }

  function clearHighlights() {
    state.highlights.clear();
    renderHighlights();
  }

  function toggleHighlight(coord) {
    if (state.highlights.has(coord)) state.highlights.delete(coord);
    else state.highlights.add(coord);
    renderHighlights();
  }

  function renderBoard() {
    boardTrack.innerHTML = "";
    squares = {};

    boardElement = document.createElement("div");
    boardElement.className = "board";
    if (state.rotated) boardElement.classList.add("rotated");
    if (IS_ADMIN && laserMode) boardElement.classList.add("laser-mode");
    boardElement.style.setProperty("--size", state.size);

    for (let rank = state.size; rank >= 1; rank--) {
      for (let fileIndex = 0; fileIndex < state.size; fileIndex++) {
        const coord = "abcdefgh"[fileIndex] + rank;
        const square = document.createElement("button");
        square.type = "button";
        square.className = "square";
        square.classList.toggle("dark", (fileIndex + rank) % 2 === 1);
        square.dataset.square = coord;

        const pieceCode = state.pieces[coord];
        if (pieceCode) {
          const img = document.createElement("img");
          img.className = "piece";
          setPiece(img, pieceCode);
          img.alt = "";
          img.draggable = false;
          square.append(img);
        }

        updateSquareLabel(square);
        squares[coord] = square;
        boardElement.append(square);
      }
    }

    boardTrack.append(boardElement);
    refreshInteractivity();
    renderHighlights();
    renderStickers()
  }

  function setSquarePiece(coord, pieceCode) {
    if (pieceCode) state.pieces[coord] = pieceCode;
    else delete state.pieces[coord];

    const sq = squares[coord];
    if (!sq) return;
    sq.querySelector(".piece")?.remove();
    if (pieceCode) {
      const img = document.createElement("img");
      img.className = "piece";
      setPiece(img, pieceCode);
      img.alt = "";
      img.draggable = false;
      sq.append(img);
    }
    updateSquareLabel(sq);
  }

  function swapPieceColor(pieceCode) {
    if (!pieceCode) return null;
    const color = pieceCode[0] === "w" ? "b" : "w";
    return color + pieceCode.slice(1);
  }

  function refreshInteractivity() {
    const legal = selectedSquare
      ? window.ChessEngine.getLegalMoves(state.pieces, state.size, selectedSquare)
      : [];

    for (const [coord, sq] of Object.entries(squares)) {
      const piece = state.pieces[coord];
      const isOwnPiece = IS_ADMIN
        ? Boolean(piece)
        : piece && piece[0] === (state.side === "white" ? "w" : "b");

      sq.classList.toggle("source", Boolean(isOwnPiece));
      sq.classList.toggle("selected", selectedSquare === coord);
      sq.classList.toggle("legal", legal.includes(coord));
      sq.disabled = false;
    }
  }

  function isPromotionMove(piece, toCoord) {
    if (!piece || piece.slice(1).toUpperCase() !== "P") return false;
    const rank = Number(toCoord.slice(1));
    return (piece[0] === "w" && rank === state.size) || (piece[0] === "b" && rank === 1);
  }

  function promptPromotion(toCoord, color) {
    return new Promise((resolve) => {
      const sq = squares[toCoord];
      if (!sq) return resolve(null);

      const rect = sq.getBoundingClientRect();
      const overlay = document.createElement("div");
      overlay.className = "promo-overlay";

      const picker = document.createElement("div");
      picker.className = "promo-picker";
      picker.style.setProperty("--promo-size", state.size);

      const choices = ["Q", "N", "R", "B"].map((t) => color + t);
      for (const code of choices) {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "promo-btn";
        const img = document.createElement("img");
        setPiece(img, code);
        img.alt = PIECE_NAMES[code.toLowerCase()] || code;
        btn.append(img);
        btn.addEventListener("click", () => {
          cleanup();
          resolve(code);
        });
        picker.append(btn);
      }

      const cancelBtn = document.createElement("button");
      cancelBtn.type = "button";
      cancelBtn.className = "promo-cancel";
      cancelBtn.textContent = "×";
      cancelBtn.addEventListener("click", () => {
        cleanup();
        resolve(null);
      });
      picker.append(cancelBtn);

      overlay.addEventListener("click", () => {
        cleanup();
        resolve(null);
      });

      document.body.append(overlay, picker);

      const pickerHeight = picker.offsetHeight;
      const topPos = rect.top + pickerHeight > window.innerHeight
        ? Math.max(8, rect.bottom - pickerHeight)
        : rect.top;

      picker.style.left = `${rect.left}px`;
      picker.style.top = `${topPos}px`;

      function cleanup() {
        overlay.remove();
        picker.remove();
      }
    });
  }

  function applyMove(from, to, promotionPiece = null) {
    const piece = state.pieces[from];
    if (!piece) return;
    const captured = Boolean(state.pieces[to]);
    playSound(captured ? SOUND.capture : SOUND.move);

    delete state.pieces[from];
    state.pieces[to] = promotionPiece || piece;
    selectedSquare = null;
    clearHighlights();
    clearStickers();
    renderBoard();
  }

  async function animateLaserClearBoard() {
    const token = ++sweepToken;
    selectedSquare = null;
    clearHighlights();
    clearStickers();
    const coords = Object.keys(state.pieces);

    for (const coord of coords) {
      if (token !== sweepToken) return;
      fireLaserBeam(coord, 50);
      setSquarePiece(coord, null);
      await sleep(100);
    }
    if (token === sweepToken) refreshInteractivity();
  }

  async function animateLaserLoadPuzzle(puzzle) {
    const token = ++sweepToken;
    selectedSquare = null;
    clearHighlights();
    clearStickers();

    const nextSize = puzzle.size || 8;
    const nextSide = puzzle.side || "white";
    const targetPieces = puzzle.pieces || {};

    if (nextSize !== state.size) {
      for (const coord of Object.keys(state.pieces)) {
        if (token !== sweepToken) return;
        fireLaserBeam(coord, 50);
        setSquarePiece(coord, null);
        await sleep(100);
      }
      if (token !== sweepToken) return;

      state.size = nextSize;
      state.side = nextSide;
      state.pieces = {};
      renderBoard();

      for (const [coord, pieceCode] of Object.entries(targetPieces)) {
        if (token !== sweepToken) return;
        fireLaserBeam(coord, 50);
        setSquarePiece(coord, pieceCode);
        await sleep(100);
      }
      if (token === sweepToken) refreshInteractivity();
      return;
    }

    state.side = nextSide;

    for (const [coord, currentPiece] of Object.entries({ ...state.pieces })) {
      if (token !== sweepToken) return;
      const targetPiece = targetPieces[coord];
      if (!targetPiece) {
        fireLaserBeam(coord, 50);
        setSquarePiece(coord, null);
        await sleep(100);
        continue;
      }

      const samePiece = currentPiece.toLowerCase() === targetPiece.toLowerCase();
      const sameType = currentPiece.slice(1).toLowerCase() === targetPiece.slice(1).toLowerCase();

      if (samePiece || sameType) continue;

      fireLaserBeam(coord, 50);
      setSquarePiece(coord, null);
      await sleep(100);
    }

    for (const [coord, targetPiece] of Object.entries(targetPieces)) {
      if (token !== sweepToken) return;
      const currentPiece = state.pieces[coord];
      if (!currentPiece) continue;

      const samePiece = currentPiece.toLowerCase() === targetPiece.toLowerCase();
      const sameType = currentPiece.slice(1).toLowerCase() === targetPiece.slice(1).toLowerCase();

      if (!samePiece && sameType) {
        fireLaserBeam(coord, 50);
        setSquarePiece(coord, targetPiece);
        await sleep(100);
      }
    }

    for (const [coord, targetPiece] of Object.entries(targetPieces)) {
      if (token !== sweepToken) return;
      if (state.pieces[coord]) continue;

      fireLaserBeam(coord, 50);
      setSquarePiece(coord, targetPiece);
      await sleep(100);
    }

    if (token === sweepToken) refreshInteractivity();
  }

  function loadPuzzleInstant(puzzle) {
    state.size = puzzle.size || 8;
    state.pieces = { ...puzzle.pieces };
    state.side = puzzle.side || "white";
    selectedSquare = null;
    clearHighlights();
    clearStickers();
    renderBoard();
  }

  function setSquareSticker(coord, filename) {
    if (filename) state.stickers[coord] = filename;
    else delete state.stickers[coord];

    const sq = squares[coord];
    if (!sq) return;
    sq.querySelector(".square-sticker")?.remove();

    if (filename) {
      const img = document.createElement("img");
      img.className = "square-sticker";
      img.src = `assets/${filename}`;
      img.alt = filename.replace(/\.png$/i, "");
      img.draggable = false;
      sq.append(img);
    }
  }

  function renderStickers() {
    for (const [coord, sq] of Object.entries(squares)) {
      sq.querySelector(".square-sticker")?.remove();
      const filename = state.stickers[coord];
      if (!filename) continue;

      const img = document.createElement("img");
      img.className = "square-sticker";
      img.src = `assets/${filename}`;
      img.alt = filename.replace(/\.png$/i, "");
      img.draggable = false;
      sq.append(img);
    }
  }

  const undoStack = [];

  function cloneBoardState() {
    return {
      size: state.size,
      pieces: { ...state.pieces },
      side: state.side,
      highlights: Array.from(state.highlights),
      stickers: { ...(state.stickers || {}) }
    };
  }

  function pushUndoSnapshot() {
    if (!IS_ADMIN) return;
    undoStack.push(cloneBoardState());
    if (undoStack.length > 40) undoStack.shift();
  }

  function applyBoardSnapshot(snapshot) {
    if (!snapshot) return;
    sweepToken++;
    selectedSquare = null;
    state.size = snapshot.size || 8;
    state.pieces = { ...(snapshot.pieces || {}) };
    state.side = snapshot.side || "white";
    state.highlights = new Set(snapshot.highlights || []);
    state.stickers = { ...(snapshot.stickers || {}) };
    renderBoard();
  }

  function clearStickers() {
    state.stickers = {};
    for (const sq of Object.values(squares)) {
      sq.querySelector(".square-sticker")?.remove();
    }
  }

  boardTrack.addEventListener("contextmenu", (event) => {
    event.preventDefault();
  });

  if (IS_ADMIN) {
    boardTrack.addEventListener("pointerdown", (event) => {
      if (event.button !== 2) return;
      const sq = event.target.closest(".square");
      if (!sq) return;
      const coord = sq.dataset.square;
      toggleHighlight(coord);
      window.GameSync.send("HIGHLIGHT", { coord });
    });
  }

boardTrack.addEventListener("click", async (event) => {
    const sq = event.target.closest(".square");
    if (!sq) return;
    const coord = sq.dataset.square;

    if (selectedSquare && window.ChessEngine.getLegalMoves(state.pieces, state.size, selectedSquare).includes(coord)) {
      const from = selectedSquare;
      const movingPiece = state.pieces[from];
      let promotionPiece = null;

      if (isPromotionMove(movingPiece, coord)) {
        promotionPiece = await promptPromotion(coord, movingPiece[0]);
        if (!promotionPiece) return;
      }

      if (IS_ADMIN) pushUndoSnapshot();
      applyMove(from, coord, promotionPiece);
      window.GameSync.send("MOVE", { from, to: coord, promotion: promotionPiece });
      return;
    }

    if (IS_ADMIN && state.highlights.size) {
      clearHighlights();
      window.GameSync.send("CLEAR_ANNOTATIONS");
    }

    if (IS_ADMIN && laserMode) {
      const action = document.getElementById("laserAction").value;
      const piece = document.getElementById("laserPiece").value;
      const sticker = document.getElementById("laserSticker")?.value || "blunder.png";

      if (action === "swap") {
        const current = state.pieces[coord];
        if (!current) return;
        pushUndoSnapshot();
        const swapped = swapPieceColor(current);
        fireLaserBeam(coord, 220);
        setSquarePiece(coord, swapped);
        refreshInteractivity();
        window.GameSync.send("LASER", { coord, action, piece: swapped });
        return;
      }

      if (action === "sticker") {
        pushUndoSnapshot();
        fireLaserBeam(coord, 220);
        setSquareSticker(coord, sticker);
        window.GameSync.send("LASER", { coord, action, sticker });
        return;
      }

      if (action === "remove-sticker") {
        if (!state.stickers[coord]) return;
        pushUndoSnapshot();
        fireLaserBeam(coord, 220);
        setSquareSticker(coord, null);
        window.GameSync.send("LASER", { coord, action });
        return;
      }
      pushUndoSnapshot();
      fireLaserBeam(coord, 220);
      setSquarePiece(coord, action === "delete" ? null : piece);
      refreshInteractivity();
      window.GameSync.send("LASER", { coord, action, piece });
      return;
    }

    const piece = state.pieces[coord];
    const canSelect = IS_ADMIN
      ? Boolean(piece)
      : piece && piece[0] === (state.side === "white" ? "w" : "b");

    selectedSquare = canSelect && selectedSquare !== coord ? coord : null;
    refreshInteractivity();
  });

  const p1ChatInput = document.getElementById("p1ChatInput");
  if (p1ChatInput) {
    p1ChatInput.addEventListener("keydown", (e) => {
      if (e.key !== "Enter" || e.shiftKey || e.isComposing) return;
      e.preventDefault();
      const text = p1ChatInput.value.trim();
      if (!text) return;
      p1ChatInput.value = "";
      window.GameSync.send("P1_CHAT", { text });
    });
  }

  if (IS_ADMIN) {
    const btnRotate = document.getElementById("btnRotate");
    const btnClear = document.getElementById("btnClear");
    const btnChargeLaser = document.getElementById("btnChargeLaser");
    const btnLaserTool = document.getElementById("btnLaserTool");
    const dimSlider = document.getElementById("dimSlider");
    const dimValue = document.getElementById("dimValue");
    const p2ChatForm = document.getElementById("p2ChatForm");
    const puzzleList = document.getElementById("puzzleList");

    btnRotate.addEventListener("click", () => {
      state.rotated = !state.rotated;
      state.side = state.side === "white" ? "black" : "white";
      boardElement?.classList.toggle("rotated", state.rotated);
      refreshInteractivity();
      window.GameSync.send("ROTATE", { rotated: state.rotated, side: state.side });
    });

    const btnUndo = document.getElementById("btnUndo");
    btnUndo?.addEventListener("click", () => {
      const snapshot = undoStack.pop();
      if (!snapshot) return;
      applyBoardSnapshot(snapshot);
      window.GameSync?.send("UNDO", { snapshot });
    });

    btnClear.addEventListener("click", () => {
      pushUndoSnapshot();
      animateLaserClearBoard();
      window.GameSync.send("CLEAR_BOARD");
    });

    btnChargeLaser.addEventListener("click", () => {
      state.charging = !state.charging;
      portraitWrap.classList.toggle("laser-charging", state.charging);
      btnChargeLaser.classList.toggle("active-toggle", state.charging);
      btnChargeLaser.textContent = `👀 Charge Laser Eyes (${state.charging ? "ON" : "OFF"})`;
      window.GameSync.send("CHARGE_LASER", { charging: state.charging });
    });

    btnLaserTool.addEventListener("click", () => {
      laserMode = !laserMode;
      btnLaserTool.classList.toggle("active-toggle", laserMode);
      btnLaserTool.textContent = `⚡ LASER Tool (${laserMode ? "ON" : "OFF"})`;
      boardElement?.classList.toggle("laser-mode", laserMode);
    });

    dimSlider.addEventListener("input", () => {
      const value = Number(dimSlider.value);
      dimValue.textContent = `${value}%`;
      dimOverlay.style.opacity = value / 100;
      window.GameSync.send("DIM", { value });
    });

    p2ChatForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const input = document.getElementById("p2ChatInput");
      const text = input.value.trim();
      if (!text) return;
      input.value = "";
      showSpeech(text);
      appendChatLog("Evil Lewy", text);
      window.GameSync.send("P2_CHAT", { text });
    });

    window.PUZZLES.forEach((p, idx) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.textContent = p.saveName || `Position ${idx + 1}`;
      btn.addEventListener("click", () => {
        pushUndoSnapshot();
        animateLaserLoadPuzzle(p);
        window.GameSync.send("LOAD_PUZZLE", { index: idx });
      });
      puzzleList.append(btn);
    });
  }

  window.GameSync?.onMessage(({ type, payload }) => {
    if (type === "MOVE") {
      applyMove(payload.from, payload.to, payload.promotion || null);
    } else if (type === "ROTATE") {
      state.rotated = payload.rotated;
      state.side = payload.side;
      boardElement?.classList.toggle("rotated", state.rotated);
      refreshInteractivity();
    } else if (type === "CLEAR_BOARD") {
      animateLaserClearBoard();
    } else if (type === "UNDO") {
      applyBoardSnapshot(payload.snapshot);
    } else if (type === "LOAD_PUZZLE") {
      const p = window.PUZZLES[payload.index];
      if (p) animateLaserLoadPuzzle(p);
    } else if (type === "LASER") {
      fireLaserBeam(payload.coord, 220);
      if (payload.action === "delete") {
        setSquarePiece(payload.coord, null);
        refreshInteractivity();
      } else if (payload.action === "swap") {
        setSquarePiece(payload.coord, payload.piece || swapPieceColor(state.pieces[payload.coord]));
        refreshInteractivity();
      } else if (payload.action === "sticker") {
        setSquareSticker(payload.coord, payload.sticker);
      } else if (payload.action === "remove-sticker") {
        setSquareSticker(payload.coord, null);
      } else {
        setSquarePiece(payload.coord, payload.piece);
        refreshInteractivity();
      }
    } else if (type === "HIGHLIGHT") {
      toggleHighlight(payload.coord);
    } else if (type === "CLEAR_ANNOTATIONS") {
      clearHighlights();
    } else if (type === "CHARGE_LASER") {
      state.charging = payload.charging;
      portraitWrap.classList.toggle("laser-charging", state.charging);
    } else if (type === "DIM") {
      dimOverlay.style.opacity = payload.value / 100;
    } else if (type === "P2_CHAT") {
      showSpeech(payload.text);
    } else if (type === "P1_CHAT") {
      appendChatLog("Friend", payload.text);
    }
  });

  loadPuzzleInstant(window.PUZZLES[0]);
})();