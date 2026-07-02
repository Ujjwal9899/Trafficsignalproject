// Animated Traffic Visualization Engine

class TrafficAnimator {
    constructor(canvasId) {
        this.canvas = document.getElementById(canvasId);
        this.vehicles = [];
        this.pedestrians = [];
        this.lights = {};
        this.animationSpeed = 1;
        this.vehicleIdCounter = 0;
        this.pedestrianIdCounter = 0;
        
        this.initializeScene();
        this.startAnimation();
    }
    
    initializeScene() {
        // Create roads
        this.createRoads();
        
        // Create traffic lights
        this.createTrafficLights();
        
        // Create buildings
        this.createBuildings();
        
        // Create trees
        this.createTrees();
        
        // Create crosswalks
        this.createCrosswalks();
        
        // Initialize queue counters
        this.createQueueCounters();
    }
    
    createRoads() {
        const horizontal = document.createElement('div');
        horizontal.className = 'road road-horizontal';
        this.canvas.appendChild(horizontal);
        
        const vertical = document.createElement('div');
        vertical.className = 'road road-vertical';
        this.canvas.appendChild(vertical);
        
        // Add lane markings
        for (let i = 0; i < 10; i++) {
            const marking = document.createElement('div');
            marking.className = 'lane-marking marking-horizontal';
            marking.style.left = `${i * 100}px`;
            marking.style.animationDelay = `${i * 0.2}s`;
            horizontal.appendChild(marking);
        }
    }
    
    createTrafficLights() {
        const positions = [
            { id: 'north', left: '48%', top: '35%' },
            { id: 'south', left: '52%', top: '65%' },
            { id: 'east', left: '65%', top: '48%' },
            { id: 'west', left: '35%', top: '52%' }
        ];
        
        positions.forEach(pos => {
            const light = document.createElement('div');
            light.className = 'traffic-light';
            light.id = `light-${pos.id}`;
            light.style.left = pos.left;
            light.style.top = pos.top;
            
            ['red', 'yellow', 'green'].forEach(color => {
                const bulb = document.createElement('div');
                bulb.className = `light ${color === 'red' ? 'red' : ''}`;
                bulb.dataset.color = color;
                light.appendChild(bulb);
            });
            
            this.canvas.appendChild(light);
            this.lights[pos.id] = light;
        });
    }
    
    createBuildings() {
        const buildings = [
            { left: '5%', top: '5%', width: '25%', height: '30%' },
            { right: '5%', top: '5%', width: '25%', height: '30%' },
            { left: '5%', bottom: '5%', width: '25%', height: '30%' },
            { right: '5%', bottom: '5%', width: '25%', height: '30%' }
        ];
        
        buildings.forEach(style => {
            const building = document.createElement('div');
            building.className = 'building';
            Object.assign(building.style, style);
            this.canvas.appendChild(building);
        });
    }
    
    createTrees() {
        const treePositions = [
            { left: '32%', top: '10%' },
            { right: '32%', top: '10%' },
            { left: '32%', bottom: '10%' },
            { right: '32%', bottom: '10%' }
        ];
        
        treePositions.forEach(pos => {
            const tree = document.createElement('div');
            tree.className = 'tree';
            tree.textContent = '🌳';
            Object.assign(tree.style, pos);
            this.canvas.appendChild(tree);
        });
    }
    
    createCrosswalks() {
        const crosswalks = [
            { className: 'crosswalk-horizontal', left: '45%', top: '40%' },
            { className: 'crosswalk-horizontal', left: '45%', bottom: '40%' },
            { className: 'crosswalk-vertical', left: '40%', top: '45%' },
            { className: 'crosswalk-vertical', right: '40%', top: '45%' }
        ];
        
        crosswalks.forEach(cw => {
            const crosswalk = document.createElement('div');
            crosswalk.className = `crosswalk ${cw.className}`;
            Object.assign(crosswalk.style, { left: cw.left, top: cw.top, right: cw.right, bottom: cw.bottom });
            this.canvas.appendChild(crosswalk);
        });
    }
    
    createQueueCounters() {
        const positions = [
            { id: 'north-queue', left: '48%', top: '25%', direction: 'North' },
            { id: 'south-queue', left: '52%', top: '75%', direction: 'South' },
            { id: 'east-queue', left: '75%', top: '48%', direction: 'East' },
            { id: 'west-queue', left: '25%', top: '52%', direction: 'West' }
        ];
        
        positions.forEach(pos => {
            const counter = document.createElement('div');
            counter.className = 'queue-counter';
            counter.id = pos.id;
            counter.style.left = pos.left;
            counter.style.top = pos.top;
            counter.textContent = `${pos.direction}: 0`;
            this.canvas.appendChild(counter);
        });
    }
    
    spawnVehicle(direction, lane) {
        const vehicle = document.createElement('div');
        const types = ['car', 'bus', 'truck'];
        const emojis = ['🚗', '🚌', '🚚'];
        const type = types[Math.floor(Math.random() * types.length)];
        
        vehicle.className = `vehicle ${type}`;
        vehicle.textContent = emojis[types.indexOf(type)];
        vehicle.dataset.id = this.vehicleIdCounter++;
        vehicle.dataset.direction = direction;
        vehicle.dataset.lane = lane;
        
        // Set initial position based on direction
        switch(direction) {
            case 'north':
                vehicle.style.left = '48%';
                vehicle.style.top = '100%';
                break;
            case 'south':
                vehicle.style.left = '52%';
                vehicle.style.top = '-5%';
                break;
            case 'east':
                vehicle.style.left = '-5%';
                vehicle.style.top = '48%';
                break;
            case 'west':
                vehicle.style.left = '100%';
                vehicle.style.top = '52%';
                break;
        }
        
        this.canvas.appendChild(vehicle);
        this.vehicles.push(vehicle);
    }
    
    spawnPedestrian() {
        const pedestrian = document.createElement('div');
        pedestrian.className = 'pedestrian';
        pedestrian.textContent = Math.random() > 0.5 ? '🚶' : '🚶‍♀️';
        pedestrian.dataset.id = this.pedestrianIdCounter++;
        
        // Random starting position at crosswalk
        const positions = [
            { left: '42%', top: '48%', direction: 'right' },
            { left: '58%', top: '52%', direction: 'left' }
        ];
        const pos = positions[Math.floor(Math.random() * positions.length)];
        
        pedestrian.style.left = pos.left;
        pedestrian.style.top = pos.top;
        pedestrian.dataset.direction = pos.direction;
        
        this.canvas.appendChild(pedestrian);
        this.pedestrians.push(pedestrian);
    }
    
    moveVehicles() {
        this.vehicles.forEach((vehicle, index) => {
            const direction = vehicle.dataset.direction;
            const currentLeft = parseFloat(vehicle.style.left);
            const currentTop = parseFloat(vehicle.style.top);
            const speed = this.animationSpeed * 0.5;
            
            let newLeft = currentLeft;
            let newTop = currentTop;
            let remove = false;
            
            switch(direction) {
                case 'north':
                    newTop = currentTop - speed;
                    if (newTop < -10) remove = true;
                    break;
                case 'south':
                    newTop = currentTop + speed;
                    if (newTop > 110) remove = true;
                    break;
                case 'east':
                    newLeft = currentLeft + speed;
                    if (newLeft > 110) remove = true;
                    break;
                case 'west':
                    newLeft = currentLeft - speed;
                    if (newLeft < -10) remove = true;
                    break;
            }
            
            if (remove) {
                vehicle.remove();
                this.vehicles.splice(index, 1);
            } else {
                vehicle.style.left = `${newLeft}%`;
                vehicle.style.top = `${newTop}%`;
            }
        });
    }
    
    movePedestrians() {
        this.pedestrians.forEach((ped, index) => {
            const direction = ped.dataset.direction;
            const currentLeft = parseFloat(ped.style.left);
            const speed = this.animationSpeed * 0.3;
            
            let newLeft = currentLeft;
            let remove = false;
            
            if (direction === 'right') {
                newLeft = currentLeft + speed;
                if (newLeft > 58) remove = true;
            } else {
                newLeft = currentLeft - speed;
                if (newLeft < 42) remove = true;
            }
            
            if (remove) {
                ped.remove();
                this.pedestrians.splice(index, 1);
            } else {
                ped.style.left = `${newLeft}%`;
            }
        });
    }
    
    updateTrafficLights(signals) {
        if (!signals) return;
        
        const directions = ['north', 'south', 'east', 'west'];
        directions.forEach((dir, index) => {
            const light = this.lights[dir];
            if (!light) return;
            
            const isGreen = signals[Math.floor(index / 2)] === (index < 2 ? 'NS' : 'EW');
            const bulbs = light.querySelectorAll('.light');
            
            bulbs.forEach(bulb => {
                bulb.classList.remove('red', 'green');
                if (bulb.dataset.color === 'red' && !isGreen) {
                    bulb.classList.add('red');
                } else if (bulb.dataset.color === 'green' && isGreen) {
                    bulb.classList.add('green');
                }
            });
        });
    }
    
    updateQueueCounters(state) {
        if (!state || !state.queues) return;
        
        const directions = ['north', 'south', 'east', 'west'];
        state.queues.forEach((intersection, i) => {
            intersection.forEach((count, lane) => {
                if (lane < 4) {
                    const counter = document.getElementById(`${directions[lane]}-queue`);
                    if (counter) {
                        const dir = directions[lane].charAt(0).toUpperCase() + directions[lane].slice(1);
                        counter.textContent = `${dir}: ${count}`;
                        counter.style.color = count > 20 ? '#ff4444' : count > 10 ? '#ffeb3b' : '#4caf50';
                    }
                }
            });
        });
    }
    
    startAnimation() {
        setInterval(() => {
            this.moveVehicles();
            this.movePedestrians();
            
            // Spawn new vehicles randomly
            if (Math.random() < 0.1) {
                const directions = ['north', 'south', 'east', 'west'];
                const dir = directions[Math.floor(Math.random() * directions.length)];
                this.spawnVehicle(dir, 0);
            }
            
            // Spawn pedestrians randomly
            if (Math.random() < 0.05) {
                this.spawnPedestrian();
            }
        }, 50);
    }
    
    setSpeed(speed) {
        this.animationSpeed = speed;
    }
}

// Export for use
window.TrafficAnimator = TrafficAnimator;
