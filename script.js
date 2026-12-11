const $ = id => document.getElementById(id);

const root = document.documentElement;

const reducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
).matches;

const delay = duration => reducedMotion ? 0 : duration;

const wait = duration => new Promise(resolve => {
    setTimeout(resolve, delay(duration));
});

root.classList.add("js-ready");

const themeToggle = $("themeToggle");

function getSavedTheme() {
    try {
        return localStorage.getItem("portfolio-theme");
    } catch {
        return null;
    }
}

function setTheme(theme) {
    root.dataset.theme = theme;

    themeToggle.setAttribute(
        "aria-pressed",
        String(theme === "dark")
    );

    try {
        localStorage.setItem("portfolio-theme", theme);
    } catch {
        // Theme remains active for the current page.
    }
}

function toggleTheme() {
    const currentTheme = root.dataset.theme;

    setTheme(
        currentTheme === "dark"
            ? "light"
            : "dark"
    );
}

setTheme(
    getSavedTheme() === "dark"
        ? "dark"
        : "light"
);

themeToggle.addEventListener("click", toggleTheme);

function createParticles() {
    const container = $("particles");

    const fragment = document.createDocumentFragment();

    for (let i = 0; i < 45; i++) {
        const star = document.createElement("span");

        star.className = "particle-star";
        star.textContent = "★";
        star.style.left = `${Math.random() * 100}%`;
        star.style.top = `${Math.random() * 100}%`;

        star.style.setProperty(
            "--size",
            `${5 + Math.random() * 10}px`
        );

        star.style.setProperty(
            "--opacity",
            .3 + Math.random() * .6
        );

        star.style.setProperty(
            "--duration",
            `${3 + Math.random() * 7}s`
        );

        star.style.setProperty(
            "--delay",
            `${-Math.random() * 10}s`
        );

        fragment.appendChild(star);
    }

    for (let i = 0; i < 14; i++) {
        const column = document.createElement("span");

        column.className = "binary-column";

        column.style.left = `${i * 7.7}%`;

        column.style.setProperty(
            "--duration",
            `${14 + Math.random() * 15}s`
        );

        column.style.setProperty(
            "--delay",
            `${-Math.random() * 25}s`
        );

        column.textContent = Array.from(
            { length: 12 },
            () => Math.random() > .5 ? "1" : "0"
        ).join("\n");

        fragment.appendChild(column);
    }

    container.replaceChildren(fragment);
}

createParticles();

const terminalInput = $("terminalInput");
const terminalOutput = $("terminalOutput");
const heroIntro = $("heroIntro");

let typingCancelled = false;

function revealIntro() {
    heroIntro.classList.add("visible");
}

function writeTerminal(message) {
    terminalOutput.textContent = message;
}

function scrollToSection(id) {
    const section = $(id);

    if (!section) return;

    section.scrollIntoView({
        behavior: reducedMotion ? "auto" : "smooth"
    });
}

function executeCommand(value) {
    const command = value.trim().toLowerCase();

    switch (command) {

        case "whoareyou":
        case "whoami":
            revealIntro();
            writeTerminal("");
            break;

        case "help":
            writeTerminal(
                "Available commands:\n" +
                "whoareyou, about, experience,\n" +
                "projects, contact, cv, theme, clear"
            );
            break;

        case "about":
            writeTerminal("Opening About Me.exe...");
            showAbout();
            break;

        case "experience":
        case "projects":
        case "contact":
            writeTerminal(`Opening ${command}...`);
            scrollToSection(command);
            break;

        case "cv":
            window.location.assign($("resumeLink").href);
            break;

        case "theme":
            toggleTheme();
            writeTerminal("Theme updated.");
            break;

        case "clear":
            terminalInput.value = "";
            writeTerminal("");
            break;

        case "":
            break;

        default:
            writeTerminal(
                `Command not found: ${command}\n` +
                "Type help for available commands."
            );
    }
}

async function typeInitialCommand() {
    const command = "whoareyou";

    terminalInput.value = "";

    await wait(500);

    for (const character of command) {
        if (typingCancelled) return;

        terminalInput.value += character;

        await wait(105);
    }

    if (!typingCancelled) {
        await wait(250);
        executeCommand(command);
    }
}

terminalInput.addEventListener("focus", () => {
    typingCancelled = true;
    revealIntro();
});

terminalInput.addEventListener("input", () => {
    typingCancelled = true;
});

$("terminalForm").addEventListener("submit", event => {
    event.preventDefault();

    typingCancelled = true;

    executeCommand(terminalInput.value);
});

typeInitialCommand();

const resumeLink = $("resumeLink");

resumeLink.addEventListener("click", async event => {
    if (
        event.ctrlKey ||
        event.metaKey ||
        event.shiftKey ||
        event.altKey
    ) {
        return;
    }

    event.preventDefault();

    if (resumeLink.classList.contains("opening")) {
        return;
    }

    resumeLink.classList.add("opening");

    await wait(550);

    resumeLink.classList.remove("opening");

    window.location.assign(resumeLink.href);
});

function renderKeyboard() {
    const keyboard = $("keyboard");

    const rows = [13, 13, 13, 13];

    rows.forEach((count, rowIndex) => {

        for (let i = 0; i < count; i++) {

            const key = document.createElement("span");

            key.className = "keyboard-key";

            if (rowIndex === 3 && i === 4) {
                key.classList.add("space");
                i += 4;
            }

            keyboard.appendChild(key);
        }

    });
}

renderKeyboard();

const modal = $("modal");
const modalTitle = $("modalTitle");
const modalContent = $("modalContent");

function showModal(title, content) {
    modal.classList.toggle("project-book-modal", content.includes("project-openbook"));
    modalTitle.textContent = title;
    modalContent.innerHTML = content;

    if (!modal.open) {
        modal.showModal();
    }
}

function closeModal() {
    if (modal.open) {
        modal.close();
    }
}

$("modalClose").addEventListener("click", closeModal);

modal.addEventListener("click", event => {
    if (event.target === modal) {
        closeModal();
    }
});

modal.addEventListener("close", () => {
    document.querySelectorAll(".book.selected")
        .forEach(book => {
            book.classList.remove("selected");
        });

    $("envelope").classList.remove("open");
});

function showAbout() {
    showModal("About Me.exe", `
        <p>I'm a sixth-semester Informatics Engineering student at Universitas Tarumanagara, currently interested in full-stack development, system design, deep learning, and natural language processing.</p>
    `);
}

$("aboutButton").addEventListener("click", showAbout);

const teachingExperience = [
    {
        semester: "Odd Semester",
        year: "2025/2026",

        duration: "August – November 2025",

        courses: [
            "Calculus"
        ],

        responsibilities: [
            "Prepared practice exercises and quizzes for students, and graded their work & providing feedback.",
            "Assisted students in questions related to the course material."
        ],

        color: "#ff43aa",
        border: "#b82d79",
        ink: "#4c1536",

        certificate:
            "certificates/SKPI_AsdosGJ2526_535240015.pdf"
    },

    {
        semester: "Even Semester",
        year: "2025/2026",

        duration: "February – June 2026",

        courses: [
            "Algebra & Discrete Mathematics",
            "Numerical Method"
        ],

        responsibilities: [
            "In charge of review sessions (teaching & assisting students who needed help).",
            "Graded students' assignments and provided constructive feedback.",
        ],

        color: "#ffeb25",
        border: "#b69a22",
        ink: "#594614",

        certificate:
            "certificates/SKPI_AsdosGN2526_535240015.pdf"
    },

    {
        semester: "Odd Semester",
        year: "2026/2027",

        duration: "August – November 2026",

        courses: [
            "Frontend Programming",
            "Natural Language Processing"
        ],

        responsibilities: [
            "In charge of teaching on lab sessions",
            "Helped students debug code and resolve technical issues."
        ],

        color: "#2455ff",
        border: "#2041a6",
        ink: "#ffffff",

        certificate: null
    }
];

function renderTeachingCards() {
    const grid = $("teachingGrid");
    const stickers = ["<svg viewBox=\"0 0 64 64\"><path d=\"M32 55 C-12 29 5 -5 32 17 C59 -5 76 29 32 55Z\" fill=\"#ff78b1\" stroke=\"white\" stroke-width=\"6\"/><path d=\"M32 46 C0 26 15 9 32 24 C49 9 64 26 32 46Z\" fill=\"#ef377d\"/></svg>", "<svg viewBox=\"0 0 64 64\"><g transform=\"rotate(22 32 32)\"><path d=\"M22 7H42V45L32 58L22 45Z\" fill=\"#ffdf24\" stroke=\"white\" stroke-width=\"7\" stroke-linejoin=\"round\"/><path d=\"M22 7H42V45L32 58L22 45Z\" fill=\"#ffdf24\" stroke=\"#55453e\" stroke-width=\"1.5\"/><rect x=\"22\" y=\"7\" width=\"20\" height=\"13\" rx=\"3\" fill=\"#ff79b3\"/><path d=\"M22 45H42L32 58Z\" fill=\"#e9c59c\"/><path d=\"M28 53H36L32 58Z\" fill=\"#403340\"/></g></svg>", "<svg viewBox=\"0 0 80 64\"><g transform=\"rotate(-12 40 32)\"><path d=\"M5 19H34V44H5Z M46 19H75V44H46Z M34 28Q40 21 46 28\" fill=\"none\" stroke=\"white\" stroke-width=\"9\" stroke-linejoin=\"round\"/><rect x=\"5\" y=\"19\" width=\"29\" height=\"25\" rx=\"8\" fill=\"#d8c8ff\" stroke=\"#593a85\" stroke-width=\"4\"/><rect x=\"46\" y=\"19\" width=\"29\" height=\"25\" rx=\"8\" fill=\"#d8c8ff\" stroke=\"#593a85\" stroke-width=\"4\"/><path d=\"M34 28Q40 21 46 28\" fill=\"none\" stroke=\"#593a85\" stroke-width=\"4\"/></g></svg>"];

    teachingExperience.forEach((experience, index) => {

        const card = document.createElement("article");

        card.className = "teaching-card reveal";

        card.style.setProperty(
            "--card-color",
            experience.color
        );

        card.style.setProperty(
            "--card-border",
            experience.border
        );

        card.style.setProperty(
            "--card-ink",
            experience.ink
        );

        const courses = experience.courses
            .map(course => `<li>${course}</li>`)
            .join("");

        const responsibilities = experience.responsibilities
            .map(item => `<li>${item}</li>`)
            .join("");

        const header = `<div class="teaching-card-header">Teaching Assistant<span aria-hidden="true" class="teaching-sticker sticker-${index}">${stickers[index]}</span></div>`;
        card.innerHTML = `
            <div class="teaching-card-inner">
                <div class="teaching-face teaching-front">
                    ${header}
                    <div class="teaching-card-body">
                        <div class="semester-info"><h3>${experience.semester} (${experience.year})</h3><p class="teaching-duration">${experience.duration}</p></div>
                        <div class="course-group"><h4 class="course-heading">Courses</h4><ul class="course-list">${courses}</ul></div>
                        <button class="flip-button" aria-label="Flip card for responsibilities">Flip for details <span>↻</span></button>
                    </div>
                </div>
                <div class="teaching-face teaching-back" inert>
                    ${header}
                    <div class="teaching-card-body">
                        <h4 class="responsibility-heading">Responsibilities</h4>
                        <ul class="responsibility-list">${responsibilities}</ul>
                        <button class="flip-button" aria-label="Flip card for courses">Flip for details <span>↻</span></button>
                    </div>
                </div>
            </div>`;

        const front = card.querySelector(".teaching-front");
        const back = card.querySelector(".teaching-back");

        card.querySelectorAll(".flip-button")
            .forEach(button => {

                button.addEventListener("click", event => {
                    event.stopPropagation();

                    const flipped = card.classList.toggle(
                        "flipped"
                    );

                    front.inert = flipped;
                    back.inert = !flipped;

                    const activeFace = flipped ? back : front;

                    activeFace.querySelector(".flip-button")
                        .focus({ preventScroll: true });

                });

            });

        card.addEventListener("click", () => {
            card.querySelector(
                card.classList.contains("flipped")
                    ? ".teaching-back .flip-button"
                    : ".teaching-front .flip-button"
            ).click();
        });

        grid.appendChild(card);
    });
}

const teachingFinalStyle = document.createElement("style");
teachingFinalStyle.textContent = `
    #experience .experience-heading {
        display: none !important;
    }

    .teaching-card, .teaching-card-inner, .teaching-face, .teaching-card-header {
        overflow: visible !important;
    }

    .teaching-card {
        min-height: 420px;
    }

    .teaching-card .teaching-card-header {
        position: relative;
        padding: 18px 20px;
        min-height: 76px;
        font-size: clamp(1.25rem, 1.7vw, 1.65rem);
        border-radius: 9px 9px 0 0;
    }

    .teaching-card .teaching-sticker {
        position: absolute !important;
        display: block;
        top: -26px !important;
        right: -18px !important;
        width: 64px;
        height: 64px;
        z-index: 20;
        pointer-events: none;
        line-height: 0;
        filter: drop-shadow(3px 4px 0 rgba(0,0,0,.25));
        transition: transform .25s;
    }

    .teaching-sticker svg {
        display: block;
        width: 100%;
        height: 100%;
        overflow: visible;
    }

    .teaching-card .sticker-0 {
        transform: rotate(12deg);
    }

    .teaching-card .sticker-1 {
        transform: rotate(-8deg);
    }

    .teaching-card .sticker-2 {
        width: 76px;
        transform: rotate(8deg);
    }

    .teaching-card:hover .teaching-sticker {
        transform: rotate(0) scale(1.12);
    }

    .teaching-card .semester-info h3{
        font-size:1.2rem;
        font-weight:700;
        margin:0;
        line-height:1.5
    }

    .teaching-duration {
        font-size: 1.05rem;
        font-weight: 400;
        line-height: 1.5;
        margin: 4px 0 0;
    }

    .semester-info {
        margin-bottom:0;
    }

    .teaching-card .teaching-back .teaching-card-body {
        overflow: visible !important;
    }

    .teaching-card .teaching-back .responsibility-heading {
        font-family: var(--font-body);
        font-size: 1.15rem;
        font-weight: 800;
        margin: 0 0 14px !important;
    }

    .teaching-card .teaching-back .responsibility-list {
        list-style: disc;
        padding-left: 20px;
        margin: 0 !important;
    }

    .teaching-card .teaching-back .responsibility-list li {
        font-size: 1.05rem;
        line-height: 1.5;
        margin: 0 0 12px;
        padding-left: 2px;
    }

    .teaching-card .responsibility-list li::before {
        content: none !important;
    }

    .teaching-card .flip-button {
        margin-top: auto
    }
`;
document.head.appendChild(teachingFinalStyle);
const experienceSection = document.getElementById("experience");
if (experienceSection && !experienceSection.querySelector(".section-heading")) {
    const heading = document.createElement("div");
    heading.className = "section-heading reveal";
    heading.innerHTML = "<h2>Experience</h2>";
    const oldHeading = experienceSection.querySelector(".experience-heading");
    if (oldHeading) oldHeading.before(heading);
    else experienceSection.prepend(heading);
}

renderTeachingCards();

function renderCertificates() {
    const container = $("certificatePapers");

    const rotations = [-4, 0, 4];

    teachingExperience.forEach((experience, index) => {

        const paper = document.createElement("button");

        paper.className = "certificate-paper";

        paper.setAttribute(
            "aria-label",
            `Select ${experience.semester} ${experience.year} certificate`
        );

        paper.setAttribute("aria-expanded", "false");

        paper.style.setProperty(
            "--rotation",
            `${rotations[index]}deg`
        );

        const courses = experience.courses
            .map(course => `<span>${course}</span>`)
            .join("");

        paper.innerHTML = `

            <span class="certificate-border">

                <span class="certificate-university">
                    Tarumanagara University
                </span>

                <h3>
                    Teaching<br>Assistant
                </h3>

                <span class="certificate-courses">
                    ${courses}
                </span>

                <span class="certificate-semester">
                    ${experience.semester} ${experience.year}
                </span>

                <span class="certificate-action
                    ${experience.certificate ? "" : "unavailable"}">

                    ${experience.certificate
                        ? "View PDF ↗"
                        : "Not issued yet"}

                </span>

            </span>

        `;

        paper.addEventListener("click", () => {

            const alreadyPulled = paper.classList.contains(
                "pulled"
            );

            if (alreadyPulled) {

                if (experience.certificate) {
                    window.open(
                        experience.certificate,
                        "_blank",
                        "noopener,noreferrer"
                    );
                } else {
                    resetCertificate(paper);
                }

                return;
            }

            container.querySelectorAll(".certificate-paper")
                .forEach(resetCertificate);

            paper.classList.add("pulled");

            paper.setAttribute("aria-expanded", "true");

            const action = paper.querySelector(
                ".certificate-action"
            );

            action.textContent = experience.certificate
                ? "View PDF ↗"
                : "Not issued yet";

        });

        container.appendChild(paper);
    });
}

function resetCertificate(paper) {
    paper.classList.remove("pulled");

    paper.setAttribute("aria-expanded", "false");

    const action = paper.querySelector(
        ".certificate-action"
    );

    if (!action.classList.contains("unavailable")) {
        action.textContent = "View PDF ↗";
    }
}

renderCertificates();

document.addEventListener("click", event => {

    if (!event.target.closest(".certificate-folder")) {

        document.querySelectorAll(".certificate-paper")
            .forEach(resetCertificate);

    }

});

const projects = [
    {
        name: "HopOnJKT",

        category: "Mobile Application",

        description:
            "A mobile application project focused on " +
            "public transportation in Jakarta.",

        technologies: [
            "Dart",
            "Flutter",
            "Firebase"
        ],

        color: "#3167df",
        border: "#204a9c",
        ink: "#ffffff",

        height: 290,

        repository:
            "https://github.com/HannahLarissaHalim/HopOnJKT"
    },

    {
        name: "FTEat",

        category: "Web Application",

        description:
            "A collaborative full-stack web application " +
            "integrating frontend, backend, and database " +
            "technologies.",

        technologies: [
            "Express.js",
            "Next.js",
            "MongoDB"
        ],

        color: "#ef55a6",
        border: "#b7317a",
        ink: "#531c3b",

        height: 260,

        repository:
            "https://github.com/HannahLarissaHalim/UAS-FrontEnd-Kelompok6"
    },

    {
        name: "HomaSync",

        category: "Web Application",

        description:
            "A digital administration system designed to " +
            "support registration and administrative processes " +
            "for Homa ceremonies.",

        technologies: [
            "Node.js",
            "Next.js",
            "Supabase"
        ],

        color: "#ffed16",
        border: "#b69a2d",
        ink: "#604918",

        height: 320,

        repository:
            "https://github.com/gromx-log/HomaSync-Prototype"
    },

    {
        name: "Spoiler Detection",

        category: "Natural Language Processing",

        description:
            "A natural language processing project focused " +
            "on identifying and classifying spoilers in " +
            "textual content.",

        technologies: [
            "Python",
            "Machine Learning",
            "Transformers"
        ],

        color: "#b36aff",
        border: "#7650b1",
        ink: "#382354",

        height: 350,

        repository:
            "https://github.com/HannahLarissaHalim/NLP-Kelompok3-Klasifikasi-Spoiler"
    }
];

function renderBookshelf() {
    const container = $("books");

    projects.forEach((project, index) => {

        const book = document.createElement("button");

        book.className = "book";

        book.setAttribute(
            "aria-label",
            `Open ${project.name} project`
        );

        book.style.setProperty(
            "--book-color",
            project.color
        );

        book.style.setProperty(
            "--book-border",
            project.border
        );

        book.style.setProperty(
            "--book-ink",
            project.ink
        );

        book.style.setProperty(
            "--book-height",
            `${project.height}px`
        );

        book.innerHTML = `

            <span class="book-volume">
                ${String(index + 1).padStart(2, "0")}
            </span>

            <span class="book-spine">
                ${project.name}
            </span>

        `;

        book.addEventListener("click", () => {
            openProject(project, book);
        });

        container.appendChild(book);
    });
}

async function openProject(project, book) {
    if (book.classList.contains("selected")) {
        return;
    }

    book.classList.add("selected");

    await wait(350);

    const technologies = project.technologies
        .map(technology => `<span>${technology}</span>`)
        .join("");

    showModal(project.name, `
        <div class="project-openbook" style="--cover:${project.color};--cover-ink:${project.ink}">
            <div class="project-leftpage">
                <small>PROJECT COLLECTION</small>
                <h2>${project.name}</h2>
                <span class="project-category">${project.category}</span>
                <span class="project-page-number">01</span>
            </div>
            <div class="project-rightpage">
                <small>PROJECT NOTES</small>
                <h3>${project.name}</h3>
                <p>${project.description}</p>
                <div class="tech-stack">${technologies}</div>
                <a class="project-repo" href="${project.repository}" target="_blank" rel="noopener noreferrer">GitHub repository ↗</a>
                <span class="project-page-number">02</span>
            </div>
        </div>
    `);
}

renderBookshelf();

const envelope = $("envelope");

let envelopeOpening = false;

envelope.addEventListener("click", async () => {

    if (envelopeOpening || modal.open) {
        return;
    }

    envelopeOpening = true;

    envelope.classList.add("open");

    await wait(950);

    showModal("You've got mail!", `
        <p>Hi! Thanks for stopping by. I'm open to internship opportunities and collaborations. Feel free to reach out!</p>
        <div class="contact-icons">
            <a href="mailto:hannahlarissahalim2@gmail.com" aria-label="Send email" title="Email"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 7 9-7"/></svg></a>
            <a href="https://github.com/HannahLarissaHalim" target="_blank" rel="noopener noreferrer" aria-label="GitHub" title="GitHub"><svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 .75a11.25 11.25 0 0 0-3.56 21.92c.56.1.77-.24.77-.54v-2.1c-3.13.68-3.79-1.33-3.79-1.33-.51-1.3-1.25-1.65-1.25-1.65-1.02-.7.08-.69.08-.69 1.13.08 1.72 1.16 1.72 1.16 1 1.72 2.63 1.22 3.27.93.1-.73.39-1.22.71-1.5-2.5-.28-5.13-1.25-5.13-5.56 0-1.23.44-2.23 1.16-3.02-.12-.28-.5-1.43.11-2.98 0 0 .95-.3 3.09 1.15a10.7 10.7 0 0 1 5.62 0c2.15-1.45 3.09-1.15 3.09-1.15.62 1.55.23 2.7.12 2.98.72.79 1.16 1.79 1.16 3.02 0 4.32-2.63 5.28-5.14 5.56.4.35.76 1.03.76 2.08v3.1c0 .3.2.65.77.54A11.25 11.25 0 0 0 12 .75Z"/></svg></a>
        </div>
    `);

    envelopeOpening = false;

});

modalContent.addEventListener("click", event => {

    const link = event.target.closest("[data-scroll]");

    if (!link) return;

    event.preventDefault();

    closeModal();

    scrollToSection(link.dataset.scroll);

});

const menuToggle = $("menuToggle");
const navLinks = $("navLinks");

menuToggle.addEventListener("click", () => {

    const isOpen = navLinks.classList.toggle("open");

    menuToggle.setAttribute(
        "aria-expanded",
        String(isOpen)
    );

    menuToggle.textContent = isOpen ? "×" : "☰";

});

navLinks.querySelectorAll("a").forEach(link => {

    link.addEventListener("click", () => {

        navLinks.classList.remove("open");

        menuToggle.textContent = "☰";

        menuToggle.setAttribute(
            "aria-expanded",
            "false"
        );

    });

});

const sections = document.querySelectorAll(
    "main section[id]"
);

const navigationItems = navLinks.querySelectorAll("a");

function updateNavigation() {

    let current = "home";

    sections.forEach(section => {

        const top = section.getBoundingClientRect().top;

        if (top <= 160) {
            current = section.id;
        }

    });

    navigationItems.forEach(link => {

        const isActive =
            link.getAttribute("href") === `#${current}`;

        link.classList.toggle("active", isActive);

        if (isActive) {
            link.setAttribute("aria-current", "location");
        } else {
            link.removeAttribute("aria-current");
        }

    });

}

window.addEventListener(
    "scroll",
    updateNavigation,
    { passive: true }
);

updateNavigation();

const revealElements = document.querySelectorAll(".reveal");

if ("IntersectionObserver" in window && !reducedMotion) {

    const observer = new IntersectionObserver(
        entries => {

            entries.forEach(entry => {

                if (entry.isIntersecting) {

                    entry.target.classList.add("visible");

                    observer.unobserve(entry.target);

                }

            });

        },
        {
            threshold: .08
        }
    );

    revealElements.forEach(element => {
        observer.observe(element);
    });

} else {

    revealElements.forEach(element => {
        element.classList.add("visible");
    });

}

function updateClock() {

    const now = new Date();

    $("clockTime").textContent =
        now.toLocaleTimeString("en-GB", {
            hour: "2-digit",
            minute: "2-digit",
            hour12: false
        });

    $("clockTime").dateTime = now.toISOString();

    $("clockDate").textContent =
        now.toLocaleDateString("en-GB", {
            day: "2-digit",
            month: "2-digit",
            year: "numeric"
        });

}

updateClock();

setInterval(updateClock, 1000);

const finePointer = window.matchMedia("(pointer: fine)").matches;
const electricCanvas = document.getElementById("electricCanvas") || document.createElement("canvas");
electricCanvas.id = "electricCanvas";
electricCanvas.setAttribute("aria-hidden", "true");
Object.assign(electricCanvas.style, {
    position: "fixed", inset: "0", width: "100%", height: "100%",
    pointerEvents: "none", zIndex: "99999"
});
document.body.appendChild(electricCanvas);
root.classList.remove("electric-enabled");
const electricContext = electricCanvas.getContext("2d");

let electricWidth = 0;
let electricHeight = 0;

const cursorTrail = [];
const sparks = [];

const electricColors = [
    "#72eaff",
    "#ff49c7",
    "#b78aff",
    "#ffffff"
];

function resizeElectricCanvas() {
    const ratio = Math.min(
        window.devicePixelRatio || 1,
        2
    );

    electricWidth = window.innerWidth;
    electricHeight = window.innerHeight;

    electricCanvas.width = electricWidth * ratio;
    electricCanvas.height = electricHeight * ratio;

    electricContext.setTransform(
        ratio, 0, 0, ratio, 0, 0
    );
}

resizeElectricCanvas();


/* Electric lightning trail */

function drawLightning(
    startX,
    startY,
    endX,
    endY,
    opacity
) {
    const distance = Math.hypot(
        endX - startX,
        endY - startY
    );

    if (distance < 2 || distance > 100) {
        return;
    }

    const segments = 4;

    electricContext.beginPath();
    electricContext.moveTo(startX, startY);

    for (let index = 1; index < segments; index++) {
        const progress = index / segments;

        const x =
            startX +
            (endX - startX) * progress +
            (Math.random() - 0.5) * 10;

        const y =
            startY +
            (endY - startY) * progress +
            (Math.random() - 0.5) * 10;

        electricContext.lineTo(x, y);
    }

    electricContext.lineTo(endX, endY);

    electricContext.globalAlpha = opacity;

    electricContext.strokeStyle = "#8ceaff";
    electricContext.lineWidth = 3;

    electricContext.shadowBlur = 10;
    electricContext.shadowColor = "#6de7ff";

    electricContext.stroke();

    electricContext.strokeStyle = "#ffffff";
    electricContext.lineWidth = 1;

    electricContext.stroke();

    electricContext.shadowBlur = 0;
    electricContext.globalAlpha = 1;
}

if (finePointer && !reducedMotion) {
    window.addEventListener(
        "pointermove",
        event => {
            const lastPoint =
                cursorTrail[cursorTrail.length - 1];

            if (lastPoint) {
                const distance = Math.hypot(
                    event.clientX - lastPoint.x,
                    event.clientY - lastPoint.y
                );

                if (distance < 5) {
                    return;
                }
            }

            cursorTrail.push({
                x: event.clientX,
                y: event.clientY,
                life: 1
            });

            if (cursorTrail.length > 10) {
                cursorTrail.shift();
            }
        },
        { passive: true }
    );
}


/* Electric click sparks */

function createSparks(
    x,
    y,
    count = 12,
    customColors = electricColors
) {
    if (reducedMotion) {
        return;
    }

    for (let index = 0; index < count; index++) {
        const angle =
            (Math.PI * 2 * index) / count +
            Math.random() * 0.4;

        const speed = 60 + Math.random() * 150;

        sparks.push({
            x,
            y,

            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed,

            life: 1,

            color:
                customColors[
                    Math.floor(
                        Math.random() * customColors.length
                    )
                ],

            size: 1.5 + Math.random() * 2
        });
    }

    if (sparks.length > 100) {
        sparks.splice(0, sparks.length - 100);
    }
}

window.addEventListener("pointerdown", event => {
    if (!finePointer || reducedMotion) {
        return;
    }

    createSparks(
        event.clientX,
        event.clientY
    );
});


function drawElectricEffects(deltaTime) {
    electricContext.clearRect(
        0,
        0,
        electricWidth,
        electricHeight
    );

    for (
        let index = cursorTrail.length - 1;
        index >= 0;
        index--
    ) {
        const point = cursorTrail[index];

        point.life -= deltaTime * 5;

        if (point.life <= 0) {
            cursorTrail.splice(index, 1);
        }
    }

    for (
        let index = 1;
        index < cursorTrail.length;
        index++
    ) {
        const previous = cursorTrail[index - 1];
        const current = cursorTrail[index];

        drawLightning(
            previous.x,
            previous.y,
            current.x,
            current.y,
            Math.min(previous.life, current.life) * 0.65
        );
    }

    for (
        let index = sparks.length - 1;
        index >= 0;
        index--
    ) {
        const spark = sparks[index];

        spark.life -= deltaTime * 2.8;

        if (spark.life <= 0) {
            sparks.splice(index, 1);
            continue;
        }

        const oldX = spark.x;
        const oldY = spark.y;

        spark.x += spark.vx * deltaTime;
        spark.y += spark.vy * deltaTime;

        spark.vy += 100 * deltaTime;

        spark.vx *= 0.98;
        spark.vy *= 0.98;

        electricContext.globalAlpha = spark.life;

        electricContext.strokeStyle = spark.color;
        electricContext.lineWidth = spark.size;

        electricContext.shadowBlur = 8;
        electricContext.shadowColor = spark.color;

        electricContext.beginPath();
        electricContext.moveTo(oldX, oldY);
        electricContext.lineTo(spark.x, spark.y);
        electricContext.stroke();
    }

    electricContext.shadowBlur = 0;
    electricContext.globalAlpha = 1;
}



let previousElectricFrame = performance.now();
function animateElectricCursor(now) {
    const deltaTime = Math.min((now - previousElectricFrame) / 1000, 0.04);
    previousElectricFrame = now;
    drawElectricEffects(deltaTime);
    requestAnimationFrame(animateElectricCursor);
}
if (finePointer && !reducedMotion) requestAnimationFrame(animateElectricCursor);
window.addEventListener("resize", resizeElectricCanvas);
window.addEventListener("blur", () => {
    cursorTrail.length = 0;
    sparks.length = 0;
});
document.documentElement.addEventListener("pointerleave", () => {
    cursorTrail.length = 0;
});
new MutationObserver(() => {
    (modal.open ? modal : document.body).appendChild(electricCanvas);
}).observe(modal, { attributes: true, attributeFilter: ["open"] });

if (finePointer && !reducedMotion) {
    window.addEventListener("pointerdown", event => {
        if (event.button !== 0 || event.pointerType === "touch") return;
        const parent = modal.open ? modal : document.body;
        for (let i = 0; i < 7; i++) {
            const star = document.createElement("span");
            star.className = "cursor-confetti";
            star.textContent = i % 2 ? "★" : "✦";
            star.style.left = `${event.clientX}px`;
            star.style.top = `${event.clientY}px`;
            star.style.color = ["#ffed00", "#ff4dc4", "#70faff"][i % 3];
            const angle = i * Math.PI * 2 / 7;
            star.style.setProperty("--dx", `${Math.cos(angle) * 48}px`);
            star.style.setProperty("--dy", `${Math.sin(angle) * 48}px`);
            parent.append(star);
            setTimeout(() => star.remove(), 550);
        }
    });
}
