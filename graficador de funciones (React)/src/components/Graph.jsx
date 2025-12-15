import React from 'react';
import { Line } from 'react-chartjs-2';
import {
    Chart as ChartJS,
    CategoryScale,
    LinearScale,
    PointElement,
    LineElement,
    Title,
    Tooltip,
    Legend
} from 'chart.js';

// Register Chart.js components
ChartJS.register(
    CategoryScale,
    LinearScale,
    PointElement,
    LineElement,
    Title,
    Tooltip,
    Legend
);

const Graph = ({ dataPoints, xMin, xMax }) => {
    const data = {
        datasets: [
            {
                label: 'f(x)',
                data: dataPoints.map(p => ({ x: p.x, y: p.y })),
                borderColor: '#3b82f6', // Accent color
                backgroundColor: 'rgba(59, 130, 246, 0.2)',
                borderWidth: 2,
                pointRadius: 0, // Smooth line without dots for cleaner look
                pointHoverRadius: 5,
                tension: 0.1, // Slight curve
                spanGaps: false // Don't connect points across errors/nulls
            },
        ],
    };

    const options = {
        responsive: true,
        maintainAspectRatio: false,
        animation: {
            duration: 400
        },
        scales: {
            x: {
                type: 'linear',
                position: 'bottom',
                min: xMin,
                max: xMax,
                grid: {
                    color: '#334155'
                },
                ticks: {
                    color: '#94a3b8'
                }
            },
            y: {
                grid: {
                    color: '#334155'
                },
                ticks: {
                    color: '#94a3b8'
                }
            }
        },
        plugins: {
            legend: {
                display: true,
                labels: {
                    color: '#f1f5f9'
                }
            },
            title: {
                display: false,
            },
        },
    };

    return (
        <div style={{ height: '400px', width: '100%', position: 'relative' }}>
            <Line data={data} options={options} />
        </div>
    );
};

export default Graph;
