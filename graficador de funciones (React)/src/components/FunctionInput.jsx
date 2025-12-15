import React from 'react';

const FunctionInput = ({ value, onChange }) => {
    return (
        <div className="input-group" style={{ flexGrow: 2, minWidth: '300px' }}>
            <label htmlFor="function-input">Función f(x)</label>
            <input
                id="function-input"
                type="text"
                value={value}
                onChange={(e) => onChange(e.target.value)}
                placeholder="Ej: Math.sin(x), x**2 + 5"
                style={{ width: '100%' }}
            />
        </div>
    );
};

export default FunctionInput;
