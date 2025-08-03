import React, { useState, useRef, useEffect, useCallback } from 'react';
import { Chess as ChessGame } from 'chess.js';
import { Chessboard } from 'react-chessboard';

const Chess: React.FC = () => {
    // useRef to hold the game instance, persisting across re-renders
    const game = useRef(new ChessGame());
    // useState for FEN string to trigger re-renders on board changes
    const [fen, setFen] = useState(game.current.fen());
    // useState for game status message and whose turn it is
    const [status, setStatus] = useState('Your turn (White)');
    const [isGameOver, setIsGameOver] = useState(false);

    // This function updates the status message and game over state
    const updateStatus = useCallback(() => {
        if (game.current.isCheckmate()) {
            setStatus(`Checkmate! ${game.current.turn() === 'w' ? 'Black' : 'White'} wins.`);
            setIsGameOver(true);
        } else if (game.current.isDraw()) {
            setStatus('Draw!');
            setIsGameOver(true);
        } else {
            const moveColor = game.current.turn() === 'w' ? 'White' : 'Black';
            const turnStatus = moveColor === 'White' ? 'Your turn' : "Computer's turn...";
            setStatus(`${turnStatus} (${moveColor})`);
            if (game.current.isCheck()) {
                setStatus(prev => prev + ' (Check!)');
            }
            setIsGameOver(false);
        }
    }, []);

    // This effect runs whenever the board state (fen) changes
    useEffect(() => {
        updateStatus(); // First, update the status based on the new board state

        // If it's the computer's turn (Black) and the game isn't over
        if (game.current.turn() === 'b' && !game.current.isGameOver()) {
            // Add a delay for a more natural feel
            const computerMoveTimeout = setTimeout(() => {
                const possibleMoves = game.current.moves();
                if (possibleMoves.length > 0) {
                    // Make a random legal move
                    const randomIndex = Math.floor(Math.random() * possibleMoves.length);
                    game.current.move(possibleMoves[randomIndex]);
                    setFen(game.current.fen()); // Update the FEN to trigger a re-render
                }
            }, 500);
            
            return () => clearTimeout(computerMoveTimeout);
        }
    }, [fen, updateStatus]);

    // Handles the player's move (dropping a piece)
    const onDrop = (sourceSquare: string, targetSquare: string): boolean => {
        // Player can only move on their turn (White)
        if (game.current.turn() !== 'w') {
            return false;
        }

        let move = null;
        try {
            move = game.current.move({
                from: sourceSquare,
                to: targetSquare,
                promotion: 'q' // auto-promote to queen for simplicity
            });
        } catch (e) {
            // illegal move
            return false;
        }

        // If the move is invalid, chess.js returns null
        if (move === null) return false;

        // Update the FEN, which will trigger the useEffect for status update and AI's turn
        setFen(game.current.fen());
        return true;
    };

    // Resets the game to the initial state
    const resetGame = () => {
        game.current.reset();
        setFen(game.current.fen());
        setIsGameOver(false);
        // The useEffect will handle setting the initial status
    };

    // Cast Chessboard to `any` to bypass potential type definition issues
    const AnyChessboard = Chessboard as any;

    return (
        <div className="w-full h-full bg-gray-800 flex flex-col items-center justify-center p-4">
            <h1 className="text-2xl font-bold text-white mb-2">Chess vs AI</h1>
            <p className="text-white mb-4 h-6">{status}</p>
            <div className="w-full max-w-[60vh] aspect-square">
                 <AnyChessboard
                    position={fen}
                    onPieceDrop={onDrop}
                    boardOrientation="white" // Player is always white
                    // Disable dragging pieces if it's not the player's turn or game is over
                    arePiecesDraggable={game.current.turn() === 'w' && !isGameOver}
                 />
            </div>
            <button
                onClick={resetGame}
                className="mt-4 px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-500 font-semibold"
            >
                New Game
            </button>
        </div>
    );
};

export default Chess;