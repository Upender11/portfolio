/**
 * Upender Daram - Portfolio Javascript
 * Premium interactive features, canvas animation, magnetic buttons, and scroll reveals.
 */

document.addEventListener('DOMContentLoaded', () => {
    // Initialize all modules
    initMobileNav();
    initParticleCanvas();
    initTypingEffect();
    initMagneticButtons();
    initProjectCardGlow();
    initScrollReveal();
    initContactForm();
});

/* ==========================================================================
   MOBILE NAVIGATION DRAWER
   ========================================================================== */
function initMobileNav() {
    const navToggle = document.querySelector('.mobile-nav-toggle');
    const navMenu = document.querySelector('.nav-menu');
    const navLinks = document.querySelectorAll('.nav-link, .nav-link-btn');

    if (!navToggle || !navMenu) return;

    // Toggle menu open/close
    navToggle.addEventListener('click', () => {
        const isExpanded = navToggle.getAttribute('aria-expanded') === 'true';
        navToggle.setAttribute('aria-expanded', !isExpanded);
        navToggle.classList.toggle('active');
        navMenu.classList.toggle('active');
    });

    // Close menu when clicking a link
    navLinks.forEach(link => {
        link.addEventListener('click', () => {
            navToggle.setAttribute('aria-expanded', 'false');
            navToggle.classList.remove('active');
            navMenu.classList.remove('active');
        });
    });

    // Close menu when clicking outside
    document.addEventListener('click', (e) => {
        if (navMenu.classList.contains('active') && 
            !navMenu.contains(e.target) && 
            !navToggle.contains(e.target)) {
            navToggle.setAttribute('aria-expanded', 'false');
            navToggle.classList.remove('active');
            navMenu.classList.remove('active');
        }
    });
}

/* ==========================================================================
   PARTICLE CANVAS NETWORK BACKGROUND
   ========================================================================== */
function initParticleCanvas() {
    const canvas = document.getElementById('particle-canvas');
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    let particles = [];
    let animationFrameId;

    // Mouse coordinates configuration
    const mouse = {
        x: null,
        y: null,
        radius: 120 // repulsion distance
    };

    // Track mouse movement
    window.addEventListener('mousemove', (e) => {
        mouse.x = e.clientX;
        mouse.y = e.clientY;
    });

    // Reset mouse on leave
    window.addEventListener('mouseout', () => {
        mouse.x = null;
        mouse.y = null;
    });

    // Resize canvas
    function resizeCanvas() {
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
        initParticles();
    }

    window.addEventListener('resize', resizeCanvas);

    // Particle class definition
    class Particle {
        constructor(x, y) {
            this.x = x;
            this.y = y;
            this.vx = (Math.random() - 0.5) * 0.4; // slow drift speed
            this.vy = (Math.random() - 0.5) * 0.4;
            this.baseRadius = Math.random() * 1.5 + 1;
            this.radius = this.baseRadius;
            this.density = (Math.random() * 20) + 15;
        }

        draw() {
            ctx.fillStyle = 'rgba(0, 240, 255, 0.4)';
            ctx.beginPath();
            ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
            ctx.fill();
        }

        update() {
            // Bounds check / Bounce
            if (this.x < 0 || this.x > canvas.width) this.vx = -this.vx;
            if (this.y < 0 || this.y > canvas.height) this.vy = -this.vy;

            // Base drift movement
            this.x += this.vx;
            this.y += this.vy;

            // Mouse Repulsion Force Field
            if (mouse.x !== null && mouse.y !== null) {
                let dx = mouse.x - this.x;
                let dy = mouse.y - this.y;
                let distance = Math.hypot(dx, dy);
                let forceDirectionX = dx / distance;
                let forceDirectionY = dy / distance;

                // Max distance force can affect particles
                let maxDistance = mouse.radius;
                let force = (maxDistance - distance) / maxDistance;

                if (distance < maxDistance) {
                    let directionX = forceDirectionX * force * this.density * 0.3;
                    let directionY = forceDirectionY * force * this.density * 0.3;
                    this.x -= directionX;
                    this.y -= directionY;
                    
                    // Slightly enlarge active nodes near mouse
                    this.radius = this.baseRadius + (force * 2);
                } else {
                    if (this.radius > this.baseRadius) {
                        this.radius -= 0.1;
                    }
                }
            } else {
                if (this.radius > this.baseRadius) {
                    this.radius -= 0.1;
                }
            }

            this.draw();
        }
    }

    // Populate particles based on screen area
    function initParticles() {
        particles = [];
        // Calculate density: approx 1 particle per 15000 square pixels
        const area = canvas.width * canvas.height;
        const numberOfParticles = Math.min(Math.floor(area / 15000), 120);

        for (let i = 0; i < numberOfParticles; i++) {
            let x = Math.random() * canvas.width;
            let y = Math.random() * canvas.height;
            particles.push(new Particle(x, y));
        }
    }

    // Draw lines connecting nearby particles
    function connectParticles() {
        const maxDist = 110;
        for (let a = 0; a < particles.length; a++) {
            for (let b = a + 1; b < particles.length; b++) {
                let dist = Math.hypot(particles[a].x - particles[b].x, particles[a].y - particles[b].y);
                
                if (dist < maxDist) {
                    // Alpha gets lower the further apart particles are
                    let alpha = (1 - (dist / maxDist)) * 0.12;
                    ctx.strokeStyle = `rgba(0, 240, 255, ${alpha})`;
                    ctx.lineWidth = 1;
                    ctx.beginPath();
                    ctx.moveTo(particles[a].x, particles[a].y);
                    ctx.lineTo(particles[b].x, particles[b].y);
                    ctx.stroke();
                }
            }
        }
    }

    // Animation Loop
    function animate() {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        
        for (let i = 0; i < particles.length; i++) {
            particles[i].update();
        }
        
        connectParticles();
        animationFrameId = requestAnimationFrame(animate);
    }

    // Start
    resizeCanvas();
    animate();
}

/* ==========================================================================
   TYPING ROLE EFFECT
   ========================================================================== */
function initTypingEffect() {
    const typingText = document.getElementById('typing-text');
    if (!typingText) return;

    const words = [
        "Software Developer", 
        "AI Enthusiast", 
        "Full Stack Developer"
    ];
    let wordIndex = 0;
    let charIndex = 0;
    let isDeleting = false;
    let speed = 100; // default typing speed

    function type() {
        const currentWord = words[wordIndex];
        
        if (isDeleting) {
            // Delete characters
            typingText.textContent = currentWord.substring(0, charIndex - 1);
            charIndex--;
            speed = 50; // faster deleting
        } else {
            // Write characters
            typingText.textContent = currentWord.substring(0, charIndex + 1);
            charIndex++;
            speed = 100; // regular typing
        }

        // Word completed typing
        if (!isDeleting && charIndex === currentWord.length) {
            isDeleting = true;
            speed = 2000; // Pause at end of word
        } 
        // Word fully deleted
        else if (isDeleting && charIndex === 0) {
            isDeleting = false;
            wordIndex = (wordIndex + 1) % words.length; // move to next word
            speed = 500; // short pause before typing next
        }

        setTimeout(type, speed);
    }

    // Initialize typing
    type();
}

/* ==========================================================================
   MAGNETIC BUTTONS PHYSICS
   ========================================================================== */
function initMagneticButtons() {
    const buttons = document.querySelectorAll('.magnetic-btn');

    buttons.forEach(btn => {
        btn.addEventListener('mousemove', function(e) {
            const rect = this.getBoundingClientRect();
            // Mouse coordinates relative to button center
            const x = e.clientX - rect.left - (rect.width / 2);
            const y = e.clientY - rect.top - (rect.height / 2);

            // Pull element 30% of the distance to the mouse
            this.style.transform = `translate(${x * 0.3}px, ${y * 0.3}px)`;
            
            // Add a slight shift to the text inside for layered depth (parallax)
            const textSpan = this.querySelector('span');
            const icon = this.querySelector('i');
            if (textSpan) {
                textSpan.style.transform = `translate(${x * 0.15}px, ${y * 0.15}px)`;
            }
            if (icon) {
                icon.style.transform = `translate(${x * 0.2}px, ${y * 0.2}px)`;
            }
        });

        btn.addEventListener('mouseleave', function() {
            // Smoothly reset transformations on leave
            this.style.transform = 'translate(0px, 0px)';
            const textSpan = this.querySelector('span');
            const icon = this.querySelector('i');
            if (textSpan) {
                textSpan.style.transform = 'translate(0px, 0px)';
            }
            if (icon) {
                icon.style.transform = 'translate(0px, 0px)';
            }
        });
    });
}

/* ==========================================================================
   PROJECT CARD GLOW & INTERACTION
   ========================================================================== */
function initProjectCardGlow() {
    const cards = document.querySelectorAll('.project-card');

    cards.forEach(card => {
        card.addEventListener('mousemove', function(e) {
            const rect = this.getBoundingClientRect();
            // Compute mouse position relative to card boundaries
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;

            // Set coordinates to CSS variables
            this.style.setProperty('--mouse-x', `${x}px`);
            this.style.setProperty('--mouse-y', `${y}px`);
            
            // Premium subtle 3D tilt
            const centerX = rect.width / 2;
            const centerY = rect.height / 2;
            const rotateX = ((y - centerY) / centerY) * -4; // tilt up/down (max 4deg)
            const rotateY = ((x - centerX) / centerX) * 4;  // tilt left/right (max 4deg)
            
            this.style.transform = `perspective(1000px) translateY(-5px) rotateX(${rotateX}deg) rotateY(${rotateY}deg)`;
        });

        card.addEventListener('mouseleave', function() {
            // Reset transforms on exit
            this.style.transform = 'perspective(1000px) translateY(0) rotateX(0deg) rotateY(0deg)';
        });
    });
}

/* ==========================================================================
   SCROLL REVEAL & NAV LINK TRACKING
   ========================================================================== */
function initScrollReveal() {
    const reveals = document.querySelectorAll('.scroll-reveal');
    const navLinks = document.querySelectorAll('.nav-link');
    const sections = document.querySelectorAll('section');

    // Intersection Observer for scroll triggers
    const revealObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('active');
            }
        });
    }, {
        threshold: 0.15 // trigger when 15% of the element is visible
    });

    reveals.forEach(element => {
        revealObserver.observe(element);
    });

    // Observer to track which section is currently active and update navbar
    const sectionObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const activeId = entry.target.getAttribute('id');
                
                navLinks.forEach(link => {
                    link.classList.remove('active-link');
                    if (link.getAttribute('href') === `#${activeId}`) {
                        link.classList.add('active-link');
                    }
                });
            }
        });
    }, {
        rootMargin: '-30% 0px -60% 0px' // adjust focus zone to center of screen
    });

    sections.forEach(section => {
        sectionObserver.observe(section);
    });
}

/* ==========================================================================
   CONTACT FORM SUBMISSION HANDLER
   ========================================================================== */
function initContactForm() {
    const form = document.getElementById('contact-form');
    if (!form) return;

    form.addEventListener('submit', function(e) {
        e.preventDefault();

        const nameInput = document.getElementById('form-name');
        const emailInput = document.getElementById('form-email');
        const messageInput = document.getElementById('form-message');
        const submitBtn = form.querySelector('button[type="submit"]');
        const submitBtnText = submitBtn.querySelector('span');

        const name = nameInput.value.trim();
        const email = emailInput.value.trim();
        const message = messageInput.value.trim();

        // 1. If key is still placeholder, display a friendly setup helper message on the page
        const accessKeyInput = form.querySelector('input[name="access_key"]');
        if (!accessKeyInput || accessKeyInput.value === 'YOUR_WEB3FORMS_ACCESS_KEY_HERE') {
            const formContainer = document.querySelector('.contact-form-container');
            formContainer.innerHTML = `
                <div class="setup-message-box" style="text-align: center; padding: 2rem 1rem; border: 1px dashed rgba(0, 240, 255, 0.3); border-radius: 12px; background: rgba(0, 240, 255, 0.02); animation: fadeInUp 0.6s ease forwards;">
                    <i class="fa-solid fa-envelope-open-text" style="font-size: 3rem; color: var(--color-accent); margin-bottom: 1.25rem;"></i>
                    <h3 style="font-size: 1.35rem; font-family: var(--font-heading); margin-bottom: 0.75rem; color: var(--text-primary);">Email Setup Required</h3>
                    <p style="color: var(--text-secondary); font-size: 0.95rem; line-height: 1.6; margin-bottom: 1.5rem;">
                        To receive contact messages directly in your inbox, follow these simple setup steps:
                    </p>
                    <ol style="color: var(--text-secondary); text-align: left; font-size: 0.9rem; margin: 0 auto 1.5rem auto; padding-left: 1.5rem; line-height: 1.6; max-width: 380px;">
                        <li>Get a free access key instantly at <a href="https://web3forms.com" target="_blank" style="color: var(--color-accent); text-decoration: underline;">web3forms.com</a>.</li>
                        <li>Open <code style="font-family: var(--font-code); color: var(--color-accent);">index.html</code> and paste your key in the <code style="font-family: var(--font-code);">access_key</code> field on line 433.</li>
                    </ol>
                    <button onclick="window.location.reload()" class="btn btn-secondary" style="padding: 0.6rem 1.5rem; font-size: 0.9rem; border-radius: 8px;">
                        <span>Reset Form</span>
                    </button>
                </div>
            `;
            return;
        }

        // 2. Otherwise submit to Web3Forms in background using fetch API
        submitBtn.disabled = true;
        if (submitBtnText) submitBtnText.textContent = 'Sending Message...';

        const formData = new FormData(form);
        const object = Object.fromEntries(formData);
        const json = JSON.stringify(object);

        fetch('https://api.web3forms.com/submit', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Accept': 'application/json'
            },
            body: json
        })
        .then(async (response) => {
            let res = await response.json();
            if (response.status == 200) {
                // Display beautiful success glass box inside form container
                const formContainer = document.querySelector('.contact-form-container');
                formContainer.innerHTML = `
                    <div class="success-message-box" style="text-align: center; padding: 3rem 1.5rem; animation: fadeInUp 0.6s ease forwards;">
                        <i class="fa-regular fa-circle-check" style="font-size: 3.5rem; color: var(--color-accent); margin-bottom: 1.5rem; filter: drop-shadow(0 0 10px rgba(0,240,255,0.3));"></i>
                        <h3 style="font-size: 1.75rem; font-family: var(--font-heading); margin-bottom: 1rem; color: var(--text-primary);">Message Sent!</h3>
                        <p style="color: var(--text-secondary); max-width: 320px; margin: 0 auto; line-height: 1.6;">
                            Thank you, your message has been sent successfully. Upender will get in touch with you shortly.
                        </p>
                    </div>
                `;
            } else {
                console.log(response);
                alert(res.message || "Something went wrong! Please try sending via email link.");
                resetBtn();
            }
        })
        .catch(error => {
            console.log(error);
            alert("Connection error! Please try sending via email link.");
            resetBtn();
        });

        function resetBtn() {
            submitBtn.disabled = false;
            if (submitBtnText) submitBtnText.textContent = 'Send Message';
        }
    });
}
