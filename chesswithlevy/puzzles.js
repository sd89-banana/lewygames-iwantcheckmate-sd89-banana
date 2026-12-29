window.PUZZLES = [
  //tier 1: Checkmate in One
  {
    saveName: "1A. Back Rank",
    size: 8,
    side: "white",
    pieces: { e1: "wR", g1: "wK", f2: "wP", g2: "wP", h2: "wP", f7: "bP", g7: "bP", h7: "bP", g8: "bK"}
  },
  {
    saveName: "1B. Queen Mate",
    size: 8,
    side: "white",
    pieces: { g6: "wK", b1: "wQ", h8: "bK" }
  },
  {
    saveName: "1B-alternate. Queen Mate",
    size: 8,
    side: "white",
    pieces: { g6: "wK", a7: "wQ", g8: "bK" }
  },
  {
    saveName: "1C. Smothered",
    size: 8,
    side: "white",
    pieces: { g1: "wK", g5: "wN", g8: "bR", h8: "bK", g7: "bP", h7: "bP" }
  },
  {
    saveName: "1D. Black to Move",
    size: 8,
    side: "white",
    pieces: { g1: "wK", f2: "wP", g2: "wP", h2: "wP", b8: "bR", g8: "bK", f7: "bP", g7: "bP", h7: "bP" }
  },
  {
    saveName: "1E. Scholar's Mate",
    size: 8,
    side: "white",
    pieces: {
      a1: "wR", b1: "wN", c1: "wB", e1: "wK", g1: "wN", h1: "wR",
      a2: "wP", b2: "wP", c2: "wP", d2: "wP", f2: "wP", g2: "wP", h2: "wP",
      c4: "wB", e4: "wP", h5: "wQ",
      a8: "bR", c8: "bB", d8: "bQ", e8: "bK", f8: "bB", h8: "bR",
      a7: "bP", b7: "bP", c7: "bP", d7: "bP", f7: "bP", g7: "bP", h7: "bP",
      c6: "bN", f6: "bN", e5: "bP"
    }
  },

  //tier 2: Win Material
  {
    saveName: "2A. Royal Fork",
    size: 8,
    side: "white",
    pieces: { a8: "bQ", e8: "bK", b5: "wN", e1: "wK" }
  },
  {
    saveName: "2B. Skewer",
    size: 8,
    side: "white",
    pieces: { a1: "wR", e1: "wK", c6: "bK", g6: "bQ" }
  },
  {
    saveName: "2C. Pawn Fork",
    size: 8,
    side: "white",
    pieces: { e8: "bK", c6: "bR", e6: "bN", d4: "wP", e1: "wK" }
  },
  {
    saveName: "2D. Free Queen",
    size: 8,
    side: "white",
    pieces: { e1: "wK", d1: "wR", e8: "bK", d2: "bQ" }
  },


  //tier 3: Checkmate in Two
  {
    saveName: "3A. Rook Ladder",
    size: 8,
    side: "white",
    pieces: { e2: "wK", d3: "wR", h6: "wR", e8: "bK" }
  },
  {
    saveName: "3B. Quiet Queen",
    size: 8,
    side: "white",
    pieces: { a1: "wK", g2: "wQ", e5: "wN", f8: "bK", g8: "bR", f6: "bN", e7: "bP", g7: "bP" }
  },
  {
    saveName: "3C. Long Diagonal",
    size: 8,
    side: "white",
    pieces: { b1: "wK", b2: "wQ", a2: "wB", a8: "bK", f8: "bN", a7: "bP", b7: "bP" }
  },
  {
    saveName: "3D. Knight Helper",
    size: 8,
    side: "white",
    pieces: { g2: "wK", f4: "wQ", a4: "wN", a8: "bK", a7: "bP" }
  },


  //tier 4: Checkmate in Three
  {
    saveName: "4A. The Quiet One",
    size: 8,
    side: "white",
    pieces: { b1: "wK", e4: "wQ", a5: "wR", e8: "bK", d7: "bP", e7: "bP" }
  },
  {
    saveName: "4B. Rook Swing",
    size: 8,
    side: "white",
    pieces: { f1: "wK", e6: "wQ", g4: "wR", c3: "wP", b8: "bK", d7: "bB", a7: "bP", c7: "bP" }
  },
  {
    saveName: "4C. Diagonal Net",
    size: 8,
    side: "white",
    pieces: { c2: "wK", b1: "wR", h3: "wR", c4: "wB", c8: "bK", d8: "bR", d6: "bN", c7: "bP" }
  },
  {
    saveName: "4D. Queen Dive",
    size: 8,
    side: "white",
    pieces: { g2: "wK", g6: "wQ", d6: "wR", a8: "bR", c8: "bK", d7: "bP" }
  },

  {
    saveName: "0. Standard Board",
    size: 8,
    side: "white",
    pieces: { a1: "wR", b1: "wN", c1: "wB", d1: "wQ", e1: "wK", f1: "wB", g1: "wN", h1: "wR",
              a2: "wP", b2: "wP", c2: "wP", d2: "wP", e2: "wP", f2: "wP", g2: "wP", h2: "wP",
              a7: "bP", b7: "bP", c7: "bP", d7: "bP", e7: "bP", f7: "bP", g7: "bP", h7: "bP",
              a8: "bR", b8: "bN", c8: "bB", d8: "bQ", e8: "bK", f8: "bB", g8: "bN", h8: "bR"
    }
  }
];