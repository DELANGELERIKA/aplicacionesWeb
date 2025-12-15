/**
 * Safely evaluates a mathematical function string for a given x.
 * Uses the Function constructor to support standard Math.* syntax.
 * @param {string} expression - The mathematical expression (e.g., "Math.sin(x)", "x**2").
 * @param {number} x - The value of variable x.
 * @returns {number|null} - The calculated y value, or null if error/invalid.
 * @throws {Error} If evaluation fails.
 */
export const evaluateFunction = (expression, x) => {
  try {
    // Basic sanitization could go here, but for "Math.sin(x)" flexible support,
    // we lean on JS engine. We are running client-side, so risk is low (user hurting themselves).
    // replacing widely used 'sin' with 'Math.sin' could be a UX improvement but user 
    // explicitly gave "Math.sin(x)" as example, so we expect raw JS syntax.
    
    const func = new Function('x', `return ${expression}`);
    const y = func(x);
    if (!isFinite(y) || isNaN(y)) return null; // Handle asymptotes/undefined
    return y;
  } catch (err) {
    throw new Error(`Invalid function: ${err.message}`);
  }
};

/**
 * Generates data points for the graph.
 * @param {string} expression 
 * @param {number} xMin 
 * @param {number} xMax 
 * @param {number} steps - Number of points to generate.
 * @returns {Array<{x: number, y: number}>}
 */
export const generateDataPoints = (expression, xMin, xMax, steps = 100) => {
  const points = [];
  const range = xMax - xMin;
  if (range <= 0) return []; // Invalid range handle at UI level preferably

  const stepSize = range / steps;

  for (let i = 0; i <= steps; i++) {
    const x = xMin + (i * stepSize);
    try {
      const y = evaluateFunction(expression, x);
      // We keep nulls to break the line in the chart for undefined values (e.g. 1/x)
      // Chart.js handles nulls by breaking the line.
      points.push({ x, y });
    } catch (e) {
      // If the whole expressions is bad, we probably caught it earlier, 
      // but for individual x errors (like log(-1)), we push null.
      points.push({ x, y: null });
    }
  }
  return points;
};
