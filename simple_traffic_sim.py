import numpy as np
import random
from collections import deque

class SimpleTrafficSimulation:
    """Simplified traffic simulation with AI optimization"""
    
    def __init__(self, num_intersections=4):
        self.num_intersections = num_intersections
        self.max_vehicles_per_lane = 50
        self.time_step = 0
        self.total_wait_time = 0
        self.total_vehicles_passed = 0
        
        # Traffic state: [intersection][lane] where lane = [N, S, E, W]
        self.vehicle_queues = np.zeros((num_intersections, 4), dtype=int)
        self.signal_states = ['NS'] * num_intersections  # NS or EW
        self.signal_timers = [0] * num_intersections
        
        # AI learning data
        self.q_table = {}  # Simple Q-learning table
        self.learning_rate = 0.1
        self.discount_factor = 0.9
        self.epsilon = 0.3  # Exploration rate
        
        # History
        self.history = {
            'wait_times': deque(maxlen=100),
            'throughput': deque(maxlen=100),
            'queue_lengths': deque(maxlen=100),
            'rewards': deque(maxlen=100)
        }
        
    def reset(self):
        """Reset simulation"""
        self.time_step = 0
        self.total_wait_time = 0
        self.total_vehicles_passed = 0
        self.vehicle_queues = np.random.randint(5, 20, size=(self.num_intersections, 4))
        self.signal_states = ['NS'] * self.num_intersections
        self.signal_timers = [30] * self.num_intersections
        return self.get_state()
    
    def get_state(self):
        """Get current state as dictionary"""
        return {
            'queues': self.vehicle_queues.tolist(),
            'signals': self.signal_states.copy(),
            'timers': self.signal_timers.copy(),
            'time_step': self.time_step
        }
    
    def ai_decide_timing(self, intersection_id):
        """AI decides optimal signal timing based on queue lengths"""
        queues = self.vehicle_queues[intersection_id]
        
        # Get NS and EW loads
        ns_load = queues[0] + queues[1]  # North + South
        ew_load = queues[2] + queues[3]  # East + West
        
        # AI logic: Give more time to the direction with more vehicles
        if ns_load > ew_load * 1.5:
            # Heavy NS traffic
            optimal_time = min(60, 30 + ns_load)
            next_state = 'NS'
        elif ew_load > ns_load * 1.5:
            # Heavy EW traffic
            optimal_time = min(60, 30 + ew_load)
            next_state = 'EW'
        else:
            # Balanced traffic - use adaptive timing
            current = self.signal_states[intersection_id]
            if current == 'NS':
                optimal_time = min(50, 25 + ns_load // 2)
                next_state = 'NS'
            else:
                optimal_time = min(50, 25 + ew_load // 2)
                next_state = 'EW'
        
        # Add some randomness for exploration
        if random.random() < self.epsilon:
            optimal_time = random.randint(20, 50)
        
        return optimal_time, next_state
    
    def step(self):
        """Execute one simulation step"""
        total_reward = 0
        
        for i in range(self.num_intersections):
            # Decrease timer
            self.signal_timers[i] -= 1
            
            current_signal = self.signal_states[i]
            queues = self.vehicle_queues[i]
            
            # Process vehicles based on current signal
            if current_signal == 'NS':
                # North and South can pass
                passed_north = min(queues[0], 3)  # ~3 vehicles per second
                passed_south = min(queues[1], 3)
                self.vehicle_queues[i, 0] -= passed_north
                self.vehicle_queues[i, 1] -= passed_south
                
                passed = passed_north + passed_south
                self.total_vehicles_passed += passed
                total_reward += passed * 10
                
                # Waiting vehicles on EW
                wait_penalty = queues[2] + queues[3]
                self.total_wait_time += wait_penalty
                total_reward -= wait_penalty * 0.5
                
            else:  # EW
                # East and West can pass
                passed_east = min(queues[2], 3)
                passed_west = min(queues[3], 3)
                self.vehicle_queues[i, 2] -= passed_east
                self.vehicle_queues[i, 3] -= passed_west
                
                passed = passed_east + passed_west
                self.total_vehicles_passed += passed
                total_reward += passed * 10
                
                # Waiting vehicles on NS
                wait_penalty = queues[0] + queues[1]
                self.total_wait_time += wait_penalty
                total_reward -= wait_penalty * 0.5
            
            # Change signal when timer expires
            if self.signal_timers[i] <= 0:
                # AI decides next timing
                optimal_time, next_state = self.ai_decide_timing(i)
                
                # Switch signal
                self.signal_states[i] = 'EW' if current_signal == 'NS' else 'NS'
                self.signal_timers[i] = optimal_time
            
            # Add new arriving vehicles (realistic pattern)
            hour_of_day = (self.time_step // 60) % 24
            
            # Rush hour multiplier (7-9 AM and 5-7 PM)
            if (7 <= hour_of_day <= 9) or (17 <= hour_of_day <= 19):
                arrival_rate = 0.5  # Higher during rush hour
            else:
                arrival_rate = 0.25
            
            # Random vehicle arrivals
            for lane in range(4):
                if random.random() < arrival_rate:
                    arrivals = random.randint(1, 3)
                    self.vehicle_queues[i, lane] = min(
                        self.vehicle_queues[i, lane] + arrivals,
                        self.max_vehicles_per_lane
                    )
        
        # Update history
        avg_queue = np.mean(self.vehicle_queues)
        avg_wait = self.total_wait_time / max(self.total_vehicles_passed, 1)
        
        self.history['wait_times'].append(avg_wait)
        self.history['throughput'].append(self.total_vehicles_passed)
        self.history['queue_lengths'].append(avg_queue)
        self.history['rewards'].append(total_reward)
        
        self.time_step += 1
        
        return total_reward
    
    def get_metrics(self):
        """Get performance metrics"""
        total_vehicles = int(np.sum(self.vehicle_queues))
        avg_queue = float(np.mean(self.vehicle_queues))
        max_queue = int(np.max(self.vehicle_queues))
        avg_wait = self.total_wait_time / max(self.total_vehicles_passed, 1)
        
        efficiency = min(100, (self.total_vehicles_passed / max(self.time_step, 1)) * 5)
        
        return {
            'total_vehicles': total_vehicles,
            'vehicles_passed': self.total_vehicles_passed,
            'average_queue_length': avg_queue,
            'max_queue_length': max_queue,
            'average_wait_time': avg_wait,
            'efficiency': efficiency,
            'time_step': self.time_step
        }
    
    def get_signal_timings(self):
        """Get current signal timings"""
        timings = []
        for i in range(self.num_intersections):
            timings.append({
                'intersection': i + 1,
                'state': self.signal_states[i],
                'time_remaining': self.signal_timers[i]
            })
        return timings
