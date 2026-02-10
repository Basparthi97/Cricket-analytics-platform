import React from 'react';
import { Play, Activity } from 'lucide-react';

const Header = ({ matchState }) => {
    if (!matchState) return <header>Loading...</header>;

    return (
        <header>
            <div className="match-info">
                <h1>IND vs AUS</h1>
                <div className="text-xs text-secondary">MCG • T20 World Cup</div>
            </div>

            <div className="match-score">
                {matchState.total_runs}/{matchState.total_wickets}
                <span className="text-secondary text-sm"> ({matchState.current_over}.{matchState.current_ball})</span>
                <span style={{
                    marginLeft: '1rem',
                    fontSize: '0.85rem',
                    color: 'var(--text-secondary)',
                    background: 'var(--bg-input)',
                    padding: '0.25rem 0.5rem',
                    borderRadius: '4px'
                }}>
                    Ball {matchState.current_ball}/6
                </span>
            </div>

            <div className="current-state">
                <div className="state-item">
                    Striker: <span>{matchState.striker}</span>
                </div>
                <div className="state-item">
                    Bowler: <span>{matchState.bowler}</span>
                </div>
                <div className="state-item" style={{ color: 'var(--color-brand)' }}>
                    ● Live
                </div>
            </div>
        </header>
    );
};

export default Header;
