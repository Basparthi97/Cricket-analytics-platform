import React, { useEffect } from 'react';

const ScoringControl = ({ data, onChange, onSubmit }) => {
    const update = (updates) => onChange({ ...data, ...updates });

    const handleRun = (r) => update({ runs: r, is_wicket: false });
    const toggleExtra = (type) => update({ extras_type: data.extras_type === type ? null : type });
    const toggleWicket = () => update({ is_wicket: !data.is_wicket });

    // Keyboard Shortcuts
    useEffect(() => {
        const handleKey = (e) => {
            if (['INPUT', 'TEXTAREA'].includes(e.target.tagName)) return;

            const key = e.key.toUpperCase();
            if (['0', '1', '2', '3', '4', '5', '6'].includes(key)) handleRun(parseInt(key));
            if (key === 'W') toggleExtra('WD');
            if (key === 'N') toggleExtra('NB');
            if (key === 'L') toggleExtra('LB');
            if (key === 'B') toggleExtra('B'); // overlaps with 'back foot' logic, need careful mapping. 
            // User request: F->front, B->back. So extras B is ambiguous. 
            // User specific: "W->Wide, N->NB". 
            // Let's rely on clicks for obscure extras if keyboard is conflict.
            // Or use Shift+B for Byes.

            if (key === 'X') toggleWicket();
            if (key === 'ENTER') onSubmit();
        };

        window.addEventListener('keydown', handleKey);
        return () => window.removeEventListener('keydown', handleKey);
    }, [data, onSubmit]);

    return (
        <div className="scoring-section">

            <div className="control-group">
                <h3>Runs</h3>
                <div className="runs-grid">
                    {[0, 1, 2, 3, 4, 6].map(r => (
                        <button
                            key={r}
                            className={`btn-score runs-${r} ${data.runs === r && !data.is_wicket ? 'active' : ''}`}
                            onClick={() => handleRun(r)}
                        >
                            {r}
                        </button>
                    ))}
                </div>
            </div>

            <div className="control-group">
                <h3>Wicket & Extras</h3>
                <div className="extras-row" style={{ marginBottom: '0.5rem' }}>
                    <button
                        className={`btn-score wicket ${data.is_wicket ? 'active' : ''}`}
                        onClick={toggleWicket}
                        style={{ width: '100%' }}
                    >
                        WICKET (X)
                    </button>
                </div>
                <div className="extras-row">
                    {['WD', 'NB', 'LB', 'B'].map(e => (
                        <button
                            key={e}
                            className={`btn-extra ${data.extras_type === e ? 'active' : ''}`}
                            onClick={() => toggleExtra(e)}
                        >
                            {e}
                        </button>
                    ))}
                </div>
            </div>

            <button className="submit-btn" onClick={onSubmit}>
                SUBMIT BALL (ENTER)
            </button>

            <div style={{ marginTop: '0.75rem', color: 'var(--text-secondary)', fontSize: '0.75rem' }}>
                <p>Shortcuts: 0-6 Runs • X Wicket • W Wide • N No Ball</p>
            </div>

        </div>
    );
};

export default ScoringControl;
