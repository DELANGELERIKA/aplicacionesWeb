import React, { useState, useEffect, useMemo } from 'react';
import FunctionInput from './components/FunctionInput';
import RangeInput from './components/RangeInput';
import Graph from './components/Graph';
import { generateDataPoints } from './utils/mathUtils';

function App() {
  const [expression, setExpression] = useState('Math.sin(x)');
  const [range, setRange] = useState({ min: -10, max: 10 });
  const [error, setError] = useState(null);

  // Debounce/Memoize data generation to avoid lag on input
  const dataPoints = useMemo(() => {
    // Basic validation
    if (range.min >= range.max) {
      setError('El valor mínimo debe ser menor que el máximo.');
      return [];
    }

    // Attempt generation
    try {
      // Need to test if expression is valid syntax loosely before generating 100 points
      // The generation utility handles individual point errors, but if the syntax is garbage 
      // (e.g. "Math.sin(") it might throw immediately.
      const points = generateDataPoints(expression, range.min, range.max, 200);
      setError(null);
      return points;
    } catch (e) {
      // If generation fails (syntax error usually)
      setError('Función inválida. Verifique la sintaxis (ej. Math.sin(x))');
      return [];
    }
  }, [expression, range]);

  return (
    <div>
      <h1>Graficador de Funciones</h1>

      <div className="card">
        <div className="controls">
          <FunctionInput value={expression} onChange={setExpression} />
          <RangeInput
            min={range.min}
            max={range.max}
            onMinChange={(val) => setRange(prev => ({ ...prev, min: val }))}
            onMaxChange={(val) => setRange(prev => ({ ...prev, max: val }))}
          />
        </div>

        {error && <div className="error-message">{error}</div>}

        <Graph dataPoints={dataPoints} xMin={range.min} xMax={range.max} />
      </div>

      <div style={{ marginTop: '2rem', textAlign: 'left', maxWidth: '600px', marginInline: 'auto', color: '#94a3b8' }}>
        <p><strong>Ejemplos:</strong></p>
        <ul style={{ listStylePosition: 'inside' }}>
          <li><code>Math.sin(x)</code> - Seno</li>
          <li><code>Math.cos(x) * Math.exp(-x/10)</code> - Oscilación amortiguada</li>
          <li><code>x**2 - 4</code> - Parábola</li>
          <li><code>Math.sqrt(Math.abs(x))</code> - Raíz cuadrada de valor absoluto</li>
        </ul>
      </div>
    </div>
  );
}

export default App;
