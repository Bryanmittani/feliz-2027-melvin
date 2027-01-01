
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
