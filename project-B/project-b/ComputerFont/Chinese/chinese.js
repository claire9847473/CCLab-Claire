// Import required components from Matter.js physics engine
const { Engine, Bodies, Composite, Constraint, Vector, Body } = Matter;

// Configuration object for cloth properties
const CLOTH_CONFIG = {
    ROWS: 30,
    COLS: 45,
    PARTICLE_SIZE: 4,
    SPACING: 18,
    STIFFNESS: 0.3,
    GRAVITY: 0,
    FRICTION: 0.01,
    BOUNCE: 0.1
};

// Configuration for language sprite sheets
const LANGUAGE_CONFIG = {
    CHINESE: Array.from("的一是不了人我在有他这为之大来以个中上们到说国和地也子时道出而要于就下得可你年过发后作里用行所然家种事成方多经么去法学如都同现当没动面起看定天分还进好小部其些主样理心她本前开新生手自会力长问知明无老意情点重身声间高公第十几二三四五六七八九百千日月水火山木金土风雨云雪花草树叶春夏秋冬早晚今昨明真美好坏大小多少远近东西南北左右前后里外内边向头眼耳口鼻手足身体爸妈父母兄弟姐妹朋友老师学生学校家庭工作生活时间世界国家城市乡村道路房屋门窗桌椅书本纸笔电脑手机网络文字语言文化历史未来过去现在开始结束希望梦想记忆思想知识问题答案方法结果原因机会变化发展创造发现学习阅读写作表达交流帮助理解相信喜欢爱恨快乐幸福悲伤孤独自由和平安全危险困难简单复杂重要普通特别不同相同容易努力成功失败选择决定行动等待寻找得到失去使用保护保存打开关闭进入离开回来走跑站坐睡吃喝听讲说话唱歌跳舞笑哭思考观察感觉触摸看见听见知道认识记住忘记需要可以应该必须可能已经如果因为所以但是然后而且或者虽然仍然非常更加最也许大概一定一起一个一些每个所有这些那些我们你们他们自己别人大家人人孩子男人女人青年老人生命自然动物植物太阳星星天空大地海洋河流森林草原沙漠石头道路桥梁机器工具材料颜色红黄蓝绿黑白灰紫橙粉圆方线条图形数字符号声音光亮黑暗温度冷暖热凉干湿快慢强弱软硬轻重宽窄高低深浅新旧真假正反上下内外"),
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
let longHand = 200;
let shortHand = 100;
let angle1 = - Math.PI / 2;
let angle2 = 0;
let shortHandSpeed = 0.0035;
let longHandSpeed = 120;

// Ink Wash Effect
let fadingLetter = [];
let particles = [];
var clicks = 0;
let maxClicks = 8;//In Chinese Culture, 8 is a symbol of luck.
let waterDrop1;
let waterDrop2;

// p5.js setup function
async function setup() {
    createCanvas(1000, 600);

    engine = Engine.create();
    engine.gravity.y = CLOTH_CONFIG.GRAVITY;


    // Position cloth at the centre
    const clothX = width * 0.11;
    const clothY = height * 0.11;
    // Create cloth

    cloth = new Cloth(
        clothX,
        clothY,
        CLOTH_CONFIG.ROWS,
        CLOTH_CONFIG.COLS,
        LANGUAGE_CONFIG.CHINESE
    );

    waterDrop1 = await loadSound('../../assets/sounds/WaterDrop.mp3');
    waterDrop2 = await loadSound('../../assets/sounds/WaterDrop2.mp3');

}

// p5.js draw function
function draw() {
    background(255, 120);

    Engine.update(engine);

    // Draw the cloths
    if (clicks < maxClicks) {
        cloth.display();
    } else {

        push();
        //blendMode(MULTIPLY);

        noStroke();
        fill(120, 120, 120, 70);
        // update & display
        for (const p of particles) {
            p.update();
            p.display();
        }
        pop();

        // limit
        while (particles.length > 20000) {
            particles.splice(0, 1);
        }

        // remove if the particle is done!
        // flip the for loop!
        for (let i = particles.length - 1; i >= 0; i--) {
            let p = particles[i];

            if (p.isDone) {
                particles.splice(i, 1);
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

    constructor(x, y, rows, cols, letters) {

        this.rows = rows;
        this.cols = cols;
        this.particles = [];
        this.randomLetters = [];
        this.letters = letters;

        for (let i = 0; i < (cols - 1) * (rows - 1); i++) {
            this.randomLetters[i] = floor(random(this.letters.length));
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

                // Generate a random letter for each cell
                let index = (i * (this.rows - 1) + j);
                let letter = this.letters[this.randomLetters[index]];
                // Check if cell is being dragged
                let isGrabbed =
                    draggedParticles.has(this.particles[i][j]) ||
                    draggedParticles.has(this.particles[i + 1][j]) ||
                    draggedParticles.has(this.particles[i][j + 1]) ||
                    draggedParticles.has(this.particles[i + 1][j + 1]);

                textFont('Ma Shan Zheng');

                // if (isGrabbed === true) {
                //     fill(255, 100, 100); // Red for grabbed cells
                // } else if (clockWentThrough(x, y) === true) {
                //     textSize(16); //Bigger size for cells that the clock has passed through
                // } else {
                //     textSize(8);
                //     fill(0); // Black for other cells, normal size
                // }
                // text(letter, x, y);

                if (isGrabbed === true) {
                    fill(255, 100, 100, 200); // Red for grabbed cells
                } else {
                    textSize(12);
                    fill(0); // Black for other cells, normal size
                }

                if (clockWentThrough(x, y) === false) {
                    text(letter, x, y);
                }

            }
        }
    }
    inkWash() {
        for (let i = 0; i < this.cols - 1; i++) {
            for (let j = 0; j < this.rows - 1; j++) {

                let p1 = this.particles[i][j].position;
                let p2 = this.particles[i + 1][j].position;
                let p3 = this.particles[i + 1][j + 1].position;
                let p4 = this.particles[i][j + 1].position;

                let x = (p1.x + p2.x + p3.x + p4.x) / 4;
                let y = (p1.y + p2.y + p3.y + p4.y) / 4;

                for (let k = 0; k < 5; k++) {
                    let p = new Particle(
                        x + random(-3, 3),
                        y + random(-3, 3),
                        random(1, 15)
                    );

                    p.setVelocity(
                        random(-1, 1) * 0.1,
                        random(-1, 1) * 0.1
                    );

                    particles.push(p);
                }
            }
        }
    }
}


// Called when mouse button is pressed
function mousePressed() {

    clicks++;
    if (clicks === maxClicks) {
        cloth.inkWash();
        waterDrop1.play();
        waterDrop2.play();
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

function clockWentThrough(letterX, letterY) {

    let clockCentreX = width / 2;
    let clockCentreY = height / 2;
    let longHandX = clockCentreX + longHand * cos(angle1);
    let longHandY = clockCentreY + longHand * sin(angle1);
    let shortHandX = clockCentreX + shortHand * cos(angle2);
    let shortHandY = clockCentreY + shortHand * sin(angle2);
    d1 = pointToLineDistance(letterX, letterY, clockCentreX, clockCentreY, longHandX, longHandY);
    d2 = pointToLineDistance(letterX, letterY, clockCentreX, clockCentreY, shortHandX, shortHandY);

    if (d1 < 10 || d2 < 10) {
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


class Particle {
    constructor(x, y, r = 10) {
        this.pos = createVector(x, y);
        this.vel = createVector();
        this.acc = createVector();
        //
        this.rad = r;
        this.mass = this.rad / 10;
        //
        this.r = 0;
        this.g = 0;
        this.b = 0;
        //
        this.lifespan = 1.0; // 100%
        this.lifeReduction = random(0.01, 0.03);//the fading speed of particles
        this.isDone = false;
        //
        return this;
    }
    update() {
        this.updatePosition();
        this.updateLifespan();
        this.adjustVelocity(-0.05);
    }
    display() {
        push();
        noStroke();
        fill(this.r, this.g, this.b, 255 * this.lifespan);
        circle(this.pos.x, this.pos.y, this.rad * 2 * this.lifespan);
        pop();
    }
    setVelocity(x, y) {
        this.vel = createVector(x, y);
        return this;
    }
    setRadius(r) {
        this.rad = r;
        this.mass = this.rad / 10;
        return this;
    }
    updatePosition() {
        this.vel.add(this.acc);
        this.pos.add(this.vel);
        this.acc.mult(0);
    }
    updateLifespan() {
        this.lifespan -= this.lifeReduction;
        if (this.lifespan < 0) {
            this.lifespan = 0;
            this.isDone = true;
        }
    }
    applyForce(f) {
        if (this.mass <= 0) {
            console.log("Wrong mass!");
            return;
        }
        let force = p5.Vector.div(f, this.mass);
        this.acc.add(force); // force accumulation
    }
    adjustVelocity(amount) {
        //Coefficient of Restitution
        this.vel.mult(1 + amount);
    }
    bounce() {
        if (this.pos.x < 0) {
            this.pos.x = 0; // ***
            this.vel.x *= -1;
        } else if (this.pos.x > width) {
            this.pos.x = width;
            this.vel.x *= -1;
        }
        if (this.pos.y < 0) {
            this.pos.y = 0;
            this.vel.y *= -1;
        } else if (this.pos.y > height) {
            this.pos.y = height;
            this.vel.y *= -1;
        }
    }
    reappear() {
        if (this.pos.x < 0) {
            this.pos.x = width;
        } else if (this.pos.x > width) {
            this.pos.x = 0;
        }
        if (this.pos.y < 0) {
            this.pos.y = height;
        } else if (this.pos.y > height) {
            this.pos.y = 0;
        }
    }
    checkEdges() {
        if (this.pos.x < 0 || this.pos.x > width) {
            this.isDone = true;
        }
        if (this.pos.y < 0 || this.pos.y > height) {
            this.isDone = true;
        }
    }
}
