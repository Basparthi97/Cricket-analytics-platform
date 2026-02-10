import React from 'react';

const PitchMap = ({ value, onChange }) => {
    const handleClick = (e) => {
        const rect = e.target.getBoundingClientRect();
        const x = (e.clientX - rect.left) / rect.width;
        const y = (e.clientY - rect.top) / rect.height;
        onChange({ x, y });
    };

    return (
        <div className="input-section">
            <h3>Pitch Map</h3>
            <div className="vis-container" onClick={handleClick}>
                {/* Simple Pitch Markings */}
                <div style={{
                    position: 'absolute', top: '10%', left: '40%', width: '20%', height: '80%',
                    border: '1px solid rgba(255,255,255,0.2)'
                }} />
                <div style={{
                    position: 'absolute', top: '10%', left: '40%', width: '20%', height: '0',
                    borderTop: '2px solid rgba(255,255,255,0.4)'
                }} />
                <div style={{
                    position: 'absolute', bottom: '10%', left: '40%', width: '20%', height: '0',
                    borderTop: '2px solid rgba(255,255,255,0.4)'
                }} />

                {value && (
                    <div style={{
                        position: 'absolute',
                        left: `${value.x * 100}%`,
                        top: `${value.y * 100}%`,
                        width: '10px', height: '10px',
                        background: 'var(--color-brand)',
                        borderRadius: '50%',
                        transform: 'translate(-50%, -50%)',
                        boxShadow: '0 0 10px var(--color-brand)'
                    }} />
                )}
            </div>
        </div>
    );
};

export default PitchMap;
