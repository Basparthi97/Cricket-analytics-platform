import React, { useState, useEffect } from 'react';
import axios from 'axios';

const API_URL = 'http://localhost:8000';

const DataViewer = ({ matchId = 1 }) => {
    const [stats, setStats] = useState(null);
    const [balls, setBalls] = useState([]);
    const [recordings, setRecordings] = useState([]);
    const [loading, setLoading] = useState(false);
    const [isOpen, setIsOpen] = useState(false);
    const [activeTab, setActiveTab] = useState('balls'); // 'balls' or 'videos'
    const [playingVideo, setPlayingVideo] = useState(null);

    const fetchData = async () => {
        setLoading(true);
        try {
            // Fetch stats
            const statsRes = await axios.get(`${API_URL}/stats`);
            setStats(statsRes.data);

            if (activeTab === 'balls') {
                // Fetch balls for current match
                const ballsRes = await axios.get(`${API_URL}/matches/${matchId}/balls`);
                setBalls(ballsRes.data.balls || []);
            } else {
                // Fetch recordings
                const recRes = await axios.get(`${API_URL}/video/sessions/${matchId}`);
                setRecordings(recRes.data || []);
            }
        } catch (error) {
            console.error('Error fetching data:', error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (isOpen) {
            fetchData();
        }
    }, [isOpen, matchId, activeTab]);

    return (
        <div style={{
            position: 'fixed',
            bottom: 0,
            left: 0,
            right: 0,
            background: 'var(--bg-panel)',
            borderTop: '2px solid var(--border)',
            zIndex: 1000,
            transition: 'transform 0.3s ease',
            height: isOpen ? '400px' : '40px',
            transform: 'translateY(0)'
        }}>
            {/* Toggle Button / Header */}
            <div
                style={{
                    height: '40px',
                    padding: '0 1rem',
                    background: 'var(--bg-panel)',
                    borderBottom: isOpen ? '1px solid var(--border)' : 'none',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    cursor: 'pointer'
                }}
                onClick={() => setIsOpen(!isOpen)}
            >
                <div style={{ display: 'flex', gap: '1.5rem', alignItems: 'center' }}>
                    <span style={{ fontWeight: '700', fontSize: '0.9rem' }}>📊 ANALYTICS DATA</span>
                    {isOpen && (
                        <div style={{ display: 'flex', gap: '0.5rem' }}>
                            <button
                                onClick={(e) => { e.stopPropagation(); setActiveTab('balls'); }}
                                style={{
                                    padding: '0.2rem 0.8rem',
                                    borderRadius: '4px',
                                    border: 'none',
                                    background: activeTab === 'balls' ? 'var(--color-brand)' : 'transparent',
                                    color: activeTab === 'balls' ? 'black' : 'var(--text-secondary)',
                                    fontSize: '0.75rem',
                                    fontWeight: 'bold',
                                    cursor: 'pointer'
                                }}
                            >
                                Ball-by-Ball
                            </button>
                            <button
                                onClick={(e) => { e.stopPropagation(); setActiveTab('videos'); }}
                                style={{
                                    padding: '0.2rem 0.8rem',
                                    borderRadius: '4px',
                                    border: 'none',
                                    background: activeTab === 'videos' ? 'var(--color-brand)' : 'transparent',
                                    color: activeTab === 'videos' ? 'black' : 'var(--text-secondary)',
                                    fontSize: '0.75rem',
                                    fontWeight: 'bold',
                                    cursor: 'pointer'
                                }}
                            >
                                Recordings
                            </button>
                        </div>
                    )}
                </div>
                <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                    {stats && `${stats.total_balls} balls stored • ${stats.total_matches} matches`}
                    <span style={{ marginLeft: '1rem' }}>{isOpen ? '▼' : '▲'}</span>
                </div>
            </div>

            {/* Content Area */}
            {isOpen && (
                <div style={{
                    padding: '1rem',
                    height: 'calc(400px - 40px)',
                    overflowY: 'auto',
                    background: 'var(--bg-app)'
                }}>
                    {/* Toolbar */}
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1rem', alignItems: 'center' }}>
                        <h3 style={{ margin: 0, fontSize: '1rem' }}>
                            {activeTab === 'balls' ? 'Match Ball Events' : 'Recorded Sessions'}
                        </h3>
                        <button
                            onClick={fetchData}
                            disabled={loading}
                            style={{
                                padding: '0.4rem 0.8rem',
                                background: 'var(--bg-input)',
                                color: 'var(--text-primary)',
                                border: '1px solid var(--border)',
                                borderRadius: '4px',
                                cursor: 'pointer',
                                fontSize: '0.8rem'
                            }}
                        >
                            {loading ? '...' : 'Refresh'}
                        </button>
                    </div>

                    {/* Table View */}
                    {activeTab === 'balls' ? (
                        balls.length > 0 ? (
                            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.85rem' }}>
                                <thead style={{ position: 'sticky', top: 0, background: 'var(--bg-input)', zIndex: 1 }}>
                                    <tr>
                                        <th style={{ padding: '0.5rem', textAlign: 'left' }}>O.B</th>
                                        <th style={{ padding: '0.5rem', textAlign: 'left' }}>Runs</th>
                                        <th style={{ padding: '0.5rem', textAlign: 'left' }}>Wkt</th>
                                        <th style={{ padding: '0.5rem', textAlign: 'left' }}>Extras</th>
                                        <th style={{ padding: '0.5rem', textAlign: 'left' }}>Striker</th>
                                        <th style={{ padding: '0.5rem', textAlign: 'left' }}>Bowler</th>
                                        <th style={{ padding: '0.5rem', textAlign: 'left' }}>Shot</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {balls.map((ball, idx) => (
                                        <tr key={ball.id} style={{ borderBottom: '1px solid var(--border)', background: idx % 2 === 0 ? 'transparent' : 'var(--bg-panel)' }}>
                                            <td style={{ padding: '0.5rem' }}>{ball.over}.{ball.ball}</td>
                                            <td style={{ padding: '0.5rem', fontWeight: ball.runs >= 4 ? 'bold' : 'normal', color: ball.runs >= 4 ? 'var(--color-brand)' : 'inherit' }}>{ball.runs}</td>
                                            <td style={{ padding: '0.5rem' }}>{ball.is_wicket ? <span style={{ color: 'var(--color-wicket)' }}>W</span> : '-'}</td>
                                            <td style={{ padding: '0.5rem' }}>{ball.extras_type || '-'}</td>
                                            <td style={{ padding: '0.5rem' }}>{ball.striker}</td>
                                            <td style={{ padding: '0.5rem' }}>{ball.bowler}</td>
                                            <td style={{ padding: '0.5rem', fontSize: '0.75rem' }}>{ball.shot_type || '-'}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        ) : (
                            <div style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-secondary)' }}>No data found.</div>
                        )
                    ) : (
                        recordings.length > 0 ? (
                            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(250px, 1fr))', gap: '1rem' }}>
                                {recordings.map((rec) => (
                                    <div key={rec.id} style={{
                                        background: 'var(--bg-panel)',
                                        borderRadius: '8px',
                                        padding: '1rem',
                                        border: '1px solid var(--border)',
                                        display: 'flex',
                                        flexDirection: 'column',
                                        gap: '0.5rem'
                                    }}>
                                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                                            <span style={{ fontWeight: '700', fontSize: '0.9rem' }}>Session #{rec.id}</span>
                                            <span style={{ fontSize: '0.7rem', color: 'var(--text-secondary)' }}>
                                                {new Date(rec.start_time).toLocaleTimeString()}
                                            </span>
                                        </div>
                                        <div style={{ fontSize: '0.8rem' }}>
                                            Duration: <span style={{ color: 'var(--color-brand)' }}>{rec.duration_seconds}s</span>
                                        </div>
                                        <button
                                            onClick={() => setPlayingVideo(`${API_URL}${rec.video_file_path}`)}
                                            style={{
                                                marginTop: '0.5rem',
                                                padding: '0.5rem',
                                                background: 'var(--color-brand)',
                                                color: 'black',
                                                border: 'none',
                                                borderRadius: '4px',
                                                fontWeight: 'bold',
                                                cursor: 'pointer'
                                            }}
                                        >
                                            ▶ Play Recording
                                        </button>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <div style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-secondary)' }}>No recordings found.</div>
                        )
                    )}
                </div>
            )}

            {/* Video Player Modal */}
            {playingVideo && (
                <div style={{
                    position: 'fixed',
                    top: 0, left: 0, right: 0, bottom: 0,
                    background: 'rgba(0,0,0,0.9)',
                    zIndex: 2000,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    padding: '2rem'
                }}>
                    <div style={{ width: '100%', maxWidth: '900px', position: 'relative' }}>
                        <button
                            onClick={() => setPlayingVideo(null)}
                            style={{
                                position: 'absolute',
                                top: '-40px',
                                right: 0,
                                background: 'transparent',
                                border: 'none',
                                color: 'white',
                                fontSize: '2rem',
                                cursor: 'pointer'
                            }}
                        >
                            ×
                        </button>
                        <video
                            src={playingVideo}
                            controls
                            autoPlay
                            style={{ width: '100%', borderRadius: '8px', boxShadow: '0 0 20px rgba(0,255,255,0.2)' }}
                        />
                    </div>
                </div>
            )}
        </div>
    );
};

export default DataViewer;
