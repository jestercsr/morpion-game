import { useState, useEffect } from "react";

type Player = "X" | "O" | null;

export default function TicTacToe() {
  const [size, setSize] = useState<number>(3);
  const [board, setBoard] = useState<Player[]>(Array(9).fill(null));
  const [isXNext, setIsXNext] = useState<boolean>(true);
  const [gameOver, setGameOver] = useState<boolean>(false);
  const [winner, setWinner] = useState<Player>(null);
  //const [gameMode, setGameMode] = useState<string | null>(null);

  const calculateWinner = (squares: Player[], boardSize: number): Player => {
    const winLength = boardSize === 3 ? 3 : boardSize === 4 ? 3 : 3;

    // Vérifier les lignes
    for (let i = 0; i < boardSize; i++) {
      for (let j = 0; j <= boardSize - winLength; j++) {
        let isWin = true;
        const player = squares[i * boardSize + j];
        if (player) {
          for (let k = 1; k < winLength; k++) {
            if (squares[i * boardSize + j + k] !== player) {
              isWin = false;
              break;
            }
          }
          if (isWin) return player;
        }
      }
    }

    // Vérifier les colonnes
    for (let j = 0; j < boardSize; j++) {
      for (let i = 0; i <= boardSize - winLength; i++) {
        let isWin = true;
        const player = squares[i * boardSize + j];
        if (player) {
          for (let k = 1; k < winLength; k++) {
            if (squares[(i + k) * boardSize + j] !== player) {
              isWin = false;
              break;
            }
          }
          if (isWin) return player;
        }
      }
    }

    // Vérifier les diagonales (gauche-droite)
    for (let i = 0; i <= boardSize - winLength; i++) {
      for (let j = 0; j <= boardSize - winLength; j++) {
        let isWin = true;
        const player = squares[i * boardSize + j];
        if (player) {
          for (let k = 1; k < winLength; k++) {
            if (squares[(i + k) * boardSize + (j + k)] !== player) {
              isWin = false;
              break;
            }
          }
          if (isWin) return player;
        }
      }
    }

    // Vérifier les diagonales (droite-gauche)
    for (let i = 0; i <= boardSize - winLength; i++) {
      for (let j = winLength - 1; j < boardSize; j++) {
        let isWin = true;
        const player = squares[i * boardSize + j];
        if (player) {
          for (let k = 1; k < winLength; k++) {
            if (squares[(i + k) * boardSize + (j - k)] !== player) {
              isWin = false;
              break;
            }
          }
          if (isWin) return player;
        }
      }
    }

    return null;
  };

  const makeAIMove = (currentBoard: Player[], boardSize: number): Player[] => {
    const emptySquares = currentBoard
      .map((val, idx) => (val === null ? idx : null))
      .filter((val): val is number => val !== null);

    if (emptySquares.length === 0) return currentBoard;

    const newBoard = [...currentBoard];

    // Simple IA : cherche une victoire possible ou bloque
    for (const idx of emptySquares) {
      newBoard[idx] = "O";
      if (calculateWinner(newBoard, boardSize) === "O") {
        return newBoard;
      }
      newBoard[idx] = null;
    }

    for (const idx of emptySquares) {
      newBoard[idx] = "X";
      if (calculateWinner(newBoard, boardSize) === "X") {
        newBoard[idx] = "O";
        return newBoard;
      }
      newBoard[idx] = null;
    }

    // Sinon, joue aléatoirement
    const randomIdx =
      emptySquares[Math.floor(Math.random() * emptySquares.length)];
    newBoard[randomIdx] = "O";
    return newBoard;
  };

  const handleClick = (index: number) => {
    if (board[index] || gameOver || !isXNext) return;

    const newBoard = [...board];
    newBoard[index] = "X";
    setBoard(newBoard);

    const w = calculateWinner(newBoard, size);
    if (w) {
      setWinner(w);
      setGameOver(true);
      return;
    }

    if (newBoard.every((square) => square !== null)) {
      setGameOver(true);
      return;
    }

    setIsXNext(false);
  };

  useEffect(() => {
    if (!isXNext && !gameOver) {
      const timer = setTimeout(() => {
        const newBoard = makeAIMove(board, size);
        setBoard(newBoard);

        const w = calculateWinner(newBoard, size);
        if (w) {
          setWinner(w);
          setGameOver(true);
        } else if (newBoard.every((square) => square !== null)) {
          setGameOver(true);
        } else {
          setIsXNext(true);
        }
      }, 500);

      return () => clearTimeout(timer);
    }
  }, [isXNext, gameOver, board, size]);

  const resetGame = () => {
    setBoard(Array(size * size).fill(null));
    setIsXNext(true);
    setGameOver(false);
    setWinner(null);
  };

  const changeDifficulty = (newSize: number) => {
    setSize(newSize);
    setBoard(Array(newSize * newSize).fill(null));
    setIsXNext(true);
    setGameOver(false);
    setWinner(null);
  };

  return (
    <div className="min-h-screen bg-linear-to-br from-white via-gray-400 to-gray-600 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl p-8 max-w-md w-full">
        <h1 className="text-4xl font-bold text-center mb-2 text-gray-800">
          Morpion
        </h1>
        <p className="text-center text-gray-600 mb-6">Joue contre l'IA</p>

        <div className="flex gap-2 mb-6 justify-center flex-wrap">
          {[3, 4, 5].map((n) => (
            <button
              key={n}
              onClick={() => changeDifficulty(n)}
              className={`px-4 py-2 rounded-lg font-semibold transition ${
                size === n
                  ? "bg-blue-500 text-white"
                  : "bg-gray-200 text-gray-800 hover:bg-gray-300"
              }`}
            >
              {n}x{n} ({n * n})
            </button>
          ))}
        </div>

        <div
          style={{
            display: "grid",
            gridTemplateColumns: `repeat(${size}, 1fr)`,
            width: `${size * 80}px`,
            height: `${size * 80}px`,
            margin: "0 auto 24px",
            backgroundColor: "#333",
          }}
        >
          {board.map((value, index) => {
            const row = Math.floor(index / size);
            const col = index % size;

            return (
              <button
                key={index}
                onClick={() => handleClick(index)}
                style={{
                  width: "80px",
                  height: "80px",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontSize: "36px",
                  fontWeight: "bold",
                  color:
                    value === "X"
                      ? "#3b82f6"
                      : value === "O"
                      ? "#ef4444"
                      : "transparent",
                  backgroundColor: "#fff",
                  borderRight: col < size - 1 ? "3px solid #333" : "none",
                  borderBottom: row < size - 1 ? "3px solid #333" : "none",
                  cursor: "pointer",
                }}
              >
                {value}
              </button>
            );
          })}
        </div>

        <div className="text-center mb-6">
          {gameOver ? (
            <p className="text-xl font-bold text-gray-800">
              {winner === "X"
                ? "🎉 Tu as gagné !"
                : winner === "O"
                ? "😢 L'IA a gagné !"
                : "🤝 Match nul !"}
            </p>
          ) : (
            <p className="text-lg text-gray-700">
              {isXNext ? "👤 C'est ton tour (X)" : "🤖 L'IA joue (O)..."}
            </p>
          )}
        </div>

        <button
          onClick={resetGame}
          className="w-full bg-green-500 hover:bg-green-600 text-white font-bold py-3 rounded-lg transition"
        >
          Nouvelle partie
        </button>
      </div>
    </div>
  );
}
