import React, { useState } from 'react';
import type { SettingsState } from '../types';

interface TicTacToeProps {
    settings: SettingsState;
}

const calculateWinner = (squares: (string | null)[]) => {
  const lines = [
    [0, 1, 2], [3, 4, 5], [6, 7, 8], // rows
    [0, 3, 6], [1, 4, 7], [2, 5, 8], // columns
    [0, 4, 8], [2, 4, 6]             // diagonals
  ];
  for (let i = 0; i < lines.length; i++) {
    const [a, b, c] = lines[i];
    if (squares[a] && squares[a] === squares[b] && squares[a] === squares[c]) {
      return squares[a];
    }
  }
  return null;
};

const TicTacToe: React.FC<TicTacToeProps> = ({ settings }) => {
    const [board, setBoard] = useState(Array(9).fill(null));
    const [isXNext, setIsXNext] = useState(true);
    const winner = calculateWinner(board);
    const isDraw = !winner && board.every(Boolean);

    const handleClick = (i: number) => {
        if (winner || board[i]) return;
        const newBoard = [...board];
        newBoard[i] = isXNext ? 'X' : 'O';
        setBoard(newBoard);
        setIsXNext(!isXNext);
    };

    const resetGame = () => {
        setBoard(Array(9).fill(null));
        setIsXNext(true);
    };
    
    const isClassic = settings.theme === 'classic';
    const textClass = isClassic ? 'text-black' : 'text-white';
    
    const classicButton = 'bg-[#C0C0C0] border-2 border-t-white border-l-white border-b-gray-800 border-r-gray-800 active:border-t-gray-800 active:border-l-gray-800 active:border-b-white active:border-r-white text-black font-semibold';

    const renderSquare = (i: number) => (
        <button 
            className={`w-24 h-24 text-5xl font-bold flex items-center justify-center ${isClassic ? `${classicButton} text-black` : 'bg-gray-700 text-white rounded'}`}
            onClick={() => handleClick(i)}
        >
            {board[i]}
        </button>
    );
    
    let status;
    if (winner) {
        status = `Winner: ${winner}`;
    } else if (isDraw) {
        status = 'It\'s a Draw!';
    } else {
        status = `Next player: ${isXNext ? 'X' : 'O'}`;
    }

    return (
        <div className={`w-full h-full flex flex-col items-center justify-center p-4 ${isClassic ? 'bg-[#C0C0C0]' : 'bg-gray-800'}`}>
            <h1 className={`text-3xl font-bold mb-4 ${textClass}`}>Tic-Tac-Toe</h1>
            <div className={`text-xl mb-6 ${textClass}`}>{status}</div>
            <div className="grid grid-cols-3 gap-2">
                {Array.from({ length: 9 }, (_, i) => renderSquare(i))}
            </div>
            <button 
                onClick={resetGame}
                className={`mt-8 px-6 py-2 font-semibold ${isClassic ? classicButton : 'bg-blue-600 text-white rounded-lg hover:bg-blue-500'}`}
            >
                New Game
            </button>
        </div>
    );
};

export default TicTacToe;