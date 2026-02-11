let currentSlide = 0;
const slides = document.querySelectorAll('.slide');
const totalSlides = slides.length;
const presentationContainer = document.getElementById('presentation');
let presenterMode = false;
let timerInterval;
let seconds = 0;

// Initialize
function init() {
    resizePresentation();
    showSlide(currentSlide);
    window.addEventListener('resize', resizePresentation);
    document.addEventListener('keydown', handleKeydown);
    document.addEventListener('click', (e) => {
        // Only advance on click if not clicking interactive elements or in presenter view interface
        if (!e.target.closest('#presenter-overlay')) {
            nextSlide();
        }
    });

    // Start timer (can be reset)
    startTimer();
}

// Navigation
function showSlide(index) {
    if (index >= 0 && index < totalSlides) {
        slides.forEach(s => s.classList.remove('active'));
        slides[index].classList.add('active');
        currentSlide = index;
        updatePresenterUI();
    }
}

function nextSlide() {
    if (currentSlide < totalSlides - 1) {
        showSlide(currentSlide + 1);
    }
}

function prevSlide() {
    if (currentSlide > 0) {
        showSlide(currentSlide - 1);
    }
}

// Input Handling
function handleKeydown(e) {
    switch(e.key) {
        case 'ArrowRight':
        case ' ':
        case 'PageDown':
            nextSlide();
            break;
        case 'ArrowLeft':
        case 'PageUp':
            prevSlide();
            break;
        case 'p':
        case 'P':
            togglePresenterMode();
            break;
    }
}

// Scaling Logic (Fit 16:9 to viewport)
function resizePresentation() {
    const windowWidth = window.innerWidth;
    const windowHeight = window.innerHeight;
    const slideWidth = 1600;
    const slideHeight = 900;

    const scale = Math.min(
        windowWidth / slideWidth,
        windowHeight / slideHeight
    );

    presentationContainer.style.transform = `scale(${scale})`;
}

// Presenter Mode Logic
function togglePresenterMode() {
    presenterMode = !presenterMode;
    document.body.classList.toggle('presenter-mode', presenterMode);
    
    if (presenterMode) {
        // Clone current slide for preview
        updatePresenterUI();
    }
}

function updatePresenterUI() {
    if (!presenterMode) return;

    // Update Notes
    const currentSlideEl = slides[currentSlide];
    const notes = currentSlideEl.querySelector('.notes')?.innerHTML || "Keine Notizen";
    document.getElementById('p-notes-content').innerHTML = notes;

    // Update Next Slide Preview Text (Simplified)
    const nextSlideEl = slides[currentSlide + 1];
    let nextContent = "End of Presentation";
    if (nextSlideEl) {
        const nextHeader = nextSlideEl.querySelector('h2') || nextSlideEl.querySelector('h1');
        nextContent = "NEXT: " + (nextHeader ? nextHeader.innerText : "Untitled Slide");
    }
    document.getElementById('p-next-preview').innerText = nextContent;

    // Note: Live DOM cloning for "Current Slide" preview in presenter mode is tricky 
    // due to ID conflicts and canvas complexities. 
    // For this simple version, we trust the main view is on the projector 
    // and this overlay is covering the laptop screen. 
    // But we can clone the current slide content text into the preview div.
    const previewContent = currentSlideEl.querySelector('.content').cloneNode(true);
    const pSlideContent = document.getElementById('p-slide-content');
    pSlideContent.innerHTML = '';
    pSlideContent.appendChild(previewContent);
}

function startTimer() {
    clearInterval(timerInterval);
    timerInterval = setInterval(() => {
        seconds++;
        const mins = Math.floor(seconds / 60).toString().padStart(2, '0');
        const secs = (seconds % 60).toString().padStart(2, '0');
        document.querySelector('.p-timer').innerText = `${mins}:${secs}`;
    }, 1000);
}

init();
