import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';

const GameHub = () => {
    const [games, setGames] = useState([]);
    const [loading, setLoading] = useState(true);
    const navigate = useNavigate();

    useEffect(() => {
        const fetchGames = async () => {
            try {
                const token = localStorage.getItem('token');
                const res = await axios.get(`${process.env.REACT_APP_API_URL}/games`, {
                    headers: { Authorization: `Bearer ${token}` }
                });
                if (res.data.success) {
                    setGames(res.data.data);
                }
            } catch (err) {
                console.error("Error fetching games:", err);
            } finally {
                setLoading(false);
            }
        };

        fetchGames();
    }, []);

    const handleGameClick = (slug) => {
        if (slug === 'pantry-panic') {
            navigate(`/games/${slug}`);
        } else {
            alert('Coming Soon! This game is currently under development.');
        }
    };

    if (loading) return <div className="p-8 text-center">Loading Arcade...</div>;

    return (
        <div className="min-h-screen bg-gray-50 p-6">
            <div className="max-w-6xl mx-auto">
                <header className="mb-8">
                    <h1 className="text-4xl font-bold text-gray-800 mb-2">AaharV Arcade</h1>
                    <p className="text-gray-600">Play, Learn, and Earn Rewards!</p>
                </header>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {games.map((game) => (
                        <div
                            key={game._id}
                            className="bg-white rounded-xl shadow-lg overflow-hidden hover:shadow-xl transition-shadow cursor-pointer border border-gray-100 relative"
                            onClick={() => handleGameClick(game.slug)}
                        >
                            <div className={`h-48 flex items-center justify-center ${game.slug === 'pantry-panic' ? 'bg-orange-100' : 'bg-gray-100'}`}>
                                <span className="text-6xl">{game.thumbnail || '🎮'}</span>
                            </div>

                            {/* Coming Soon Overlay for non-playable games */}
                            {game.slug !== 'pantry-panic' && (
                                <div className="absolute top-2 right-2 bg-gray-800 text-white text-xs px-2 py-1 rounded-full opacity-75">
                                    Coming Soon
                                </div>
                            )}

                            <div className="p-6">
                                <h3 className="text-xl font-bold mb-2">{game.title}</h3>
                                <p className="text-gray-600 text-sm mb-4">{game.description}</p>
                                <div className="flex justify-between items-center">
                                    <span className={`text-xs px-2 py-1 rounded-full ${game.config.difficulty === 'easy' ? 'bg-green-100 text-green-800' :
                                            game.config.difficulty === 'medium' ? 'bg-yellow-100 text-yellow-800' :
                                                'bg-red-100 text-red-800'
                                        }`}>
                                        {game.config.difficulty}
                                    </span>
                                    <span className="text-sm text-gray-500">
                                        {game.config.duration} sec
                                    </span>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
};

export default GameHub;
