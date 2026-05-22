/**
 * Honda ZR-V Scroll Animation Page Script
 */

// --- Settings & State ---
const TOTAL_FRAMES = 219;
const IMAGES = [];
let loadedCount = 0;

// Animation state for smooth interpolation (lerping)
let currentFrameIndex = 0;
let targetFrameIndex = 0;
let lastRenderedFrameIndex = -1;

// Dom Elements
const preloader = document.getElementById('preloader');
const loaderBar = document.getElementById('loader-bar');
const loaderPercentage = document.getElementById('loader-percentage');
const canvas = document.getElementById('animation-canvas');
const ctx = canvas.getContext('2d');
const gallerySection = document.getElementById('gallery');
const titleContainer = document.getElementById('animation-title-container');
const navHeader = document.getElementById('nav-header');

// --- Helper Functions ---

// Pad numbers to 3 digits (e.g. 1 -> "001")
function padZero(num) {
  return String(num).padStart(3, '0');
}

// Get image path for a frame index (1-indexed)
function getFrameSrc(index) {
  return `./ezgif-57c90f01340442cb-jpg/ezgif-frame-${padZero(index)}.jpg`;
}

// Preload all frame images
function preloadImages() {
  return new Promise((resolve) => {
    for (let i = 1; i <= TOTAL_FRAMES; i++) {
      const img = new Image();
      img.onload = () => {
        loadedCount++;
        const pct = Math.floor((loadedCount / TOTAL_FRAMES) * 100);
        loaderBar.style.width = `${pct}%`;
        loaderPercentage.textContent = `${pct}%`;

        if (loadedCount === TOTAL_FRAMES) {
          resolve();
        }
      };
      
      img.onerror = () => {
        console.error(`Failed to load frame ${i} at: ${img.src}`);
        // Increment anyway so the loading finishes even if one frame fails
        loadedCount++;
        if (loadedCount === TOTAL_FRAMES) {
          resolve();
        }
      };
      
      img.src = getFrameSrc(i);
      IMAGES.push(img);
    }
  });
}

// Draw a specific image to the canvas, centering it and containing it
function drawFrame(img) {
  if (!img) return;
  
  const canvasWidth = canvas.width;
  const canvasHeight = canvas.height;
  const imgWidth = img.naturalWidth || img.width;
  const imgHeight = img.naturalHeight || img.height;
  
  if (imgWidth === 0 || imgHeight === 0) return;

  // Clear canvas
  ctx.clearRect(0, 0, canvasWidth, canvasHeight);

  // Calculate scales for containment (similar to object-fit: contain)
  const scale = Math.min(canvasWidth / imgWidth, canvasHeight / imgHeight);
  
  const width = imgWidth * scale;
  const height = imgHeight * scale;
  
  // Center image on canvas
  const x = (canvasWidth - width) / 2;
  const y = (canvasHeight - height) / 2;

  ctx.drawImage(img, x, y, width, height);
}

// Adjust canvas resolution based on window size and device pixel ratio (DPR)
function resizeCanvas() {
  const dpr = window.devicePixelRatio || 1;
  const width = canvas.parentElement.clientWidth;
  const height = canvas.parentElement.clientHeight;

  canvas.width = width * dpr;
  canvas.height = height * dpr;
  
  // Scale ctx context to support DPR scaling automatically
  ctx.setTransform(1, 0, 0, 1, 0, 0); // reset scale
  ctx.scale(dpr, dpr);

  // Force redraw on resize
  const frameToDraw = Math.round(currentFrameIndex);
  if (IMAGES[frameToDraw]) {
    drawFrame(IMAGES[frameToDraw]);
  }
}

// Update the frame index target based on scroll position
function updateScrollProgress() {
  if (!gallerySection) return;

  const rect = gallerySection.getBoundingClientRect();
  const totalScrollable = gallerySection.offsetHeight - window.innerHeight;
  
  // Scrolled distance within the section
  const scrolled = -rect.top;
  
  // Normalize scroll between 0 and 1
  let progress = scrolled / totalScrollable;
  progress = Math.max(0, Math.min(1, progress));

  // Map progress to index (0 to TOTAL_FRAMES - 1)
  targetFrameIndex = progress * (TOTAL_FRAMES - 1);
  
  // Headline & Subheadline fade away when the person scrolls 30% of the section
  if (titleContainer) {
    if (progress < 0.30) {
      const fadeProgress = progress / 0.30; // normalized 0 to 1 over the 30% span
      const opacity = Math.max(0, 1 - fadeProgress);
      titleContainer.style.opacity = opacity;
      titleContainer.style.visibility = opacity > 0 ? 'visible' : 'hidden';
      // Smooth slide-up effect
      titleContainer.style.transform = `translateY(${-fadeProgress * 50}px)`;
    } else {
      titleContainer.style.opacity = 0;
      titleContainer.style.visibility = 'hidden';
    }
  }
}

// Update transparent nav bar appearance on scroll
function handleNavbarScroll() {
  if (!navHeader) return;
  
  if (window.scrollY > 50) {
    // Add frosted border and dark blur
    navHeader.classList.add('bg-background/80', 'backdrop-blur-xl', 'border-b', 'border-outline-variant/10', 'shadow-2xl');
    navHeader.classList.remove('bg-transparent');
  } else {
    // Return to transparent at the top
    navHeader.classList.add('bg-transparent');
    navHeader.classList.remove('bg-background/80', 'backdrop-blur-xl', 'border-b', 'border-outline-variant/10', 'shadow-2xl');
  }
}

// --- Animation Loop ---
function animationLoop() {
  // Linearly interpolate frame indices for sleek inertia
  const delta = targetFrameIndex - currentFrameIndex;
  
  if (Math.abs(delta) > 0.01) {
    currentFrameIndex += delta * 0.15;
  } else {
    currentFrameIndex = targetFrameIndex;
  }

  // Draw the rounded current frame index if it has changed since the last frame
  const roundedFrame = Math.round(currentFrameIndex);
  if (roundedFrame !== lastRenderedFrameIndex && IMAGES[roundedFrame]) {
    drawFrame(IMAGES[roundedFrame]);
    lastRenderedFrameIndex = roundedFrame;
  }

  requestAnimationFrame(animationLoop);
}

// --- Startup Initialization ---
async function init() {
  // Preload and initialize scroll
  await preloadImages();
  
  // Hide preloader with fade effect
  preloader.classList.add('fade-out');
  
  // Setup canvas size
  window.addEventListener('resize', resizeCanvas);
  resizeCanvas();

  // Hook scroll event for scroll animation progress
  window.addEventListener('scroll', updateScrollProgress);
  updateScrollProgress(); // Initial run

  // Hook scroll event for navbar appearance
  window.addEventListener('scroll', handleNavbarScroll);
  handleNavbarScroll(); // Initial run

  // Start smooth animation loop
  requestAnimationFrame(animationLoop);
}

// Run init on DOM load
window.addEventListener('DOMContentLoaded', init);
