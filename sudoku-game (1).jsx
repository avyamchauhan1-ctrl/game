import React, { useState, useEffect, useCallback } from 'react';
import { RefreshCw, Lightbulb, RotateCcw, Play, Pause, Printer, Settings, Palette } from 'lucide-react';

// Sudoku Generator & Solver
const generateSudoku = (difficulty) => {
  const base = 3;
  const side = base * base;
  
  const shuffle = (arr) => {
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
  };
  
  const pattern = (r, c) => (base * (r % base) + Math.floor(r / base) + c) % side;
  const nums = shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9]);
  const board = Array(side).fill(null).map((_, r) => 
    Array(side).fill(null).map((_, c) => nums[pattern(r, c)])
  );
  
  // Remove numbers based on difficulty
  const removeCount = { easy: 35, medium: 45, hard: 52, expert: 58, evil: 64 }[difficulty] || 45;
  const squares = side * side;
  const positions = shuffle([...Array(squares).keys()]);
  
  const puzzle = board.map(row => [...row]);
  
  for (let i = 0; i < removeCount; i++) {
    const pos = positions[i];
    const row = Math.floor(pos / side);
    const col = pos % side;
    puzzle[row][col] = 0;
  }
  
  return { puzzle, solution: board };
};

const isValid = (board, row, col, num) => {
  for (let x = 0; x < 9; x++) {
    if (board[row][x] === num || board[x][col] === num) return false;
  }
  
  const boxRow = Math.floor(row / 3) * 3;
  const boxCol = Math.floor(col / 3) * 3;
  for (let i = 0; i < 3; i++) {
    for (let j = 0; j < 3; j++) {
      if (board[boxRow + i][boxCol + j] === num) return false;
    }
  }
  return true;
};

const themes = {
  neon: {
    name: 'Neon Nights',
    bg: 'from-slate-900 via-purple-900 to-slate-900',
    board: 'bg-black/40',
    cell: 'bg-slate-800/50 border-purple-500/30 text-purple-100',
    cellFixed: 'bg-purple-900/30 border-purple-400/40 text-purple-200 font-bold',
    cellSelected: 'bg-purple-500/40 border-purple-300 shadow-lg shadow-purple-500/50',
    cellHighlight: 'bg-purple-500/20',
    cellError: 'bg-red-500/30 border-red-400',
    number: 'text-purple-300 hover:bg-purple-500/20 border-purple-500/30',
    accent: 'from-purple-500 to-pink-500',
    text: 'text-purple-100',
    button: 'bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-500 hover:to-pink-500 text-white',
    font: "'Audiowide', 'Orbitron', sans-serif",
  },
  forest: {
    name: 'Forest Zen',
    bg: 'from-emerald-50 via-green-50 to-teal-50',
    board: 'bg-white/60',
    cell: 'bg-white border-green-300/50 text-green-900',
    cellFixed: 'bg-green-100 border-green-400/60 text-green-800 font-bold',
    cellSelected: 'bg-green-200 border-green-500 shadow-lg shadow-green-300/50',
    cellHighlight: 'bg-green-50',
    cellError: 'bg-red-100 border-red-400',
    number: 'text-green-700 hover:bg-green-100 border-green-400/40',
    accent: 'from-green-500 to-teal-500',
    text: 'text-green-900',
    button: 'bg-gradient-to-r from-green-600 to-teal-600 hover:from-green-500 hover:to-teal-500 text-white',
    font: "'Quicksand', 'Nunito', sans-serif",
  },
  sunset: {
    name: 'Sunset Blaze',
    bg: 'from-orange-100 via-red-100 to-pink-100',
    board: 'bg-white/70',
    cell: 'bg-white border-orange-300/50 text-orange-900',
    cellFixed: 'bg-orange-100 border-orange-400/60 text-orange-800 font-bold',
    cellSelected: 'bg-orange-200 border-orange-500 shadow-lg shadow-orange-300/50',
    cellHighlight: 'bg-orange-50',
    cellError: 'bg-red-200 border-red-500',
    number: 'text-orange-700 hover:bg-orange-100 border-orange-400/40',
    accent: 'from-orange-500 to-red-500',
    text: 'text-orange-900',
    button: 'bg-gradient-to-r from-orange-600 to-red-600 hover:from-orange-500 hover:to-red-500 text-white',
    font: "'Poppins', 'Montserrat', sans-serif",
  },
  ocean: {
    name: 'Ocean Deep',
    bg: 'from-blue-900 via-cyan-900 to-blue-900',
    board: 'bg-blue-950/40',
    cell: 'bg-blue-900/50 border-cyan-500/30 text-cyan-100',
    cellFixed: 'bg-cyan-900/40 border-cyan-400/50 text-cyan-200 font-bold',
    cellSelected: 'bg-cyan-500/40 border-cyan-300 shadow-lg shadow-cyan-500/50',
    cellHighlight: 'bg-cyan-500/20',
    cellError: 'bg-red-500/30 border-red-400',
    number: 'text-cyan-300 hover:bg-cyan-500/20 border-cyan-500/30',
    accent: 'from-cyan-500 to-blue-500',
    text: 'text-cyan-100',
    button: 'bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-white',
    font: "'Rajdhani', 'Exo 2', sans-serif",
  },
  minimal: {
    name: 'Minimal Mono',
    bg: 'from-gray-100 via-gray-50 to-gray-100',
    board: 'bg-white',
    cell: 'bg-white border-gray-300 text-gray-900',
    cellFixed: 'bg-gray-50 border-gray-400 text-gray-800 font-bold',
    cellSelected: 'bg-gray-200 border-gray-600 shadow-lg',
    cellHighlight: 'bg-gray-100',
    cellError: 'bg-red-50 border-red-400',
    number: 'text-gray-700 hover:bg-gray-100 border-gray-300',
    accent: 'from-gray-700 to-gray-900',
    text: 'text-gray-900',
    button: 'bg-gradient-to-r from-gray-700 to-gray-900 hover:from-gray-600 hover:to-gray-800 text-white',
    font: "'IBM Plex Mono', 'Courier Prime', monospace",
  },
  candy: {
    name: 'Candy Pop',
    bg: 'from-pink-200 via-purple-200 to-blue-200',
    board: 'bg-white/80',
    cell: 'bg-white border-pink-300/60 text-purple-900',
    cellFixed: 'bg-pink-100 border-pink-400/70 text-purple-800 font-bold',
    cellSelected: 'bg-pink-300 border-pink-500 shadow-lg shadow-pink-400/50',
    cellHighlight: 'bg-pink-100',
    cellError: 'bg-red-200 border-red-500',
    number: 'text-purple-700 hover:bg-pink-100 border-pink-400/50',
    accent: 'from-pink-500 to-purple-500',
    text: 'text-purple-900',
    button: 'bg-gradient-to-r from-pink-600 to-purple-600 hover:from-pink-500 hover:to-purple-500 text-white',
    font: "'Fredoka', 'Comfortaa', sans-serif",
  },
};

export default function SudokuGame() {
  const [difficulty, setDifficulty] = useState('medium');
  const [board, setBoard] = useState(null);
  const [solution, setSolution] = useState(null);
  const [initialBoard, setInitialBoard] = useState(null);
  const [selectedCell, setSelectedCell] = useState(null);
  const [errors, setErrors] = useState(new Set());
  const [hints, setHints] = useState(3);
  const [timer, setTimer] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [history, setHistory] = useState([]);
  const [theme, setTheme] = useState('neon');
  const [showThemes, setShowThemes] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [checkErrors, setCheckErrors] = useState(true);

  const currentTheme = themes[theme];

  useEffect(() => {
    newGame();
  }, []);

  useEffect(() => {
    if (!isPaused && board) {
      const interval = setInterval(() => {
        setTimer(t => t + 1);
      }, 1000);
      return () => clearInterval(interval);
    }
  }, [isPaused, board]);

  const newGame = useCallback(() => {
    const { puzzle, solution: sol } = generateSudoku(difficulty);
    setBoard(puzzle.map(row => [...row]));
    setSolution(sol);
    setInitialBoard(puzzle.map(row => [...row]));
    setSelectedCell(null);
    setErrors(new Set());
    setTimer(0);
    setHistory([]);
    setIsPaused(false);
  }, [difficulty]);

  const handleCellClick = (row, col) => {
    if (initialBoard[row][col] === 0) {
      setSelectedCell([row, col]);
    }
  };

  const handleNumberInput = (num) => {
    if (!selectedCell || isPaused) return;
    const [row, col] = selectedCell;
    
    if (initialBoard[row][col] !== 0) return;

    const newBoard = board.map(r => [...r]);
    const oldValue = newBoard[row][col];
    newBoard[row][col] = num;
    
    setHistory([...history, { board: board.map(r => [...r]), cell: [row, col], value: oldValue }]);
    setBoard(newBoard);

    if (checkErrors) {
      const newErrors = new Set();
      for (let i = 0; i < 9; i++) {
        for (let j = 0; j < 9; j++) {
          if (newBoard[i][j] !== 0 && !isValid(newBoard, i, j, newBoard[i][j])) {
            newErrors.add(`${i}-${j}`);
          }
        }
      }
      setErrors(newErrors);
    }
  };

  const handleUndo = () => {
    if (history.length === 0) return;
    const last = history[history.length - 1];
    setBoard(last.board);
    setHistory(history.slice(0, -1));
    setSelectedCell(last.cell);
  };

  const handleHint = () => {
    if (hints <= 0 || !selectedCell || isPaused) return;
    const [row, col] = selectedCell;
    if (initialBoard[row][col] !== 0) return;
    
    const newBoard = board.map(r => [...r]);
    newBoard[row][col] = solution[row][col];
    setBoard(newBoard);
    setHints(hints - 1);
    setSelectedCell(null);
  };

  const handlePrint = () => {
    window.print();
  };

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const isHighlighted = (row, col) => {
    if (!selectedCell) return false;
    const [selRow, selCol] = selectedCell;
    return row === selRow || col === selCol || 
           (Math.floor(row / 3) === Math.floor(selRow / 3) && 
            Math.floor(col / 3) === Math.floor(selCol / 3));
  };

  const checkWin = () => {
    if (!board) return false;
    for (let i = 0; i < 9; i++) {
      for (let j = 0; j < 9; j++) {
        if (board[i][j] === 0 || board[i][j] !== solution[i][j]) return false;
      }
    }
    return true;
  };

  const isWon = checkWin();

  if (!board) return <div className="flex items-center justify-center min-h-screen">Loading...</div>;

  return (
    <div className={`min-h-screen bg-gradient-to-br ${currentTheme.bg} p-4 transition-all duration-700`}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Audiowide&family=Orbitron:wght@400;700&family=Quicksand:wght@400;600&family=Nunito:wght@400;700&family=Poppins:wght@400;600&family=Montserrat:wght@400;700&family=Rajdhani:wght@400;700&family=Exo+2:wght@400;700&family=IBM+Plex+Mono:wght@400;700&family=Courier+Prime:wght@400;700&family=Fredoka:wght@400;600&family=Comfortaa:wght@400;700&display=swap');
        
        * {
          font-family: ${currentTheme.font};
        }
        
        @media print {
          body * {
            visibility: hidden;
          }
          #printable-board, #printable-board * {
            visibility: visible;
          }
          #printable-board {
            position: absolute;
            left: 0;
            top: 0;
          }
        }
      `}</style>

      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="text-center mb-6 animate-[fadeIn_0.6s_ease-out]">
          <h1 className={`text-5xl md:text-6xl font-bold mb-2 ${currentTheme.text} tracking-tight`}>
            SUDOKU
          </h1>
          <p className={`${currentTheme.text} opacity-80 text-lg`}>
            Master the Grid
          </p>
        </div>

        {/* Controls Bar */}
        <div className="flex flex-wrap gap-3 mb-6 justify-center items-center">
          <select
            value={difficulty}
            onChange={(e) => { setDifficulty(e.target.value); newGame(); }}
            className={`px-4 py-2 rounded-lg ${currentTheme.button} font-semibold cursor-pointer`}
          >
            <option value="easy">Easy</option>
            <option value="medium">Medium</option>
            <option value="hard">Hard</option>
            <option value="expert">Expert</option>
            <option value="evil">Evil</option>
          </select>

          <button onClick={newGame} className={`px-4 py-2 rounded-lg ${currentTheme.button} flex items-center gap-2 font-semibold`}>
            <RefreshCw size={18} />
            New Game
          </button>

          <button 
            onClick={() => setIsPaused(!isPaused)} 
            className={`px-4 py-2 rounded-lg ${currentTheme.button} flex items-center gap-2 font-semibold`}
          >
            {isPaused ? <Play size={18} /> : <Pause size={18} />}
            {isPaused ? 'Resume' : 'Pause'}
          </button>

          <button onClick={handleUndo} disabled={history.length === 0} className={`px-4 py-2 rounded-lg ${currentTheme.button} flex items-center gap-2 font-semibold disabled:opacity-50`}>
            <RotateCcw size={18} />
            Undo
          </button>

          <button onClick={handlePrint} className={`px-4 py-2 rounded-lg ${currentTheme.button} flex items-center gap-2 font-semibold`}>
            <Printer size={18} />
            Print
          </button>

          <button onClick={() => setShowThemes(!showThemes)} className={`px-4 py-2 rounded-lg ${currentTheme.button} flex items-center gap-2 font-semibold`}>
            <Palette size={18} />
            Theme
          </button>

          <button onClick={() => setShowSettings(!showSettings)} className={`px-4 py-2 rounded-lg ${currentTheme.button} flex items-center gap-2 font-semibold`}>
            <Settings size={18} />
          </button>
        </div>

        {/* Theme Selector */}
        {showThemes && (
          <div className={`mb-6 p-4 ${currentTheme.board} rounded-xl backdrop-blur-sm animate-[slideDown_0.3s_ease-out]`}>
            <h3 className={`${currentTheme.text} font-bold mb-3 text-lg`}>Choose Your Theme</h3>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
              {Object.entries(themes).map(([key, t]) => (
                <button
                  key={key}
                  onClick={() => { setTheme(key); setShowThemes(false); }}
                  className={`px-4 py-3 rounded-lg bg-gradient-to-r ${t.accent} text-white font-semibold hover:scale-105 transition-transform ${theme === key ? 'ring-4 ring-white' : ''}`}
                >
                  {t.name}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Settings */}
        {showSettings && (
          <div className={`mb-6 p-4 ${currentTheme.board} rounded-xl backdrop-blur-sm animate-[slideDown_0.3s_ease-out]`}>
            <h3 className={`${currentTheme.text} font-bold mb-3 text-lg`}>Settings</h3>
            <label className={`flex items-center gap-2 ${currentTheme.text}`}>
              <input
                type="checkbox"
                checked={checkErrors}
                onChange={(e) => setCheckErrors(e.target.checked)}
                className="w-5 h-5"
              />
              <span>Highlight Errors</span>
            </label>
          </div>
        )}

        {/* Stats Bar */}
        <div className={`flex flex-wrap gap-4 justify-center mb-6 p-4 ${currentTheme.board} rounded-xl backdrop-blur-sm`}>
          <div className={`${currentTheme.text} font-bold text-lg flex items-center gap-2`}>
            ⏱️ {formatTime(timer)}
          </div>
          <div className={`${currentTheme.text} font-bold text-lg flex items-center gap-2`}>
            💡 Hints: {hints}
          </div>
          <div className={`${currentTheme.text} font-bold text-lg flex items-center gap-2`}>
            🎯 {difficulty.toUpperCase()}
          </div>
        </div>

        {/* Win Message */}
        {isWon && (
          <div className={`mb-6 p-6 ${currentTheme.board} rounded-xl backdrop-blur-sm text-center animate-[bounce_0.5s_ease-out]`}>
            <h2 className={`${currentTheme.text} text-3xl font-bold mb-2`}>🎉 Congratulations!</h2>
            <p className={`${currentTheme.text} text-xl`}>Completed in {formatTime(timer)}</p>
          </div>
        )}

        {/* Game Board */}
        <div id="printable-board" className={`${currentTheme.board} p-4 md:p-8 rounded-2xl backdrop-blur-sm shadow-2xl mb-6`}>
          <div className="grid grid-cols-9 gap-0 aspect-square max-w-2xl mx-auto">
            {board.map((row, rowIndex) =>
              row.map((cell, colIndex) => {
                const isFixed = initialBoard[rowIndex][colIndex] !== 0;
                const isSelected = selectedCell && selectedCell[0] === rowIndex && selectedCell[1] === colIndex;
                const highlighted = isHighlighted(rowIndex, colIndex);
                const hasError = errors.has(`${rowIndex}-${colIndex}`);
                const borderRight = colIndex % 3 === 2 && colIndex !== 8 ? 'border-r-4' : '';
                const borderBottom = rowIndex % 3 === 2 && rowIndex !== 8 ? 'border-b-4' : '';

                return (
                  <div
                    key={`${rowIndex}-${colIndex}`}
                    onClick={() => handleCellClick(rowIndex, colIndex)}
                    className={`
                      aspect-square flex items-center justify-center text-xl md:text-2xl font-bold
                      border cursor-pointer transition-all duration-200
                      ${isFixed ? currentTheme.cellFixed : currentTheme.cell}
                      ${isSelected ? currentTheme.cellSelected : ''}
                      ${highlighted && !isSelected ? currentTheme.cellHighlight : ''}
                      ${hasError ? currentTheme.cellError : ''}
                      ${borderRight} ${borderBottom}
                      hover:scale-105
                    `}
                  >
                    {cell !== 0 ? cell : ''}
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Number Pad */}
        {!isPaused && (
          <div className="grid grid-cols-5 gap-3 max-w-xl mx-auto">
            {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((num) => (
              <button
                key={num}
                onClick={() => handleNumberInput(num)}
                className={`aspect-square text-2xl font-bold rounded-xl border-2 transition-all duration-200 hover:scale-110 ${currentTheme.number}`}
              >
                {num}
              </button>
            ))}
            <button
              onClick={() => handleNumberInput(0)}
              className={`aspect-square text-xl font-bold rounded-xl border-2 transition-all duration-200 hover:scale-110 ${currentTheme.number}`}
            >
              Clear
            </button>
            <button
              onClick={handleHint}
              disabled={hints <= 0}
              className={`aspect-square flex items-center justify-center rounded-xl ${currentTheme.button} disabled:opacity-50 hover:scale-110 transition-all`}
            >
              <Lightbulb size={24} />
            </button>
          </div>
        )}

        {/* Pause Overlay */}
        {isPaused && (
          <div className={`text-center p-12 ${currentTheme.board} rounded-xl backdrop-blur-sm`}>
            <h2 className={`${currentTheme.text} text-4xl font-bold mb-4`}>Game Paused</h2>
            <button 
              onClick={() => setIsPaused(false)} 
              className={`px-8 py-4 rounded-xl ${currentTheme.button} text-xl font-bold`}
            >
              Resume Playing
            </button>
          </div>
        )}

        {/* Footer */}
        <div className={`text-center mt-8 ${currentTheme.text} opacity-70`}>
          <p className="text-sm">Built with ❤️ for puzzle lovers</p>
        </div>
      </div>
    </div>
  );
}
