
const slides = document.querySelectorAll('.slide');
const progress = document.getElementById('progress');
const sceneNumber = document.getElementById('sceneNumber');
const dotsContainer = document.getElementById('dots');
const playBtn = document.getElementById('playBtn');
const fireworks = document.getElementById('fireworks');

let currentSlide = 0;
let playing = true;
let elapsed = 0;
let animationFrame;
let lastTime = 0;

const duration = 6500;

function createStars() {
    const container = document.getElementById('stars');

    for (let i = 0; i < 85; i++) {
        const star = document.createElement('span');
        star.className = 'star';
        star.style.left = Math.random() * 100 + '%';
        star.style.top = Math.random() * 100 + '%';
        star.style.animationDelay = Math.random() * 4 + 's';
        star.style.animationDuration = (2 + Math.random() * 3) + 's';
        container.appendChild(star);
    }
}

function createDots() {
    slides.forEach((_, index) => {
        const dot = document.createElement('button');
        dot.className = 'dot';
        dot.setAttribute('aria-label', `Ir a escena ${index + 1}`);
        dot.addEventListener('click', () => showSlide(index));
        dotsContainer.appendChild(dot);
    });
}

function updateDots() {
    document.querySelectorAll('.dot').forEach((dot, index) => {
        dot.classList.toggle('active', index === currentSlide);
    });
}

function showSlide(index) {
    slides[currentSlide].classList.remove('active');

    currentSlide = (index + slides.length) % slides.length;

    slides[currentSlide].classList.add('active');

    sceneNumber.textContent =
        `${String(currentSlide + 1).padStart(2, '0')} / ${String(slides.length).padStart(2, '0')}`;

    elapsed = 0;
    progress.style.width = '0%';

    updateDots();

    if (currentSlide === slides.length - 1) {
        launchFireworks();
    }
}

function nextSlide() {
    showSlide(currentSlide + 1);
}

function previousSlide() {
    showSlide(currentSlide - 1);
}

function togglePlayback() {
    playing = !playing;
    playBtn.textContent = playing ? 'Ⅱ' : '▶';

    if (playing) {
        lastTime = 0;
        animationFrame = requestAnimationFrame(animate);
    } else {
        cancelAnimationFrame(animationFrame);
    }
}

function animate(timestamp) {
    if (!playing) return;

    if (!lastTime) lastTime = timestamp;

    const delta = timestamp - lastTime;
    lastTime = timestamp;

    elapsed += delta;

    const percentage = Math.min((elapsed / duration) * 100, 100);
    progress.style.width = percentage + '%';

    if (elapsed >= duration) {
        nextSlide();
    }

    animationFrame = requestAnimationFrame(animate);
}

function launchFireworks() {
    fireworks.innerHTML = '';

    for (let burst = 0; burst < 5; burst++) {
        setTimeout(() => {
            for (let i = 0; i < 22; i++) {
                const particle = document.createElement('span');
                particle.className = 'particle';

                const angle = (Math.PI * 2 * i) / 22;
                const distance = 65 + Math.random() * 100;

                particle.style.left = (15 + Math.random() * 70) + '%';
                particle.style.top = (25 + Math.random() * 50) + '%';
                particle.style.setProperty('--x', Math.cos(angle) * distance + 'px');
                particle.style.setProperty('--y', Math.sin(angle) * distance + 'px');

                fireworks.appendChild(particle);

                setTimeout(() => particle.remove(), 2000);
            }
        }, burst * 650);
    }
}

document.getElementById('nextBtn').addEventListener('click', nextSlide);
document.getElementById('prevBtn').addEventListener('click', previousSlide);
playBtn.addEventListener('click', togglePlayback);

// Deslizar en celulares
let touchStartX = 0;

document.addEventListener('touchstart', event => {
    touchStartX = event.changedTouches[0].screenX;
}, { passive: true });

document.addEventListener('touchend', event => {
    const difference = event.changedTouches[0].screenX - touchStartX;

    if (Math.abs(difference) > 60) {
        difference < 0 ? nextSlide() : previousSlide();
    }
}, { passive: true });

// Teclas del teclado
document.addEventListener('keydown', event => {
    if (event.key === 'ArrowRight') nextSlide();
    if (event.key === 'ArrowLeft') previousSlide();

    if (event.code === 'Space') {
        event.preventDefault();
        togglePlayback();
    }
});

createStars();
createDots();
updateDots();

animationFrame = requestAnimationFrame(animate);
