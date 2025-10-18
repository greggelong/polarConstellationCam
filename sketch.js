let video;
let radialSteps = 8; // like rows
let angularSteps = 16; // like cols
let maxRadius;
let centerX, centerY;
let letters = [];
let lastChangeTime = 0;
let interval = 2000; // 2 seconds in ms
let cnv;

let stars = [];
let constellations = [];

function setup() {
  cnv = createCanvas(800, 800);
  let cx = (windowWidth - cnv.width) / 2;
  let cy = (windowHeight - cnv.height) / 2;
  cnv.position(cx, cy);
  angleMode(RADIANS);
  video = createCapture(VIDEO, { flipped: false });
  video.size(640, 480);
  video.hide();

  centerX = width / 2;
  centerY = height / 2;
  maxRadius = width * 0.4; // margin

  // Generate letters A–H
  for (let i = 0; i < radialSteps; i++) {
    letters.push(String.fromCharCode(65 + i));
  }

  generateStars();
  generateConstellations();

  textAlign(CENTER, CENTER);
  textSize(15);
}

function draw() {
  // night sky effect
  //background(0, 40);

  // faint video overlay
  //tint(255, 30);
  image(video, 0, 0, width, height);
  noTint();
  stroke(0, 255, 0);
  noFill();
  // check if 2 seconds passed
  if (millis() - lastChangeTime > interval) {
    generateStars();
    generateConstellations();
    lastChangeTime = millis(); // reset timer
  }

  drawPolarGrid();
  drawLabels();
  drawConstellations();
  drawStars();
}

function drawPolarGrid() {
  // concentric circles
  for (let r = 1; r <= radialSteps; r++) {
    let radius = (r / radialSteps) * maxRadius;
    ellipse(centerX, centerY, radius * 2, radius * 2);
  }

  // angular lines
  for (let a = 0; a < angularSteps; a++) {
    let angle = (TWO_PI / angularSteps) * a;
    let x = centerX + cos(angle) * maxRadius;
    let y = centerY + sin(angle) * maxRadius;
    line(centerX, centerY, x, y);
  }
}

function drawLabels() {
  fill(255);
  noStroke();

  for (let r = 1; r <= radialSteps; r++) {
    let radius = (r / radialSteps) * maxRadius;
    text(letters[r - 1], centerX, centerY - radius + 20);
  }

  for (let a = 0; a < angularSteps; a++) {
    let startAngle = (TWO_PI / angularSteps) * a;
    let endAngle = (TWO_PI / angularSteps) * (a + 1);
    let midAngle = (startAngle + endAngle) / 2;

    let x = centerX + cos(midAngle) * (maxRadius + 20);
    let y = centerY + sin(midAngle) * (maxRadius + 20);
    text(a + 1, x, y);
  }
}

function drawStars() {
  noStroke();
  fill(255, 255, 200, 200);

  for (let s of stars) {
    // Pulsate like a drop in a pond
    let pulse = s.size * (0.7 + 0.3 * sin(frameCount * 0.1 + s.phase));
    let x = centerX + cos(s.angle) * s.r;
    let y = centerY + sin(s.angle) * s.r;
    ellipse(x, y, pulse, pulse);
  }
}

function drawConstellations() {
  stroke(0, 200, 255);
  strokeWeight(2);
  noFill();

  for (let c of constellations) {
    for (let i = 0; i < c.length - 1; i++) {
      let s1 = c[i];
      let s2 = c[i + 1];
      let x1 = centerX + cos(s1.angle) * s1.r;
      let y1 = centerY + sin(s1.angle) * s1.r;
      let x2 = centerX + cos(s2.angle) * s2.r;
      let y2 = centerY + sin(s2.angle) * s2.r;
      line(x1, y1, x2, y2);
    }
  }
}

function generateStars() {
  stars = [];
  for (let r = 1; r <= radialSteps; r++) {
    for (let a = 0; a < angularSteps; a++) {
      if (random() < 0.2) {
        // density: change 0.2 to your liking
        let radius = ((r - 0.5) / radialSteps) * maxRadius;
        let angle = ((a + 0.5) / angularSteps) * TWO_PI;
        stars.push({
          r: radius,
          angle: angle,
          phase: random(TWO_PI),
          size: random(15, 35),
        });
      }
    }
  }
}

function generateConstellations() {
  constellations = [];
  for (let i = 0; i < 5; i++) {
    // 5 constellations
    let numStars = floor(random(3, 6));
    let points = [];

    // pick random stars
    let candidates = shuffle(stars.slice());
    points = candidates.slice(0, numStars);

    // sort by angle so they connect nicely
    points.sort((a, b) => a.angle - b.angle);
    constellations.push(points);
  }
}

function mousePressed() {
  if (mouseX < width / 2) {
    // left side: just reshuffle constellation lines
    generateConstellations();
  } else {
    // right side: reset stars + constellations
    generateStars();
    generateConstellations();
  }
}
