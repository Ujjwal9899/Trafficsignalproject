import numpy as np
import tensorflow as tf
from tensorflow import keras
from tensorflow.keras import layers
from collections import deque
import random
import config

class DQNAgent:
    """Deep Q-Network agent for traffic signal optimization"""
    
    def __init__(self, state_size, action_size):
        self.state_size = state_size
        self.action_size = action_size
        self.memory = deque(maxlen=config.DQN_MEMORY_SIZE)
        self.epsilon = config.DQN_EPSILON_START
        self.model = self._build_model()
        self.target_model = self._build_model()
        self.update_target_model()
    
    def _build_model(self):
        """Build neural network"""
        model = keras.Sequential([
            layers.Dense(128, activation='relu', input_shape=(self.state_size,)),
            layers.Dropout(0.2),
            layers.Dense(128, activation='relu'),
            layers.Dropout(0.2),
            layers.Dense(64, activation='relu'),
            layers.Dense(self.action_size, activation='linear')
        ])
        model.compile(optimizer=keras.optimizers.Adam(config.DQN_LEARNING_RATE),
                     loss='mse')
        return model
    
    def update_target_model(self):
        """Update target network"""
        self.target_model.set_weights(self.model.get_weights())
    
    def remember(self, state, action, reward, next_state, done):
        """Store experience"""
        self.memory.append((state, action, reward, next_state, done))
    
    def act(self, state):
        """Choose action"""
        if np.random.random() <= self.epsilon:
            return [random.randrange(6) for _ in range(self.action_size)]
        
        q_values = self.model.predict(state.reshape(1, -1), verbose=0)
        return [int(np.argmax(q)) for q in q_values[0].reshape(-1, 6)]
    
    def replay(self, batch_size):
        """Train on batch"""
        if len(self.memory) < batch_size:
            return 0
        
        minibatch = random.sample(self.memory, batch_size)
        total_loss = 0
        
        for state, action, reward, next_state, done in minibatch:
            target = reward
            if not done:
                target += config.DQN_GAMMA * np.max(
                    self.target_model.predict(next_state.reshape(1, -1), verbose=0)
                )
            
            target_f = self.model.predict(state.reshape(1, -1), verbose=0)
            target_f[0] = target
            
            history = self.model.fit(state.reshape(1, -1), target_f, epochs=1, verbose=0)
            total_loss += history.history['loss'][0]
        
        if self.epsilon > config.DQN_EPSILON_MIN:
            self.epsilon *= config.DQN_EPSILON_DECAY
        
        return total_loss / batch_size


class TrafficPredictor:
    """LSTM model for traffic prediction"""
    
    def __init__(self, sequence_length=10):
        self.sequence_length = sequence_length
        self.model = None
    
    def build_model(self, input_features):
        """Build LSTM model"""
        self.model = keras.Sequential([
            layers.LSTM(64, return_sequences=True, input_shape=(self.sequence_length, input_features)),
            layers.Dropout(0.2),
            layers.LSTM(32),
            layers.Dropout(0.2),
            layers.Dense(16, activation='relu'),
            layers.Dense(input_features)
        ])
        self.model.compile(optimizer='adam', loss='mse', metrics=['mae'])
        return self.model
    
    def prepare_sequences(self, data):
        """Prepare sequences for training"""
        X, y = [], []
        for i in range(len(data) - self.sequence_length):
            X.append(data[i:i + self.sequence_length])
            y.append(data[i + self.sequence_length])
        return np.array(X), np.array(y)
    
    def predict_traffic(self, recent_data):
        """Predict future traffic"""
        if self.model is None:
            return None
        sequence = recent_data[-self.sequence_length:]
        prediction = self.model.predict(sequence.reshape(1, self.sequence_length, -1), verbose=0)
        return prediction[0]
