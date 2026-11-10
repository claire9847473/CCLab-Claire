/*
  Check our the GOAL and the RULES of this exercise at the bottom of this file.
  
  After that, follow these steps before you start coding:

  1. rename the dancer class to reflect your name (line 35).
  2. adjust line 20 to reflect your dancer's name, too.
  3. run the code and see if a square (your dancer) appears on the canvas.
  4. start coding your dancer inside the class that has been prepared for you.
  5. have fun.
*/

let dancer;

function setup() {
  // no adjustments in the setup function needed...
  createCanvas(windowWidth, windowHeight);

  // ...except to adjust the dancer's name on the next line:
  dancer = new Death(width / 2, height / 2);
}

function draw() {
  // you don't need to make any adjustments inside the draw loop
  background(170);
  drawFloor(); // for reference only

  dancer.update();
  dancer.display();
}

// You only code inside this class.
// Start by giving the dancer your name, e.g. LeonDancer.
class Death {
  constructor(startX, startY) {
    this.x = startX;
    this.y = startY;

    this.v = 20;
    this.a = 1;
    this.ceiling = startY - 200;
    this.ground = startY;
  }
  update() {
    if (mouseIsPressed) {
      this.jump();
    }
  }
  jump() {

    if (this.ceiling < this.y && this.y <= this.ground) {
      this.v -= this.a;
      this.y -= this.v;
    } else if (this.ceiling >= this.y && this.y < this.ground) {
      this.v += this.a;
      this.y += this.v;
    } else if (this.y >= this.ground) {
      this.y = this.ground;
      this.v = 20;
    }
  }
  display() {
    // the push and pop, along with the translate 
    // places your whole dancer object at this.x and this.y.
    // you may change its position on line 19 to see the effect.
    push();
    translate(this.x, this.y);

    noStroke();
    fill(0);
    ellipse(0, 0, 120, 140);
    fill(255);
    ellipse(0, 5, 85, 100);
    // eyes
    fill(0);
    ellipse(20, 0, 25, 30);
    ellipse(-20, 0, 25, 30);
    // body
    beginShape();
    splineVertex(-40, 50);
    splineVertex(-50, 130);
    splineVertex(50, 130);
    splineVertex(40, 50);
    splineVertex(0, 65);
    endShape();
    // locate the mouse
    textSize(10);
    fill(0)
    text(mouseX, -200, -200)
    text(mouseY, -100, -200)
    // hat
    beginShape();
    splineVertex(0, -70);
    splineVertex(40, -60);
    splineVertex(80, -20);
    splineVertex(35, -30);
    endShape();
    // scythe
    push();
    stroke(0);
    strokeWeight(5);
    line(70, 100, 120, -30);
    beginShape();
    fill(0);
    splineVertex(120, -30);
    splineVertex(140, -40);
    splineVertex(165, -35);
    splineVertex(180, -15);
    splineVertex(160, -25);
    splineVertex(140, -28);
    splineVertex(115, -20);


    // splineVertex(160, 0);
    endShape();
    pop();
    // hands
    push();
    fill(255);
    rotate(QUARTER_PI + HALF_PI);
    ellipse(10, -100, 25, 45);
    fill(255);
    ellipse(100, -10, 45, 25);
    pop();
    // sleeves
    fill(0);
    beginShape();
    splineVertex(-40, 50);
    splineVertex(-70, 60);
    splineVertex(-70, 100);
    splineVertex(-40, 80);
    endShape();
    beginShape();
    splineVertex(40, 50);
    splineVertex(70, 60);
    splineVertex(70, 100);
    splineVertex(40, 80);
    endShape();
    // feet
    ellipse(-25, 140, 30, 15);
    ellipse(25, 140, 30, 15);

    // the next function draws a SQUARE and CROSS
    // to indicate the approximate size and the center point
    // of your dancer.
    // it is using "this" because this function, too, 
    // is a part if your Dancer object.
    // comment it out or delete it eventually.
    this.drawReferenceShapes()
    pop();
  }

  drawReferenceShapes() {
    noFill();
    stroke(255, 0, 0);
    line(-5, 0, 5, 0);
    line(0, -5, 0, 5);
    stroke(255);
    rect(-100, -100, 200, 200);
    fill(255);
    stroke(0);
  }
}

/*
GOAL:
The goal is for you to write a class that produces a dancing being/creature/object/thing. In the next class, your dancer along with your peers' dancers will all dance in the same sketch that your instructor will put together. 

RULES:
For this to work you need to follow one rule: 
  - Only put relevant code into your dancer class; your dancer cannot depend on code outside of itself (like global variables or functions defined outside)
  - Your dancer must perform by means of the two essential methods: update and display. Don't add more methods that require to be called from outside (e.g. in the draw loop).
  - Your dancer will always be initialized receiving two arguments: 
    - startX (currently the horizontal center of the canvas)
    - startY (currently the vertical center of the canvas)
  beside these, please don't add more parameters into the constructor function 
  - lastly, to make sure our dancers will harmonize once on the same canvas, please don't make your dancer bigger than 200x200 pixels.*/