
document.addEventListener("DOMContentLoaded", () => {

    // ==========================================
    // CONFIGURACIÓN GENERAL
    // ==========================================

    const slides = document.querySelectorAll(".slide");
    const prevButton = document.getElementById("prevButton");
    const nextButton = document.getElementById("nextButton");
    const startButton = document.getElementById("startButton");
    const restartButton = document.getElementById("restartButton");

    const progressFill = document.getElementById("progressFill");
    const sceneCounter = document.getElementById("sceneCounter");

    const music = document.getElementById("backgroundMusic");
    const musicButton = document.getElementById("musicButton");
    const musicIcon = document.getElementById("musicIcon");
    const musicText = document.getElementById("musicText");

    const fireworksContainer = document.getElementById("fireworks");
    const starsContainer = document.getElementById("stars");

    let currentSlide = 0;
    let autoPlay;
    let fireworksInterval;
    let isMusicPlaying = false;

    const AUTO_TIME = 6500;

    // ==========================================
    // ESTRELLAS DEL FONDO
    // ==========================================

    function createStars() {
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

    // ==========================================
    // CONTROL DE ESCENAS
    // ==========================================

    function showSlide(index) {

        if (index < 0) {
            index = slides.length - 1;
        }

        if (index >= slides.length) {
            index = 0;
        }

        currentSlide = index;

        slides.forEach((slide, i) => {
            slide.classList.toggle("active", i === currentSlide);
        });

        // Actualizar contador
        const number = String(currentSlide + 1).padStart(2, "0");
        const total = String(slides.length).padStart(2, "0");

        sceneCounter.textContent = `${number} / ${total}`;

        // Actualizar barra de progreso
        const progress = ((currentSlide + 1) / slides.length) * 100;
        progressFill.style.width = progress + "%";

        // Reiniciar el temporizador
        resetAutoPlay();

        // Fuegos artificiales en la última escena
        if (currentSlide === slides.length - 1) {
            startFireworks();
        } else {
            stopFireworks();
        }
    }

    function nextSlide() {
        showSlide(currentSlide + 1);
    }

    function previousSlide() {
        showSlide(currentSlide - 1);
    }

    // ==========================================
    // CAMBIO AUTOMÁTICO DE ESCENAS
    // ==========================================

    function resetAutoPlay() {
        clearInterval(autoPlay);

        autoPlay = setInterval(() => {
            nextSlide();
        }, AUTO_TIME);
    }

    prevButton.addEventListener("click", previousSlide);
    nextButton.addEventListener("click", nextSlide);

    // ==========================================
    // MÚSICA DE FONDO
    // ==========================================

    function updateMusicButton(playing) {
        isMusicPlaying = playing;

        musicButton.classList.toggle("playing", playing);

        if (playing) {
            musicIcon.textContent = "♫";
            musicText.textContent = "Pausar música";
            musicButton.setAttribute("aria-label", "Pausar música");
        } else {
            musicIcon.textContent = "♪";
            musicText.textContent = "Activar música";
            musicButton.setAttribute("aria-label", "Activar música");
        }
    }

    async function playMusic() {
        try {
            await music.play();
            updateMusicButton(true);
        } catch (error) {
            updateMusicButton(false);
            console.warn("No se pudo reproducir la música:", error);
        }
    }

    function pauseMusic() {
        music.pause();
        updateMusicButton(false);
    }

    musicButton.addEventListener("click", () => {
        if (music.paused) {
            playMusic();
        } else {
            pauseMusic();
        }
    });

    // Mantener el botón sincronizado si el audio cambia
    music.addEventListener("play", () => updateMusicButton(true));
    music.addEventListener("pause", () => updateMusicButton(false));

    music.addEventListener("error", () => {
        updateMusicButton(false);
        console.warn("Revisa que exista assets/musica/fondo.mp3");
    });

    // ==========================================
    // BOTÓN COMENZAR
    // ==========================================

    startButton.addEventListener("click", () => {
        playMusic();
        nextSlide();
    });

    // ==========================================
    // VOLVER A VER LA SORPRESA
    // ==========================================

    restartButton.addEventListener("click", () => {
        stopFireworks();
        showSlide(0);

        // La música continúa reproduciéndose
        window.scrollTo({
            top: 0,
            behavior: "smooth"
        });
    });

    // ==========================================
    // FUEGOS ARTIFICIALES
    // ==========================================

    function createFirework(x, y) {

        const colors = [
            "#ffd7a1",
            "#e7b5ff",
            "#ffb7d9",
            "#ffffff",
            "#c6a2ff"
        ];

        const particleCount = 24;

        for (let i = 0; i < particleCount; i++) {

            const particle = document.createElement("span");

            particle.className = "firework-particle";

            const angle = (Math.PI * 2 * i) / particleCount;
            const distance = 45 + Math.random() * 75;

            const moveX = Math.cos(angle) * distance;
            const moveY = Math.sin(angle) * distance;

            particle.style.left = x + "px";
            particle.style.top = y + "px";

            particle.style.setProperty("--x", moveX + "px");
            particle.style.setProperty("--y", moveY + "px");

            particle.style.background =
                colors[Math.floor(Math.random() * colors.length)];

            fireworksContainer.appendChild(particle);

            setTimeout(() => {
                particle.remove();
            }, 1300);
        }
    }

    function startFireworks() {

        if (fireworksInterval) return;

        createFirework(
            window.innerWidth * 0.25,
            window.innerHeight * 0.3
        );

        createFirework(
            window.innerWidth * 0.75,
            window.innerHeight * 0.35
        );

        fireworksInterval = setInterval(() => {

            const x = Math.random() * window.innerWidth;
            const y = Math.random() * (window.innerHeight * 0.55);

            createFirework(x, y);

        }, 750);
    }

    function stopFireworks() {
        clearInterval(fireworksInterval);
        fireworksInterval = null;
        fireworksContainer.innerHTML = "";
    }

    // ==========================================
    // NAVEGACIÓN CON TECLADO
    // ==========================================

    document.addEventListener("keydown", (event) => {

        if (event.key === "ArrowRight") {
            nextSlide();
        }

        if (event.key === "ArrowLeft") {
            previousSlide();
        }

        if (event.key === " ") {
            event.preventDefault();

            if (autoPlay) {
                clearInterval(autoPlay);
                autoPlay = null;
            } else {
                resetAutoPlay();
            }
        }
    });

    // ==========================================
    // DESLIZAMIENTO EN CELULARES
    // ==========================================

    let touchStartX = 0;
    let touchEndX = 0;

    document.addEventListener("touchstart", (event) => {
        touchStartX = event.changedTouches[0].screenX;
    }, { passive: true });

    document.addEventListener("touchend", (event) => {
        touchEndX = event.changedTouches[0].screenX;

        const difference = touchStartX - touchEndX;

        if (Math.abs(difference) > 65) {
            if (difference > 0) {
                nextSlide();
            } else {
                previousSlide();
            }
        }
    }, { passive: true });

    // ==========================================
    // INICIALIZACIÓN
    // ==========================================

    createStars();
    showSlide(0);
    updateMusicButton(false);

});
