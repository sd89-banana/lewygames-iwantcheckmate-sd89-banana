window.ChessEngine = (() => {
  const FILES = "abcdefgh";

  function parseCoord(coord) {
    return {
      f: FILES.indexOf(coord[0]),
      r: Number(coord.slice(1)) - 1
    };
  }

  function toCoord(f, r) {
    return FILES[f] + (r + 1);
  }

  function getLegalMoves(pieces, size, fromCoord) {
    const piece = pieces[fromCoord];
    if (!piece) return [];

    const color = piece[0]; // 'w' or 'b'
    const type = piece.slice(1).toUpperCase(); // 'K', 'Q', 'R', 'B', 'N', 'P', 'NR'
    const { f, r } = parseCoord(fromCoord);
    const moves = [];

    const inBounds = (nf, nr) => nf >= 0 && nf < size && nr >= 0 && nr < size;
    const isEnemy = (nf, nr) => {
      const target = pieces[toCoord(nf, nr)];
      return target && target[0] !== color;
    };
    const isEmpty = (nf, nr) => !pieces[toCoord(nf, nr)];

    function addSlide(dirs) {
      for (const [df, dr] of dirs) {
        let nf = f + df;
        let nr = r + dr;
        while (inBounds(nf, nr)) {
          if (isEmpty(nf, nr)) {
            moves.push(toCoord(nf, nr));
          } else {
            if (isEnemy(nf, nr)) moves.push(toCoord(nf, nr));
            break;
          }
          nf += df;
          nr += dr;
        }
      }
    }

    function addSteps(dirs) {
      for (const [df, dr] of dirs) {
        const nf = f + df;
        const nr = r + dr;
        if (inBounds(nf, nr) && (isEmpty(nf, nr) || isEnemy(nf, nr))) {
          moves.push(toCoord(nf, nr));
        }
      }
    }

    if (type === "P") {
      const dir = color === "w" ? 1 : -1;
      const startRank = color === "w" ? 1 : size - 2;
      if (inBounds(f, r + dir) && isEmpty(f, r + dir)) {
        moves.push(toCoord(f, r + dir));
        if (r === startRank && inBounds(f, r + dir * 2) && isEmpty(f, r + dir * 2)) {
          moves.push(toCoord(f, r + dir * 2));
        }
      }
      for (const df of [-1, 1]) {
        if (inBounds(f + df, r + dir) && isEnemy(f + df, r + dir)) {
          moves.push(toCoord(f + df, r + dir));
        }
      }
    } else if (type === "R") {
      addSlide([[1, 0], [-1, 0], [0, 1], [0, -1]]);
    } else if (type === "B") {
      addSlide([[1, 1], [1, -1], [-1, 1], [-1, -1]]);
    } else if (type === "Q") {
      addSlide([
        [1, 0], [-1, 0], [0, 1], [0, -1],
        [1, 1], [1, -1], [-1, 1], [-1, -1]
      ]);
    } else if (type === "N") {
      addSteps([
        [1, 2], [2, 1], [-1, 2], [-2, 1],
        [1, -2], [2, -1], [-1, -2], [-2, -1]
      ]);
    } else if (type === "NR") {
      // Knightrider: slides along knight vectors
      addSlide([
        [1, 2], [2, 1], [-1, 2], [-2, 1],
        [1, -2], [2, -1], [-1, -2], [-2, -1]
      ]);
    } else if (type === "K") {
      addSteps([
        [1, 0], [-1, 0], [0, 1], [0, -1],
        [1, 1], [1, -1], [-1, 1], [-1, -1]
      ]);
    }

    return moves;
  }

  return { getLegalMoves };
})();