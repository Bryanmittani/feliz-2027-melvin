
/* ==========================================
   CONFIGURACIÓN
========================================== */

const slides = document.querySelectorAll(".slide");

const introScreen = document.getElementById("introScreen");
const experience = document.getElementById("experience");

const startButton = document.getElementById("startButton");
const prevButton = document.getElementById("prevButton");
const nextButton = document.getElementById("nextButton");
const restartButton = document.getElementById("restartButton");

const musicButton = document.getElementById("musicButton");
const backgroundMusic = document.getElementById("backgroundMusic");

const progressFill = document.getElementById("progressFill");
const slideCounter = document.getElementById("slideCounter");
const navigationDots = document.getElementById("navigationDots");

const photoGallery = document.getElementById("photoGallery");
const starsContainer = document.getElementById("stars");
const particlesContainer = document.getElementById("particles");
const fireworksContainer = document.getElementById("fireworks");

const totalSlides = slides.length;
const AUTOPLAY_TIME = 9000;

let currentSlide = 0;
let autoplayInterval = null;
let fireworksInterval = null;

let started = false;
let musicEnabled = false;
let autoplayEnabled = true;

const photos = [
    "assets/fotos/foto1.jpg",
    "assets/fotos/foto2.jpg"
];


/* ==========================================
   INICIALIZACIÓN
========================================== */

document.addEventListener("DOMContentLoaded", () => {
    createStars();
    createNavigationDots();
    distributePhotos();
    createParticles();
    updateInterface();
});


/* ==========================================
   COMENZAR EXPERIENCIA
========================================== */

startButton.addEventListener("click", async () => {
    if (started) return;

    started = true;

    introScreen.classList.add("hidden");
    experience.classList.add("visible");

    currentSlide = 0;
    updateInterface();

    try {
        await backgroundMusic.play();
        musicEnabled = true;
        musicButton.classList.remove("muted");
    } catch (error) {
        musicEnabled = false;
        musicButton.classList.add("muted");
        console.log("El navegador no permitió reproducir el audio:", error);
    }

    startAutoplay();
});


/* ==========================================
   MOSTRAR ESCENA
========================================== */

function showSlide(index) {
    if (index < 0) index = totalSlides - 1;
    if (index >= totalSlides) index = 0;

    currentSlide = index;

    slides.forEach((slide, i) => {
        slide.classList.toggle("active", i === currentSlide);
    });

    updateInterface();

    if (currentSlide === totalSlides - 1) {
        stopAutoplay();
        startFireworks();
    } else {
        stopFireworks();

        if (autoplayEnabled) {
            startAutoplay();
        }
    }
}


/* ==========================================
   SIGUIENTE Y ANTERIOR
========================================== */

function nextSlide() {
    if (currentSlide < totalSlides - 1) {
        showSlide(currentSlide + 1);
    } else {
        showSlide(0);
    }
}

function previousSlide() {
    showSlide(currentSlide - 1);
}

nextButton.addEventListener("click", nextSlide);
prevButton.addEventListener("click", previousSlide);


/* ==========================================
   ACTUALIZAR PROGRESO E INDICADORES
========================================== */

function updateInterface() {
    const progress = ((currentSlide + 1) / totalSlides) * 100;

    progressFill.style.width = progress + "%";

    slideCounter.textContent =
        String(currentSlide + 1).padStart(2, "0") +
        " / " +
        String(totalSlides).padStart(2, "0");

    document.querySelectorAll(".dot").forEach((dot, index) => {
        dot.classList.toggle("active", index === currentSlide);
    });
}


/* ==========================================
   CREAR INDICADORES
========================================== */

function createNavigationDots() {
    navigationDots.innerHTML = "";

    slides.forEach((slide, index) => {
        const dot = document.createElement("button");

        dot.className = "dot";
        dot.setAttribute("aria-label", "Ir a escena " + (index + 1));

        dot.addEventListener("click", () => {
            showSlide(index);
        });

        navigationDots.appendChild(dot);
    });
}


/* ==========================================
   REPRODUCCIÓN AUTOMÁTICA
========================================== */

function startAutoplay() {
    stopAutoplay();

    if (!started || !autoplayEnabled) return;
    if (currentSlide >= totalSlides - 1) return;

    autoplayInterval = setInterval(() => {
        if (currentSlide < totalSlides - 1) {
            showSlide(currentSlide + 1);
        } else {
            stopAutoplay();
        }
    }, AUTOPLAY_TIME);
}

function stopAutoplay() {
    if (autoplayInterval) {
        clearInterval(autoplayInterval);
        autoplayInterval = null;
    }
}

function toggleAutoplay() {
    autoplayEnabled = !autoplayEnabled;

    if (autoplayEnabled) {
        startAutoplay();
    } else {
        stopAutoplay();
    }
}


/* ==========================================
   REINICIAR PRESENTACIÓN
========================================== */

restartButton.addEventListener("click", () => {
    stopFireworks();

    autoplayEnabled = true;
    showSlide(0);
    startAutoplay();
});


/* ==========================================
   MÚSICA DE FONDO
========================================== */

musicButton.addEventListener("click", async () => {
    if (musicEnabled) {
        backgroundMusic.pause();
        musicEnabled = false;
        musicButton.classList.add("muted");
        musicButton.setAttribute("aria-label", "Activar música");
    } else {
        try {
            await backgroundMusic.play();

            musicEnabled = true;
            musicButton.classList.remove("muted");
            musicButton.setAttribute("aria-label", "Pausar música");
        } catch (error) {
            console.log("No se pudo reproducir la música:", error);
        }
    }
});


/* ==========================================
   FOTOGRAFÍAS
========================================== */

function distributePhotos() {
    photoGallery.innerHTML = "";

    const shuffledPhotos = [...photos];

    // Mezclar fotografías
    for (let i = shuffledPhotos.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));

        [shuffledPhotos[i], shuffledPhotos[j]] =
            [shuffledPhotos[j], shuffledPhotos[i]];
    }

    shuffledPhotos.forEach((photo, index) => {
        const card = document.createElement("div");
        card.className = "photo-card";

        const image = document.createElement("img");

        image.src = photo;
        image.alt = "Fotografía especial " + (index + 1);
        image.loading = "lazy";

        image.addEventListener("error", () => {
            image.remove();

            const message = document.createElement("div");
            message.className = "photo-error";
            message.textContent = "No se pudo cargar esta fotografía.";

            card.appendChild(message);
        });

        card.appendChild(image);
        photoGallery.appendChild(card);
    });
}


/* ==========================================
   ESTRELLAS DEL FONDO
========================================== */

function createStars() {
    starsContainer.innerHTML = "";

    for (let i = 0; i < 70; i++) {
        const star = document.createElement("span");

        star.className = "star";
        star.style.left = Math.random() * 100 + "%";
        star.style.top = Math.random() * 100 + "%";
        star.style.animationDelay = Math.random() * 4 + "s";
        star.style.animationDuration = (2 + Math.random() * 4) + "s";

        starsContainer.appendChild(star);
    }
}


/* ==========================================
   PARTÍCULAS FLOTANTES
========================================== */

function createParticles() {
    const symbols = ["✦", "♡", "✧", "·"];

    setInterval(() => {
        if (document.hidden || !started) return;

        const particle = document.createElement("span");

        particle.className = "particle";
        particle.textContent =
            symbols[Math.floor(Math.random() * symbols.length)];

        particle.style.left = Math.random() * 100 + "%";
        particle.style.fontSize = (10 + Math.random() * 15) + "px";

        const duration = 7 + Math.random() * 7;

        particle.style.animationDuration = duration + "s";

        particlesContainer.appendChild(particle);

        setTimeout(() => {
            particle.remove();
        }, duration * 1000);
    }, 650);
}


/* ==========================================
   FUEGOS ARTIFICIALES
========================================== */

function createFirework() {
    const firework = document.createElement("span");

    firework.className = "firework";
    firework.style.left = (10 + Math.random() * 80) + "%";
    firework.style.top = (15 + Math.random() * 65) + "%";

    fireworksContainer.appendChild(firework);

    setTimeout(() => {
        firework.remove();
    }, 1900);
}

function startFireworks() {
    stopFireworks();

    for (let i = 0; i < 5; i++) {
        setTimeout(createFirework, i * 350);
    }

    fireworksInterval = setInterval(() => {
        createFirework();
    }, 850);
}

function stopFireworks() {
    if (fireworksInterval) {
        clearInterval(fireworksInterval);
        fireworksInterval = null;
    }

    fireworksContainer.innerHTML = "";
}


/* ==========================================
   TECLADO
========================================== */

document.addEventListener("keydown", (event) => {
    if (!started) return;

    if (event.key === "ArrowRight") {
        nextSlide();
    }

    if (event.key === "ArrowLeft") {
        previousSlide();
    }

    // Barra espaciadora: pausar o reanudar el carrusel
    if (event.code === "Space" && event.target.tagName !== "BUTTON") {
        event.preventDefault();
        toggleAutoplay();
    }
});


/* ==========================================
   DESLIZAMIENTO EN CELULARES
========================================== */

let touchStartX = 0;
let touchEndX = 0;

experience.addEventListener("touchstart", (event) => {
    touchStartX = event.changedTouches[0].screenX;
}, { passive: true });

experience.addEventListener("touchend", (event) => {
    touchEndX = event.changedTouches[0].screenX;

    const difference = touchStartX - touchEndX;

    if (Math.abs(difference) < 55) return;

    if (difference > 0) {
        nextSlide();
    } else {
        previousSlide();
    }
}, { passive: true });


/* ==========================================
   PAUSAR CUANDO LA PESTAÑA NO ESTÁ VISIBLE
========================================== */

document.addEventListener("visibilitychange", () => {
    if (document.hidden) {
        stopAutoplay();
    } else if (
        started &&
        autoplayEnabled &&
        currentSlide < totalSlides - 1
    ) {
        startAutoplay();
    }
});
