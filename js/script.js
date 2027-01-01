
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

    const slides = Array.from(document.querySelectorAll(".slide"));

    let currentSlide = 0;
    let started = false;
    let musicPlaying = false;
    let autoPlayTimer = null;
    let fireworksTimer = null;

    const AUTO_PLAY_DELAY = 9000;

    // =====================================
    // FOTOGRAFÍAS: SOLO SE NECESITAN DOS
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

            // Cada escena recibe las dos fotos en orden aleatorio.
            const randomPhotos = shuffleArray(photos);

            randomPhotos.forEach(photo => {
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
    // ESTRELLAS DEL FONDO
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
    // MÚSICA
    // =====================================

    async function playMusic() {
        try {
            await backgroundMusic.play();
            musicPlaying = true;
            updateMusicButton();
        } catch (error) {
            musicPlaying = false;
            updateMusicButton();
            console.warn("No se pudo reproducir la música:", error);
        }
    }

    function pauseMusic() {
        backgroundMusic.pause();
        musicPlaying = false;
        updateMusicButton();
    }

    function updateMusicButton() {
        if (!musicButton || !musicLabel) return;

        musicButton.innerHTML = musicPlaying
            ? '♫ <span id="musicLabel">Pausar</span>'
            : '♫ <span id="musicLabel">Música</span>';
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

        prevButton.disabled = false;
        nextButton.disabled = false;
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
    // COMENZAR LA SORPRESA
    // =====================================

    startButton.addEventListener("click", async () => {
        if (started) return;

        started = true;

        startButton.disabled = true;
        welcomeScreen.classList.add("leaving");

        await playMusic();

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

    const fireworks = document.getElementById("fireworks");

    function createFirework() {
        if (!fireworks) return;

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

        createFirework();

        fireworksTimer = setInterval(() => {
            createFirework();
        }, 850);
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

        // Solo reconoce deslizamientos horizontales.
        if (Math.abs(differenceX) > 60 &&
            Math.abs(differenceX) > Math.abs(differenceY)) {

            stopAutoPlay();

            if (differenceX < 0) {
                nextSlide();
            } else {
                previousSlide();
            }
        }
    }, { passive: true });

    // =====================================
    // INICIALIZACIÓN
    // =====================================

    distributePhotos();
    createStars();
    updateNavigation();
});
