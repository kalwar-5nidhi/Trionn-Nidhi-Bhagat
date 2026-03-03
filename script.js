// SETUP GSAP & PLUGINS
gsap.registerPlugin(ScrollTrigger);

const cursor = document.querySelector(".cursor");
const body = document.body;
const themeToggle = document.querySelector('#theme-toggle');
const soundToggle = document.querySelector('#sound-toggle');
const parallaxBg = document.querySelector('.parallax-bg');
const scrollArrow = document.querySelector('#arrow-trigger');

// UNIFIED AUDIO ENGINE
const ambientSound = new Audio('sound.mp3'); 
ambientSound.loop = true;
const audioCtx = new (window.AudioContext || window.webkitAudioContext)();

const playUIFeedback = () => {
    if (audioCtx.state === 'suspended') audioCtx.resume();
    const oscillator = audioCtx.createOscillator();
    const gainNode = audioCtx.createGain();
    oscillator.type = 'triangle';
    oscillator.frequency.setValueAtTime(1000, audioCtx.currentTime);
    oscillator.frequency.exponentialRampToValueAtTime(40, audioCtx.currentTime + 0.05);
    gainNode.gain.setValueAtTime(0.02, audioCtx.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.05);
    oscillator.connect(gainNode);
    gainNode.connect(audioCtx.destination);
    oscillator.start();
    oscillator.stop(audioCtx.currentTime + 0.05);
};

// MOUSE INTERACTION
window.addEventListener("mousemove", (e) => {
    gsap.to(cursor, { x: e.clientX, y: e.clientY, duration: 0.1, ease: "power2.out" });
    const xMove = (e.clientX - window.innerWidth / 2) / 80;
    const yMove = (e.clientY - window.innerHeight / 2) / 80;
    gsap.to(parallaxBg, { x: xMove, y: yMove, duration: 1, ease: "power1.out" });
});

// SCROLL ARROW
if (scrollArrow) {
    scrollArrow.addEventListener('click', () => {
        playUIFeedback();
        document.querySelector("#work")?.scrollIntoView({ behavior: 'smooth' });
    });
}

// THEME TOGGLE
themeToggle.addEventListener('click', () => {
    playUIFeedback();
    body.classList.toggle('light-mode');
    gsap.to(themeToggle, { rotation: "+=360", duration: 0.5 });
    themeToggle.innerHTML = body.classList.contains('light-mode') ? "🌙" : "☀";
});

// SOUND CONTROL
let isPlaying = false;
soundToggle.addEventListener('click', () => {
    playUIFeedback();
    soundToggle.classList.toggle('paused');
    if (soundToggle.classList.contains('paused')) {
        ambientSound.pause();
        isPlaying = false;
    } else {
        ambientSound.play();
        isPlaying = true;
    }
});

window.addEventListener('click', () => {
    if (audioCtx.state === 'suspended') audioCtx.resume();
}, { once: true });

// MAGNETIC PHYSICS
const magneticElements = document.querySelectorAll('.magnetic, .pill-btn, .social-row');
magneticElements.forEach(el => {
    el.addEventListener('mousemove', (e) => {
        const rect = el.getBoundingClientRect();
        const x = (e.clientX - rect.left - rect.width / 2) * 0.3;
        const y = (e.clientY - rect.top - rect.height / 2) * 0.3;
        gsap.to(el, { x, y, duration: 0.3, ease: "power2.out" });
        gsap.to(cursor, { scale: 4, duration: 0.3 });
    });
    el.addEventListener('mouseleave', () => {
        gsap.to(el, { x: 0, y: 0, duration: 0.5, ease: "elastic.out(1, 0.3)" });
        gsap.to(cursor, { scale: 1, duration: 0.3 });
    });
    el.addEventListener('click', () => playUIFeedback());
});

// ENTRANCE ANIMATIONS
const tl = gsap.timeline();
tl.from(".reveal-text", {
    y: 100, opacity: 0, skewY: 7, duration: 1.5, ease: "power4.out", stagger: 0.2
})
.from(".hero-desc, .navbar, .btn-group, .scroll-down", {
    opacity: 0, y: 20, duration: 1, stagger: 0.1, ease: "power3.out"
}, "-=1");


// FLUID CANVAS - Fixed & Working Both Modes
const fluidCanvas = document.createElement('canvas');
fluidCanvas.id = 'fluid';
document.body.prepend(fluidCanvas);

const ctx = fluidCanvas.getContext('2d');
let width = fluidCanvas.width = window.innerWidth;
let height = fluidCanvas.height = window.innerHeight;

window.addEventListener('resize', () => {
    width = fluidCanvas.width = window.innerWidth;
    height = fluidCanvas.height = window.innerHeight;
});

const particles = [];
let mouse = { x: width / 2, y: height / 2, vx: 0, vy: 0 };
let lastMouse = { x: width / 2, y: height / 2 };

window.addEventListener('mousemove', (e) => {
    mouse.vx = e.clientX - lastMouse.x;
    mouse.vy = e.clientY - lastMouse.y;
    mouse.x = e.clientX;
    mouse.y = e.clientY;
    lastMouse.x = e.clientX;
    lastMouse.y = e.clientY;

    for (let i = 0; i < 3; i++) {
        particles.push({
            x: mouse.x + (Math.random() - 0.5) * 10,
            y: mouse.y + (Math.random() - 0.5) * 10,
            vx: mouse.vx * 0.2 + (Math.random() - 0.5) * 1.5,
            vy: mouse.vy * 0.2 + (Math.random() - 0.5) * 1.5,
            life: 1.0,
            decay: 0.013 + Math.random() * 0.005,
            size: Math.random() * 40 + 20,
            hue: 195 + Math.random() * 20,
        });
    }

    if (particles.length > 200) particles.splice(0, particles.length - 200);
});

function drawFluid() {
    const isDark = !document.body.classList.contains('light-mode');

    ctx.clearRect(0, 0, width, height);

    for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];

        p.x += p.vx;
        p.y += p.vy;
        p.vx *= 0.97;
        p.vy *= 0.97;
        p.life -= p.decay;
        p.size *= 0.993;

        if (p.life <= 0) {
            particles.splice(i, 1);
            continue;
        }

        const alpha = isDark
            ? p.life * 0.5          // dark mode: brighter glow
            : p.life * 0.95;         // light mode: stronger so it shows on white

        const lightness = isDark ? 75 : 35;

        const gradient = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.size);
        gradient.addColorStop(0, `hsla(${p.hue}, 90%, ${lightness}%, ${alpha})`);
        gradient.addColorStop(1, `hsla(${p.hue}, 90%, ${lightness}%, 0)`);

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fillStyle = gradient;
        ctx.fill();
    }

    requestAnimationFrame(drawFluid);
}

drawFluid();

const footerArrow = document.getElementById("footer-arrow");

footerArrow.addEventListener("click", () => {
    gsap.to(window, {
        duration: 1.2,
        scrollTo: { y: 0 },
        ease: "power3.inOut"
    });
});