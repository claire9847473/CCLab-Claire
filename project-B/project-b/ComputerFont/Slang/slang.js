// Import required components from Matter.js physics engine
const { Engine, Bodies, Composite, Constraint, Vector, Body } = Matter;

// Configuration object for cloth properties
const CLOTH_CONFIG = {
    ROWS: 25,
    COLS: 30,
    PARTICLE_SIZE: 4,
    SPACING: 25,
    STIFFNESS: 0.3,
    GRAVITY: 0,
    FRICTION: 0.01,
    BOUNCE: 0.1
};

// Configuration for wind forces
const WIND = {
    FORCE: 0.0001,
    RIGHT: 0.00015,
    LEFT: 0.00015,
    UP: 0.00012,
    DOWN: 0.00012
};

// Configuration for mouse dragging behavior
const DRAG_CONFIG = {
    STIFFNESS: 0.5,
    LENGTH: 0,
    GRAB_RADIUS: 80,
    DAMPING: 0.4,
    MAX_GRAB_POINTS: 50,
    MIN_POINTS: 10
};

// Global variables
let engine;
// let cloths = [];
let mouseConstraints = [];
let draggedParticles = new Set();
let lastMousePos = { x: 0, y: 0 };
let initialGrabOffsets = new Map();

// Global variables for the clock
let longHand = 300;
let shortHand = 150;
let angle1 = - Math.PI / 2;
let angle2 = 0;
let shortHandSpeed = 0.004;
let longHandSpeed = 100;

// words for Cloth Display
let words = [
    'LOL',
    'OMG',
    'LMAO',
    'SLAY',
    'ATE',
    'SIGMA',
    'NO CAP',
    'FR',
    'PERIOD',
    'ICK',
    'DELULU',
    'LOWKEY',
    'HIGHKEY',
    'BRAINROT',
    'LOOKSMAXXING',
    'VIBE CHECK',
    'IYKYK',
    'NPC',
    'AURA',
    'GIRL MATH',
    'BOY MATH',
    'POV',
    'YOLO',
    'GOAT',
    'WTF',
    'SLAY',
    'ICONIC',
    'MOMMY',
    'OBSESSED',
    'TEA',
    'REAL',
    'SO REAL',
    'MOOD',
    'VIBE',
    'CRINGE',
    'CRAZY',
    'INSANE',
    'WILD',
    'SUS',
    'CAP',
    'BET',
    'BRO',
    'BRUH',
    'BESTIE',
    'GIRL',
    'DUDE',
    'LITERALLY',
    'IM DEAD',
    'IM CRYING',
    'PLS',
    'ITS GIVING',
    'GREEN FLAG',
    'RED FLAG',
    'THE ick',
    'ICKY',
    'SITUATIONSHIP',
    'GHOSTED',
    'SOFT LAUNCH',
    'HARD LAUNCH',
    'FIT CHECK',
    'GRWM',
    'OOTD',
    'FYP',
    'FAQ',
    'DM',
    'CEO OF',
    'CORE',
    'ERA',
    'AESTHETIC',
    'VIRAL',
    'TRENDING',
    '牛来',
    '奶龙',
    '绝了',
    '奶蛙',
    '666',
    '社恐',
    'crush',
    '画地为牢',
    '我是...我也',
    '高能量',
    '主理人',
    '包的',
    '家人们',
    '野生狗奶',
    '活人感',
    '松弛感',
    '不烧心',
    '嘉豪',
    '大结果',
    '命运你假糍粑',
    '夯爆了',
    '拉完了',
    '蒸蚌',
    '样人笑幻',
    '低山臭水遇知音',
    '我将辞职专心研究',
    '你的胆子真是肥嘟嘟',
    'AI水果',
    '正太扭腰',
    '熊大回眸',
    'AI'
];

var clicks = 0;
let maxClicks = 3;
let dropingParticle = [];

// p5.js setup function
async function setup() {
    createCanvas(1180, 760);

    engine = Engine.create();
    engine.gravity.y = CLOTH_CONFIG.GRAVITY;

    // Calculate cloth dimensions
    const clothWidth = width / 1.5;
    const clothHeight = height / 1.2;

    // Position cloth at the centre
    const clothX = width / 2 - clothWidth / 2;
    const clothY = height / 2 - clothHeight / 2;

    // Create cloth

    cloth = new Cloth(
        clothX,
        clothY,
        CLOTH_CONFIG.ROWS,
        CLOTH_CONFIG.COLS,
        words
    );

}
let done = [];

// p5.js draw function
function draw() {
    background(255);

    Engine.update(engine);

    // Draw the cloths
    if (clicks < maxClicks) {
        cloth.display();
    } else {
        for (let dp of dropingParticle) {
            let dropingSpeed = dp.ds;
            dp.y += dropingSpeed;
            let a = 1;
            dropingSpeed += a;

            text(dp.word, dp.x, dp.y);

            if (dp.y >= 600 && !dp.finished) {
                done.push("y");
                dp.finished = true;
            }

            // After all particles exit
            if (done.length >= 696 && done.length > 0) {
                background(0);
                fill(255);
                textSize(32);
                textAlign(CENTER, CENTER);
                text("Slangs Change SUPER FAST ! ", width / 2, height / 2)
            }

        }
    }


    // Check keyboard inputs for wind forces
    if (keyIsDown(RIGHT_ARROW)) {
        cloth.applyDirectionalWind('right');
    }

    if (keyIsDown(LEFT_ARROW)) {
        cloth.applyDirectionalWind('left');
    }

    if (keyIsDown(UP_ARROW)) {
        cloth.applyDirectionalWind('up');
    }

    if (keyIsDown(DOWN_ARROW)) {
        cloth.applyDirectionalWind('down');
    }



    // Update last mouse position
    lastMousePos = {
        x: mouseX,
        y: mouseY
    };


    // Let the clock hands rotate at repective speeds
    if (frameCount % longHandSpeed === 0) {
        angle1 += Math.PI / 6;
    }
    for (let i = 0; i < 12; i++) {
        angle2 += shortHandSpeed;
    }

}

// Class representing the cloth simulation
class Cloth {

    constructor(x, y, rows, cols, words) {

        this.rows = rows;
        this.cols = cols;
        this.particles = [];
        this.randomWords = [];
        this.words = words;

        for (let i = 0; i < (cols - 1) * (rows - 1); i++) {
            this.randomWords[i] = floor(random(this.words.length));
        }
        // Create grid of particles
        for (let i = 0; i < cols; i++) {

            this.particles[i] = [];

            for (let j = 0; j < rows; j++) {

                // Create circular particle body
                let particle = Bodies.circle(
                    x + i * CLOTH_CONFIG.SPACING,
                    y + j * CLOTH_CONFIG.SPACING,
                    CLOTH_CONFIG.PARTICLE_SIZE,
                    {
                        friction: CLOTH_CONFIG.FRICTION,
                        restitution: CLOTH_CONFIG.BOUNCE,
                        isParticle: true,
                        mass: 0.1
                    }
                );

                // Fix top row particles in place
                // if (j === 0) {
                //     Body.setStatic(particle, true);
                // }

                // Store particle and add to physics world
                this.particles[i][j] = particle;

                Composite.add(engine.world, particle);
            }
        }

        // Create constraints between particles
        for (let i = 0; i < cols; i++) {

            for (let j = 0; j < rows; j++) {

                // Horizontal connections
                if (i < cols - 1) {
                    this.createConstraint(
                        this.particles[i][j],
                        this.particles[i + 1][j]
                    );
                }

                // Vertical connections
                if (j < rows - 1) {
                    this.createConstraint(
                        this.particles[i][j],
                        this.particles[i][j + 1]
                    );
                }

                // Diagonal connections
                if (i < cols - 1 && j < rows - 1) {

                    this.createConstraint(
                        this.particles[i][j],
                        this.particles[i + 1][j + 1]
                    );

                    this.createConstraint(
                        this.particles[i + 1][j],
                        this.particles[i][j + 1]
                    );
                }
            }
        }
    }


    // Create a constraint between two particles
    createConstraint(particleA, particleB) {

        let constraint = Constraint.create({

            bodyA: particleA,
            bodyB: particleB,

            stiffness: CLOTH_CONFIG.STIFFNESS,
            damping: 0.1

        });

        Composite.add(engine.world, constraint);
    }


    // Apply wind force in specified direction
    applyDirectionalWind(direction) {

        for (let i = 0; i < this.cols; i++) {

            for (let j = 0; j < this.rows; j++) {

                let particle = this.particles[i][j];

                if (!particle.isStatic) {

                    let windForce;

                    switch (direction) {

                        case 'right':
                            windForce = Vector.create(WIND.RIGHT, 0);
                            break;

                        case 'left':
                            windForce = Vector.create(-WIND.LEFT, 0);
                            break;

                        case 'up':
                            windForce = Vector.create(0, -WIND.UP);
                            break;

                        case 'down':
                            windForce = Vector.create(0, WIND.DOWN);
                            break;
                    }

                    // Add randomness to wind
                    windForce.x += (Math.random() - 0.5) * 0.00002;
                    windForce.y += (Math.random() - 0.5) * 0.00002;

                    // Apply force
                    Body.applyForce(
                        particle,
                        particle.position,
                        windForce
                    );
                }
            }
        }
    }


    // Draw cloth mesh
    display() {
        textSize(8);
        noStroke();

        for (let i = 0; i < this.cols - 1; i++) {
            for (let j = 0; j < this.rows - 1; j++) {

                let p1 = this.particles[i][j].position;
                let p2 = this.particles[i + 1][j].position;
                let p3 = this.particles[i + 1][j + 1].position;
                let p4 = this.particles[i][j + 1].position;

                // Calculate center of each cell
                let x = (p1.x + p2.x + p3.x + p4.x) / 4;
                let y = (p1.y + p2.y + p3.y + p4.y) / 4;

                // Generate a random word for each cell
                let index = (i * (this.rows - 1) + j);
                let word = this.words[this.randomWords[index]];
                // Check if cell is being dragged
                let isGrabbed =
                    draggedParticles.has(this.particles[i][j]) ||
                    draggedParticles.has(this.particles[i + 1][j]) ||
                    draggedParticles.has(this.particles[i][j + 1]) ||
                    draggedParticles.has(this.particles[i + 1][j + 1]);

                let wordLength = word.length;
                let wordSize = map(wordLength, 2, 15, 10, 1.5);

                // if (isGrabbed === true) {
                //     fill(255, 100, 100); // Red for grabbed cells
                // } else if (clockWentThrough(x, y) === true) {
                //     // fill(255, 0, 0)//Red for cells that the clock has passed through
                //     textSize(16);
                // } else {
                //     textSize(wordSize);
                //     fill(0); // Black for other cells, normal size
                // }
                // text(word, x, y);

                if (isGrabbed === true) {
                    fill(255, 100, 100); // Red for grabbed cells
                } else {
                    textSize(wordSize);
                    fill(0); // Black for other cells, normal size
                }

                if (clockWentThrough(x, y) === false) {
                    text(word, x, y);
                }

            }
        }
    }

    rainDrop() {

        for (let i = 0; i < this.cols - 1; i++) {
            for (let j = 0; j < this.rows - 1; j++) {

                let p1 = this.particles[i][j].position;
                let p2 = this.particles[i + 1][j].position;
                let p3 = this.particles[i + 1][j + 1].position;
                let p4 = this.particles[i][j + 1].position;

                // Calculate center of each cell
                let x = (p1.x + p2.x + p3.x + p4.x) / 4;
                let y = (p1.y + p2.y + p3.y + p4.y) / 4;

                // Generate a random letter for each cell
                let index = (i * (this.rows - 1) + j);
                let word = this.words[this.randomWords[index]];

                let ds = random(5, 20);

                dropingParticle.push({ word: word, x: x, y: y, ds: ds });

            }
        }
    }
}


// Called when mouse button is pressed
function mousePressed() {

    clicks++;
    if (clicks === maxClicks) {
        cloth.rainDrop();
        // explosionSound.play();
    }

    // Clear existing drag constraints
    clearDragConstraints();

    // Array for particles within grab radius
    let grabbableParticles = [];

    // Scan all particles

    for (let i = 0; i < cloth.cols; i++) {

        for (let j = 0; j < cloth.rows; j++) {

            let particle = cloth.particles[i][j];

            if (!particle.isStatic) {

                let d = dist(
                    mouseX,
                    mouseY,
                    particle.position.x,
                    particle.position.y
                );

                if (d < DRAG_CONFIG.GRAB_RADIUS) {

                    grabbableParticles.push({

                        particle: particle,
                        distance: d,

                        offset: {
                            x: particle.position.x - mouseX,
                            y: particle.position.y - mouseY
                        }

                    });
                }
            }
        }
    }


    // Sort particles by distance
    grabbableParticles.sort(
        (a, b) => a.distance - b.distance
    );

    // Limit number of grabbed particles
    grabbableParticles = grabbableParticles.slice(
        0,
        DRAG_CONFIG.MAX_GRAB_POINTS
    );

    // Check minimum number of particles
    if (grabbableParticles.length >= DRAG_CONFIG.MIN_POINTS) {

        grabbableParticles.forEach(({ particle, distance, offset }) => {

            // Calculate stiffness based on distance
            let constraintStiffness =
                DRAG_CONFIG.STIFFNESS *
                (1 - distance / DRAG_CONFIG.GRAB_RADIUS);

            // Create constraint
            let constraint = Constraint.create({

                pointA: {
                    x: mouseX,
                    y: mouseY
                },

                bodyB: particle,

                stiffness: constraintStiffness,
                damping: DRAG_CONFIG.DAMPING,
                length: distance * 0.5

            });

            // Store constraint and particle information
            mouseConstraints.push(constraint);

            draggedParticles.add(particle);

            initialGrabOffsets.set(
                particle.id,
                offset
            );

            Composite.add(engine.world, constraint);

            // Stop current particle motion
            Body.setVelocity(particle, {
                x: 0,
                y: 0
            });

        });
    }
}


// Called when mouse is moved while pressed
function mouseDragged() {

    // Handle cloth dragging
    if (mouseConstraints.length > 0) {

        // Calculate mouse velocity
        let mouseVel = {

            x: mouseX - lastMousePos.x,
            y: mouseY - lastMousePos.y

        };

        // Update each constrained particle
        mouseConstraints.forEach(constraint => {

            let particle = constraint.bodyB;

            let offset = initialGrabOffsets.get(particle.id);

            // Calculate desired particle position
            let targetX = mouseX + offset.x;
            let targetY = mouseY + offset.y;

            // Calculate distance
            let dx = targetX - particle.position.x;
            let dy = targetY - particle.position.y;

            let particleDistance = Math.sqrt(dx * dx + dy * dy);

            // Limit maximum stretch distance
            const MAX_DISTANCE = 50;

            if (particleDistance > MAX_DISTANCE) {

                let particleScale = MAX_DISTANCE / particleDistance;

                targetX = particle.position.x + dx * particleScale;
                targetY = particle.position.y + dy * particleScale;

            }

            // Update constraint anchor
            constraint.pointA = {
                x: targetX,
                y: targetY
            };

            // Apply velocity
            let d = dist(
                mouseX,
                mouseY,
                particle.position.x,
                particle.position.y
            );

            let scaleFactor = 1;

            Body.setVelocity(particle, {

                x: mouseVel.x * scaleFactor,
                y: mouseVel.y * scaleFactor

            });

        });
    }
}


// Called when mouse button is released
function mouseReleased() {

    // Handle cloth release
    if (mouseConstraints.length > 0) {

        // Calculate release velocity
        let releaseVel = {

            x: (mouseX - lastMousePos.x) * 2,
            y: (mouseY - lastMousePos.y) * 2

        };

        // Apply release velocity to dragged particles
        draggedParticles.forEach(particle => {

            Body.setVelocity(particle, releaseVel);

        });
    }

    // Clean up drag constraints
    clearDragConstraints();
}


// Utility function to clean up drag data
function clearDragConstraints() {

    // Remove constraints from physics world
    mouseConstraints.forEach(constraint => {

        Composite.remove(engine.world, constraint);

    });

    // Clear tracking arrays and maps
    mouseConstraints = [];

    draggedParticles.clear();

    initialGrabOffsets.clear();
}

function clockWentThrough(wordX, wordY) {

    let clockCentreX = width / 2;
    let clockCentreY = height / 2;
    let longHandX = clockCentreX + longHand * cos(angle1);
    let longHandY = clockCentreY + longHand * sin(angle1);
    let shortHandX = clockCentreX + shortHand * cos(angle2);
    let shortHandY = clockCentreY + shortHand * sin(angle2);
    d1 = pointToLineDistance(wordX, wordY, clockCentreX, clockCentreY, longHandX, longHandY);
    d2 = pointToLineDistance(wordX, wordY, clockCentreX, clockCentreY, shortHandX, shortHandY);

    if (d1 < 13 || d2 < 8) {
        return true;
    } else {
        return false;
    }
}

function pointToLineDistance(px, py, x1, y1, x2, y2) {

    let dx = x2 - x1;
    let dy = y2 - y1;

    let t = ((px - x1) * dx + (py - y1) * dy) /
        (dx * dx + dy * dy);

    t = constrain(t, 0, 1);

    let closestX = x1 + t * dx;
    let closestY = y1 + t * dy;

    return dist(px, py, closestX, closestY);
}