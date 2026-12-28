const GRID_SIZE = 11;
const VIDEO_FILES = [
  "apollo.mp4",
  "apollo11.mp4",
  "artemis1.mp4",
  "artemis2.mp4",
  "artemis3.mp4",
  "artemis4.mp4",
  "artemis5.mp4",
  "china.mkv",
  "china1.mkv",
  "china2.mkv"
];

let videos = [];
let currentVideo;
let currentVideoIndex = 0;
let playing = true;
let matrix = new Array(GRID_SIZE).fill(0);
let lastTapTime = 0;
let lastTapTile = 0;

function setup() {
  createCanvas(windowWidth, windowHeight);
  requestFullscreenOnLoad();
  fadeInstructionPopup();

  videos = VIDEO_FILES.map((file) => {
    const video = createVideo(file);
    video.hide();
    video.volume(0);
    video.elt.muted = true;
    video.elt.playsInline = true;
    video.loop();
    return video;
  });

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
    const countdown = popup.querySelector(".countdown");
    let seconds = 5;

    countdown.textContent = seconds;
    const countdownInterval = window.setInterval(() => {
      seconds -= 1;
      countdown.textContent = seconds;

      if (seconds === 1) {
        window.clearInterval(countdownInterval);
      }
    }, 1000);

    window.setTimeout(() => {
      popup.classList.add("fade-out");
    }, 5000);
  }

  currentVideo = videos[currentVideoIndex];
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
    switchVideo();
  } else if (/^[1-9]$/.test(key)) {
    cycleTile(Number(key));
  }

  return false;
}

function mousePressed() {
  handlePointer(mouseX, mouseY);
  return false;
}

function touchStarted() {
  handlePointer(touchX, touchY);
  return false;
}

function handlePointer(x, y) {
  const tile = getTileAt(x, y);
  if (tile === 0) {
    return;
  }

  const now = Date.now();
  if (tile === lastTapTile && now - lastTapTime < 300) {
    switchVideo();
    lastTapTime = 0;
    lastTapTile = 0;
  } else {
    cycleTile(tile);
    lastTapTime = now;
    lastTapTile = tile;
  }
}

function getTileAt(x, y) {
  const column = Math.floor(x / (width / 3));
  const row = Math.floor(y / (height / 3));

  if (column < 0 || column > 2 || row < 0 || row > 2) {
    return 0;
  }

  return 7 - row * 3 + column;
}

function cycleTile(number) {
  const finalState = 3 + videos.length;
  matrix[number] = matrix[number] < finalState
    ? matrix[number] + 1
    : 0;
}

function switchVideo() {
  currentVideo.pause();
  currentVideoIndex = (currentVideoIndex + 1) % videos.length;
  currentVideo = videos[currentVideoIndex];
  currentVideo.loop();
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
    } else if (state >= 4) {
      const video = videos[state - 4];
      ensureVideoLooping(video);
      image(video, x, y, cellWidth, cellHeight);
    }
  }
}

function ensureVideoLooping(video) {
  if (video.elt.paused) {
    video.loop();
  }
}
