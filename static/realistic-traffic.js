// Realistic Traffic Simulation with IoT Sensors and Cameras
class RealisticTrafficSimulator {
    constructor(canvasId) {
        this.canvas = document.getElementById(canvasId);
        this.vehicles = [];
        this.pedestrians = [];
        this.cameras = {};
        this.trafficLights = {};
        this.animationSpeed = 1;
        this.vehicleIdCounter = 0;
        this.pedestrianIdCounter = 0;
        this.detectedVehicles = new Set();
        this.currentPhase = 'NS_GREEN';
        this.phaseTimer = 0;
        this.phaseDurations = {
            'NS_GREEN': 180, 'NS_YELLOW': 60,
            'EW_GREEN': 180, 'EW_YELLOW': 60,
            'PED_CROSS': 120
        };
        this.initializeScene();
        this.startSimulation();
    }
    
    initializeScene() {
        this.canvas.innerHTML = '';
        this.createGrassAreas();
        this.createRealisticRoads();
        this.createZebraCrossings();
        this.createIoTCameras();
        this.createRealisticTrafficLights();
        this.createSensorPanel();
        this.createEnvironment();
    }
    
    createGrassAreas() {
        const areas = [
            { left: '0', top: '0', width: '40%', height: '40%' },
            { right: '0', top: '0', width: '40%', height: '40%' },
            { left: '0', bottom: '0', width: '40%', height: '40%' },
            { right: '0', bottom: '0', width: '40%', height: '40%' }
        ];
        areas.forEach(style => {
            const grass = document.createElement('div');
            grass.className = 'grass-area';
            Object.assign(grass.style, style, {
                position: 'absolute',
                background: 'linear-gradient(135deg, #2d5016, #3d6b1f)'
            });
            this.canvas.appendChild(grass);
        });
    }
    
    createRealisticRoads() {
        const roadH = document.createElement('div');
        roadH.className = 'realistic-road road-h';
        this.canvas.appendChild(roadH);
        const roadV = document.createElement('div');
        roadV.className = 'realistic-road road-v';
        this.canvas.appendChild(roadV);
    }
    
    createZebraCrossings() {
        const crossings = [
            { left: '35%', top: '40%', width: '10%', height: '20%', class: 'zebra-v' },
            { left: '55%', top: '40%', width: '10%', height: '20%', class: 'zebra-v' },
            { left: '40%', top: '35%', width: '20%', height: '10%', class: 'zebra-h' },
            { left: '40%', top: '55%', width: '20%', height: '10%', class: 'zebra-h' }
        ];
        crossings.forEach(style => {
            const crossing = document.createElement('div');
            crossing.className = `zebra-crossing ${style.class}`;
            Object.assign(crossing.style, {
                position: 'absolute', left: style.left, top: style.top,
                width: style.width, height: style.height, zIndex: '20'
            });
            const stripeCount = style.class === 'zebra-h' ? 8 : 10;
            for (let i = 0; i < stripeCount; i++) {
                const stripe = document.createElement('div');
                if (style.class === 'zebra-h') {
                    stripe.style.cssText = `position:absolute;left:${i*12.5}%;top:0;width:8%;height:100%;background:white;`;
                } else {
                    stripe.style.cssText = `position:absolute;left:0;top:${i*10}%;width:100%;height:6%;background:white;`;
                }
                crossing.appendChild(stripe);
            }
            this.canvas.appendChild(crossing);
        });
    }
    
    createIoTCameras() {
        const cameraPositions = [
            { id: 'cam-ne', left: '62%', top: '32%', zone: { left: '50%', top: '32%', width: '12%', height: '15%' } },
            { id: 'cam-nw', left: '38%', top: '32%', zone: { left: '38%', top: '32%', width: '12%', height: '15%' } },
            { id: 'cam-se', left: '62%', top: '68%', zone: { left: '50%', top: '53%', width: '12%', height: '15%' } },
            { id: 'cam-sw', left: '38%', top: '68%', zone: { left: '38%', top: '53%', width: '12%', height: '15%' } }
        ];
        cameraPositions.forEach(cam => {
            const camera = document.createElement('div');
            camera.className = 'iot-camera';
            camera.id = cam.id;
            camera.textContent = '📷';
            camera.style.left = cam.left;
            camera.style.top = cam.top;
            this.canvas.appendChild(camera);
            const zone = document.createElement('div');
            zone.className = 'detection-zone';
            zone.id = `zone-${cam.id}`;
            Object.assign(zone.style, { position: 'absolute', ...cam.zone });
            this.canvas.appendChild(zone);
            this.cameras[cam.id] = { element: camera, zone: zone, zoneRect: cam.zone };
        });
    }
    
    createRealisticTrafficLights() {
        const lightPositions = [
            { id: 'light-n', left: '48%', top: '33%', direction: 'north' },
            { id: 'light-s', left: '52%', top: '67%', direction: 'south' },
            { id: 'light-e', left: '67%', top: '48%', direction: 'east' },
            { id: 'light-w', left: '33%', top: '52%', direction: 'west' }
        ];
        lightPositions.forEach(pos => {
            const light = document.createElement('div');
            light.className = 'realistic-light';
            light.id = pos.id;
            light.style.left = pos.left;
            light.style.top = pos.top;
            ['red', 'yellow', 'green'].forEach(color => {
                const bulb = document.createElement('div');
                bulb.className = `light-bulb ${color}-bulb`;
                bulb.dataset.color = color;
                light.appendChild(bulb);
            });
            const pole = document.createElement('div');
            pole.className = 'light-pole';
            light.appendChild(pole);
            this.canvas.appendChild(light);
            this.trafficLights[pos.direction] = light;
        });
    }
    
    createSensorPanel() {
        const panel = document.createElement('div');
        panel.className = 'sensor-panel';
        panel.innerHTML = `<h4>🎥 IoT Monitoring System</h4><div class="sensor-data">
            <div class="sensor-row"><span class="sensor-label">Camera NE:</span><span class="sensor-value" id="cam-ne-status">Idle</span></div>
            <div class="sensor-row"><span class="sensor-label">Camera NW:</span><span class="sensor-value" id="cam-nw-status">Idle</span></div>
            <div class="sensor-row"><span class="sensor-label">Camera SE:</span><span class="sensor-value" id="cam-se-status">Idle</span></div>
            <div class="sensor-row"><span class="sensor-label">Camera SW:</span><span class="sensor-value" id="cam-sw-status">Idle</span></div>
            <div class="sensor-row"><span class="sensor-label">Phase:</span><span class="sensor-value" id="traffic-phase">NS GREEN</span></div>
            <div class="sensor-row"><span class="sensor-label">Detected:</span><span class="sensor-value" id="detected-count">0</span></div>
        </div>`;
        this.canvas.appendChild(panel);
    }
    
    createEnvironment() {
        const treePositions = [
            { left: '10%', top: '10%' }, { left: '20%', top: '15%' },
            { left: '80%', top: '10%' }, { left: '90%', top: '15%' },
            { left: '10%', top: '85%' }, { left: '20%', top: '80%' },
            { left: '80%', top: '85%' }, { left: '90%', top: '80%' }
        ];
        treePositions.forEach(pos => {
            const tree = document.createElement('div');
            tree.textContent = '🌳';
            tree.style.cssText = `position:absolute;left:${pos.left};top:${pos.top};font-size:35px;z-index:5;`;
            this.canvas.appendChild(tree);
        });
    }
    
    spawnVehicle(direction) {
        const vehicle = document.createElement('div');
        vehicle.className = 'real-vehicle';
        vehicle.dataset.id = this.vehicleIdCounter++;
        vehicle.dataset.direction = direction;
        vehicle.dataset.stopped = 'false';
        vehicle.dataset.speed = (2 + Math.random() * 2).toFixed(1);
        const carBody = this.createCarBody();
        vehicle.appendChild(carBody);
        const positions = {
            north: { left: '48%', top: '100%' }, south: { left: '52%', top: '-10%' },
            east: { left: '-10%', top: '48%' }, west: { left: '100%', top: '52%' }
        };
        const pos = positions[direction];
        vehicle.style.left = pos.left;
        vehicle.style.top = pos.top;
        this.canvas.appendChild(vehicle);
        this.vehicles.push(vehicle);
    }
    
    createCarBody() {
        const colors = ['#e74c3c', '#3498db', '#2ecc71', '#f39c12', '#9b59b6', '#1abc9c'];
        const color = colors[Math.floor(Math.random() * colors.length)];
        const darkColor = this.darkenColor(color);
        const body = document.createElement('div');
        body.className = 'car-body';
        body.innerHTML = `<div class="car-top" style="background:linear-gradient(135deg,${color},${darkColor})"></div>
            <div class="car-main" style="background:linear-gradient(135deg,${color},${darkColor})">
                <div class="car-window"></div>
                <div class="car-lights"><div class="headlight"></div><div class="headlight"></div></div>
            </div><div class="car-wheels"><div class="wheel rotating"></div><div class="wheel rotating"></div></div>`;
        return body;
    }
    
    darkenColor(color) {
        const hex = color.replace('#', '');
        const r = Math.max(0, parseInt(hex.substr(0, 2), 16) - 40);
        const g = Math.max(0, parseInt(hex.substr(2, 2), 16) - 40);
        const b = Math.max(0, parseInt(hex.substr(4, 2), 16) - 40);
        return `#${r.toString(16).padStart(2,'0')}${g.toString(16).padStart(2,'0')}${b.toString(16).padStart(2,'0')}`;
    }
    
    spawnPedestrian() {
        const ped = document.createElement('div');
        ped.className = 'real-pedestrian';
        ped.textContent = Math.random() > 0.5 ? '🚶' : '🚶‍♀️';
        ped.dataset.id = this.pedestrianIdCounter++;
        ped.dataset.waiting = 'true';
        const startPositions = [
            { left: '34%', top: '50%', direction: 'right', targetLeft: '66%' },
            { left: '66%', top: '50%', direction: 'left', targetLeft: '34%' }
        ];
        const pos = startPositions[Math.floor(Math.random() * startPositions.length)];
        ped.style.left = pos.left;
        ped.style.top = pos.top;
        ped.dataset.direction = pos.direction;
        ped.dataset.targetLeft = pos.targetLeft;
        this.canvas.appendChild(ped);
        this.pedestrians.push(ped);
    }

    updateTrafficPhase() {
        this.phaseTimer++;
        if (this.phaseTimer >= this.phaseDurations[this.currentPhase]) {
            this.phaseTimer = 0;
            const phaseOrder = ['NS_GREEN', 'NS_YELLOW', 'PED_CROSS', 'EW_GREEN', 'EW_YELLOW', 'PED_CROSS'];
            const currentIndex = phaseOrder.indexOf(this.currentPhase);
            this.currentPhase = phaseOrder[(currentIndex + 1) % phaseOrder.length];
        }
        this.updateTrafficLightDisplay();
        const phaseDisplay = document.getElementById('traffic-phase');
        if (phaseDisplay) {
            phaseDisplay.textContent = this.currentPhase.replace('_', ' ');
            phaseDisplay.style.color = this.currentPhase.includes('GREEN') ? '#4caf50' : 
                                        this.currentPhase.includes('YELLOW') ? '#ffeb3b' : '#e74c3c';
        }
    }
    
    updateTrafficLightDisplay() {
        const nsGreen = this.currentPhase === 'NS_GREEN';
        const nsYellow = this.currentPhase === 'NS_YELLOW';
        const ewGreen = this.currentPhase === 'EW_GREEN';
        const ewYellow = this.currentPhase === 'EW_YELLOW';
        const pedCross = this.currentPhase === 'PED_CROSS';
        ['north', 'south'].forEach(dir => {
            const light = this.trafficLights[dir];
            if (light) {
                const bulbs = light.querySelectorAll('.light-bulb');
                bulbs.forEach(bulb => {
                    bulb.className = 'light-bulb';
                    if (bulb.dataset.color === 'green' && (nsGreen || pedCross)) {
                        bulb.classList.add('green-on');
                    } else if (bulb.dataset.color === 'yellow' && nsYellow) {
                        bulb.classList.add('yellow-on');
                    } else if (bulb.dataset.color === 'red' && (ewGreen || ewYellow)) {
                        bulb.classList.add('red-on');
                    }
                });
            }
        });
        ['east', 'west'].forEach(dir => {
            const light = this.trafficLights[dir];
            if (light) {
                const bulbs = light.querySelectorAll('.light-bulb');
                bulbs.forEach(bulb => {
                    bulb.className = 'light-bulb';
                    if (bulb.dataset.color === 'green' && ewGreen) {
                        bulb.classList.add('green-on');
                    } else if (bulb.dataset.color === 'yellow' && ewYellow) {
                        bulb.classList.add('yellow-on');
                    } else if (bulb.dataset.color === 'red' && (nsGreen || nsYellow || pedCross)) {
                        bulb.classList.add('red-on');
                    }
                });
            }
        });
    }
    
    moveVehicles() {
        this.vehicles.forEach((vehicle, index) => {
            const direction = vehicle.dataset.direction;
            let currentLeft = parseFloat(vehicle.style.left);
            let currentTop = parseFloat(vehicle.style.top);
            const baseSpeed = parseFloat(vehicle.dataset.speed) * this.animationSpeed * 0.3;
            let shouldStop = false;
            let remove = false;
            if (direction === 'north' || direction === 'south') {
                if ((direction === 'north' && currentTop < 52 && currentTop > 35) ||
                    (direction === 'south' && currentTop > 35 && currentTop < 52)) {
                    if (this.currentPhase !== 'NS_GREEN') shouldStop = true;
                }
            } else {
                if ((direction === 'east' && currentLeft > 35 && currentLeft < 52) ||
                    (direction === 'west' && currentLeft < 65 && currentLeft > 48)) {
                    if (this.currentPhase !== 'EW_GREEN') shouldStop = true;
                }
            }
            if (!shouldStop) {
                vehicle.classList.remove('stopped');
                vehicle.dataset.stopped = 'false';
                const wheels = vehicle.querySelectorAll('.wheel');
                wheels.forEach(w => w.classList.add('rotating'));
                switch(direction) {
                    case 'north':
                        currentTop -= baseSpeed;
                        if (currentTop < -10) remove = true;
                        break;
                    case 'south':
                        currentTop += baseSpeed;
                        if (currentTop > 110) remove = true;
                        break;
                    case 'east':
                        currentLeft += baseSpeed;
                        if (currentLeft > 110) remove = true;
                        break;
                    case 'west':
                        currentLeft -= baseSpeed;
                        if (currentLeft < -10) remove = true;
                        break;
                }
                vehicle.style.left = `${currentLeft}%`;
                vehicle.style.top = `${currentTop}%`;
            } else {
                vehicle.classList.add('stopped');
                vehicle.dataset.stopped = 'true';
                const wheels = vehicle.querySelectorAll('.wheel');
                wheels.forEach(w => w.classList.remove('rotating'));
            }
            this.checkCameraDetection(vehicle, currentLeft, currentTop);
            if (remove) {
                vehicle.remove();
                this.vehicles.splice(index, 1);
                this.detectedVehicles.delete(vehicle.dataset.id);
            }
        });
    }
    
    checkCameraDetection(vehicle, left, top) {
        const vehicleId = vehicle.dataset.id;
        let detected = false;
        Object.entries(this.cameras).forEach(([camId, cam]) => {
            const zone = cam.zoneRect;
            const zoneLeft = parseFloat(zone.left);
            const zoneTop = parseFloat(zone.top);
            const zoneRight = zoneLeft + parseFloat(zone.width);
            const zoneBottom = zoneTop + parseFloat(zone.height);
            if (left >= zoneLeft && left <= zoneRight && top >= zoneTop && top <= zoneBottom) {
                detected = true;
                cam.element.classList.add('active', 'detecting');
                cam.zone.classList.add('active');
                const statusEl = document.getElementById(`${camId}-status`);
                if (statusEl) {
                    statusEl.textContent = `Vehicle #${vehicleId} ✓`;
                    statusEl.classList.add('alert');
                }
                this.detectedVehicles.add(vehicleId);
            } else {
                if (!this.isAnyVehicleInZone(camId)) {
                    cam.element.classList.remove('active', 'detecting');
                    cam.zone.classList.remove('active');
                    const statusEl = document.getElementById(`${camId}-status`);
                    if (statusEl) {
                        statusEl.textContent = 'Idle';
                        statusEl.classList.remove('alert');
                    }
                }
            }
        });
        const countEl = document.getElementById('detected-count');
        if (countEl) {
            countEl.textContent = this.detectedVehicles.size;
        }
    }
    
    isAnyVehicleInZone(camId) {
        const cam = this.cameras[camId];
        const zone = cam.zoneRect;
        const zoneLeft = parseFloat(zone.left);
        const zoneTop = parseFloat(zone.top);
        const zoneRight = zoneLeft + parseFloat(zone.width);
        const zoneBottom = zoneTop + parseFloat(zone.height);
        return this.vehicles.some(v => {
            const left = parseFloat(v.style.left);
            const top = parseFloat(v.style.top);
            return left >= zoneLeft && left <= zoneRight && top >= zoneTop && top <= zoneBottom;
        });
    }
    
    movePedestrians() {
        this.pedestrians.forEach((ped, index) => {
            const waiting = ped.dataset.waiting === 'true';
            const canCross = this.currentPhase === 'PED_CROSS';
            if (waiting && canCross) {
                ped.dataset.waiting = 'false';
                ped.classList.add('walking');
            }
            if (!waiting) {
                const direction = ped.dataset.direction;
                const targetLeft = parseFloat(ped.dataset.targetLeft);
                let currentLeft = parseFloat(ped.style.left);
                const speed = this.animationSpeed * 0.2;
                if (direction === 'right') {
                    currentLeft += speed;
                    if (currentLeft >= targetLeft) {
                        ped.remove();
                        this.pedestrians.splice(index, 1);
                        return;
                    }
                } else {
                    currentLeft -= speed;
                    if (currentLeft <= targetLeft) {
                        ped.remove();
                        this.pedestrians.splice(index, 1);
                        return;
                    }
                }
                ped.style.left = `${currentLeft}%`;
            }
        });
    }
    
    startSimulation() {
        setInterval(() => {
            this.updateTrafficPhase();
            this.moveVehicles();
            this.movePedestrians();
            if (Math.random() < 0.08) {
                const directions = ['north', 'south', 'east', 'west'];
                const dir = directions[Math.floor(Math.random() * directions.length)];
                this.spawnVehicle(dir);
            }
            if (Math.random() < 0.03 && this.pedestrians.length < 5) {
                this.spawnPedestrian();
            }
        }, 50);
    }
    
    setSpeed(speed) {
        this.animationSpeed = speed;
    }
}

window.RealisticTrafficSimulator = RealisticTrafficSimulator;
