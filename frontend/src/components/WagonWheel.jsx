import React, { useRef } from 'react';

const WagonWheel = ({ value, onChange }) => {
    const handleClick = (e) => {
        const rect = e.target.getBoundingClientRect();
        const centerX = rect.width / 2;
        const centerY = rect.height / 2;
        const clickX = e.clientX - rect.left;
        const clickY = e.clientY - rect.top;

        // Calculate angle and distance
        const dx = clickX - centerX;
        const dy = clickY - centerY; // y is inverted in screen coords? No, standard.
        // We want angle 0 to be typically straight drive (down vs up?). 
        // Usually wagon wheel: top is down the ground (behind bowler?), or top is straight?
        // Let's assume standard top-down view where top = straight.

        const angle = Math.atan2(dy, dx);
        const distance = Math.sqrt(dx * dx + dy * dy) / (rect.width / 2); // 0 to 1 scale roughly

        onChange({ angle, distance, dx, dy });
    };

    return (
        <div className="input-section">
            <h3>Wagon Wheel</h3>
            <div className="vis-wagon" onClick={handleClick} style={{ position: 'relative', margin: '0 auto', maxWidth: '300px' }}>
                {/* Field circles */}
                <div style={{
                    position: 'absolute', top: '25%', left: '25%', width: '50%', height: '50%',
                    border: '1px dashed rgba(255,255,255,0.2)', borderRadius: '50%'
                }} />

                {value && (
                    <svg style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', pointerEvents: 'none' }}>
                        <line
                            x1="50%" y1="50%"
                            x2={`${50 + (value.dx / 300 * 100)}%`} // Approximate logic for demo
                            y2={`${50 + (value.dy / 300 * 100)}%`}
                            stroke="var(--color-brand)"
                            strokeWidth="2"
                        />
                        <circle
                            cx={`${50 + (value.dx / 300 * 100)}%`}
                            cy={`${50 + (value.dy / 300 * 100)}%`}
                            r="4" fill="var(--color-brand)"
                        />
                    </svg>
                )}
            </div>
        </div>
    );
};

export default WagonWheel;
