import numpy as np
from traffic_environment import TrafficEnvironment
from models import DQNAgent, TrafficPredictor
import config
import pickle

def train_dqn_agent(episodes=100):
    """Train DQN agent"""
    print("🚀 Training DQN Agent for Traffic Signal Optimization...")
    
    env = TrafficEnvironment(config.NUM_INTERSECTIONS)
    state_size = config.NUM_INTERSECTIONS * 4
    action_size = config.NUM_INTERSECTIONS
    
    agent = DQNAgent(state_size, action_size)
    
    best_reward = -float('inf')
    
    for episode in range(episodes):
        state = env.reset()
        total_reward = 0
        
        for step in range(200):
            action = agent.act(state)
            next_state, reward, done, info = env.step(action)
            
            agent.remember(state, action, reward, next_state, done)
            state = next_state
            total_reward += reward
            
            if len(agent.memory) > config.DQN_BATCH_SIZE:
                agent.replay(config.DQN_BATCH_SIZE)
            
            if done:
                break
        
        if episode % 10 == 0:
            agent.update_target_model()
        
        if total_reward > best_reward:
            best_reward = total_reward
            agent.model.save('models/dqn_model.h5')
        
        print(f"Episode {episode + 1}/{episodes} | Reward: {total_reward:.2f} | "
              f"Epsilon: {agent.epsilon:.3f} | Vehicles Passed: {info['vehicles_passed']}")
    
    print(f"✅ DQN Training Complete! Best Reward: {best_reward:.2f}")
    return agent

def train_lstm_predictor():
    """Train LSTM traffic predictor"""
    print("\n🚀 Training LSTM Traffic Predictor...")
    
    # Generate synthetic training data
    np.random.seed(42)
    time_steps = 1000
    num_features = config.NUM_INTERSECTIONS * 4
    
    # Simulate traffic patterns with peaks
    traffic_data = []
    for t in range(time_steps):
        hour = (t % 24)
        # Morning and evening rush hours
        rush_factor = 1.5 if (7 <= hour <= 9) or (17 <= hour <= 19) else 1.0
        base_traffic = np.random.poisson(15 * rush_factor, num_features)
        traffic_data.append(base_traffic)
    
    traffic_data = np.array(traffic_data)
    
    predictor = TrafficPredictor(config.LSTM_SEQUENCE_LENGTH)
    predictor.build_model(num_features)
    
    X, y = predictor.prepare_sequences(traffic_data)
    
    history = predictor.model.fit(
        X, y,
        epochs=config.LSTM_EPOCHS,
        batch_size=config.LSTM_BATCH_SIZE,
        validation_split=0.2,
        verbose=1
    )
    
    predictor.model.save('models/lstm_model.h5')
    print(f"✅ LSTM Training Complete! Final Loss: {history.history['loss'][-1]:.4f}")
    
    return predictor

if __name__ == "__main__":
    import os
    os.makedirs('models', exist_ok=True)
    
    # Train both models
    dqn_agent = train_dqn_agent(episodes=100)
    lstm_predictor = train_lstm_predictor()
    
    print("\n🎉 All models trained successfully!")
    print("📁 Models saved in 'models/' directory")
