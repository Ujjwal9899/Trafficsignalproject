import numpy as np
import gymnasium as gym
from gymnasium import spaces
import config

class TrafficEnvironment(gym.Env):
    """Custom traffic simulation environment for RL training"""
    
    def __init__(self, num_intersections=4):
        super(TrafficEnvironment, self).__init__()
        
        self.num_intersections = num_intersections
        self.max_vehicles = config.MAX_VEHICLES_PER_LANE
        
        # 4 lanes per intersection (N, S, E, W)
        self.observation_space = spaces.Box(
            low=0, high=self.max_vehicles,
            shape=(num_intersections * 4,), dtype=np.float32
        )
        
        # Action: signal timing for each intersection (10-60 seconds)
        self.action_space = spaces.MultiDiscrete([6] * num_intersections)
        
        self.reset()
    
    def reset(self):
        """Reset the environment"""
        self.vehicle_counts = np.random.randint(0, 20, size=(self.num_intersections, 4))
        self.time_step = 0
        self.total_wait_time = 0
        self.vehicles_passed = 0
        return self._get_state()
    
    def _get_state(self):
        """Get current state"""
        return self.vehicle_counts.flatten().astype(np.float32)

    def step(self, action):
        """Execute one time step"""
        # Convert action to signal timings (10, 20, 30, 40, 50, 60 seconds)
        signal_timings = (np.array(action) + 1) * 10
        
        reward = 0
        for i in range(self.num_intersections):
            timing = signal_timings[i]
            
            # Calculate vehicles that can pass
            vehicles_can_pass = int(timing / 3)  # ~3 seconds per vehicle
            
            for lane in range(4):
                if lane < 2:  # NS direction gets green light
                    passed = min(self.vehicle_counts[i, lane], vehicles_can_pass)
                    self.vehicle_counts[i, lane] -= passed
                    self.vehicles_passed += passed
                    reward += passed * 10
                else:  # EW direction waits
                    self.total_wait_time += self.vehicle_counts[i, lane] * timing
                    reward -= self.vehicle_counts[i, lane] * 0.5
            
            # Simulate new arrivals
            new_vehicles = np.random.binomial(10, config.VEHICLE_ARRIVAL_RATE, size=4)
            self.vehicle_counts[i] = np.minimum(
                self.vehicle_counts[i] + new_vehicles,
                self.max_vehicles
            )
        
        self.time_step += 1
        done = self.time_step >= config.SIMULATION_STEPS
        
        return self._get_state(), reward, done, {
            'wait_time': self.total_wait_time,
            'vehicles_passed': self.vehicles_passed
        }
    
    def get_metrics(self):
        """Get performance metrics"""
        return {
            'total_vehicles': int(np.sum(self.vehicle_counts)),
            'average_queue_length': float(np.mean(self.vehicle_counts)),
            'max_queue_length': int(np.max(self.vehicle_counts)),
            'vehicles_passed': self.vehicles_passed,
            'average_wait_time': self.total_wait_time / max(self.vehicles_passed, 1)
        }
