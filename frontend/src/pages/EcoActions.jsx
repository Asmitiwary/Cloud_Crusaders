import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';

export default function EcoActions() {
    const navigate = useNavigate();
    const [activeTab, setActiveTab] = useState('products');

    const products = [
        {
            id: 1,
            name: 'Bamboo Toothbrush',
            category: 'Personal Care',
            description: '100% biodegradable handle, naturally antimicrobial.',
            price: '₹150',
            image: '🎋'
        },
        {
            id: 2,
            name: 'Reusable Silicone Bags',
            category: 'Kitchen',
            description: 'Leak-proof, freezer safe, and replaces single-use plastic.',
            price: '₹499',
            image: '🥡'
        },
        {
            id: 3,
            name: 'Stainless Steel Water Bottle',
            category: 'Lifestyle',
            description: 'Keep drinks cold for 24h, hot for 12h. Plastic-free.',
            price: '₹899',
            image: '💧'
        },
        {
            id: 4,
            name: 'Beeswax Food Wraps',
            category: 'Kitchen',
            description: 'Natural alternative to plastic wrap. Washable and reusable.',
            price: '₹350',
            image: '🐝'
        },
        {
            id: 5,
            name: 'Biodegradable Phone Case',
            category: 'Accessories',
            description: 'Compostable phone case made from wheat straw.',
            price: '₹599',
            image: '📱'
        },
        {
            id: 6,
            name: 'Jute Tote Bag',
            category: 'Shopping',
            description: 'Sturdy, eco-friendly bag for all your shopping needs.',
            price: '₹199',
            image: '🛍️'
        }
    ];

    const stores = [
        {
            id: 1,
            name: 'The Green Collective',
            type: 'Online & Retail',
            location: 'Mumbai, Maharashtra',
            description: 'Curated marketplace for sustainable Indian brands.',
            rating: 4.8
        },
        {
            id: 2,
            name: 'Bare Necessities',
            type: 'Online',
            location: 'Bangalore, Karnataka',
            description: 'Zero-waste personal care and home products.',
            rating: 4.9
        },
        {
            id: 3,
            name: 'EcoTrunk',
            type: 'Online',
            location: 'Pan-India Shipping',
            description: 'Vegan and sustainable lifestyle products.',
            rating: 4.7
        },
        {
            id: 4,
            name: 'Adrish - Zero Waste',
            type: 'Retail Chain',
            location: 'Pune, Mumbai, Delhi',
            description: 'Bulk grocery store with no plastic packaging.',
            rating: 4.9
        }
    ];

    return (
        <div style={{
            minHeight: '100vh',
            background: 'var(--bg-primary)',
            backgroundImage: `
                radial-gradient(circle at 100% 0%, rgba(16, 185, 129, 0.08) 0%, transparent 25%),
                radial-gradient(circle at 0% 100%, rgba(139, 92, 246, 0.08) 0%, transparent 25%)
            `,
            fontFamily: "'Inter', sans-serif",
            paddingBottom: '4rem'
        }}>
            {/* Header */}
            <div style={{
                background: 'rgba(30, 41, 59, 0.8)',
                backdropFilter: 'blur(10px)',
                borderBottom: '1px solid rgba(255, 255, 255, 0.05)',
                position: 'sticky',
                top: 0,
                zIndex: 100
            }}>
                <div className="container" style={{ padding: '1rem 2rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                        <button
                            onClick={() => navigate('/')}
                            className="btn btn-ghost"
                            style={{ padding: '0.5rem', borderRadius: '50%' }}
                        >
                            ←
                        </button>
                        <h2 style={{
                            margin: 0,
                            background: 'linear-gradient(135deg, #10b981 0%, #34d399 100%)',
                            WebkitBackgroundClip: 'text',
                            WebkitTextFillColor: 'transparent',
                            fontSize: '1.5rem'
                        }}>
                            Sustainability Hub
                        </h2>
                    </div>
                    <div style={{ display: 'flex', gap: '1rem' }}>
                        <button
                            onClick={() => setActiveTab('products')}
                            className="btn"
                            style={{
                                background: activeTab === 'products' ? 'rgba(16, 185, 129, 0.1)' : 'transparent',
                                color: activeTab === 'products' ? '#10b981' : '#94a3b8',
                                border: activeTab === 'products' ? '1px solid rgba(16, 185, 129, 0.2)' : 'none'
                            }}
                        >
                            Greener Products
                        </button>
                        <button
                            onClick={() => setActiveTab('stores')}
                            className="btn"
                            style={{
                                background: activeTab === 'stores' ? 'rgba(16, 185, 129, 0.1)' : 'transparent',
                                color: activeTab === 'stores' ? '#10b981' : '#94a3b8',
                                border: activeTab === 'stores' ? '1px solid rgba(16, 185, 129, 0.2)' : 'none'
                            }}
                        >
                            Sustainable Stores
                        </button>
                    </div>
                </div>
            </div>

            <div className="container" style={{ padding: '2rem' }}>
                {activeTab === 'products' ? (
                    <div>
                        <div style={{ textAlign: 'center', marginBottom: '3rem' }}>
                            <h1 style={{ fontSize: '2.5rem', marginBottom: '1rem', color: '#f1f5f9' }}>
                                Eco-Friendly Essentials
                            </h1>
                            <p style={{ color: '#94a3b8', fontSize: '1.1rem' }}>
                                Switch to these sustainable alternatives to reduce your carbon footprint.
                            </p>
                        </div>

                        <div style={{
                            display: 'grid',
                            gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))',
                            gap: '2rem'
                        }}>
                            {products.map(product => (
                                <div key={product.id} style={{
                                    background: 'rgba(30, 41, 59, 0.6)',
                                    backdropFilter: 'blur(10px)',
                                    border: '1px solid rgba(255, 255, 255, 0.05)',
                                    borderRadius: '1.5rem',
                                    padding: '2rem',
                                    transition: 'transform 0.2s',
                                    cursor: 'pointer'
                                }}
                                    onMouseEnter={(e) => e.currentTarget.style.transform = 'translateY(-5px)'}
                                    onMouseLeave={(e) => e.currentTarget.style.transform = 'translateY(0)'}
                                >
                                    <div style={{
                                        fontSize: '4rem',
                                        textAlign: 'center',
                                        marginBottom: '1.5rem',
                                        background: 'rgba(255, 255, 255, 0.05)',
                                        padding: '2rem',
                                        borderRadius: '1rem'
                                    }}>
                                        {product.image}
                                    </div>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', marginBottom: '0.5rem' }}>
                                        <h3 style={{ margin: 0, color: '#f1f5f9', fontSize: '1.25rem' }}>{product.name}</h3>
                                        <span style={{
                                            background: 'rgba(16, 185, 129, 0.1)',
                                            color: '#10b981',
                                            padding: '0.25rem 0.75rem',
                                            borderRadius: '1rem',
                                            fontSize: '0.85rem',
                                            fontWeight: '600'
                                        }}>
                                            {product.price}
                                        </span>
                                    </div>
                                    <div style={{ color: '#64748b', fontSize: '0.9rem', marginBottom: '1rem' }}>
                                        {product.category}
                                    </div>
                                    <p style={{ color: '#94a3b8', lineHeight: '1.6' }}>
                                        {product.description}
                                    </p>
                                    <button className="btn" style={{
                                        width: '100%',
                                        marginTop: '1.5rem',
                                        background: 'transparent',
                                        border: '1px solid rgba(16, 185, 129, 0.5)',
                                        color: '#10b981'
                                    }}>
                                        Find Stores
                                    </button>
                                </div>
                            ))}
                        </div>
                    </div>
                ) : (
                    <div>
                        <div style={{ textAlign: 'center', marginBottom: '3rem' }}>
                            <h1 style={{ fontSize: '2.5rem', marginBottom: '1rem', color: '#f1f5f9' }}>
                                Where to Buy
                            </h1>
                            <p style={{ color: '#94a3b8', fontSize: '1.1rem' }}>
                                Verified sustainable stores and marketplaces.
                            </p>
                        </div>

                        <div style={{ display: 'grid', gap: '1.5rem' }}>
                            {stores.map(store => (
                                <div key={store.id} style={{
                                    background: 'rgba(30, 41, 59, 0.6)',
                                    backdropFilter: 'blur(10px)',
                                    border: '1px solid rgba(255, 255, 255, 0.05)',
                                    borderRadius: '1.5rem',
                                    padding: '2rem',
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: '2rem',
                                    flexWrap: 'wrap'
                                }}>
                                    <div style={{
                                        width: '80px',
                                        height: '80px',
                                        borderRadius: '1rem',
                                        background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        fontSize: '2rem',
                                        color: 'white',
                                        fontWeight: 'bold'
                                    }}>
                                        {store.name.charAt(0)}
                                    </div>
                                    <div style={{ flex: 1 }}>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '0.5rem' }}>
                                            <h3 style={{ margin: 0, color: '#f1f5f9', fontSize: '1.5rem' }}>{store.name}</h3>
                                            <span style={{
                                                background: 'rgba(245, 158, 11, 0.1)',
                                                color: '#f59e0b',
                                                padding: '0.25rem 0.75rem',
                                                borderRadius: '1rem',
                                                fontSize: '0.85rem',
                                                fontWeight: '600'
                                            }}>
                                                ★ {store.rating}
                                            </span>
                                        </div>
                                        <p style={{ color: '#94a3b8', marginBottom: '0.5rem' }}>{store.description}</p>
                                        <div style={{ display: 'flex', gap: '1rem', fontSize: '0.9rem', color: '#64748b' }}>
                                            <span>📍 {store.location}</span>
                                            <span>🏪 {store.type}</span>
                                        </div>
                                    </div>
                                    <button className="btn" style={{
                                        background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
                                        color: 'white',
                                        border: 'none',
                                        padding: '0.75rem 2rem',
                                        borderRadius: '0.75rem',
                                        cursor: 'pointer'
                                    }}>
                                        Visit Store
                                    </button>
                                </div>
                            ))}
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}
