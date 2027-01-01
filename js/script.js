
document.addEventListener("DOMContentLoaded", () => {

    const welcomeScreen = document.getElementById("welcomeScreen");
    const presentation = document.getElementById("presentation");
    const startButton = document.getElementById("startButton");
    const prevButton = document.getElementById("prevButton");
    const nextButton = document.getElementById("nextButton");
    const restartButton = document.getElementById("restartButton");
    const musicButton = document.getElementById("musicButton");
    const musicLabel = document.getElementById("musicLabel");
    const backgroundMusic = document.getElementById("backgroundMusic");
    const progressFill = document.getElementById("progressFill");
    const slideCounter = document.getElementById("slideCounter");
    const starsContainer = document.getElementById("stars");
    const ambientEffects = document.getElementById("ambientEffects");
    const fireworks = document.getElementById("fireworks");

    const slides = Array.from(document.querySelectorAll(".slide"));

    let currentSlide = 0;
    let started = false;
    let musicPlaying = false;
    let autoPlayTimer = null;
    let fireworksTimer = null;
    let particleTimer = null;
    let petalTimer = null;

    const AUTO_PLAY_DELAY = 9000;

    const reducedMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
    ).matches;

    // =====================================
    // FOTOGRAFÍAS
    // =====================================

    const photos = [
        {
            src: "assets/fotos/foto1.jpg",
            alt: "Fotografía especial 1"
        },
        {
            src: "assets/fotos/foto2.jpg",
            alt: "Fotografía especial 2"
        }
    ];

    function shuffleArray(array) {
        const result = [...array];

        for (let i = result.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [result[i], result[j]] = [result[j], result[i]];
        }

        return result;
    }

    function distributePhotos() {
        const galleries = document.querySelectorAll("[data-gallery]");

        galleries.forEach(gallery => {
            gallery.innerHTML = "";

            shuffleArray(photos).forEach(photo => {
                const card = document.createElement("div");
                card.className = "photo-card";

                const img = document.createElement("img");
                img.src = photo.src;
                img.alt = photo.alt;
                img.loading = "lazy";
                img.decoding = "async";

                img.onerror = () => {
                    card.innerHTML = `
                        <div style="
                            height:100%;
                            display:flex;
                            align-items:center;
                            justify-content:center;
                            color:#f2b8df;
                            font-size:13px;
                            text-align:center;
                            padding:15px;
                        ">
                            No se pudo cargar esta fotografía.
                            Revisa el nombre del archivo.
                        </div>
                    `;
                };

                card.appendChild(img);
                gallery.appendChild(card);
            });
        });
    }

    // =====================================
    // ESTRELLAS
    // =====================================

    function createStars() {
        if (!starsContainer) return;

        starsContainer.innerHTML = "";

        for (let i = 0; i < 65; i++) {
            const star = document.createElement("span");

            star.className = "star";
            star.style.left = Math.random() * 100 + "%";
            star.style.top = Math.random() * 100 + "%";
            star.style.animationDelay = Math.random() * 4 + "s";
            star.style.animationDuration = (2 + Math.random() * 4) + "s";

            starsContainer.appendChild(star);
        }
    }

    // =====================================
    // BRILLOS Y PARTÍCULAS LATERALES
    // =====================================

    function createAmbientGlows() {
        if (!ambientEffects) return;

        for (let i = 0; i < 2; i++) {
            const glow = document.createElement("div");
            glow.className = "ambient-glow";
            ambientEffects.appendChild(glow);
        }
    }

    function createSideParticle() {
        if (!ambientEffects || !started || reducedMotion) return;

        const particle = document.createElement("span");

        const colors = ["#f5d6a0", "#f2b8df", "#ffffff", "#cda4f4"];

        particle.className = "side-particle";
        particle.style.setProperty("--left", Math.random() * 100 + "%");
        particle.style.setProperty("--size", (2 + Math.random() * 4) + "px");
        particle.style.setProperty("--duration", (7 + Math.random() * 6) + "s");
        particle.style.setProperty("--drift", (Math.random() * 130 - 65) + "px");
        particle.style.setProperty(
            "--particle-color",
            colors[Math.floor(Math.random() * colors.length)]
        );

        ambientEffects.appendChild(particle);

        setTimeout(() => particle.remove(), 14000);
    }

    // =====================================
    // PÉTALOS FLOTANTES
    // =====================================

    function createPetal() {
        if (!ambientEffects || !started || reducedMotion) return;

        const petal = document.createElement("span");

        petal.className = "petal";
        petal.style.setProperty("--left", Math.random() * 100 + "%");
        petal.style.setProperty("--duration", (9 + Math.random() * 7) + "s");
        petal.style.setProperty("--drift", (Math.random() * 150 - 75) + "px");

        ambientEffects.appendChild(petal);

        setTimeout(() => petal.remove(), 17000);
    }

    function startAmbientEffects() {
        if (reducedMotion) return;

        stopAmbientEffects();

        createSideParticle();
        createPetal();

        particleTimer = setInterval(createSideParticle, 850);
        petalTimer = setInterval(createPetal, 2600);
    }

    function stopAmbientEffects() {
        if (particleTimer) clearInterval(particleTimer);
        if (petalTimer) clearInterval(petalTimer);

        particleTimer = null;
        petalTimer = null;

        if (ambientEffects) {
            ambientEffects.querySelectorAll(".side-particle, .petal")
                .forEach(element => element.remove());
        }
    }

    // =====================================
    // MÚSICA
    // =====================================

    async function playMusic() {
        try {
            await backgroundMusic.play();
            musicPlaying = true;
        } catch (error) {
            musicPlaying = false;
            console.warn("No se pudo reproducir la música:", error);
        }

        updateMusicButton();
    }

    function pauseMusic() {
        backgroundMusic.pause();
        musicPlaying = false;
        updateMusicButton();
    }

    function updateMusicButton() {
        if (!musicButton || !musicLabel) return;

        musicLabel.textContent = musicPlaying ? "Pausar" : "Música";
    }

    musicButton.addEventListener("click", async () => {
        if (musicPlaying) {
            pauseMusic();
        } else {
            await playMusic();
        }
    });

    // =====================================
    // NAVEGACIÓN
    // =====================================

    function updateNavigation() {
        progressFill.style.width =
            ((currentSlide + 1) / slides.length) * 100 + "%";

        slideCounter.textContent =
            `${currentSlide + 1} / ${slides.length}`;
    }

    function stopAutoPlay() {
        if (autoPlayTimer) {
            clearInterval(autoPlayTimer);
            autoPlayTimer = null;
        }
    }

    function startAutoPlay() {
        stopAutoPlay();

        if (!started || currentSlide === slides.length - 1) return;

        autoPlayTimer = setInterval(() => {
            showSlide(currentSlide + 1);
        }, AUTO_PLAY_DELAY);
    }

    function showSlide(index) {
        if (index < 0 || index >= slides.length) return;

        slides[currentSlide].classList.remove("active");
        slides[currentSlide].setAttribute("aria-hidden", "true");

        currentSlide = index;

        slides[currentSlide].classList.add("active");
        slides[currentSlide].setAttribute("aria-hidden", "false");

        updateNavigation();

        if (currentSlide === slides.length - 1) {
            stopAutoPlay();
            startFireworks();
        } else {
            stopFireworks();
            startAutoPlay();
        }
    }

    function nextSlide() {
        if (currentSlide < slides.length - 1) {
            showSlide(currentSlide + 1);
        } else {
            showSlide(0);
        }
    }

    function previousSlide() {
        if (currentSlide > 0) {
            showSlide(currentSlide - 1);
        }
    }

    prevButton.addEventListener("click", () => {
        stopAutoPlay();
        previousSlide();
    });

    nextButton.addEventListener("click", () => {
        stopAutoPlay();
        nextSlide();
    });

    // =====================================
    // COMENZAR LA EXPERIENCIA
    // =====================================

    startButton.addEventListener("click", async () => {
        if (started) return;

        started = true;
        startButton.disabled = true;

        welcomeScreen.classList.add("leaving");

        await playMusic();

        startAmbientEffects();

        setTimeout(() => {
            welcomeScreen.classList.add("hidden");
            presentation.classList.remove("hidden");

            currentSlide = 0;

            slides.forEach((slide, index) => {
                slide.classList.toggle("active", index === 0);
                slide.setAttribute(
                    "aria-hidden",
                    index === 0 ? "false" : "true"
                );
            });

            updateNavigation();
            startAutoPlay();
        }, 750);
    });

    // =====================================
    // REINICIAR
    // =====================================

    restartButton.addEventListener("click", () => {
        stopAutoPlay();
        stopFireworks();
        stopAmbientEffects();

        started = false;
        currentSlide = 0;

        presentation.classList.add("hidden");
        welcomeScreen.classList.remove("hidden", "leaving");

        slides.forEach((slide, index) => {
            slide.classList.toggle("active", index === 0);
            slide.setAttribute(
                "aria-hidden",
                index === 0 ? "false" : "true"
            );
        });

        startButton.disabled = false;

        updateNavigation();
    });

    // =====================================
    // FUEGOS ARTIFICIALES
    // =====================================

    function createFirework() {
        if (!fireworks || reducedMotion) return;

        const centerX = Math.random() * 100;
        const centerY = 15 + Math.random() * 65;
        const particleCount = 18;

        for (let i = 0; i < particleCount; i++) {
            const spark = document.createElement("span");

            spark.className = "spark";

            const angle = (Math.PI * 2 * i) / particleCount;
            const distance = 35 + Math.random() * 65;

            spark.style.left = centerX + "%";
            spark.style.top = centerY + "%";

            spark.style.setProperty(
                "--x",
                Math.cos(angle) * distance + "px"
            );

            spark.style.setProperty(
                "--y",
                Math.sin(angle) * distance + "px"
            );

            fireworks.appendChild(spark);

            setTimeout(() => spark.remove(), 1600);
        }
    }

    function startFireworks() {
        stopFireworks();

        if (reducedMotion) return;

        createFirework();

        fireworksTimer = setInterval(createFirework, 1000);
    }

    function stopFireworks() {
        if (fireworksTimer) {
            clearInterval(fireworksTimer);
            fireworksTimer = null;
        }

        if (fireworks) {
            fireworks.innerHTML = "";
        }
    }

    // =====================================
    // TECLADO
    // =====================================

    document.addEventListener("keydown", event => {
        if (!started) return;

        if (event.key === "ArrowRight") {
            stopAutoPlay();
            nextSlide();
        }

        if (event.key === "ArrowLeft") {
            stopAutoPlay();
            previousSlide();
        }
    });

    // =====================================
    // DESLIZAR EN CELULARES
    // =====================================

    let touchStartX = 0;
    let touchStartY = 0;

    presentation.addEventListener("touchstart", event => {
        touchStartX = event.changedTouches[0].screenX;
        touchStartY = event.changedTouches[0].screenY;
    }, { passive: true });

    presentation.addEventListener("touchend", event => {
        const touchEndX = event.changedTouches[0].screenX;
        const touchEndY = event.changedTouches[0].screenY;

        const differenceX = touchEndX - touchStartX;
        const differenceY = touchEndY - touchStartY;

        if (
            Math.abs(differenceX) > 60 &&
            Math.abs(differenceX) > Math.abs(differenceY)
        ) {
            stopAutoPlay();

            if (differenceX < 0) {
                nextSlide();
/* ==========================================
   CONFIGURACIÓN GENERAL
========================================== */

const slides = document.querySelectorAll(".slide");

const welcomeScreen = document.getElementById("welcomeScreen");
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

const fireworksContainer = document.getElementById("fireworks");
const backgroundEffects = document.getElementById("backgroundEffects");

let currentSlide = 0;
let autoplayInterval = null;
let fireworksInterval = null;
let musicEnabled = false;
let started = false;

const totalSlides = slides.length;

const AUTOPLAY_TIME = 9000;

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
    createAmbientParticles();

    updateInterface();

});


/* ==========================================
   INICIAR EXPERIENCIA
========================================== */

startButton.addEventListener("click", async () => {

    if (started) return;

    started = true;

    welcomeScreen.classList.add("hidden");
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

    }

    startAutoplay();

});


/* ==========================================
   NAVEGACIÓN
========================================== */

function showSlide(index) {

    if (index < 0) {
        index = totalSlides - 1;
    }

    if (index >= totalSlides) {
        index = 0;
    }

    currentSlide = index;

    slides.forEach((slide, i) => {

        slide.classList.toggle("active", i === currentSlide);

    });

    updateInterface();

    restartAutoplay();

    if (currentSlide === totalSlides - 1) {

        startFireworks();

    } else {

        stopFireworks();

    }

}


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
   ACTUALIZAR INTERFAZ
========================================== */

function updateInterface() {

    progressFill.style.width =
        ((currentSlide + 1) / totalSlides) * 100 + "%";

    slideCounter.textContent =
        String(currentSlide + 1).padStart(2, "0") +
        " / " +
        String(totalSlides).padStart(2, "0");

    document.querySelectorAll(".dot").forEach((dot, index) => {

        dot.classList.toggle("active", index === currentSlide);

    });

}


/* ==========================================
   INDICADORES DE NAVEGACIÓN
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
   AUTOPLAY
========================================== */

function startAutoplay() {

    clearInterval(autoplayInterval);

    autoplayInterval = setInterval(() => {

        if (currentSlide < totalSlides - 1) {

            nextSlide();

        } else {

            clearInterval(autoplayInterval);

        }

    }, AUTOPLAY_TIME);

}


function restartAutoplay() {

    if (!started) return;

    clearInterval(autoplayInterval);

    if (currentSlide < totalSlides - 1) {

        startAutoplay();

    }

}


/* ==========================================
   REINICIAR EXPERIENCIA
========================================== */

restartButton.addEventListener("click", () => {

    stopFireworks();

    currentSlide = 0;

    showSlide(0);

    startAutoplay();

});


/* ==========================================
   CONTROL DE MÚSICA
========================================== */

musicButton.addEventListener("click", async () => {

    if (musicEnabled) {

        backgroundMusic.pause();

        musicEnabled = false;

        musicButton.classList.add("muted");

    } else {

        try {

            await backgroundMusic.play();

            musicEnabled = true;

            musicButton.classList.remove("muted");

        } catch (error) {

            console.log("No se pudo reproducir la música.", error);

        }

    }

});


/* ==========================================
   DISTRIBUIR FOTOGRAFÍAS
========================================== */

function distributePhotos() {

    photoGallery.innerHTML = "";

    const shuffledPhotos = [...photos].sort(() => Math.random() - 0.5);

    shuffledPhotos.forEach((photo, index) => {

        const card = document.createElement("div");

        card.className = "photo-card";

        const image = document.createElement("img");

        image.src = photo;

        image.alt = "Recuerdo especial " + (index + 1);

        image.loading = "lazy";

        image.onerror = () => {

            image.remove();

            const errorMessage = document.createElement("div");

            errorMessage.className = "photo-error";

            errorMessage.textContent = "No se pudo cargar la fotografía";

            card.appendChild(errorMessage);

        };

        card.appendChild(image);

        photoGallery.appendChild(card);

    });

}


/* ==========================================
   ESTRELLAS
========================================== */

function createStars() {

    starsContainer.innerHTML = "";

    for (let i = 0; i < 65; i++) {

        const star = document.createElement("span");

        star.className = "star";

        star.style.left = Math.random() * 100 + "%";

        star.style.top = Math.random() * 100 + "%";

        star.style.animationDelay = Math.random() * 4 + "s";

        star.style.animationDuration =
            (2 + Math.random() * 4) + "s";

        starsContainer.appendChild(star);

    }

}


/* ==========================================
   PARTÍCULAS AMBIENTALES
========================================== */

function createAmbientParticles() {

    const symbols = ["✦", "♡", "✧", "·"];

    setInterval(() => {

        if (document.hidden) return;

        const particle = document.createElement("span");

        particle.className = "particle";

        particle.textContent =
            symbols[Math.floor(Math.random() * symbols.length)];

        particle.style.left = Math.random() * 100 + "vw";

        particle.style.bottom = "-25px";

        particle.style.fontSize =
            (10 + Math.random() * 15) + "px";

        const duration = 7 + Math.random() * 7;

        particle.style.animationDuration = duration + "s";

        backgroundEffects.appendChild(particle);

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

    }, 2000);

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

    clearInterval(fireworksInterval);

    fireworksContainer.innerHTML = "";

}


/* ==========================================
   NAVEGACIÓN CON TECLADO
========================================== */

document.addEventListener("keydown", (event) => {

    if (!started) return;

    if (event.key === "ArrowRight") {

        nextSlide();

    }

    if (event.key === "ArrowLeft") {

        previousSlide();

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

    handleSwipe();

}, { passive: true });


function handleSwipe() {

    const difference = touchStartX - touchEndX;

    if (Math.abs(difference) < 55) return;

    if (difference > 0) {

        nextSlide();

    } else {

        previousSlide();

    }

}

            } else {
                previousSlide();
            }
        }
    }, { passive: true });

    // =====================================
    // INICIALIZACIÓN
    // =====================================

    createStars();
    createAmbientGlows();
    distributePhotos();
    updateNavigation();

});
