import React from 'react';

const RangeInput = ({ min, max, onMinChange, onMaxChange }) => {
    return (
        <div style={{ display: 'flex', gap: '1rem' }}>
            <div className="input-group">
                <label htmlFor="min-input">X Mínimo</label>
                <input
                    id="min-input"
                    type="number"
                    value={min}
                    onChange={(e) => onMinChange(parseFloat(e.target.value))}
                    style={{ width: '80px' }}
                />
            </div>
            <div className="input-group">
                <label htmlFor="max-input">X Máximo</label>
                <input
                    id="max-input"
                    type="number"
                    value={max}
                    onChange={(e) => onMaxChange(parseFloat(e.target.value))}
                    style={{ width: '80px' }}
                />
            </div>
        </div>
    );
};

export default RangeInput;
