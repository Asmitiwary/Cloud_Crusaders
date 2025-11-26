import React, { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';

const GameEngine = ({
    gameSlug,
    duration = 60,
    onGameEnd,
    children,
    score,
    setScore
}) => {
    const [timeLeft, setTimeLeft] = useState(duration);
    const [isActive, setIsActive] = useState(false);
    const [isGameOver, setIsGameOver] = useState(false);
    const [sessionId, setSessionId] = useState(null);
    const [results, setResults] = useState(null);

    const timerRef = useRef(null);
    const navigate = useNavigate();

    // Start Game Session
    useEffect(() => {
        const startGame = async () => {
            try {
                const token = localStorage.getItem('token');
                const res = await axios.post(
                    `${process.env.REACT_APP_API_URL}/games/session/start`,
                    { gameSlug },
                    { headers: { Authorization: `Bearer ${token}` } }
                );
                if (res.data.success) {
                    setSessionId(res.data.sessionId);
                    setIsActive(true);
                }
            } catch (err) {
                console.error("Failed to start game session", err);
                // Fallback for offline/demo
                setIsActive(true);
            }
        };

        startGame();

        return () => clearInterval(timerRef.current);
    }, [gameSlug]);

    // Timer Logic
    useEffect(() => {
        if (isActive && timeLeft > 0) {
            timerRef.current = setInterval(() => {
                setTimeLeft((prev) => prev - 1);
            }, 1000);
        } else if (timeLeft === 0 && isActive) {
            endGame();
        }

        return () => clearInterval(timerRef.current);
    }, [isActive, timeLeft]);

    const endGame = async () => {
        setIsActive(false);
        setIsGameOver(true);
        clearInterval(timerRef.current);

        try {
            const token = localStorage.getItem('token');
            const res = await axios.post(
                `${process.env.REACT_APP_API_URL}/games/session/end`,
                {
                    sessionId,
                    score,
                    duration: duration - timeLeft,
                    events: [] // Can be passed from child if needed
                },
                { headers: { Authorization: `Bearer ${token}` } }
            );

            if (res.data.success) {
                setResults(res.data.data);
            }
        } catch (err) {
            console.error("Failed to submit game results", err);
        }
    };

    if (isGameOver) {
        return (
            <div className="fixed inset-0 bg-black bg-opacity-80 flex items-center justify-center z-50">
                <div className="bg-white p-8 rounded-2xl max-w-md w-full text-center animate-bounce-in">
                    <h2 className="text-3xl font-bold mb-4 text-gray-800">Game Over!</h2>

                    <div className="mb-6">
                        <p className="text-gray-500 uppercase tracking-wide text-sm">Final Score</p>
                        <p className="text-5xl font-black text-blue-600">{score}</p>
                    </div>

                    {results && (
                        <div className="bg-yellow-50 p-4 rounded-lg mb-6 border border-yellow-200">
                            <p className="text-yellow-800 font-bold">Rewards Earned</p>
                            <div className="flex justify-center items-center gap-2 mt-2">
                                <span className="text-2xl">✨</span>
                                <span className="text-xl font-bold">{results.xpEarned} XP</span>
                            </div>
                        </div>
                    )}

                    <div className="flex gap-4 justify-center">
                        <button
                            onClick={() => navigate('/games')}
                            className="px-6 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 font-semibold"
                        >
                            Exit
                        </button>
                        <button
                            onClick={() => window.location.reload()}
                            className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-semibold"
                        >
                            Play Again
                        </button>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="relative w-full h-screen bg-gray-900 overflow-hidden">
            {/* HUD */}
            <div className="absolute top-0 left-0 right-0 p-4 flex justify-between items-start z-10 pointer-events-none">
                <div className="bg-white bg-opacity-90 px-4 py-2 rounded-lg shadow-lg">
                    <p className="text-xs text-gray-500 uppercase font-bold">Time</p>
                    <p className={`text-2xl font-mono font-bold ${timeLeft < 10 ? 'text-red-500' : 'text-gray-800'}`}>
                        {timeLeft}s
                    </p>
                </div>

                <div className="bg-white bg-opacity-90 px-4 py-2 rounded-lg shadow-lg">
                    <p className="text-xs text-gray-500 uppercase font-bold">Score</p>
                    <p className="text-2xl font-mono font-bold text-blue-600">{score}</p>
                </div>
            </div>

            {/* Game Content */}
            <div className="w-full h-full">
                {children}
            </div>
        </div>
    );
};

export default GameEngine;
