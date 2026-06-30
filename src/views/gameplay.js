/**
 * Gameplay View
 * Handles Three.js scene, camera, rendering, and game objects
 */

import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { GameEvents } from '../utils/events.js';
import { gameSession, GameState, startChallenge, transitionTo } from '../engine/state.js';

// Scene components
let scene, camera, renderer, controls;
let tank, turret, rail, obstacles = [];
let portTargets = [];
let mousePosition = new THREE.Vector2();

// Rail movement
let railCurve = null;
let tankProgress = 0;
const TANK_SPEED = 0.02; // Units per second along rail

// Scene state
let isInitialized = false;

/**
 * Initialize the gameplay scene
 */
export function initGameplay() {
    if (isInitialized) return;

    // Create scene
    scene = new THREE.Scene();
    scene.background = new THREE.Color(0x0a0a1a);
    scene.fog = new THREE.Fog(0x0a0a1a, 50, 200);

    // Create camera
    camera = new THREE.PerspectiveCamera(
        75,
        window.innerWidth / window.innerHeight,
        0.1,
        1000
    );
    camera.position.set(0, 5, 10);

    // Create renderer
    const canvas = document.getElementById('game-canvas');
    renderer = new THREE.WebGLRenderer({
        canvas,
        antialias: true
    });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    // Add orbit controls for free camera
    controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.05;
    controls.maxPolarAngle = Math.PI / 2.1; // Prevent going below ground
    controls.minDistance = 5;
    controls.maxDistance = 100;

    // Add lights
    setupLights();

    // Create ground
    createGround();

    // Create environment (buildings, walls, etc.)
    createEnvironment();

    // Create tank placeholder
    createTank();

    // Handle resize
    window.addEventListener('resize', onWindowResize);

    // Track mouse for turret aiming
    window.addEventListener('mousemove', onMouseMove);

    // Setup event listeners
    setupEventListeners();

    isInitialized = true;
    console.log('Gameplay scene initialized');
}

/**
 * Setup scene lighting
 */
function setupLights() {
    // Ambient light
    const ambient = new THREE.AmbientLight(0x404060, 0.5);
    scene.add(ambient);

    // Main directional light (sun)
    const sun = new THREE.DirectionalLight(0xffffff, 1);
    sun.position.set(50, 100, 50);
    sun.castShadow = true;
    sun.shadow.mapSize.width = 2048;
    sun.shadow.mapSize.height = 2048;
    sun.shadow.camera.near = 0.5;
    sun.shadow.camera.far = 500;
    sun.shadow.camera.left = -100;
    sun.shadow.camera.right = 100;
    sun.shadow.camera.top = 100;
    sun.shadow.camera.bottom = -100;
    scene.add(sun);

    // Accent lights
    const accent1 = new THREE.PointLight(0x00ff88, 0.5, 50);
    accent1.position.set(-20, 10, -30);
    scene.add(accent1);

    const accent2 = new THREE.PointLight(0x0088ff, 0.5, 50);
    accent2.position.set(20, 10, -60);
    scene.add(accent2);
}

/**
 * Create ground plane
 */
function createGround() {
    const groundGeo = new THREE.PlaneGeometry(500, 500);
    const groundMat = new THREE.MeshStandardMaterial({
        color: 0x1a1a2e,
        roughness: 0.8,
        metalness: 0.2
    });
    const ground = new THREE.Mesh(groundGeo, groundMat);
    ground.rotation.x = -Math.PI / 2;
    ground.position.y = -0.5;
    ground.receiveShadow = true;
    scene.add(ground);

    // Grid helper for visual reference
    const grid = new THREE.GridHelper(200, 50, 0x00ff88, 0x004422);
    grid.position.y = -0.4;
    scene.add(grid);
}

/**
 * Create environment scenery (buildings, walls, server racks, etc.)
 */
function createEnvironment() {
    // Create cyber city buildings along the sides
    const buildingColors = [0x1a1a3a, 0x2a2a4a, 0x1a2a3a, 0x2a3a4a, 0x3a3a5a];
    const glowColors = [0x00ff88, 0x0088ff, 0xff0088, 0x88ff00, 0x00ffff];

    // Left side buildings
    for (let i = 0; i < 15; i++) {
        createBuilding(
            -25 - Math.random() * 20,
            -i * 15 - Math.random() * 10,
            buildingColors[i % buildingColors.length],
            glowColors[i % glowColors.length]
        );
    }

    // Right side buildings
    for (let i = 0; i < 15; i++) {
        createBuilding(
            25 + Math.random() * 20,
            -i * 15 - Math.random() * 10,
            buildingColors[(i + 2) % buildingColors.length],
            glowColors[(i + 2) % glowColors.length]
        );
    }

    // Server rack clusters
    for (let i = 0; i < 10; i++) {
        const side = i % 2 === 0 ? -1 : 1;
        createServerRack(
            side * (15 + Math.random() * 5),
            -i * 20 - 10,
            glowColors[i % glowColors.length]
        );
    }

    // Decorative walls/barriers along the path
    createPathWalls();

    // Add floating data particles
    createDataParticles();

    // Add neon signs
    createNeonSigns();
}

/**
 * Create a cyber building
 */
function createBuilding(x, z, color, glowColor) {
    const height = 10 + Math.random() * 30;
    const width = 5 + Math.random() * 10;
    const depth = 5 + Math.random() * 10;

    const buildingGeo = new THREE.BoxGeometry(width, height, depth);
    const buildingMat = new THREE.MeshStandardMaterial({
        color: color,
        roughness: 0.7,
        metalness: 0.3
    });
    const building = new THREE.Mesh(buildingGeo, buildingMat);
    building.position.set(x, height / 2, z);
    building.castShadow = true;
    building.receiveShadow = true;
    scene.add(building);

    // Add glowing windows
    const windowRows = Math.floor(height / 3);
    const windowCols = Math.floor(width / 2);

    for (let row = 0; row < windowRows; row++) {
        for (let col = 0; col < windowCols; col++) {
            if (Math.random() > 0.3) { // 70% chance of lit window
                const windowGeo = new THREE.PlaneGeometry(1, 1.5);
                const windowMat = new THREE.MeshBasicMaterial({
                    color: glowColor,
                    transparent: true,
                    opacity: 0.6 + Math.random() * 0.4
                });
                const windowMesh = new THREE.Mesh(windowGeo, windowMat);

                // Position on front face
                windowMesh.position.set(
                    x - width / 2 + col * 2 + 1.5,
                    row * 3 + 2,
                    z + depth / 2 + 0.1
                );
                scene.add(windowMesh);
            }
        }
    }

    // Add rooftop antenna/dish
    if (Math.random() > 0.5) {
        const antennaGeo = new THREE.CylinderGeometry(0.1, 0.1, 5, 8);
        const antennaMat = new THREE.MeshStandardMaterial({ color: 0x444444 });
        const antenna = new THREE.Mesh(antennaGeo, antennaMat);
        antenna.position.set(x, height + 2.5, z);
        scene.add(antenna);

        // Blinking light on top
        const lightGeo = new THREE.SphereGeometry(0.3, 8, 8);
        const lightMat = new THREE.MeshBasicMaterial({ color: 0xff0000 });
        const light = new THREE.Mesh(lightGeo, lightMat);
        light.position.set(x, height + 5, z);
        scene.add(light);
    }
}

/**
 * Create a server rack cluster
 */
function createServerRack(x, z, glowColor) {
    const rackGroup = new THREE.Group();

    // Main rack body
    const rackGeo = new THREE.BoxGeometry(2, 6, 1);
    const rackMat = new THREE.MeshStandardMaterial({
        color: 0x222222,
        roughness: 0.5,
        metalness: 0.8
    });
    const rack = new THREE.Mesh(rackGeo, rackMat);
    rack.position.y = 3;
    rack.castShadow = true;
    rackGroup.add(rack);

    // LED strips
    for (let i = 0; i < 5; i++) {
        const ledGeo = new THREE.BoxGeometry(1.8, 0.1, 0.1);
        const ledMat = new THREE.MeshBasicMaterial({
            color: Math.random() > 0.5 ? glowColor : 0x00ff00
        });
        const led = new THREE.Mesh(ledGeo, ledMat);
        led.position.set(0, 1 + i * 1, 0.55);
        rackGroup.add(led);
    }

    rackGroup.position.set(x, 0, z);
    scene.add(rackGroup);
}

/**
 * Create walls along the path
 */
function createPathWalls() {
    const wallMat = new THREE.MeshStandardMaterial({
        color: 0x1a1a2a,
        roughness: 0.8,
        metalness: 0.2,
        transparent: true,
        opacity: 0.8
    });

    // Create barrier walls on both sides of typical path
    for (let i = 0; i < 20; i++) {
        // Left wall segment
        const leftWallGeo = new THREE.BoxGeometry(0.5, 2, 8);
        const leftWall = new THREE.Mesh(leftWallGeo, wallMat);
        leftWall.position.set(-8, 1, -i * 8);
        leftWall.castShadow = true;
        scene.add(leftWall);

        // Right wall segment
        const rightWall = new THREE.Mesh(leftWallGeo, wallMat);
        rightWall.position.set(8, 1, -i * 8);
        rightWall.castShadow = true;
        scene.add(rightWall);

        // Add glowing strips on walls
        const stripGeo = new THREE.BoxGeometry(0.1, 0.2, 7.5);
        const stripMat = new THREE.MeshBasicMaterial({ color: 0x00aaff });

        const leftStrip = new THREE.Mesh(stripGeo, stripMat);
        leftStrip.position.set(-7.7, 1.5, -i * 8);
        scene.add(leftStrip);

        const rightStrip = new THREE.Mesh(stripGeo, stripMat);
        rightStrip.position.set(7.7, 1.5, -i * 8);
        scene.add(rightStrip);
    }
}

/**
 * Create floating data particles
 */
function createDataParticles() {
    const particleCount = 500;
    const positions = new Float32Array(particleCount * 3);
    const colors = new Float32Array(particleCount * 3);

    const particleColors = [
        new THREE.Color(0x00ff88),
        new THREE.Color(0x0088ff),
        new THREE.Color(0xff0088),
        new THREE.Color(0x00ffff)
    ];

    for (let i = 0; i < particleCount; i++) {
        positions[i * 3] = (Math.random() - 0.5) * 100;
        positions[i * 3 + 1] = Math.random() * 30 + 2;
        positions[i * 3 + 2] = -Math.random() * 200;

        const color = particleColors[Math.floor(Math.random() * particleColors.length)];
        colors[i * 3] = color.r;
        colors[i * 3 + 1] = color.g;
        colors[i * 3 + 2] = color.b;
    }

    const particleGeo = new THREE.BufferGeometry();
    particleGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    particleGeo.setAttribute('color', new THREE.BufferAttribute(colors, 3));

    const particleMat = new THREE.PointsMaterial({
        size: 0.3,
        vertexColors: true,
        transparent: true,
        opacity: 0.8
    });

    const particles = new THREE.Points(particleGeo, particleMat);
    scene.add(particles);
}

/**
 * Create neon signs
 */
function createNeonSigns() {
    const signs = ['TCP/IP', 'PORT 80', 'HTTPS', 'DNS', 'FIREWALL', 'LAYER 4'];

    signs.forEach((text, index) => {
        const canvas = document.createElement('canvas');
        canvas.width = 256;
        canvas.height = 64;
        const ctx = canvas.getContext('2d');

        // Neon glow effect
        ctx.shadowColor = '#00ff88';
        ctx.shadowBlur = 15;
        ctx.font = 'bold 32px Courier New';
        ctx.fillStyle = '#00ff88';
        ctx.textAlign = 'center';
        ctx.fillText(text, 128, 40);
        ctx.fillText(text, 128, 40); // Double for more glow

        const texture = new THREE.CanvasTexture(canvas);
        const signMat = new THREE.SpriteMaterial({
            map: texture,
            transparent: true
        });
        const sign = new THREE.Sprite(signMat);
        sign.scale.set(8, 2, 1);

        const side = index % 2 === 0 ? -1 : 1;
        sign.position.set(
            side * 20,
            12 + Math.random() * 5,
            -index * 25 - 15
        );
        scene.add(sign);
    });
}

/**
 * Create tank mesh
 */
function createTank() {
    // Tank body group
    tank = new THREE.Group();

    // Main body
    const bodyGeo = new THREE.BoxGeometry(3, 1.5, 5);
    const bodyMat = new THREE.MeshStandardMaterial({
        color: 0x2a5a2a,
        roughness: 0.6,
        metalness: 0.4
    });
    const body = new THREE.Mesh(bodyGeo, bodyMat);
    body.position.y = 1;
    body.castShadow = true;
    tank.add(body);

    // Turret group (rotates independently)
    turret = new THREE.Group();
    turret.position.y = 2.2;
    tank.add(turret);

    // Turret base
    const turretBaseGeo = new THREE.CylinderGeometry(1.2, 1.4, 0.8, 8);
    const turretMat = new THREE.MeshStandardMaterial({
        color: 0x3a6a3a,
        roughness: 0.5,
        metalness: 0.5
    });
    const turretBase = new THREE.Mesh(turretBaseGeo, turretMat);
    turretBase.castShadow = true;
    turret.add(turretBase);

    // Turret top
    const turretTopGeo = new THREE.BoxGeometry(2, 1, 2.5);
    const turretTop = new THREE.Mesh(turretTopGeo, turretMat);
    turretTop.position.y = 0.8;
    turretTop.castShadow = true;
    turret.add(turretTop);

    // Cannon (attached to turret so it rotates with it)
    const cannonGeo = new THREE.CylinderGeometry(0.2, 0.25, 4, 8);
    const cannonMat = new THREE.MeshStandardMaterial({
        color: 0x333333,
        roughness: 0.3,
        metalness: 0.8
    });
    const cannon = new THREE.Mesh(cannonGeo, cannonMat);
    cannon.rotation.x = Math.PI / 2;
    cannon.position.set(0, 0.8, -2.5); // Position relative to turret
    cannon.castShadow = true;
    turret.add(cannon);

    // Tracks
    const trackGeo = new THREE.BoxGeometry(0.8, 1, 5.5);
    const trackMat = new THREE.MeshStandardMaterial({
        color: 0x222222,
        roughness: 0.9,
        metalness: 0.1
    });

    const leftTrack = new THREE.Mesh(trackGeo, trackMat);
    leftTrack.position.set(-1.5, 0.5, 0);
    leftTrack.castShadow = true;
    tank.add(leftTrack);

    const rightTrack = new THREE.Mesh(trackGeo, trackMat);
    rightTrack.position.set(1.5, 0.5, 0);
    rightTrack.castShadow = true;
    tank.add(rightTrack);

    scene.add(tank);
}

/**
 * Create rail path from level checkpoints
 * @param {object[]} checkpoints - Array of {x, y, z} checkpoint positions
 */
export function createRail(checkpoints) {
    // Remove existing rail
    if (rail) {
        scene.remove(rail);
    }

    // Create curve from checkpoints
    const points = checkpoints.map(cp => new THREE.Vector3(cp.x, cp.y, cp.z));
    railCurve = new THREE.CatmullRomCurve3(points);

    // Create rail visual
    const railGeo = new THREE.TubeGeometry(railCurve, 100, 0.3, 8, false);
    const railMat = new THREE.MeshStandardMaterial({
        color: 0x00aaff,
        emissive: 0x004488,
        emissiveIntensity: 0.3,
        roughness: 0.3,
        metalness: 0.8
    });
    rail = new THREE.Mesh(railGeo, railMat);
    rail.castShadow = true;
    scene.add(rail);

    // Reset tank position
    tankProgress = 0;
    updateTankPosition();
}

/**
 * Create obstacle at position
 * @param {object} challenge - Challenge data
 * @param {THREE.Vector3} position - World position
 * @param {number[]} decoys - Decoy port numbers
 * @returns {object} Obstacle object with mesh and data
 */
export function createObstacle(challenge, position, decoys) {
    const obstacleGroup = new THREE.Group();
    obstacleGroup.position.copy(position);

    // Main obstacle structure (barrier/wall) - wider and semi-transparent
    const barrierGeo = new THREE.BoxGeometry(20, 6, 0.5);
    const barrierMat = new THREE.MeshStandardMaterial({
        color: 0x440000,
        emissive: 0x110000,
        roughness: 0.5,
        metalness: 0.3,
        transparent: true,
        opacity: 0.6
    });
    const barrier = new THREE.Mesh(barrierGeo, barrierMat);
    barrier.position.y = -1; // Lower the wall
    barrier.castShadow = true;
    obstacleGroup.add(barrier);

    // Create port targets
    const allPorts = [challenge.port, ...decoys];
    shuffleArray(allPorts);

    const targetMeshes = [];
    // Much wider spacing - ports spread across 24 units
    const totalWidth = 24;
    const spacing = totalWidth / (allPorts.length - 1 || 1);
    const startX = -totalWidth / 2;

    allPorts.forEach((port, index) => {
        const target = createPortTarget(port, port === challenge.port);
        // Spread ports horizontally with much more space
        target.position.x = allPorts.length === 1 ? 0 : startX + spacing * index;
        target.position.z = 3; // Move further in front of wall
        target.position.y = 1; // Raise above center
        target.userData = { port, isCorrect: port === challenge.port };
        obstacleGroup.add(target);
        targetMeshes.push(target);
    });

    scene.add(obstacleGroup);

    const obstacle = {
        group: obstacleGroup,
        challenge,
        targets: targetMeshes,
        position: position.clone()
    };

    obstacles.push(obstacle);
    portTargets = targetMeshes;

    return obstacle;
}

/**
 * Create a port target mesh
 * @param {number} port - Port number
 * @param {boolean} isCorrect - Whether this is the correct port
 * @returns {THREE.Group} Target group
 */
function createPortTarget(port, isCorrect) {
    const targetGroup = new THREE.Group();

    // Glowing ring around target
    const ringGeo = new THREE.TorusGeometry(2, 0.15, 8, 32);
    const ringMat = new THREE.MeshBasicMaterial({
        color: 0x00ffff,
        transparent: true,
        opacity: 0.8
    });
    const ring = new THREE.Mesh(ringGeo, ringMat);
    ring.rotation.x = Math.PI / 2;
    targetGroup.add(ring);

    // Inner glowing disc (clickable area)
    const discGeo = new THREE.CircleGeometry(1.8, 32);
    const discMat = new THREE.MeshBasicMaterial({
        color: 0x0044aa,
        transparent: true,
        opacity: 0.5,
        side: THREE.DoubleSide
    });
    const disc = new THREE.Mesh(discGeo, discMat);
    disc.rotation.x = -Math.PI / 2;
    targetGroup.add(disc);

    // Port number label - large floating billboard
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 256;
    const ctx = canvas.getContext('2d');

    // Solid contrasting background
    ctx.fillStyle = '#001133';
    ctx.fillRect(0, 0, 512, 256);

    // Bright border
    ctx.strokeStyle = '#00ffff';
    ctx.lineWidth = 8;
    ctx.strokeRect(8, 8, 496, 240);

    // Inner glow border
    ctx.strokeStyle = '#00ff88';
    ctx.lineWidth = 4;
    ctx.strokeRect(16, 16, 480, 224);

    // Very large, bold port number with multiple glow passes
    ctx.font = 'bold 120px Arial Black, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    // Outer glow
    ctx.shadowColor = '#00ffff';
    ctx.shadowBlur = 30;
    ctx.fillStyle = '#00ffff';
    ctx.fillText(port.toString(), 256, 128);

    // Inner text
    ctx.shadowBlur = 15;
    ctx.fillStyle = '#ffffff';
    ctx.fillText(port.toString(), 256, 128);

    // Final crisp layer
    ctx.shadowBlur = 0;
    ctx.fillText(port.toString(), 256, 128);

    const texture = new THREE.CanvasTexture(canvas);
    const spriteMat = new THREE.SpriteMaterial({
        map: texture,
        transparent: true
    });
    const sprite = new THREE.Sprite(spriteMat);
    sprite.scale.set(6, 3, 1); // Much larger scale
    sprite.position.y = 3; // Float higher above
    targetGroup.add(sprite);

    // Add point light for glow effect
    const light = new THREE.PointLight(0x00ffff, 0.5, 8);
    light.position.y = 1;
    targetGroup.add(light);

    return targetGroup;
}

/**
 * Setup game event listeners
 */
function setupEventListeners() {
    GameEvents.on('level:load', (level) => {
        loadLevel(level);
    });

    GameEvents.on('challenge:start', (data) => {
        // Highlight active obstacle
        const currentObstacle = obstacles[gameSession.currentObstacleIndex];
        if (currentObstacle) {
            // Add glow effect to current obstacle
            currentObstacle.group.traverse((child) => {
                if (child.isMesh && child.material && child.material.emissive) {
                    child.material.emissiveIntensity = 0.8;
                }
            });
        }
    });

    GameEvents.on('challenge:resolved', (result) => {
        if (result.success) {
            // Animate obstacle destruction
            destroyCurrentObstacle();

            // Advance to next obstacle after delay
            setTimeout(() => {
                gameSession.currentObstacleIndex++;
                portTargets = [];

                // Resume tank movement
                transitionTo(GameState.PLAYING);
            }, 1500);
        } else if (result.tankExploded) {
            // Tank destroyed - level failed
            // Explosion is handled by tank:explode event
        }
        // If wrong but tries remaining, do nothing (allow retry)
    });

    GameEvents.on('challenge:timeout', (result) => {
        // On timeout, still advance (no penalty per spec)
        setTimeout(() => {
            destroyCurrentObstacle();
            gameSession.currentObstacleIndex++;
            portTargets = [];

            transitionTo(GameState.PLAYING);
        }, 3000);
    });

    GameEvents.on('obstacle:flash', () => {
        // Flash obstacle red for incorrect hit
        flashCurrentObstacle();
    });

    GameEvents.on('tank:explode', (data) => {
        // Tank explosion animation
        explodeTank();
    });
}

/**
 * Explode the tank (game over for this level)
 */
function explodeTank() {
    if (!tank) return;

    // Create explosion effect
    const explosionGeo = new THREE.SphereGeometry(3, 16, 16);
    const explosionMat = new THREE.MeshBasicMaterial({
        color: 0xff4400,
        transparent: true,
        opacity: 1
    });
    const explosion = new THREE.Mesh(explosionGeo, explosionMat);
    explosion.position.copy(tank.position);
    scene.add(explosion);

    // Hide tank
    tank.visible = false;

    // Animate explosion
    let scale = 1;
    const expandExplosion = () => {
        scale += 0.2;
        explosion.scale.set(scale, scale, scale);
        explosionMat.opacity -= 0.05;

        if (explosionMat.opacity > 0) {
            requestAnimationFrame(expandExplosion);
        } else {
            scene.remove(explosion);
            // Emit level failed
            GameEvents.emit('level:failed', { reason: 'Tank destroyed' });
        }
    };
    expandExplosion();

    // Play explosion sound
    GameEvents.emit('audio:play', { sound: 'wrong' });
}

/**
 * Flash current obstacle red to indicate wrong answer
 */
function flashCurrentObstacle() {
    const currentObstacle = obstacles[gameSession.currentObstacleIndex];
    if (!currentObstacle) return;

    // Store original colors
    const originalColors = [];
    currentObstacle.group.traverse((child) => {
        if (child.isMesh && child.material) {
            originalColors.push({
                mesh: child,
                color: child.material.color.clone(),
                emissive: child.material.emissive?.clone()
            });
            // Flash red
            child.material.color.setHex(0xff0000);
            if (child.material.emissive) {
                child.material.emissive.setHex(0x440000);
            }
        }
    });

    // Restore after delay
    setTimeout(() => {
        originalColors.forEach(({ mesh, color, emissive }) => {
            mesh.material.color.copy(color);
            if (emissive && mesh.material.emissive) {
                mesh.material.emissive.copy(emissive);
            }
        });
    }, 200);
}

/**
 * Theme color schemes
 */
const THEMES = {
    'data-center': {
        background: 0x0a0a1a,
        fog: 0x0a0a1a,
        ground: 0x1a1a2e,
        accent1: 0x00ff88,
        accent2: 0x0088ff,
        grid: 0x004422
    },
    'server-room': {
        background: 0x0a1a0a,
        fog: 0x0a1a0a,
        ground: 0x1a2e1a,
        accent1: 0x00ff44,
        accent2: 0x44ff00,
        grid: 0x224400
    },
    'mail-server': {
        background: 0x1a0a1a,
        fog: 0x1a0a1a,
        ground: 0x2e1a2e,
        accent1: 0xff00ff,
        accent2: 0xff0088,
        grid: 0x440044
    },
    'database-cluster': {
        background: 0x0a0a2a,
        fog: 0x0a0a2a,
        ground: 0x1a1a3e,
        accent1: 0x4488ff,
        accent2: 0x8844ff,
        grid: 0x002244
    },
    'network-ops': {
        background: 0x1a1a0a,
        fog: 0x1a1a0a,
        ground: 0x2e2e1a,
        accent1: 0xffcc00,
        accent2: 0xff8800,
        grid: 0x444400
    },
    'cyber-fortress': {
        background: 0x0a0a0a,
        fog: 0x0a0a0a,
        ground: 0x1a1a1a,
        accent1: 0xff0044,
        accent2: 0x00ffff,
        grid: 0x220022
    }
};

/**
 * Apply visual theme to scene
 * @param {string} themeName - Theme identifier
 */
function applyTheme(themeName) {
    const theme = THEMES[themeName] || THEMES['data-center'];

    // Update scene colors
    scene.background = new THREE.Color(theme.background);
    scene.fog = new THREE.Fog(theme.fog, 50, 200);

    // Update ground if exists
    scene.traverse((child) => {
        if (child.isMesh && child.geometry?.type === 'PlaneGeometry') {
            child.material.color.setHex(theme.ground);
        }
        if (child.isGridHelper) {
            // Grid colors are set at creation, so we'd need to recreate
        }
    });

    console.log(`Applied theme: ${themeName}`);
}

/**
 * Load a level
 * @param {object} level - Level data
 */
function loadLevel(level) {
    // Clear existing obstacles
    clearObstacles();

    // Apply level theme
    if (level.theme) {
        applyTheme(level.theme);
    }

    // Create rail from checkpoints
    createRail(level.railCheckpoints);

    // Spawn obstacles along the rail
    spawnLevelObstacles(level);

    // Position tank at start
    tankProgress = 0;
    levelCompleteTriggered = false;
    updateTankPosition();

    // Make sure tank is visible
    if (tank) {
        tank.visible = true;
    }

    // Position camera behind and above tank
    if (tank && controls) {
        const startPos = railCurve.getPointAt(0);
        camera.position.set(startPos.x, startPos.y + 15, startPos.z + 25);
        controls.target.copy(tank.position);
        controls.update();
    }

    // Store level time
    gameSession.levelStartTime = Date.now();

    console.log(`Level loaded: ${level.title} with ${level.obstacles.length} obstacles`);
}

/**
 * Spawn obstacles for a level
 * @param {object} level - Level data
 */
function spawnLevelObstacles(level) {
    const challenges = window.game?.challenges || [];
    const numObstacles = level.obstacles.length;

    level.obstacles.forEach((challengeId, index) => {
        // Find the challenge data
        const challenge = challenges.find(c => c.id === challengeId);
        if (!challenge) {
            console.warn(`Challenge not found: ${challengeId}`);
            return;
        }

        // Calculate position along rail (evenly spaced)
        const progress = (index + 1) / (numObstacles + 1);
        const position = railCurve.getPointAt(progress);
        position.y += 4; // Raise obstacle above rail

        // Generate decoy ports
        const decoyCount = level.decoyCount || 3;
        const decoys = generateDecoyPorts(challenge.port, decoyCount);

        // Create the obstacle
        const obstacle = createObstacle(challenge, position, decoys);
        obstacle.progressPosition = progress; // Store for collision detection
    });

    console.log(`Spawned ${obstacles.length} obstacles`);
}

/**
 * Generate random decoy ports
 * @param {number} correctPort - The correct port to exclude
 * @param {number} count - Number of decoys
 * @returns {number[]} Array of decoy ports
 */
function generateDecoyPorts(correctPort, count) {
    const wellKnownPorts = [
        7, 9, 13, 17, 19, 20, 37, 42, 43, 49, 70, 79, 81, 88, 101, 102,
        107, 109, 111, 113, 115, 117, 119, 135, 137, 138, 139, 144, 156,
        170, 179, 194, 199, 201, 209, 210, 213, 220, 256, 259, 264, 280,
        311, 318, 323, 350, 366, 371, 383, 384, 387, 401, 411, 427, 444,
        445, 464, 465, 475, 497, 500, 512, 513, 514, 515, 517, 518, 520,
        521, 525, 530, 531, 532, 533, 540, 543, 544, 546, 547, 548, 554,
        556, 560, 561, 563, 591, 593, 604, 631, 636, 639, 646, 647, 648,
        652, 654, 665, 666, 674, 691, 692, 695, 698, 699, 700, 701, 702,
        706, 711, 712, 720, 749, 750, 751, 752, 753, 754, 760, 765, 767,
        775, 777, 780, 781, 782, 783, 800, 801, 808, 843, 847, 848, 860,
        861, 862, 873, 888, 897, 898, 900, 901, 902, 903, 910, 911, 953,
        989, 990, 991, 992, 994, 999, 1001, 1010, 1011, 1012, 1013, 1014
    ];

    // Filter out common service ports and the correct port
    const servicePorts = [21, 22, 23, 25, 53, 67, 68, 69, 80, 110, 123, 143, 161, 389, 443, 465, 587, 636, 993, 995, 3306, 5432, 6379];
    const available = wellKnownPorts.filter(p => p !== correctPort && !servicePorts.includes(p));

    // Shuffle and take required count
    const shuffled = [...available].sort(() => Math.random() - 0.5);
    return shuffled.slice(0, count);
}

/**
 * Clear all obstacles from scene
 */
function clearObstacles() {
    for (const obstacle of obstacles) {
        scene.remove(obstacle.group);
    }
    obstacles = [];
    portTargets = [];
}

/**
 * Destroy current obstacle with animation
 */
function destroyCurrentObstacle() {
    const currentObstacle = obstacles[gameSession.currentObstacleIndex];
    if (!currentObstacle) return;

    // Simple fade out (could be enhanced with particle effects)
    const fadeOut = () => {
        currentObstacle.group.children.forEach(child => {
            if (child.material) {
                child.material.opacity -= 0.05;
                child.material.transparent = true;
            }
        });

        if (currentObstacle.group.children[0]?.material?.opacity > 0) {
            requestAnimationFrame(fadeOut);
        } else {
            scene.remove(currentObstacle.group);
        }
    };

    fadeOut();
}

/**
 * Update tank position along rail
 */
function updateTankPosition() {
    if (!railCurve || !tank) return;

    const position = railCurve.getPointAt(Math.min(tankProgress, 1));
    const tangent = railCurve.getTangentAt(Math.min(tankProgress, 1));

    tank.position.copy(position);
    tank.position.y += 0.5; // Offset above rail

    // Orient tank along rail (face forward along the tangent)
    const lookAt = position.clone().sub(tangent); // Subtract to face forward direction
    tank.lookAt(lookAt);

    // Update camera to follow tank
    updateCamera();
}

/**
 * Update camera to follow tank
 */
function updateCamera() {
    if (!tank || !controls) return;

    // Update orbit controls target to follow tank
    controls.target.lerp(tank.position, 0.05);
}

/**
 * Move tank forward along rail
 * @param {number} deltaTime - Time since last frame
 */
export function moveTankForward(deltaTime) {
    if (gameSession.state !== GameState.PLAYING) return;

    tankProgress += TANK_SPEED * deltaTime;
    tankProgress = Math.min(tankProgress, 1);

    updateTankPosition();

    // Check if reached obstacle
    checkObstacleCollision();
}

/**
 * Check if tank has reached an obstacle
 */
// Track if level complete has been triggered
let levelCompleteTriggered = false;

function checkObstacleCollision() {
    const currentObstacle = obstacles[gameSession.currentObstacleIndex];
    if (!currentObstacle) {
        // No more obstacles - check for level completion
        if (tankProgress >= 0.95 && obstacles.length > 0 && !levelCompleteTriggered) {
            levelCompleteTriggered = true;

            // Calculate stats
            const levelTime = (Date.now() - gameSession.levelStartTime) / 1000;
            const accuracy = gameSession.totalAttempts > 0
                ? Math.round((gameSession.correctAttempts / gameSession.totalAttempts) * 100)
                : 100;

            // Transition to level complete state
            transitionTo(GameState.LEVEL_COMPLETE);

            // Emit level complete with stats
            GameEvents.emit('level:complete', {
                levelId: gameSession.currentLevelId,
                score: gameSession.score,
                time: levelTime,
                accuracy: accuracy,
                totalAttempts: gameSession.totalAttempts,
                correctAttempts: gameSession.correctAttempts
            });

            // Mark level as beaten
            markLevelComplete(gameSession.currentLevelId);
        }
        return;
    }

    // Check if tank reached obstacle's progress position
    const obstacleProgress = currentObstacle.progressPosition || 0;

    if (tankProgress >= obstacleProgress - 0.02) {
        // Stop tank at obstacle
        tankProgress = obstacleProgress - 0.02;
        updateTankPosition();

        // Get decoy ports from the obstacle targets
        const decoys = currentObstacle.targets
            .filter(t => !t.userData.isCorrect)
            .map(t => t.userData.port);

        // Start the challenge
        startChallenge(currentObstacle.challenge, decoys);

        // Update port targets for aiming
        portTargets = currentObstacle.targets;
    }
}

/**
 * Get port target at screen position
 * @param {number} screenX - Normalized screen X (-1 to 1)
 * @param {number} screenY - Normalized screen Y (-1 to 1)
 * @returns {object|null} Target data or null
 */
export function getTargetAtPosition(screenX, screenY) {
    const raycaster = new THREE.Raycaster();
    const mouse = new THREE.Vector2(screenX, -screenY);

    raycaster.setFromCamera(mouse, camera);

    for (const target of portTargets) {
        const intersects = raycaster.intersectObject(target, true);
        if (intersects.length > 0) {
            return target.userData;
        }
    }

    return null;
}

/**
 * Update gameplay (called each frame)
 * @param {number} deltaTime - Time since last frame
 */
export function updateGameplay(deltaTime) {
    if (!isInitialized) return;

    // Move tank when playing
    if (gameSession.state === GameState.PLAYING) {
        moveTankForward(deltaTime);
    }

    // Update turret aim when frozen (in challenge)
    if (gameSession.state === GameState.FROZEN) {
        updateTurretAim();
    }

    // Update orbit controls
    if (controls) {
        controls.update();
    }

    // Animate port targets
    animateTargets(deltaTime);

    // Render scene
    renderer.render(scene, camera);
}

/**
 * Animate port targets (hover effect)
 * @param {number} deltaTime - Time since last frame
 */
function animateTargets(deltaTime) {
    const time = Date.now() * 0.001;

    for (const target of portTargets) {
        // Gentle floating animation
        target.position.y = target.userData.baseY || target.position.y;
        target.position.y += Math.sin(time * 2 + target.position.x) * 0.1;

        if (!target.userData.baseY) {
            target.userData.baseY = target.position.y;
        }
    }
}

/**
 * Handle mouse move for turret aiming
 */
function onMouseMove(event) {
    mousePosition.x = (event.clientX / window.innerWidth) * 2 - 1;
    mousePosition.y = -(event.clientY / window.innerHeight) * 2 + 1;
}

/**
 * Update turret to aim at mouse position
 */
function updateTurretAim() {
    if (!turret || !camera || gameSession.state !== GameState.FROZEN) return;

    // Create raycaster from mouse position
    const raycaster = new THREE.Raycaster();
    raycaster.setFromCamera(mousePosition, camera);

    // Create a plane at the obstacle height to intersect with
    const aimPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), -4);
    const targetPoint = new THREE.Vector3();

    if (raycaster.ray.intersectPlane(aimPlane, targetPoint)) {
        // Convert target point to tank's local space
        const localTarget = tank.worldToLocal(targetPoint.clone());

        // Calculate angle to target (only Y rotation)
        const angle = Math.atan2(localTarget.x, -localTarget.z);

        // Smoothly rotate turret
        turret.rotation.y += (angle - turret.rotation.y) * 0.1;
    }
}

/**
 * Handle window resize
 */
function onWindowResize() {
    if (!camera || !renderer) return;

    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
}

/**
 * Cleanup gameplay resources
 */
export function cleanupGameplay() {
    clearObstacles();

    if (rail) {
        scene.remove(rail);
        rail = null;
    }

    railCurve = null;
    tankProgress = 0;
    levelCompleteTriggered = false;

    // Reset tank visibility
    if (tank) {
        tank.visible = true;
    }
}

/**
 * Mark a level as complete (store in memory)
 * @param {string} levelId - Level ID
 */
function markLevelComplete(levelId) {
    if (!window.game.completedLevels) {
        window.game.completedLevels = {};
    }
    window.game.completedLevels[levelId] = {
        completed: true,
        score: gameSession.score,
        time: (Date.now() - gameSession.levelStartTime) / 1000
    };
    console.log(`Level ${levelId} marked complete!`);
}

/**
 * Utility: Shuffle array in place
 * @param {any[]} array - Array to shuffle
 */
function shuffleArray(array) {
    for (let i = array.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [array[i], array[j]] = [array[j], array[i]];
    }
}

// Export scene components for debugging
export function getSceneComponents() {
    return { scene, camera, renderer, tank, rail, obstacles };
}
