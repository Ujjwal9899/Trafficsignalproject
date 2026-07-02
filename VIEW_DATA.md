# 📊 How to View and Save Your Traffic Simulation Data

## 🎯 Where is the Data?

Your simulation data is stored in 3 places:

### 1️⃣ **Live Dashboard** (Real-time viewing)
- Open your browser at `http://localhost:5000`
- Watch live charts and metrics update as simulation runs
- See traffic flow, wait times, and queue lengths

### 2️⃣ **Exported Files** (Save for later)
After running a simulation, click these buttons in the dashboard:

**💾 Export JSON** - Gets a detailed JSON file with:
- All simulation steps
- Complete metrics
- Traffic states
- Signal timings
- Perfect for analysis or sharing

**📊 Export CSV** - Gets a spreadsheet-friendly CSV with:
- Step-by-step metrics
- Timestamps
- Performance data
- Open in Excel, Google Sheets, or any spreadsheet app

### 3️⃣ **Exports Folder** (Saved on your computer)
Files are automatically saved to:
```
C:\Users\Ujjwa\OneDrive\Desktop\trafficsignal\exports\
```

File names include date and time:
- `traffic_sim_20260703_142530.json`
- `traffic_sim_20260703_142530.csv`

## 📝 How to Use the Data

### View JSON File:
1. Go to `exports` folder
2. Open `.json` file in any text editor
3. Or use online JSON viewer: https://jsonviewer.stack.hu/

### View CSV File:
1. Go to `exports` folder  
2. Double-click `.csv` file
3. Opens in Excel or Google Sheets
4. Create your own charts and analysis!

## 🔍 What Data is Saved?

Each record contains:
- **Step Number**: Simulation time step
- **Timestamp**: When it happened
- **Reward**: AI performance score
- **Total Vehicles**: Cars in system
- **Vehicles Passed**: Cars that completed journey
- **Average Wait Time**: How long cars waited
- **Average Queue Length**: Traffic congestion level
- **Efficiency**: System performance (0-100%)
- **Signal States**: Which lights were green
- **Traffic Queues**: Vehicles at each intersection

## 🎨 View Data via API

You can also access data programmatically:

**View recent data:**
```
http://localhost:5000/api/data/view
```

**Get metrics:**
```
http://localhost:5000/api/metrics
```

**Get current status:**
```
http://localhost:5000/api/status
```

## 💡 Tips

1. **Run longer simulations** for more data (let it run 2-3 minutes)
2. **Export after each run** to compare different scenarios
3. **Use CSV** if you want to analyze in Excel
4. **Use JSON** if you want complete detailed data
5. **Check exports folder** - all your files are saved there!

## 📈 Example Analysis

Open CSV in Excel and create:
- Line chart of wait times over time
- Bar chart comparing efficiency
- Scatter plot of vehicles vs queue length
- Pivot tables for statistical summaries

## 🚀 Quick Steps

1. Run simulation (click Start)
2. Let it run for a few minutes
3. Click Stop
4. Click "Export JSON" or "Export CSV"
5. File downloads to `exports` folder
6. Open and analyze!

Your data is automatically saved every step of the simulation! 📊✨
