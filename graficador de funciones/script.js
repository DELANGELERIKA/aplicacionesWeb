// Initialize global variables
let chartInstance = null;

document.addEventListener('DOMContentLoaded', () => {
    initChart();
    
    // Add event listeners
    document.getElementById('plotBtn').addEventListener('click', updatePlot);
    
    // Also update on Enter key in function input
    document.getElementById('functionInput').addEventListener('keypress', (e) => {
        if (e.key === 'Enter') updatePlot();
    });

    // Initial plot
    updatePlot();
});

function initChart() {
    const ctx = document.getElementById('functionChart').getContext('2d');
    
    // Gradient config for the line
    const gradient = ctx.createLinearGradient(0, 0, 0, 400);
    gradient.addColorStop(0, 'rgba(168, 85, 247, 0.5)');
    gradient.addColorStop(1, 'rgba(99, 102, 241, 0.0)');

    const config = {
        type: 'line',
        data: {
            labels: [],
            datasets: [{
                label: 'f(x)',
                data: [],
                borderColor: '#a855f7',
                borderWidth: 3,
                backgroundColor: gradient,
                fill: true,
                tension: 0.4, // Smooths the curve
                pointRadius: 0, // Hide points for a cleaner look
                pointHoverRadius: 6
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    labels: {
                        color: '#cbd5e1',
                        font: {
                            family: 'Outfit',
                            size: 14
                        }
                    }
                },
                tooltip: {
                    mode: 'index',
                    intersect: false,
                    backgroundColor: 'rgba(15, 23, 42, 0.9)',
                    titleColor: '#f8fafc',
                    bodyColor: '#cbd5e1',
                    borderColor: 'rgba(255, 255, 255, 0.1)',
                    borderWidth: 1
                }
            },
            scales: {
                x: {
                    grid: {
                        color: 'rgba(255, 255, 255, 0.1)'
                    },
                    ticks: {
                        color: '#94a3b8'
                    },
                    title: {
                        display: true,
                        text: 'x',
                        color: '#94a3b8'
                    }
                },
                y: {
                    grid: {
                        color: 'rgba(255, 255, 255, 0.1)'
                    },
                    ticks: {
                        color: '#94a3b8'
                    },
                    title: {
                        display: true,
                        text: 'y',
                        color: '#94a3b8'
                    }
                }
            },
            interaction: {
                mode: 'nearest',
                axis: 'x',
                intersect: false
            }
        }
    };

    chartInstance = new Chart(ctx, config);
}

function updatePlot() {
    const funcStr = document.getElementById('functionInput').value;
    const xMin = parseFloat(document.getElementById('xMin').value);
    const xMax = parseFloat(document.getElementById('xMax').value);
    const step = parseFloat(document.getElementById('step').value);

    // Basic Validation
    if (!funcStr || isNaN(xMin) || isNaN(xMax) || isNaN(step) || step <= 0) {
        alert("Por favor verifica tus entradas. El paso debe ser mayor a 0.");
        return;
    }

    if (xMin >= xMax) {
        alert("El valor mínimo de X debe ser menor al máximo.");
        return;
    }

    try {
        const { labels, data } = generateData(funcStr, xMin, xMax, step);
        
        // Update Chart
        chartInstance.data.labels = labels;
        chartInstance.data.datasets[0].data = data;
        chartInstance.data.datasets[0].label = `f(x) = ${funcStr}`;
        chartInstance.update();

    } catch (error) {
        console.error(error);
        alert("Error al evaluar la función. Asegúrate de usar la sintaxis correcta (ej: sin(x), x^2, etc).");
    }
}

function generateData(expression, min, max, step) {
    const labels = [];
    const data = [];
    
    // Compile the expression once for efficiency
    // We use math.compile from math.js
    const compiledCode = math.compile(expression);

    for (let x = min; x <= max; x += step) {
        // Fix float precision issues for label
        const xLabel = Math.round(x * 100) / 100;
        
        try {
            // Evaluate scope
            const y = compiledCode.evaluate({ x: x });
            
            // Handle infinity or complex numbers if necessary, but Chart.js usually handles nulls ok
            // For simple plotting, we push the valid result
            if (typeof y === 'number' && isFinite(y)) {
                labels.push(xLabel);
                data.push(y);
            } else {
                // If y is undefined/NaN/Infinity, we can push null to break the line or skip
                labels.push(xLabel);
                data.push(null);
            }
        } catch (e) {
            // Skip invalid points
            labels.push(xLabel);
            data.push(null);
        }
    }

    return { labels, data };
}
