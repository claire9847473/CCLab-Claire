// original images
let scannedImages = [];

// cropped parts of images
let ghosts;
let spiderwebs;
let pumpkins;
let bats;

// current indices for animation
let currentGhostIndex = 0;
let currentSpiderwebIndex = 0;
let currentPumpkinIndex = 0;
let currentBatIndex = 0;


async function setup() {
  createCanvas(1050, 780);

  // load all images first
  const imagePromises = [];
  for (let i = 1; i < 5; i++) {
    imagePromises.push(loadImage("assets/image" + i + ".jpg"));
  }
  scannedImages = await Promise.all(imagePromises);
  console.log(scannedImages[0].width, scannedImages[0].height);

  // erase background and crop images
  // how to use: eraseBackground(imageArray, threshold);
  eraseBackground(scannedImages, 10);

  // crop parts of images
  // how to use: crop(imageArray, x, y, width, height);
  // croppedImages = crop(scannedImages, 0, 0, 500, 500);
  ghosts = crop(scannedImages, 0, 0, 500, 500);
  spiderwebs = crop(scannedImages, 1890, 0, 685, 700);
  pumpkins = crop(scannedImages, 0, 1336, 500, 600);
  bats = crop(scannedImages, 1920, 1337, 600, 500);
}

function draw() {
  background(255);

  // show the first image
  // image(scannedImages[0], 0, 0);

  // update ghost index
  currentGhostIndex = floor((frameCount / 20) % ghosts.length);
  // display ghost
  image(ghosts[currentGhostIndex], noise(frameCount * 0.01) * 500, noise(frameCount * 0.01) * 360, ghosts[0].width * 0.3, ghosts[0].height * 0.3)
  // image(
  //   ghosts[currentGhostIndex],
  //   mouseX,
  //   mouseY,
  //   ghosts[0].width * 0.25,
  //   ghosts[0].height * 0.25
  // );

  // update pumpkin index
  currentPumpkinIndex = floor((frameCount / 40) % pumpkins.length);
  // display pumpkin
  image(pumpkins[currentPumpkinIndex], 100, 475, pumpkins[0].width * 0.45, pumpkins[0].height * 0.45)

  // image(
  //   pumpkins[currentPumpkinIndex],
  //   mouseX + 200,
  //   mouseY + 200,
  //   pumpkins[0].width * 0.25,
  //   pumpkins[0].height * 0.25
  // );

  // update bat index
  currentBatIndex = floor((frameCount / 20) % bats.length);
  // display bat
  push();
  imageMode(CENTER);
  image(bats[currentBatIndex], mouseX, mouseY, bats[0].width * 0.3, bats[0].height * 0.3)
  pop();
  // image(
  //   bats[currentBatIndex],
  //   mouseX + 300,
  //   mouseY + 300,
  //   bats[0].width * 0.25,
  //   bats[0].height * 0.25
  // );


  // display the mouse position
  push();
  let txt = round(mouseX) + ", " + round(mouseY);
  fill(0, 255, 0);
  text(txt, mouseX, mouseY);
  pop();

  let distanceToSpiderweb = dist(mouseX, mouseY, 700, 200);
  if (distanceToSpiderweb < 200) {
    currentSpiderwebIndex = floor(map(sin(frameCount / 30), -1, 1, 0, spiderwebs.length));
    image(spiderwebs[currentSpiderwebIndex], 600, 100, spiderwebs[0].width * 0.5, spiderwebs[0].height * 0.5)
  } else {
    image(spiderwebs[0], 600, 100, spiderwebs[0].width * 0.5, spiderwebs[0].height * 0.5)
  }

  // update spiderweb index
  // currentSpiderwebIndex = floor((frameCount / 30) % spiderwebs.length);
  // display spiderweb
  // image(spiderwebs[currentSpiderwebIndex], 600, 100, spiderwebs[0].width * 0.4, spiderwebs[0].height * 0.4)

  // image(
  //   spiderwebs[currentSpiderwebIndex],
  //   mouseX + 100,
  //   mouseY + 100,
  //   spiderwebs[0].width * 0.25,
  //   spiderwebs[0].height * 0.25
  // );
}


// IMAGE PROCESSING FUNCTIONS
// You shouldn't need to modify these helper functions:
function crop(images, x, y, width, height) {
  const croppedImages = [];

  for (let imageIndex = 0; imageIndex < images.length; imageIndex++) {
    croppedImages.push(images[imageIndex].get(x, y, width, height));
  }

  return croppedImages;
}

function eraseBackground(images, threshold = 10) {
  for (let imageIndex = 0; imageIndex < images.length; imageIndex++) {
    const currentImage = images[imageIndex];
    currentImage.loadPixels();

    for (let pixelIndex = 0; pixelIndex < currentImage.pixels.length; pixelIndex += 4) {
      let distanceFromWhite = 255 - currentImage.pixels[pixelIndex];
      distanceFromWhite += 255 - currentImage.pixels[pixelIndex + 1];
      distanceFromWhite += 255 - currentImage.pixels[pixelIndex + 2];

      if (distanceFromWhite < threshold) {
        currentImage.pixels[pixelIndex + 3] = 0;
      }
    }

    currentImage.updatePixels();
  }
  // this function uses the pixels array
  // we will cover this later in the semester - stay tuned :D
}