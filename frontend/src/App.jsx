import React, { useState, useEffect } from 'react';
import axios from 'axios';
import Header from './components/Header';
import ScoringControl from './components/ScoringControl';
import AnalyticsPanel from './components/AnalyticsPanel';
import PitchMap from './components/PitchMap';
import WagonWheel from './components/WagonWheel';
import DataViewer from './components/DataViewer';
import VideoControls from './components/VideoControls';
import VideoStream from './components/VideoStream';

// Mock initial state
const INITIAL_BALL_STATE = {
    runs: 0,
    extras: 0,
    extras_type: null,
    is_wicket: false,
    footwork: null,
    shotType: null,
    intent: null,
    line: null,
    length: null,
    pitch_x: null,
    pitch_y: null,
    wagon_angle: null,
    wagon_distance: null
};

// API Base URL - assumes running on 8000
const API_URL = 'http://localhost:8000';

function App() {
    const [matchState, setMatchState] = useState({
        match_id: 1,
        total_runs: 0,
        total_wickets: 0,
        current_over: 0,
        current_ball: 0,
        striker: "Batter 1",
        bowler: "Bowler 1"
    });

    const [currentBall, setCurrentBall] = useState(INITIAL_BALL_STATE);
    const [loading, setLoading] = useState(false);
    const [liveVideoUrl, setLiveVideoUrl] = useState('https://www.youtube.com/embed/-aPONfxjk_4?si=ULExRLn7FLh3mOt7'); // For live cricket stream

    // Fetch match state on load
    useEffect(() => {
        fetchMatchState();
    }, []);

    const fetchMatchState = async () => {
        try {
            // In a real app we'd get the match ID dynamically
            // For demo, we might fail if backend isn't running or match doesn't exist
            // We'll fallback to mock if fail
            const res = await axios.get(`${API_URL}/matches/1/state`);
            setMatchState(res.data);
        } catch (e) {
            console.log("Backend not ready or match 1 not found, using init state");
            // Create match 1 if not exists?
            try {
                await axios.post(`${API_URL}/matches/`, {
                    team_home: "IND", team_away: "AUS", venue: "MCG"
                });
                const res = await axios.get(`${API_URL}/matches/1/state`);
                setMatchState(res.data);
            } catch (err) {
                console.error("Could not init match");
            }
        }
    };

    const handleSubmit = async () => {
        setLoading(true);
        try {
            // Calculate next ball and over
            let nextBall = matchState.current_ball + 1;
            let nextOver = matchState.current_over;

            // If we've completed 6 balls, move to next over
            if (nextBall > 6) {
                nextBall = 1;
                nextOver = matchState.current_over + 1;
            }

            const payload = {
                match_id: matchState.match_id,
                innings: 1, // hardcoded for demo
                over: nextOver,
                ball: nextBall,
                striker: matchState.striker,
                non_striker: matchState.non_striker || "Non-Striker",
                bowler: matchState.bowler,
                ...currentBall,
                timestamp: new Date().toISOString()
            };

            await axios.post(`${API_URL}/ball-events/`, payload);

            // Reset and refresh
            setCurrentBall(INITIAL_BALL_STATE);
            await fetchMatchState();

        } catch (e) {
            alert("Error submitting ball: " + e.message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="app-container">
            <Header matchState={matchState} />

            <div className="main-grid">
                {/* Left: Live Video Feed */}
                <div className="panel video-panel">
                    <div style={{ flex: 1, position: 'relative', minHeight: '400px' }}>
                        <VideoStream />
                    </div>
                    <VideoControls matchId={matchState.match_id} />
                </div>

                {/* Center: Scoring Controls */}
                <div className="panel controls-panel">
                    <ScoringControl
                        data={currentBall}
                        onChange={setCurrentBall}
                        onSubmit={handleSubmit}
                    />
                </div>

                {/* Right: Analytics */}
                <div className="panel analytics-wrapper">
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem', marginBottom: '0.75rem' }}>
                        <PitchMap
                            value={{ x: currentBall.pitch_x, y: currentBall.pitch_y }}
                            onChange={(v) => setCurrentBall({ ...currentBall, pitch_x: v.x, pitch_y: v.y })}
                        />
                        <WagonWheel
                            value={{ dx: 0, dy: 0 }}
                            onChange={() => { }}
                        />
                    </div>
                    <AnalyticsPanel
                        data={currentBall}
                        onChange={setCurrentBall}
                    />
                </div>
            </div>

            {/* Database Viewer - Fixed at bottom */}
            <DataViewer matchId={matchState.match_id} />
        </div>
    );
}

export default App;
