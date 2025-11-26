import React, { useState, useEffect } from 'react';
import GameEngine from './GameEngine';

const ITEMS = [
    { id: 1, name: 'Apple Core', emoji: '🍎', correct: 'compost' },
    { id: 2, name: 'Canned Beans', emoji: '🥫', correct: 'donate' },
    { id: 3, name: 'Pasta', emoji: '🍝', correct: 'keep' },
    { id: 4, name: 'Old Bread', emoji: '🍞', correct: 'compost' },
    { id: 5, name: 'Unused Spice Jar', emoji: '🫙', correct: 'donate' }
];

const PantryPanic = () => {
    const [index, setIndex] = useState(0);
    const [score, setScore] = useState(0);
    const [feedback, setFeedback] = useState(null);

    const currentItem = ITEMS[index % ITEMS.length];

    useEffect(() => {
        let t;
        if (feedback) {
            t = setTimeout(() => setFeedback(null), 600);
        }
        return () => clearTimeout(t);
    }, [feedback]);

    const handleAction = (action) => {
        if (!currentItem) return;

        if (action === currentItem.correct) {
            setScore((s) => s + 10);
            setFeedback('correct');
        } else {
            setScore((s) => Math.max(0, s - 5));
            setFeedback('wrong');
        }

        // Move to next item
        setIndex((i) => i + 1);
    };

    return (
        <GameEngine gameSlug="pantry-panic" score={score} setScore={setScore}>
            <div className="flex flex-col items-center justify-center h-full p-8">
                <div className="relative w-64 h-80">
                    {currentItem && (
                        <div
                            key={currentItem.id}
                            className={`absolute inset-0 bg-white rounded-2xl shadow-xl flex flex-col items-center justify-center border-4 transition-transform duration-300 ${
                                feedback === 'correct' ? 'border-green-500 scale-105' : ''
                            } ${feedback === 'wrong' ? 'border-red-500 rotate-12' : 'border-white'}`}
                        >
                            <span className="text-8xl mb-4">{currentItem.emoji}</span>
                            <h3 className="text-xl font-bold text-gray-800">{currentItem.name}</h3>
                        </div>
                    )}
                </div>

                <div className="mt-12 flex gap-4">
                    <button
                        onClick={() => handleAction('compost')}
                        className="p-4 bg-red-100 rounded-full hover:bg-red-200 transition"
                        title="Compost (Left)"
                    >
                        🗑️
                    </button>
                    <button
                        onClick={() => handleAction('donate')}
                        className="p-4 bg-blue-100 rounded-full hover:bg-blue-200 transition"
                        title="Donate (Up)"
                    >
                        📦
                    </button>
                    <button
                        onClick={() => handleAction('keep')}
                        className="p-4 bg-green-100 rounded-full hover:bg-green-200 transition"
                        title="Keep (Right)"
                    >
                        ✅
                    </button>
                </div>

                <div className="mt-6">
                    <p className="text-sm text-gray-500">Score: <strong className="text-xl text-blue-600">{score}</strong></p>
                </div>
            </div>
        </GameEngine>
    );
};

export default PantryPanic;
