from flask import Flask, render_template, jsonify, request, send_file
from flask_cors import CORS
from simple_traffic_sim import SimpleTrafficSimulation
import json
from datetime import datetime
import os

app = Flask(__name__)
CORS(app)

# Global simulation
simulation = SimpleTrafficSimulation(num_intersections=4)
simulation_running = False
simulation_history = []  # Store all simulation data

@app.route('/')
def index():
    """Serve main page"""
    return render_template('index.html')

@app.route('/api/start', methods=['POST'])
def start_simulation():
    """Start traffic simulation"""
    global simulation_running, simulation_history
    simulation_running = True
    simulation_history = []  # Clear previous data
    simulation.reset()
    return jsonify({'status': 'started', 'message': 'Simulation started successfully'})

@app.route('/api/stop', methods=['POST'])
def stop_simulation():
    """Stop traffic simulation"""
    global simulation_running
    simulation_running = False
    return jsonify({'status': 'stopped', 'message': 'Simulation stopped'})

@app.route('/api/step', methods=['GET'])
def simulation_step():
    """Execute one simulation step"""
    if not simulation_running:
        return jsonify({'error': 'Simulation not running'}), 400
    
    # Run simulation step
    reward = simulation.step()
    
    # Get current state
    state = simulation.get_state()
    metrics = simulation.get_metrics()
    signal_timings = simulation.get_signal_timings()
    
    # Convert numpy types to native Python types for JSON serialization
    response = {
        'step': int(state['time_step']),
        'state': [[int(x) for x in row] for row in state['queues']],
        'signals': state['signals'],
        'signal_timings': [
            {
                'intersection': int(t['intersection']),
                'state': t['state'],
                'time_remaining': int(t['time_remaining'])
            } for t in signal_timings
        ],
        'reward': float(reward),
        'metrics': {k: float(v) if isinstance(v, (int, float)) else int(v) for k, v in metrics.items()},
        'done': False
    }
    
    # Save to history
    simulation_history.append({
        'timestamp': datetime.now().isoformat(),
        **response
    })
    
    return jsonify(response)

@app.route('/api/status', methods=['GET'])
def get_status():
    """Get current status"""
    metrics = simulation.get_metrics() if simulation_running else None
    return jsonify({
        'running': simulation_running,
        'metrics': metrics,
        'time_step': simulation.time_step
    })

@app.route('/api/metrics', methods=['GET'])
def get_metrics():
    """Get historical metrics"""
    if simulation.time_step == 0:
        return jsonify({'error': 'No data available'}), 404
    
    history = simulation.history
    steps = list(range(max(0, simulation.time_step - len(history['throughput'])), simulation.time_step))
    
    return jsonify({
        'steps': steps,
        'rewards': list(history['rewards']),
        'wait_times': list(history['wait_times']),
        'vehicles_passed': list(history['throughput']),
        'queue_lengths': list(history['queue_lengths'])
    })

@app.route('/api/export/json', methods=['GET'])
def export_json():
    """Export simulation data as JSON"""
    if not simulation_history:
        return jsonify({'error': 'No data to export'}), 404
    
    # Create exports folder if it doesn't exist
    os.makedirs('exports', exist_ok=True)
    
    filename = f"traffic_sim_{datetime.now().strftime('%Y%m%d_%H%M%S')}.json"
    filepath = os.path.join('exports', filename)
    
    export_data = {
        'metadata': {
            'export_time': datetime.now().isoformat(),
            'total_steps': len(simulation_history),
            'intersections': simulation.num_intersections
        },
        'simulation_data': simulation_history,
        'summary': simulation.get_metrics()
    }
    
    with open(filepath, 'w') as f:
        json.dump(export_data, f, indent=2)
    
    return send_file(filepath, as_attachment=True, download_name=filename)

@app.route('/api/export/csv', methods=['GET'])
def export_csv():
    """Export simulation data as CSV"""
    if not simulation_history:
        return jsonify({'error': 'No data to export'}), 404
    
    # Create exports folder
    os.makedirs('exports', exist_ok=True)
    
    filename = f"traffic_sim_{datetime.now().strftime('%Y%m%d_%H%M%S')}.csv"
    filepath = os.path.join('exports', filename)
    
    # Write CSV
    with open(filepath, 'w') as f:
        # Header
        f.write('Step,Timestamp,Reward,Total_Vehicles,Vehicles_Passed,Avg_Wait_Time,Avg_Queue_Length,Efficiency\n')
        
        # Data rows
        for entry in simulation_history:
            metrics = entry['metrics']
            f.write(f"{entry['step']},{entry['timestamp']},{entry['reward']},"
                   f"{metrics['total_vehicles']},{metrics['vehicles_passed']},"
                   f"{metrics['average_wait_time']:.2f},{metrics['average_queue_length']:.2f},"
                   f"{metrics['efficiency']:.2f}\n")
    
    return send_file(filepath, as_attachment=True, download_name=filename)

@app.route('/api/data/view', methods=['GET'])
def view_data():
    """View current simulation data"""
    if not simulation_history:
        return jsonify({'error': 'No data available', 'count': 0}), 404
    
    return jsonify({
        'total_records': len(simulation_history),
        'latest_metrics': simulation.get_metrics(),
        'recent_data': simulation_history[-10:],  # Last 10 records
        'exports_available': ['JSON', 'CSV']
    })

if __name__ == '__main__':
    print("=" * 70)
    print("🚦 AI TRAFFIC SIGNAL OPTIMIZATION SYSTEM")
    print("=" * 70)
    print("✅ Simple AI simulation loaded (no complex dependencies!)")
    print("🌐 Server running on http://localhost:5000")
    print("=" * 70)
    print("\nOpen your browser and go to: http://localhost:5000")
    print("Then click 'Start Simulation' to see the AI in action!\n")
    app.run(host='0.0.0.0', port=5000, debug=True)
