// Global variables
let simulationInterval = null;
let trafficChart = null;
let waitTimeChart = null;
let trafficAnimator = null;
let metricsHistory = {
    steps: [],
    rewards: [],
    waitTimes: [],
    vehiclesPassed: [],
    queueLengths: []
};

// Initialize charts
function initCharts() {
    const chartOptions = {
        responsive: true,
        maintainAspectRatio: true,
        plugins: {
            legend: {
                display: true,
                position: 'top'
            }
        },
        scales: {
            y: {
                beginAtZero: true
            }
        }
    };

    // Traffic Flow Chart
    const trafficCtx = document.getElementById('trafficChart').getContext('2d');
    trafficChart = new Chart(trafficCtx, {
        type: 'line',
        data: {
            labels: [],
            datasets: [{
                label: 'Vehicles Passed',
                data: [],
                borderColor: 'rgb(102, 126, 234)',
                backgroundColor: 'rgba(102, 126, 234, 0.1)',
                tension: 0.4,
                fill: true
            }]
        },
        options: chartOptions
    });

    // Wait Time Chart
    const waitCtx = document.getElementById('waitTimeChart').getContext('2d');
    waitTimeChart = new Chart(waitCtx, {
        type: 'line',
        data: {
            labels: [],
            datasets: [{
                label: 'Average Wait Time (s)',
                data: [],
                borderColor: 'rgb(245, 87, 108)',
                backgroundColor: 'rgba(245, 87, 108, 0.1)',
                tension: 0.4,
                fill: true
            }, {
                label: 'Queue Length',
                data: [],
                borderColor: 'rgb(16, 185, 129)',
                backgroundColor: 'rgba(16, 185, 129, 0.1)',
                tension: 0.4,
                fill: true
            }]
        },
        options: chartOptions
    });
}

// Update charts
function updateCharts() {
    const maxPoints = 50;
    
    if (metricsHistory.steps.length > maxPoints) {
        metricsHistory.steps = metricsHistory.steps.slice(-maxPoints);
        metricsHistory.vehiclesPassed = metricsHistory.vehiclesPassed.slice(-maxPoints);
        metricsHistory.waitTimes = metricsHistory.waitTimes.slice(-maxPoints);
        metricsHistory.queueLengths = metricsHistory.queueLengths.slice(-maxPoints);
    }

    trafficChart.data.labels = metricsHistory.steps;
    trafficChart.data.datasets[0].data = metricsHistory.vehiclesPassed;
    trafficChart.update('none');

    waitTimeChart.data.labels = metricsHistory.steps;
    waitTimeChart.data.datasets[0].data = metricsHistory.waitTimes;
    waitTimeChart.data.datasets[1].data = metricsHistory.queueLengths;
    waitTimeChart.update('none');
}

// Initialize intersections
function initIntersections(numIntersections = 4) {
    const grid = document.getElementById('intersectionsGrid');
    grid.innerHTML = '';

    for (let i = 0; i < numIntersections; i++) {
        const intersection = document.createElement('div');
        intersection.className = 'intersection';
        intersection.id = `intersection-${i}`;
        intersection.innerHTML = `
            <div class="intersection-title">Intersection ${i + 1}</div>
            <div class="lanes">
                <div class="lane">
                    <div class="lane-name">North ↑</div>
                    <div class="lane-count" id="lane-${i}-0">0</div>
                </div>
                <div class="lane">
                    <div class="lane-name">South ↓</div>
                    <div class="lane-count" id="lane-${i}-1">0</div>
                </div>
                <div class="lane">
                    <div class="lane-name">East →</div>
                    <div class="lane-count" id="lane-${i}-2">0</div>
                </div>
                <div class="lane">
                    <div class="lane-name">West ←</div>
                    <div class="lane-count" id="lane-${i}-3">0</div>
                </div>
            </div>
        `;
        grid.appendChild(intersection);
    }
}

// Update traffic display
function updateTrafficDisplay(state) {
    const numIntersections = 4;
    for (let i = 0; i < numIntersections; i++) {
        for (let lane = 0; lane < 4; lane++) {
            const index = i * 4 + lane;
            const count = Math.round(state[index]);
            const element = document.getElementById(`lane-${i}-${lane}`);
            if (element) {
                element.textContent = count;
                element.style.color = count > 30 ? '#f5576c' : count > 15 ? '#fb923c' : '#10b981';
            }
        }
    }
}

// Update signal timings display
function updateSignalTimings(timings) {
    const container = document.getElementById('signalTimings');
    container.innerHTML = '';

    timings.forEach((timing, index) => {
        const maxTiming = 60;
        const timeRemaining = timing.time_remaining || 30;
        const percentage = (timeRemaining / maxTiming) * 100;
        const state = timing.state || 'NS';
        const stateText = state === 'NS' ? 'North-South 🟢' : 'East-West 🟢';
        
        const bar = document.createElement('div');
        bar.className = 'signal-bar';
        bar.innerHTML = `
            <div class="signal-label">
                <span>Intersection ${index + 1} - ${stateText}</span>
                <span>${timeRemaining}s</span>
            </div>
            <div class="signal-progress">
                <div class="signal-fill" style="width: ${percentage}%">${timeRemaining}s</div>
            </div>
        `;
        container.appendChild(bar);
    });
}

// Start simulation
async function startSimulation() {
    try {
        const response = await fetch('/api/start', { method: 'POST' });
        const data = await response.json();
        
        document.getElementById('startBtn').disabled = true;
        document.getElementById('stopBtn').disabled = false;
        document.getElementById('statusBadge').innerHTML = '<span class="status-dot"></span><span>Running</span>';
        document.getElementById('aiStatus').textContent = 'Optimizing traffic flow...';
        
        simulationInterval = setInterval(simulationStep, 500);
    } catch (error) {
        console.error('Error starting simulation:', error);
        alert('Error starting simulation. Make sure the server is running!');
    }
}

// Stop simulation
async function stopSimulation() {
    try {
        await fetch('/api/stop', { method: 'POST' });
        
        clearInterval(simulationInterval);
        document.getElementById('startBtn').disabled = false;
        document.getElementById('stopBtn').disabled = true;
        document.getElementById('statusBadge').innerHTML = '<span class="status-dot"></span><span>Stopped</span>';
        document.getElementById('aiStatus').textContent = 'Paused';
    } catch (error) {
        console.error('Error stopping simulation:', error);
    }
}

// Simulation step
async function simulationStep() {
    try {
        const response = await fetch('/api/step');
        const data = await response.json();
        
        if (data.error) {
            stopSimulation();
            return;
        }
        
        // Update traffic display
        updateTrafficDisplay(data.state);
        updateSignalTimings(data.signal_timings);
        
        // Update animation
        if (trafficAnimator) {
            trafficAnimator.updateTrafficLights(data.signals);
            trafficAnimator.updateQueueCounters(data);
        }
        
        // Update stats
        const metrics = data.metrics;
        document.getElementById('totalVehicles').textContent = metrics.total_vehicles;
        document.getElementById('vehiclesPassed').textContent = metrics.vehicles_passed;
        document.getElementById('avgWaitTime').textContent = metrics.average_wait_time.toFixed(1) + 's';
        
        const efficiency = Math.min(100, (metrics.vehicles_passed / (data.step + 1) * 10)).toFixed(1);
        document.getElementById('efficiency').textContent = efficiency + '%';
        
        // Update metrics table
        document.getElementById('currentQueue').textContent = metrics.average_queue_length.toFixed(1);
        document.getElementById('avgQueue').textContent = metrics.average_queue_length.toFixed(1);
        document.getElementById('bestQueue').textContent = metrics.max_queue_length;
        
        document.getElementById('currentThroughput').textContent = metrics.vehicles_passed;
        document.getElementById('avgThroughput').textContent = (metrics.vehicles_passed / (data.step + 1)).toFixed(2);
        document.getElementById('bestThroughput').textContent = metrics.vehicles_passed;
        
        // Update charts
        metricsHistory.steps.push(data.step);
        metricsHistory.vehiclesPassed.push(metrics.vehicles_passed);
        metricsHistory.waitTimes.push(metrics.average_wait_time);
        metricsHistory.queueLengths.push(metrics.average_queue_length);
        updateCharts();
        
        if (data.done) {
            stopSimulation();
            document.getElementById('aiStatus').textContent = 'Simulation Complete!';
        }
    } catch (error) {
        console.error('Error in simulation step:', error);
        stopSimulation();
    }
}

// Reset simulation
function resetSimulation() {
    stopSimulation();
    metricsHistory = {
        steps: [],
        rewards: [],
        waitTimes: [],
        vehiclesPassed: [],
        queueLengths: []
    };
    
    // Reset displays
    document.getElementById('totalVehicles').textContent = '0';
    document.getElementById('vehiclesPassed').textContent = '0';
    document.getElementById('avgWaitTime').textContent = '0s';
    document.getElementById('efficiency').textContent = '0%';
    document.getElementById('aiStatus').textContent = 'Ready';
    
    updateCharts();
    initIntersections();
}

// Event listeners
document.getElementById('startBtn').addEventListener('click', startSimulation);
document.getElementById('stopBtn').addEventListener('click', stopSimulation);
document.getElementById('resetBtn').addEventListener('click', resetSimulation);
document.getElementById('exportJsonBtn').addEventListener('click', exportJSON);
document.getElementById('exportCsvBtn').addEventListener('click', exportCSV);

// Export functions
async function exportJSON() {
    try {
        window.open('/api/export/json', '_blank');
    } catch (error) {
        console.error('Error exporting JSON:', error);
        alert('Error exporting data. Make sure the simulation has run first!');
    }
}

async function exportCSV() {
    try {
        window.open('/api/export/csv', '_blank');
    } catch (error) {
        console.error('Error exporting CSV:', error);
        alert('Error exporting data. Make sure the simulation has run first!');
    }
}

// Initialize on load
window.addEventListener('load', () => {
    initCharts();
    initIntersections();
    
    // Initialize realistic traffic simulator
    trafficAnimator = new RealisticTrafficSimulator('trafficCanvas');
    
    // Speed control
    const speedSlider = document.getElementById('speedSlider');
    const speedValue = document.getElementById('speedValue');
    
    if (speedSlider && speedValue) {
        speedSlider.addEventListener('input', (e) => {
            const speed = parseFloat(e.target.value);
            speedValue.textContent = speed + 'x';
            trafficAnimator.setSpeed(speed);
        });
    }
    
    console.log('🚦 AI Traffic Signal Optimization System Ready!');
});
