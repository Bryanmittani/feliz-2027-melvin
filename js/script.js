
document.addEventListener("DOMContentLoaded", () => {

    // ==========================================
    // 1. ELEMENTOS DE LA PÁGINA
    // ==========================================

    const slides = Array.from(document.querySelectorAll(".slide"));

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

    const starsContainer = document.getElementById("stars");
    const fireworksContainer = document.getElementById("fireworks");

    // ==========================================
    // 2. VALIDAR ELEMENTOS
    // ==========================================

    if (slides.length === 0) {
        console.error("No se encontraron escenas (.slide).");
        return;
    }

    if (
        !prevButton ||
        !nextButton ||
        !progressFill ||
        !sceneCounter
    ) {
        console.error("Faltan los controles de navegación.");
        return;
    }

    // ==========================================
    // 3. VARIABLES
    // ==========================================

    let currentSlide = 0;
    let autoPlayTimer = null;
    let fireworksTimer = null;

    let isStarted = false;
    let isAutoPlaying = true;

    const AUTO_TIME = 8000;

    // ==========================================
    // 4. GENERAR ESTRELLAS
    // ==========================================

    function createStars() {

        if (!starsContainer) return;

        starsContainer.innerHTML = "";

        for (let i = 0; i < 65; i++) {

            const star = document.createElement("span");

            star.className = "star";

            star.style.left = Math.random() * 100 + "%";
            star.style.top = Math.random() * 100 + "%";

            star.style.animationDelay =
                Math.random() * 4 + "s";

            star.style.animationDuration =
                (2 + Math.random() * 4) + "s";

            starsContainer.appendChild(star);
        }
    }

    // ==========================================
    // 5. CONTROL DE MÚSICA
    // ==========================================

    function updateMusicButton(playing) {

        if (!musicButton) return;

        musicButton.classList.toggle("playing", playing);

        if (musicIcon) {
            musicIcon.textContent = playing ? "♫" : "♪";
        }

        if (musicText) {
            musicText.textContent = playing
                ? "Pausar música"
                : "Activar música";
        }

        musicButton.setAttribute(
            "aria-label",
            playing ? "Pausar música" : "Activar música"
        );
    }

    async function playMusic() {

        if (!music) return;

        try {

            await music.play();

            updateMusicButton(true);

        } catch (error) {

            updateMusicButton(false);

            console.warn(
                "No se pudo reproducir el archivo de música.",
                error
            );
        }
    }

    function pauseMusic() {

        if (!music) return;

        music.pause();

        updateMusicButton(false);
    }

    if (musicButton && music) {

        musicButton.addEventListener("click", () => {

            if (music.paused) {
                playMusic();
            } else {
                pauseMusic();
            }

        });

        music.addEventListener("play", () => {
            updateMusicButton(true);
        });

        music.addEventListener("pause", () => {
            updateMusicButton(false);
        });

        music.addEventListener("ended", () => {
            updateMusicButton(false);
        });

        music.addEventListener("error", () => {
            console.error(
                "No se encontró la música en assets/musica/fondo.mp3"
            );

            updateMusicButton(false);
        });
    }

    // ==========================================
    // 6. FUEGOS ARTIFICIALES
    // ==========================================

    function createFirework(x, y) {

        if (!fireworksContainer) return;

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

            const angle =
                (Math.PI * 2 * i) / particleCount;

            const distance =
                45 + Math.random() * 75;

            particle.className = "firework-particle";

            particle.style.left = x + "px";
            particle.style.top = y + "px";

            particle.style.setProperty(
                "--x",
                Math.cos(angle) * distance + "px"
            );

            particle.style.setProperty(
                "--y",
                Math.sin(angle) * distance + "px"
            );

            particle.style.background =
                colors[Math.floor(Math.random() * colors.length)];

            fireworksContainer.appendChild(particle);

            setTimeout(() => {
                particle.remove();
            }, 1300);
        }
    }

    function startFireworks() {

        if (!fireworksContainer || fireworksTimer) return;

        createFirework(
            window.innerWidth * 0.25,
            window.innerHeight * 0.3
        );

        createFirework(
            window.innerWidth * 0.75,
            window.innerHeight * 0.35
        );

        fireworksTimer = setInterval(() => {

            const x = Math.random() * window.innerWidth;
            const y = Math.random() * window.innerHeight * 0.55;

            createFirework(x, y);

        }, 800);
    }

    function stopFireworks() {

        clearInterval(fireworksTimer);

        fireworksTimer = null;

        if (fireworksContainer) {
            fireworksContainer.innerHTML = "";
        }
    }

    // ==========================================
    // 7. TEMPORIZADOR AUTOMÁTICO
    // ==========================================

    function stopAutoPlay() {

        clearInterval(autoPlayTimer);

        autoPlayTimer = null;
    }

    function startAutoPlay() {

        stopAutoPlay();

        if (!isStarted || !isAutoPlaying) return;

        // La última escena no avanza automáticamente.
        if (currentSlide === slides.length - 1) return;

        autoPlayTimer = setInterval(() => {

            showSlide(currentSlide + 1);

        }, AUTO_TIME);
    }

    // ==========================================
    // 8. MOSTRAR ESCENAS
    // ==========================================

    function showSlide(index) {

        if (index < 0 || index >= slides.length) return;

        currentSlide = index;

        slides.forEach((slide, i) => {

            const active = i === currentSlide;

            slide.classList.toggle("active", active);

            slide.setAttribute(
                "aria-hidden",
                String(!active)
            );

        });

        // Contador de escenas
        const number = String(currentSlide + 1).padStart(2, "0");

        const total = String(slides.length).padStart(2, "0");

        sceneCounter.textContent = `${number} / ${total}`;

        // Barra de progreso
        const progress =
            ((currentSlide + 1) / slides.length) * 100;

        progressFill.style.width = progress + "%";

        // Reiniciar el temporizador
        startAutoPlay();

        // Control de fuegos artificiales
        if (currentSlide === slides.length - 1) {

            stopAutoPlay();

            startFireworks();

        } else {

            stopFireworks();
        }

        // Regresar al inicio del contenido de la escena
        slides[currentSlide].scrollTop = 0;
    }

    // ==========================================
    // 9. NAVEGACIÓN ANTERIOR Y SIGUIENTE
    // ==========================================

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

        } else {

            showSlide(slides.length - 1);
        }
    }

    prevButton.addEventListener("click", (event) => {

        event.preventDefault();

        isStarted = true;

        previousSlide();

    });

    nextButton.addEventListener("click", (event) => {

        event.preventDefault();

        isStarted = true;

        nextSlide();

    });

    // ==========================================
    // 10. BOTÓN COMENZAR
    // ==========================================

    if (startButton) {

        startButton.addEventListener("click", async (event) => {

            event.preventDefault();

            isStarted = true;
            isAutoPlaying = true;

            // La música se activa mediante esta interacción.
            await playMusic();

            showSlide(1);

        });
    }

    // ==========================================
    // 11. VOLVER A VER LA SORPRESA
    // ==========================================

    if (restartButton) {

        restartButton.addEventListener("click", () => {

            isStarted = true;
            isAutoPlaying = true;

            showSlide(0);

            // La música continúa sin reiniciarse.
        });
    }

    // ==========================================
    // 12. PAUSAR Y REANUDAR EL CARRUSEL
    // ==========================================

    document.addEventListener("keydown", (event) => {

        // Evitar interferir con controles de audio u otros elementos.
        if (
            event.target instanceof HTMLElement &&
            ["INPUT", "TEXTAREA", "BUTTON"].includes(event.target.tagName)
        ) {
            return;
        }

        if (event.key === "ArrowRight") {

            isStarted = true;

            nextSlide();
        }

        if (event.key === "ArrowLeft") {

            isStarted = true;

            previousSlide();
        }

        if (event.code === "Space") {

            event.preventDefault();

            if (!isStarted) return;

            isAutoPlaying = !isAutoPlaying;

            if (isAutoPlaying) {
                startAutoPlay();
            } else {
                stopAutoPlay();
            }
        }
    });

    // ==========================================
    // 13. DESLIZAMIENTO EN CELULARES
    // ==========================================

    let touchStartX = 0;
    let touchStartY = 0;

    document.addEventListener("touchstart", (event) => {

        if (!event.touches.length) return;

        touchStartX = event.touches[0].clientX;
        touchStartY = event.touches[0].clientY;

    }, { passive: true });

    document.addEventListener("touchend", (event) => {

        if (!event.changedTouches.length) return;

        const differenceX =
            touchStartX - event.changedTouches[0].clientX;

        const differenceY =
            touchStartY - event.changedTouches[0].clientY;

        const horizontalSwipe =
            Math.abs(differenceX) > 65 &&
            Math.abs(differenceX) > Math.abs(differenceY) * 1.3;

        if (!horizontalSwipe) return;

        isStarted = true;

        if (differenceX > 0) {

            nextSlide();

        } else {

            previousSlide();
        }

    }, { passive: true });

    // ==========================================
    // 14. INICIALIZACIÓN
    // ==========================================

    createStars();

    // Mostrar la primera escena sin iniciar el carrusel.
    showSlide(0);

    updateMusicButton(false);

    stopFireworks();

    console.log("Página de recuerdos inicializada correctamente.");

});
