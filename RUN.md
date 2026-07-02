# 🚀 How to Run the AI Traffic Signal Optimization System

## Step 1: Install Python Dependencies

Open your terminal/command prompt in the project folder and run:

```bash
pip install -r requirements.txt
```

This will install all necessary packages:
- TensorFlow (for AI models)
- Flask (for web server)
- NumPy, Pandas (for data processing)
- And other dependencies

## Step 2: Train the AI Models

Before running the system, you need to train the machine learning models:

```bash
python train_models.py
```

This will:
- Train the DQN (Deep Q-Network) agent for traffic optimization
- Train the LSTM model for traffic prediction
- Save models in the `models/` directory
- Takes about 5-10 minutes to complete

You'll see output like:
```
🚀 Training DQN Agent for Traffic Signal Optimization...
Episode 1/100 | Reward: 1250.50 | Epsilon: 0.995
...
✅ DQN Training Complete!
🚀 Training LSTM Traffic Predictor...
✅ LSTM Training Complete!
```

## Step 3: Start the Application

Once training is complete, start the web server:

```bash
python app.py
```

You'll see:
```
🚦 Starting AI Traffic Signal Optimization System...
✅ DQN model loaded
✅ LSTM model loaded
🌐 Server running on http://localhost:5000
```

## Step 4: Open the Dashboard

Open your web browser and go to:
```
http://localhost:5000
```

## Step 5: Use the System

1. **Click "Start Simulation"** - The AI will start optimizing traffic signals in real-time
2. **Watch the Magic** - See the traffic flow, signal timings, and performance metrics update live
3. **Click "Stop Simulation"** - Pause the simulation anytime
4. **Click "Reset"** - Clear all data and start fresh

## 🎨 What You'll See

- **Traffic Intersections**: Live view of vehicle counts at 4 intersections
- **AI Signal Control**: Dynamic signal timings optimized by DQN
- **Real-time Charts**: Traffic flow and wait time graphs
- **Performance Metrics**: Efficiency, throughput, and queue statistics

## 🔧 Troubleshooting

**Problem: ModuleNotFoundError**
- Solution: Make sure you ran `pip install -r requirements.txt`

**Problem: Model not found error**
- Solution: Run `python train_models.py` first

**Problem: Port already in use**
- Solution: Change PORT in `config.py` to a different number (e.g., 5001)

**Problem: TensorFlow errors on Windows**
- Solution: Install Visual C++ Redistributable from Microsoft

## 📱 System Requirements

- Python 3.8 or higher
- 4GB RAM minimum
- Modern web browser (Chrome, Firefox, Edge)
- Internet connection (for first-time package installation)

## 🎯 Project Features

✅ Deep Q-Network (DQN) for reinforcement learning
✅ LSTM for traffic prediction
✅ Real-time visualization dashboard
✅ Multiple intersections simulation
✅ Performance metrics tracking
✅ Beautiful, responsive UI

Enjoy your AI-powered traffic optimization system! 🚦✨
