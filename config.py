# Configuration for Traffic Signal Optimization System

# Simulation Parameters
NUM_INTERSECTIONS = 4
MAX_VEHICLES_PER_LANE = 50
VEHICLE_ARRIVAL_RATE = 0.3  # Probability of vehicle arrival per time step
SIMULATION_STEPS = 1000

# Signal Timing Parameters
MIN_GREEN_TIME = 10  # seconds
MAX_GREEN_TIME = 60  # seconds
YELLOW_TIME = 3      # seconds

# AI Model Parameters
DQN_LEARNING_RATE = 0.001
DQN_GAMMA = 0.95
DQN_EPSILON_START = 1.0
DQN_EPSILON_MIN = 0.01
DQN_EPSILON_DECAY = 0.995
DQN_BATCH_SIZE = 32
DQN_MEMORY_SIZE = 10000

LSTM_SEQUENCE_LENGTH = 10
LSTM_EPOCHS = 50
LSTM_BATCH_SIZE = 32

# Server Configuration
HOST = '0.0.0.0'
PORT = 5000
DEBUG = True
