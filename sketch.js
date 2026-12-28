const GRID_SIZE = 11;

let videoApollo;
let videoApollo11;
let currentVideo;
let playing = true;
let matrix = new Array(GRID_SIZE).fill(0);

function setup() {
  createCanvas(windowWidth, windowHeight);
  requestFullscreenOnLoad();
  fadeInstructionPopup();

  videoApollo = createVideo([
    "apollo.webm",
    "apollo.mp4"
  ]);
  videoApollo11 = createVideo([
    "apollo11.webm",
    "apollo11.mp4"
  ]);

  for (const video of [videoApollo, videoApollo11]) {
    video.hide();
    video.volume(0);
    video.elt.muted = true;
    video.elt.playsInline = true;
    video.loop();
  }

  function requestFullscreenOnLoad() {
    if (document.fullscreenElement) {
      return;
    }

    if (typeof document.documentElement.requestFullscreen !== "function") {
      console.warn("Fullscreen API is not supported by this browser.");
      return;
    }

    document.documentElement.requestFullscreen().catch((error) => {
      console.warn("Fullscreen requires a user gesture:", error);
      document.addEventListener("pointerdown", enterFullscreenOnce, { once: true });
      document.addEventListener("keydown", enterFullscreenOnce, { once: true });
    });
  }

  function enterFullscreenOnce() {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen().catch((error) => {
        console.warn("Could not enter fullscreen:", error);
      });
    }
  }

  function fadeInstructionPopup() {
    const popup = document.getElementById("instruction-popup");
    window.setTimeout(() => {
      popup.classList.add("fade-out");
    }, 5000);
  }

  currentVideo = videoApollo;
}

function windowResized() {
  resizeCanvas(windowWidth, windowHeight);
}

function draw() {
  image(currentVideo, 0, 0, width, height);
  drawGrid();
}

function keyReleased() {
  if (key === " ") {
    playing = !playing;
    if (playing) {
      currentVideo.loop();
    } else {
      currentVideo.pause();
    }
  } else if (key === "0") {
    currentVideo = currentVideo === videoApollo
      ? videoApollo11
      : videoApollo;
    currentVideo.loop();
  } else if (/^[1-9]$/.test(key)) {
    const number = Number(key);
    matrix[number] = matrix[number] < 5
      ? matrix[number] + 1
      : 0;
  }

  return false;
}

function drawGrid() {
  const cellWidth = width / 3;
  const cellHeight = height / 3;

  const positions = [
    null,
    [0, cellHeight * 2],
    [cellWidth, cellHeight * 2],
    [cellWidth * 2, cellHeight * 2],
    [0, cellHeight],
    [cellWidth, cellHeight],
    [cellWidth * 2, cellHeight],
    [0, 0],
    [cellWidth, 0],
    [cellWidth * 2, 0]
  ];

  noStroke();

  for (let number = 1; number < 10; number++) {
    const state = matrix[number];
    const [x, y] = positions[number];

    if (state === 1) {
      fill(255, 0, 0);
      rect(x, y, cellWidth, cellHeight);
    } else if (state === 2) {
      fill(0, 255, 0);
      rect(x, y, cellWidth, cellHeight);
    } else if (state === 3) {
      fill(0, 0, 255);
      rect(x, y, cellWidth, cellHeight);
    } else if (state === 4) {
      image(videoApollo, x, y, cellWidth, cellHeight);
    } else if (state === 5) {
      image(videoApollo11, x, y, cellWidth, cellHeight);
    }
  }
}
