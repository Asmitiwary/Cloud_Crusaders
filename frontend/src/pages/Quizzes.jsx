import React, { useState, useEffect } from 'react';
import axios from 'axios';

const GAMIFICATION_URL = import.meta.env.VITE_GAMIFICATION_URL || 'http://localhost:8000/api';

export default function Quizzes() {
    const [quizzes, setQuizzes] = useState([]);
    const [selectedQuiz, setSelectedQuiz] = useState(null);
    const [currentQuestion, setCurrentQuestion] = useState(0);
    const [answers, setAnswers] = useState({});
    const [result, setResult] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        fetchQuizzes();
    }, []);

    const fetchQuizzes = async () => {
        try {
            const token = localStorage.getItem('token');
            const response = await axios.get(`${GAMIFICATION_URL}/quizzes/`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            setQuizzes(response.data.quizzes || []);
        } catch (err) {
            setError('Failed to load quizzes');
        } finally {
            setLoading(false);
        }
    };

    const startQuiz = async (quizId) => {
        try {
            const token = localStorage.getItem('token');
            if (!token) {
                setError('User not authenticated');
                return;
            }
            const response = await axios.get(`${GAMIFICATION_URL}/quizzes/${quizId}/`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            console.log('Quiz data fetched:', response.data);
            setSelectedQuiz(response.data);
            setCurrentQuestion(0);
            setAnswers({});
            setResult(null);
        } catch (err) {
            console.error('Error loading quiz:', err);
            setError('Failed to load quiz');
        }
    };

    const handleAnswer = (questionIndex, optionIndex) => {
        setAnswers(prev => ({ ...prev, [questionIndex]: optionIndex }));
    };

    const submitQuiz = async () => {
        try {
            const token = localStorage.getItem('token');
            const formattedAnswers = selectedQuiz.questions.map((q, idx) => ({
                question_index: idx,
                selected_option_index: answers[idx] !== undefined ? answers[idx] : -1
            }));

            const response = await axios.post(
                `${GAMIFICATION_URL}/quizzes/${selectedQuiz._id}/attempt`,
                { answers: formattedAnswers },
                { headers: { Authorization: `Bearer ${token}` } }
            );

            setResult(response.data);
            setSelectedQuiz(null);
        } catch (err) {
            console.error('Submit Quiz Error:', err);
            if (err.response) {
                console.error('Response Data:', err.response.data);
                console.error('Response Status:', err.response.status);
                alert(`Error: ${err.response.data.detail || 'Failed to submit quiz'}`);
            } else {
                alert('Network Error: Failed to reach gamification service');
            }
            setError('Failed to submit quiz');
        }
    };

    if (loading) {
        return (
            <div className="container p-xl flex items-center justify-center" style={{ minHeight: '80vh' }}>
                <div className="spinner"></div>
            </div>
        );
    }

    // Quiz Taking View
    if (selectedQuiz) {
        const question = selectedQuiz.questions[currentQuestion];
        const progress = ((currentQuestion + 1) / selectedQuiz.questions.length) * 100;

        return (
            <div className="container p-xl">
                <div className="card" style={{ maxWidth: '800px', margin: '0 auto', padding: '2rem' }}>
                    <div className="mb-lg">
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                            <h2>{selectedQuiz.title}</h2>
                            <button onClick={() => setSelectedQuiz(null)} className="btn btn-outline">Exit</button>
                        </div>
                        <div style={{ background: 'rgba(255,255,255,0.1)', borderRadius: '1rem', height: '8px', overflow: 'hidden' }}>
                            <div style={{ background: 'linear-gradient(90deg, #10b981, #8b5cf6)', height: '100%', width: `${progress}%`, transition: 'width 0.3s' }}></div>
                        </div>
                        <div className="text-secondary mt-xs">Question {currentQuestion + 1} of {selectedQuiz.questions.length}</div>
                    </div>

                    <div className="mb-lg">
                        <h3 className="mb-md">{question.question}</h3>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                            {question.options.map((option, idx) => (
                                <label
                                    key={idx}
                                    className="quiz-option"
                                    style={{
                                        background: answers[currentQuestion] === idx ? 'rgba(16, 185, 129, 0.2)' : 'rgba(255,255,255,0.05)',
                                        border: answers[currentQuestion] === idx ? '2px solid #10b981' : '2px solid rgba(255,255,255,0.1)'
                                    }}
                                >
                                    <input
                                        type="radio"
                                        name={`question-${currentQuestion}`}
                                        checked={answers[currentQuestion] === idx}
                                        onChange={() => handleAnswer(currentQuestion, idx)}
                                        style={{ display: 'none' }}
                                    />
                                    <span>{option.text}</span>
                                </label>
                            ))}
                        </div>
                    </div>

                    <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                        <button
                            onClick={() => setCurrentQuestion(prev => Math.max(0, prev - 1))}
                            disabled={currentQuestion === 0}
                            className="btn btn-outline"
                        >
                            Previous
                        </button>
                        {currentQuestion === selectedQuiz.questions.length - 1 ? (
                            <button
                                onClick={submitQuiz}
                                disabled={Object.keys(answers).length !== selectedQuiz.questions.length}
                                className="btn btn-primary"
                            >
                                Submit Quiz
                            </button>
                        ) : (
                            <button
                                onClick={() => setCurrentQuestion(prev => prev + 1)}
                                className="btn btn-primary"
                            >
                                Next
                            </button>
                        )}
                    </div>
                </div>
            </div>
        );
    }

    // Result View
    if (result) {
        const percentage = (result.score / result.total_questions) * 100;
        return (
            <div className="container p-xl">
                <div className="card" style={{ maxWidth: '600px', margin: '0 auto', padding: '2rem', textAlign: 'center' }}>
                    <div style={{ fontSize: '4rem', marginBottom: '1rem' }}>
                        {percentage >= 80 ? '🎉' : percentage >= 60 ? '👍' : '💪'}
                    </div>
                    <h2 className="mb-md">Quiz Complete!</h2>
                    <div style={{ fontSize: '3rem', fontWeight: 'bold', background: 'linear-gradient(90deg, #10b981, #8b5cf6)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', marginBottom: '1rem' }}>
                        {result.score}/{result.total_questions}
                    </div>
                    <div className="text-secondary mb-lg">Score: {percentage.toFixed(0)}%</div>

                    <div className="card" style={{ background: 'rgba(16, 185, 129, 0.1)', padding: '1.5rem', marginBottom: '1.5rem' }}>
                        <div style={{ fontSize: '2rem', color: '#10b981', marginBottom: '0.5rem' }}>+{result.xp_earned} XP</div>
                        <div className="text-secondary">Experience Points Earned!</div>
                    </div>

                    {result.badges_unlocked && result.badges_unlocked.length > 0 && (
                        <div className="card" style={{ background: 'rgba(139, 92, 246, 0.1)', padding: '1.5rem', marginBottom: '1.5rem' }}>
                            <div style={{ fontSize: '1.5rem', marginBottom: '0.5rem' }}>🏆 New Badge Unlocked!</div>
                            {result.badges_unlocked.map((badge, idx) => (
                                <div key={idx} style={{ color: '#8b5cf6', fontWeight: '600' }}>{badge}</div>
                            ))}
                        </div>
                    )}

                    <button onClick={() => { setResult(null); fetchQuizzes(); }} className="btn btn-primary">
                        Take Another Quiz
                    </button>
                </div>
            </div>
        );
    }

    // Quiz List View
    return (
        <div className="container p-xl">
            <h1 className="gradient-text mb-md">Nutrition Quizzes</h1>
            <p className="text-secondary mb-lg">Test your knowledge and earn XP!</p>

            {error && <div className="alert alert-error mb-md">{error}</div>}

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(350px, 1fr))', gap: '1.5rem' }}>
                {quizzes.map(quiz => (
                    <div key={quiz._id} className="card card-hover" style={{ padding: '1.5rem' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', marginBottom: '1rem' }}>
                            <h3>{quiz.title}</h3>
                            {quiz.is_vegetarian_friendly && (
                                <span className="badge badge-success">🌱 Veg Friendly</span>
                            )}
                        </div>

                        <p className="text-secondary mb-md">{quiz.description}</p>

                        <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1rem', flexWrap: 'wrap' }}>
                            <span className="badge">{quiz.category}</span>
                            <span className="badge">{quiz.questions?.length || 0} Questions</span>
                            <span className="badge" style={{ background: 'rgba(16, 185, 129, 0.2)', color: '#10b981' }}>
                                +{quiz.questions?.length * 5 || 0} XP
                            </span>
                        </div>

                        <button onClick={() => {
                            console.log('Start Quiz clicked for id:', quiz._id);
                            startQuiz(quiz._id);
                        }} className="btn btn-primary" style={{ width: '100%' }}>
                            Start Quiz
                        </button>
                    </div>
                ))}
            </div>

            {quizzes.length === 0 && (
                <div className="text-center p-xl">
                    <h3>No quizzes available</h3>
                    <p className="text-secondary">Check back later for new quizzes!</p>
                </div>
            )}

            <style jsx>{`
                .quiz-option {
                    padding: 1rem 1.5rem;
                    border-radius: 0.75rem;
                    cursor: pointer;
                    transition: all 0.2s;
                    font-size: 1rem;
                }
                .quiz-option:hover {
                    background: rgba(16, 185, 129, 0.1) !important;
                }
                .badge {
                    padding: 0.25rem 0.75rem;
                    border-radius: 1rem;
                    background: rgba(139, 92, 246, 0.1);
                    color: #8b5cf6;
                    font-size: 0.85rem;
                }
                .badge-success {
                    background: rgba(16, 185, 129, 0.2);
                    color: #10b981;
                }
                .card-hover {
                    transition: transform 0.2s, box-shadow 0.2s;
                }
                .card-hover:hover {
                    transform: translateY(-4px);
                    box-shadow: 0 8px 24px rgba(139, 92, 246, 0.2);
                }
                .alert-error {
                    padding: 1rem;
                    background: rgba(239, 68, 68, 0.1);
                    border: 1px solid rgba(239, 68, 68, 0.3);
                    border-radius: 0.5rem;
                    color: #ef4444;
                }
            `}</style>
        </div>
    );
}
