/**
 * High-End Animations & Interactive JS
 */

// --- 1. Custom Cursor Glow ---
const cursorGlow = document.querySelector('.cursor-glow');

// Only run cursor effect if not on a very small touch device
if (window.innerWidth > 768) {
    window.addEventListener('mousemove', (e) => {
        // Use requestAnimationFrame for super smooth trail
        requestAnimationFrame(() => {
            cursorGlow.style.left = e.clientX + 'px';
            cursorGlow.style.top = e.clientY + 'px';
        });
    });
}

// --- 2. Typing Animation ---
const texts = [
    "Cloud & DevOps Enthusiast",
    "AWS Learner",
    "Terraform Explorer",
    "Kubernetes Explorer"
];
let textIndex = 0;
let charIndex = 0;
let currentText = '';
let isDeleting = false;
const typingElement = document.querySelector('.typing-text');

function typeAnimation() {
    if (textIndex === texts.length) {
        textIndex = 0; // Loop back
    }
    currentText = texts[textIndex];

    if (isDeleting) {
        // Delete characters
        typingElement.textContent = currentText.substring(0, charIndex - 1);
        charIndex--;
    } else {
        // Add characters
        typingElement.textContent = currentText.substring(0, charIndex + 1);
        charIndex++;
    }

    // Dynamic speeds
    let typeSpeed = isDeleting ? 40 : 100;

    if (!isDeleting && charIndex === currentText.length) {
        // Pause at end of word
        typeSpeed = 2000;
        isDeleting = true;
    } else if (isDeleting && charIndex === 0) {
        // Switch to next word
        isDeleting = false;
        textIndex++;
        typeSpeed = 500;
    }

    setTimeout(typeAnimation, typeSpeed);
}
// Init typing animation
setTimeout(typeAnimation, 1000);


// --- 3. Floating Dev/Cloud Strings ---
const codeStrings = [
    "Cloud", "DevOps", "AWS", "Linux"
];
const floatingContainer = document.getElementById('floating-code-container');

function createFloatingCode() {
    const el = document.createElement('div');
    el.classList.add('floating-code');
    el.innerText = codeStrings[Math.floor(Math.random() * codeStrings.length)];

    // Random position across X axis
    el.style.left = Math.random() * 90 + 'vw';

    // Random animation duration between 30s and 50s for a calm float
    const duration = Math.random() * 20 + 30;
    el.style.animationDuration = duration + 's';

    // Varying sizes
    el.style.fontSize = (Math.random() * 1.2 + 0.8) + 'rem';

    floatingContainer.appendChild(el);

    // Remove element after it floats away
    setTimeout(() => {
        el.remove();
    }, duration * 1000);
}

// Spawn new code strings continually
setInterval(createFloatingCode, 2500);

// Spawn a few immediately on load
for (let i = 0; i < 5; i++) {
    createFloatingCode();
}


// --- 4. Smooth Section Reveal on Scroll ---
const revealElements = document.querySelectorAll('.card-hover-lift, .section-title');

const revealOptions = {
    threshold: 0.1,
    rootMargin: "0px 0px -50px 0px"
};

const revealOnScroll = new IntersectionObserver((entries, observer) => {
    entries.forEach(entry => {
        if (!entry.isIntersecting) {
            return;
        } else {
            entry.target.classList.add('reveal-active');
            observer.unobserve(entry.target);
        }
    });
}, revealOptions);

// Add initialization CSS
const style = document.createElement('style');
style.innerHTML = `
    .reveal-item {
        opacity: 0;
        transform: translateY(40px);
        transition: opacity 0.8s ease-out, transform 0.8s cubic-bezier(0.175, 0.885, 0.32, 1.275);
    }
    .reveal-active {
        opacity: 1;
        transform: translateY(0);
    }
`;
document.head.appendChild(style);

// Apply reveal-item class to fade them in
revealElements.forEach(el => {
    // Avoid re-animating hero content so it's visible on load
    if (!el.closest('#hero')) {
        el.classList.add('reveal-item');
        revealOnScroll.observe(el);
    }
});


// --- 5. Active Link Highlighting & Parallax ---
const sections = document.querySelectorAll('section');
const navItems = document.querySelectorAll('.nav-links a');
const blobs = document.querySelectorAll('.blob');

window.addEventListener('scroll', () => {
    let current = '';

    // Determine current section
    sections.forEach(section => {
        const sectionTop = section.offsetTop;
        if (pageYOffset >= (sectionTop - 200)) {
            current = section.getAttribute('id');
        }
    });

    // Update Nav links
    navItems.forEach(a => {
        a.classList.remove('active');
        if (a.getAttribute('href').includes(current)) {
            a.classList.add('active');
        }
    });

    // Parallax effect on Blobs
    const scrolled = window.pageYOffset;
    if (blobs.length > 0) {
        blobs[0].style.transform = `translateY(${scrolled * 0.15}px)`;
        if(blobs[1]) blobs[1].style.transform = `translateY(${scrolled * 0.05}px)`;
    }
});


// --- 6. Mobile Hamburger Toggle ---
const hamburger = document.querySelector('.hamburger');
const navLinks = document.querySelector('.nav-links');

if (hamburger) {
    hamburger.addEventListener('click', () => {
        navLinks.style.display = navLinks.style.display === 'flex' ? 'none' : 'flex';
        navLinks.style.flexDirection = 'column';
        navLinks.style.position = 'absolute';
        navLinks.style.top = '80px';
        navLinks.style.left = '0';
        navLinks.style.width = '100%';
        navLinks.style.background = 'var(--bg-dark)';
        navLinks.style.padding = '2rem';
        navLinks.style.borderBottom = '1px solid var(--glass-border)';
    });
}

// --- 7. Terminal Animation ---
const terminalOutput = document.getElementById('terminal-output');
if (terminalOutput) {
    const terminalLines = [
        "$ whoami",
        "aniket_kajla",
        "$ cat skills.txt",
        "[AWS, DevOps, Terraform, Kubernetes]",
        "$ ./deploy.sh",
        "Deploying infrastructure...",
        "Success! ✓",
        "$ "
    ];
    let tLine = 0;
    let tChar = 0;
    
    function typeTerminal() {
        if (tLine >= terminalLines.length) {
            setTimeout(() => {
                terminalOutput.innerHTML = '';
                tLine = 0;
                typeTerminal();
            }, 5000); // 5 sec wait before loop
            return;
        }

        const currentLineStr = terminalLines[tLine];
        
        if (!currentLineStr.startsWith("$")) {
            terminalOutput.innerHTML += currentLineStr + '<br>';
            tLine++;
            setTimeout(typeTerminal, 400);
            return;
        }

        if (tChar === 0) {
            terminalOutput.innerHTML += '<span class="t-line"></span>';
        }
        
        const lineElements = terminalOutput.querySelectorAll('.t-line');
        const currentElement = lineElements[lineElements.length - 1];
        
        currentElement.textContent += currentLineStr.charAt(tChar);
        tChar++;

        if (tChar < currentLineStr.length) {
            setTimeout(typeTerminal, Math.random() * 50 + 50); 
        } else {
            terminalOutput.innerHTML += '<br>';
            tLine++;
            tChar = 0;
            setTimeout(typeTerminal, 600); 
        }
    }
    
    setTimeout(typeTerminal, 1500);
}

// --- 8. Logo Click Zoom ---
const logoWrapper = document.querySelector('.logo-wrapper');
const navLogo = document.querySelector('.nav-logo');
if (logoWrapper && navLogo) {
    logoWrapper.addEventListener('click', () => {
        navLogo.classList.remove('zoomed');
        void navLogo.offsetWidth; // trigger reflow to restart animation
        navLogo.classList.add('zoomed');
        
        setTimeout(() => {
            navLogo.classList.remove('zoomed');
        }, 400);
    });
}
