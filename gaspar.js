
// =====================================
// ELEMENTS
// =====================================
const menuToggle = document.getElementById("menuToggle");
const navbar = document.getElementById("navbar");
const navLinks = document.querySelectorAll(".nav-link");
const backToTop = document.getElementById("backToTop");
const reveals = document.querySelectorAll(".reveal");

// =====================================
// ACTIVE NAVIGATION
// =====================================
const currentPage = (
    window.location.pathname.split("/").pop() || "index.html"
).toLowerCase();

navLinks.forEach(link => {
    const href = link.getAttribute("href");

    if (!href) return;

    const target = href.split("/").pop().toLowerCase();
    const active = target === currentPage;

    link.classList.toggle("active", active);

    if (active) {
        link.setAttribute("aria-current", "page");
    } else {
        link.removeAttribute("aria-current");
    }
});

// =====================================
// MOBILE NAVIGATION
// =====================================
if (menuToggle && navbar) {

    function setMenu(open) {
        navbar.classList.toggle("open", open);

        menuToggle.setAttribute(
            "aria-expanded",
            String(open)
        );

        menuToggle.innerHTML = open
            ? '<i class="fas fa-times"></i>'
            : '<i class="fas fa-bars"></i>';
    }

    menuToggle.addEventListener("click", () => {
        setMenu(!navbar.classList.contains("open"));
    });

    navLinks.forEach(link => {
        link.addEventListener("click", () => {
            setMenu(false);
        });
    });

    window.addEventListener("resize", () => {
        if (window.innerWidth > 760) {
            setMenu(false);
        }
    });
}

// =====================================
// SCROLL REVEAL
// =====================================
if ("IntersectionObserver" in window) {

    const observer = new IntersectionObserver(entries => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add("show");
                observer.unobserve(entry.target);
            }
        });
    }, {
        threshold: 0.15
    });

    reveals.forEach(el => observer.observe(el));

} else {
    reveals.forEach(el => el.classList.add("show"));
}

// =====================================
// IMAGE FALLBACK
// =====================================
document.querySelectorAll("img").forEach(img => {

    const hideImage = () => {
        img.classList.add("img-missing");
    };

    img.addEventListener("error", hideImage);

    if (img.complete && img.naturalWidth === 0) {
        hideImage();
    }
});

// =====================================
// BACK TO TOP
// =====================================
if (backToTop) {

    const updateBackToTop = () => {
        backToTop.classList.toggle(
            "show",
            window.scrollY > 400
        );
    };

    window.addEventListener("scroll", updateBackToTop);

    updateBackToTop();

    backToTop.addEventListener("click", () => {
        window.scrollTo({
            top: 0,
            behavior: "smooth"
        });
    });
}

// =====================================
// INTRO ANIMATION
// Full name -> JRG. -> Header logo
// =====================================
(function runIntro() {

    const root = document.documentElement;
    const intro = document.getElementById("intro");
    const introLogo = document.getElementById("introLogo");
    const headerLogo = document.querySelector(".header .logo");

    if (!intro || !introLogo || !headerLogo) return;

    // Skip intro if it was already shown this session
    if (!root.classList.contains("intro-active")) {
        intro.remove();
        return;
    }


    let finished = false;

    function finishIntro() {
        if (finished) return;

        finished = true;

        root.classList.remove("intro-active");
        intro.remove();
    }

    // Respect reduced-motion settings
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        finishIntro();
        return;
    }

    // =================================
    // INTRO TIMING
    // =================================

    const LETTER_STEP = 75;
    const LETTER_DURATION = 550;

    const HOLD_FULL_NAME = 900;
    const COLLAPSE_TIME = 650;
    const HOLD_INITIALS = 350;
    const FLY_TIME = 1100;
    const FADE_TIME = 600;

    // =================================
    // NAME PARTS
    // =================================

    const parts = [
        { initial: "J", rest: "amila " },
        { initial: "R", rest: "hyza D. " },
        { initial: "G", rest: "aspar" }
    ];

    let letterIndex = 0;
    const restElements = [];

    introLogo.innerHTML = "";

    // Create animated letters
    function createLetters(text) {

        const fragment = document.createDocumentFragment();

        Array.from(text).forEach(char => {

            const span = document.createElement("span");

            span.className = "ch";
            span.style.setProperty("--i", letterIndex++);
            span.textContent = char === " " ? "\u00a0" : char;

            fragment.appendChild(span);
        });

        return fragment;
    }

    // Build full name
    parts.forEach(part => {

        const initial = document.createElement("span");

        initial.className = "ch init";
        initial.style.setProperty("--i", letterIndex++);
        initial.textContent = part.initial;

        introLogo.appendChild(initial);

        const rest = document.createElement("span");

        rest.className = "rest";
        rest.appendChild(createLetters(part.rest));

        introLogo.appendChild(rest);

        restElements.push(rest);
    });

    // Add final dot
    const dot = document.createElement("span");

    dot.className = "dot-end";
    dot.textContent = ".";

    introLogo.appendChild(dot);

    const totalLetters = letterIndex;

    // =================================
    // PREPARE INTRO MEASUREMENTS
    // =================================

    function prepareIntro() {

        // Measure each full-name section
        restElements.forEach(el => {

            el.style.width = "auto";

            const width = el.getBoundingClientRect().width;

            el.style.width = width + "px";
            el.style.setProperty("--w", width + "px");
        });

        // Temporarily make the dot measurable
        dot.style.width = "auto";
        dot.style.opacity = "1";

        const dotWidth = dot.getBoundingClientRect().width;

        dot.style.width = "0px";
        dot.style.opacity = "0";
        dot.style.setProperty("--w", dotWidth + "px");

        // Measure the full name
        const fullWidth = introLogo.getBoundingClientRect().width;

        const scale = Math.min(
            2.2,
            (window.innerWidth * 0.84) / fullWidth
        );

        introLogo.style.left = "50%";
        introLogo.style.top = "50%";
        introLogo.style.transform =
            `translate(-50%, -50%) scale(${scale})`;

        return scale;
    }

    // =================================
    // START INTRO
    // =================================

    function startIntro() {

        prepareIntro();

        // Make the full name visible
        requestAnimationFrame(() => {
            introLogo.classList.add("ready");
        });

        // Wait until every letter has appeared
        const lettersDone =
            150 +
            (totalLetters - 1) * LETTER_STEP +
            LETTER_DURATION;

        // =================================
        // STEP 1: SHOW FULL NAME
        // =================================

        const collapseAt = lettersDone + HOLD_FULL_NAME;

        // =================================
        // STEP 2: COLLAPSE INTO JRG.
        // =================================

        setTimeout(() => {

            introLogo.classList.add("collapse");

        }, collapseAt);

        // =================================
        // STEP 3: MOVE JRG. TO HEADER
        // =================================

        const flyAt =
            collapseAt +
            COLLAPSE_TIME +
            HOLD_INITIALS;

        setTimeout(() => {

            const currentRect = introLogo.getBoundingClientRect();
            const targetRect = headerLogo.getBoundingClientRect();

            const baseWidth = introLogo.offsetWidth;

            if (
                !currentRect.width ||
                !targetRect.width ||
                !baseWidth
            ) {
                finishIntro();
                return;
            }

            // Calculate current and target scales
            const currentScale = currentRect.width / baseWidth;
            const targetScale = targetRect.width / baseWidth;

            // Set starting position without a visual jump
            introLogo.style.transition = "none";
            introLogo.style.left = currentRect.left + "px";
            introLogo.style.top = currentRect.top + "px";
            introLogo.style.transformOrigin = "top left";

            introLogo.style.transform =
                `scale(${currentScale})`;

            // Force browser to apply starting position
            introLogo.offsetWidth;

            // Animate toward the header logo
            introLogo.style.transition =
                `left ${FLY_TIME}ms cubic-bezier(.45, 0, .2, 1),
                 top ${FLY_TIME}ms cubic-bezier(.45, 0, .2, 1),
                 transform ${FLY_TIME}ms cubic-bezier(.45, 0, .2, 1)`;

            requestAnimationFrame(() => {

                introLogo.style.left = targetRect.left + "px";
                introLogo.style.top = targetRect.top + "px";

                introLogo.style.transform =
                    `scale(${targetScale})`;

            });

            // =================================
            // STEP 4: SHOW HOME PAGE
            // Only after the logo reaches header
            // =================================

            setTimeout(() => {

                intro.classList.add("fade");

                setTimeout(() => {
                    finishIntro();
                }, FADE_TIME);

            }, FLY_TIME);

        }, flyAt);
    }

    startIntro();

})();

// =====================================
// NAVIGATION PREFETCH
// =====================================
navLinks.forEach(link => {

    const href = link.getAttribute("href");

    if (!href || href.startsWith("#")) return;

    link.addEventListener("mouseenter", () => {

        if (link.dataset.prefetched) return;

        const prefetch = document.createElement("link");

        prefetch.rel = "prefetch";
        prefetch.href = href;

        document.head.appendChild(prefetch);

        link.dataset.prefetched = "true";
    });
});
