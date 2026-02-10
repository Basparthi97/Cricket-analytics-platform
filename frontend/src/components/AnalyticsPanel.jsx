import React from 'react';
import { Check, X } from 'lucide-react';

const options = {
    footwork: ['Front Foot', 'Back Foot', 'Down Track', 'Crease'],
    shotType: ['Defensive', 'Drive', 'Flick', 'Cut', 'Pull', 'Sweep', 'Leave'],
    intent: ['Attack', 'Rotate', 'Defend'],
    line: ['Wide Off', 'Outside Off', 'Stumps', 'Leg', 'Wide Leg'],
    length: ['Yorker', 'Full', 'Good', 'Short', 'Bouncer']
};

const AnalyticsPanel = ({ data, onChange }) => {
    const update = (key, val) => {
        onChange({ ...data, [key]: val });
    };

    const renderGroup = (key, label, items) => (
        <div className="input-section" key={key}>
            <h3>{label}</h3>
            <div className="option-group">
                {items.map(item => (
                    <button
                        key={item}
                        className={`btn-option ${data[key] === item ? 'selected' : ''}`}
                        onClick={() => update(key, item)}
                    >
                        {item}
                    </button>
                ))}
            </div>
        </div>
    );

    return (
        <div>
            {renderGroup('footwork', 'Batting Footwork', options.footwork)}
            {renderGroup('shotType', 'Shot Type', options.shotType)}
            {renderGroup('intent', 'Shot Intent', options.intent)}
            {renderGroup('line', 'Bowling Line', options.line)}
            {renderGroup('length', 'Bowling Length', options.length)}
        </div>
    );
};

export default AnalyticsPanel;
