/* ===========================
   PORTFOLIO JAVASCRIPT
   Interactive Features & Animations
   =========================== */

// ===== Typing Text Effect =====
const typingText = document.getElementById('typingText');
const textArray = [
    'Aspiring Software Engineer'
];
let textIndex = 0;
let charIndex = 0;
let isDeleting = false;

function typeEffect() {
    const currentText = textArray[0]; // Only one text now
    
    if (!isDeleting) {
        typingText.textContent += currentText[charIndex];
        charIndex++;
        
        if (charIndex === currentText.length) {
            isDeleting = false;
            // Don't delete, just keep the text
            return;
        }
    }
    
    setTimeout(typeEffect, isDeleting ? 100 : 150);
}

// Start typing effect when page loads
window.addEventListener('load', typeEffect);

// ===== Particle Background =====
function createParticles() {
    const particlesContainer = document.getElementById('particles');
    const particleCount = 50;
    
    for (let i = 0; i < particleCount; i++) {
        const particle = document.createElement('div');
        particle.classList.add('particle');
        
        // Random position
        particle.style.left = Math.random() * 100 + '%';
        particle.style.top = Math.random() * 100 + '%';
        
        // Random animation duration
        particle.style.animationDuration = (Math.random() * 15 + 10) + 's';
        particle.style.animationDelay = Math.random() * 5 + 's';
        
        particlesContainer.appendChild(particle);
    }
}

// Create particles on page load
createParticles();

// ===== Navbar Scroll Effect =====
const navbar = document.getElementById('navbar');
let lastScrollTop = 0;

window.addEventListener('scroll', () => {
    let scrollTop = window.pageYOffset || document.documentElement.scrollTop;
    
    if (scrollTop > 100) {
        navbar.classList.add('scrolled');
    } else {
        navbar.classList.remove('scrolled');
    }
    
    lastScrollTop = scrollTop;
});

// ===== Mobile Menu Toggle =====
const hamburger = document.getElementById('hamburger');
const navMenu = document.getElementById('navMenu');

hamburger.addEventListener('click', () => {
    navMenu.classList.toggle('active');
});

// Close menu when a link is clicked
const navLinks = document.querySelectorAll('.nav-link');
navLinks.forEach(link => {
    link.addEventListener('click', () => {
        navMenu.classList.remove('active');
    });
});

// ===== Smooth Scrolling =====
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        e.preventDefault();
        const target = document.querySelector(this.getAttribute('href'));
        if (target) {
            target.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
    });
});

// ===== Scroll Reveal Animation =====
const revealElements = document.querySelectorAll('.about, .education, .projects, .internship, .certifications, .contact, .skill-category, .project-card, .cert-card, .internship-card');

const revealOnScroll = () => {
    revealElements.forEach(element => {
        const elementTop = element.getBoundingClientRect().top;
        const elementBottom = element.getBoundingClientRect().bottom;
        
        // Check if element is in viewport
        if (elementTop < window.innerHeight && elementBottom > 0) {
            element.classList.add('scroll-reveal', 'active');
        }
    });
};

// Trigger reveal on page load and scroll
window.addEventListener('load', revealOnScroll);
window.addEventListener('scroll', revealOnScroll);

// ===== Scroll to Top Button =====
const scrollTopBtn = document.getElementById('scrollTop');

window.addEventListener('scroll', () => {
    if (window.pageYOffset > 300) {
        scrollTopBtn.classList.add('active');
    } else {
        scrollTopBtn.classList.remove('active');
    }
});

scrollTopBtn.addEventListener('click', () => {
    window.scrollTo({
        top: 0,
        behavior: 'smooth'
    });
});

// ===== Project Filtering =====
const filterButtons = document.querySelectorAll('.filter-btn');

filterButtons.forEach(button => {
    button.addEventListener('click', () => {
        // Remove active class from all buttons
        filterButtons.forEach(btn => btn.classList.remove('active'));
        // Add active class to clicked button
        button.classList.add('active');
        
        const filterValue = button.getAttribute('data-filter');

        // Query fresh each time so projects added later (via Edit Mode) are included
        const projectCards = document.querySelectorAll('.project-card');

        // Filter projects
        projectCards.forEach(card => {
            if (filterValue === 'all' || (card.getAttribute('data-tags') || '').includes(filterValue)) {
                card.classList.remove('hidden');
                // Trigger animation
                card.style.animation = 'none';
                setTimeout(() => {
                    card.style.animation = '';
                }, 10);
            } else {
                card.classList.add('hidden');
            }
        });
    });
});

// ===== Contact Form Handling =====
// Sends real emails using Web3Forms (a free service made for static sites
// with no backend). Get your own free access key at https://web3forms.com
// — enter your email, click "Create Access Key", copy the key it gives you,
// and paste it below. No account/password needed.
const WEB3FORMS_ACCESS_KEY = 'PASTE_YOUR_ACCESS_KEY_HERE';

const contactForm = document.getElementById('contactForm');

if (contactForm) {
    contactForm.addEventListener('submit', async (e) => {
        e.preventDefault();

        // Get form data
        const name = document.getElementById('name').value;
        const email = document.getElementById('email').value;
        const subject = document.getElementById('subject').value;
        const message = document.getElementById('message').value;

        // Validate form
        if (!name || !email || !subject || !message) {
            alert('Please fill all fields');
            return;
        }

        // Email validation
        const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailPattern.test(email)) {
            alert('Please enter a valid email');
            return;
        }

        if (WEB3FORMS_ACCESS_KEY === 'PASTE_YOUR_ACCESS_KEY_HERE') {
            alert('The contact form needs a free Web3Forms access key before it can send emails. See the comment at the top of script.js for the 1-minute setup.');
            return;
        }

        const submitBtn = contactForm.querySelector('button[type="submit"]');
        const originalText = submitBtn.textContent;
        submitBtn.disabled = true;
        submitBtn.textContent = 'Sending...';

        try {
            const response = await fetch('https://api.web3forms.com/submit', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    Accept: 'application/json'
                },
                body: JSON.stringify({
                    access_key: WEB3FORMS_ACCESS_KEY,
                    name: name,
                    email: email,
                    subject: 'Portfolio Contact: ' + subject,
                    message: message,
                    botcheck: document.getElementById('botcheck')?.checked || false
                })
            });

            const result = await response.json();

            if (result.success) {
                submitBtn.textContent = 'Message Sent! ✓';
                submitBtn.style.background = 'linear-gradient(135deg, #00BCD4, #4CAF50)';
                contactForm.reset();
            } else {
                throw new Error(result.message || 'Something went wrong');
            }
        } catch (err) {
            console.error('Contact form error:', err);
            submitBtn.textContent = 'Failed — Try Again';
            submitBtn.style.background = 'linear-gradient(135deg, #FF006E, #FF4444)';
        } finally {
            submitBtn.disabled = false;
            setTimeout(() => {
                submitBtn.textContent = originalText;
                submitBtn.style.background = '';
            }, 3000);
        }
    });
}

// ===== Skill Bar Animation on Scroll =====
const skillBars = document.querySelectorAll('.skill-progress');

const animateSkillBars = () => {
    skillBars.forEach(bar => {
        const barTop = bar.getBoundingClientRect().top;
        
        if (barTop < window.innerHeight && !bar.classList.contains('animated')) {
            const width = bar.style.width;
            bar.style.width = '0';
            bar.classList.add('animated');
            
            setTimeout(() => {
                bar.style.width = width;
            }, 100);
        }
    });
};

window.addEventListener('scroll', animateSkillBars);
window.addEventListener('load', animateSkillBars);

// ===== Active Navigation Link Highlight =====
const sections = document.querySelectorAll('section');

window.addEventListener('scroll', () => {
    let current = '';
    
    sections.forEach(section => {
        const sectionTop = section.offsetTop;
        const sectionHeight = section.clientHeight;
        
        if (pageYOffset >= sectionTop - sectionHeight / 3) {
            current = section.getAttribute('id');
        }
    });
    
    navLinks.forEach(link => {
        link.classList.remove('active');
        if (link.getAttribute('href').substring(1) === current) {
            link.classList.add('active');
        }
    });
});

// ===== Animate Elements on Hover =====
const hoverElements = document.querySelectorAll('.skill-category, .cert-card, .internship-card, .education-card');

hoverElements.forEach(element => {
    element.addEventListener('mouseenter', function() {
        this.style.transition = 'all 0.3s ease';
    });
});

// ===== Tech Icon Hover Effect =====
const techIcons = document.querySelectorAll('.tech-icon');

techIcons.forEach(icon => {
    icon.addEventListener('mouseenter', function() {
        this.style.transition = 'all 0.3s ease';
    });
});

// ===== Project Card 3D Effect (Optional Enhancement) =====
const projectCards3D = document.querySelectorAll('.project-card');

projectCards3D.forEach(card => {
    card.addEventListener('mousemove', (e) => {
        const rect = card.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        
        const rotateX = (y / rect.height - 0.5) * 5;
        const rotateY = (x / rect.width - 0.5) * 5;
        
        card.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale(1.02)`;
    });
    
    card.addEventListener('mouseleave', () => {
        card.style.transform = 'perspective(1000px) rotateX(0) rotateY(0) scale(1)';
    });
});

// ===== Counter Animation (Optional - for statistics) =====
function animateCounter(element, target, duration = 2000) {
    const start = parseInt(element.textContent);
    const increment = (target - start) / (duration / 16);
    let current = start;
    
    const timer = setInterval(() => {
        current += increment;
        if (current >= target) {
            element.textContent = target;
            clearInterval(timer);
        } else {
            element.textContent = Math.floor(current);
        }
    }, 16);
}

// ===== Page Load Complete =====
window.addEventListener('load', () => {
    console.log('Portfolio loaded successfully!');
    
    // Hide loader
    const loader = document.getElementById('loader');
    if (loader) {
        loader.style.display = 'none';
    }
});

// ===== Error Handling =====
window.addEventListener('error', (e) => {
    console.error('Error occurred:', e.message);
});

// ===== Keyboard Navigation =====
document.addEventListener('keydown', (e) => {
    // Press 'H' to go home
    if (e.key === 'h' || e.key === 'H') {
        document.getElementById('home').scrollIntoView({ behavior: 'smooth' });
    }
    
    // Press 'C' to go to contact
    if (e.key === 'c' || e.key === 'C') {
        document.getElementById('contact').scrollIntoView({ behavior: 'smooth' });
    }
});

// ===== Add animation class to nav links =====
navLinks.forEach(link => {
    link.addEventListener('click', function() {
        const href = this.getAttribute('href');
        const section = document.querySelector(href);
        
        if (section) {
            // Add a subtle highlight effect
            section.style.backgroundColor = 'rgba(212, 165, 116, 0.05)';
            setTimeout(() => {
                section.style.backgroundColor = '';
            }, 500);
        }
    });
});

// ===== Browser Compatibility Check =====
function checkBrowserCompatibility() {
    const requiredFeatures = [
        'querySelector',
        'addEventListener',
        'classList',
        'requestAnimationFrame'
    ];
    
    let allSupported = true;
    
    requiredFeatures.forEach(feature => {
        if (typeof window[feature] === 'undefined' && typeof document[feature] === 'undefined') {
            console.warn(`Feature ${feature} not supported in this browser`);
            allSupported = false;
        }
    });
    
    if (!allSupported) {
        console.warn('Some features may not work in older browsers');
    }
}

checkBrowserCompatibility();

// ===== Page Visibility API =====
document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
        console.log('Page is hidden');
        // Pause animations if needed
    } else {
        console.log('Page is visible');
        // Resume animations if needed
    }
});

// ===== Utility Functions =====

// Debounce function for performance
function debounce(func, delay) {
    let timeoutId;
    return function(...args) {
        clearTimeout(timeoutId);
        timeoutId = setTimeout(() => func(...args), delay);
    };
}

// Throttle function for performance
function throttle(func, limit) {
    let inThrottle;
    return function(...args) {
        if (!inThrottle) {
            func(...args);
            inThrottle = true;
            setTimeout(() => inThrottle = false, limit);
        }
    };
}

// Apply debounce to scroll event for better performance
window.addEventListener('scroll', debounce(revealOnScroll, 100));

// ===== Social Media Links =====
const socialLinks = document.querySelectorAll('.social-link');

socialLinks.forEach(link => {
    link.addEventListener('click', function(e) {
        // Add ripple effect on click
        const ripple = document.createElement('span');
        const rect = this.getBoundingClientRect();
        const radius = Math.max(rect.width, rect.height) / 2;
        
        ripple.style.cssText = `
            position: absolute;
            width: ${radius * 2}px;
            height: ${radius * 2}px;
            border-radius: 50%;
            background: rgba(255, 255, 255, 0.6);
            pointer-events: none;
            animation: ripple 0.6s ease-out;
        `;
        
        this.appendChild(ripple);
        
        setTimeout(() => ripple.remove(), 600);
    });
});

// ===== Notification System =====
function showNotification(message, type = 'info', duration = 3000) {
    const notification = document.createElement('div');
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        padding: 1rem 1.5rem;
        background: ${type === 'success' ? '#4CAF50' : '#2196F3'};
        color: white;
        border-radius: 8px;
        box-shadow: 0 4px 12px rgba(0,0,0,0.15);
        font-weight: 500;
        z-index: 10000;
        animation: slideInUp 0.3s ease-out;
    `;
    notification.textContent = message;
    document.body.appendChild(notification);
    
    setTimeout(() => {
        notification.style.animation = 'slideInUp 0.3s ease-out reverse';
        setTimeout(() => notification.remove(), 300);
    }, duration);
}

// ===== Dark Mode Toggle (Optional Feature) =====
function initializeDarkMode() {
    // Check system preference
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    
    if (prefersDark) {
        document.body.classList.add('dark-mode');
    }
    
    // Listen for system preference changes
    window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', (e) => {
        if (e.matches) {
            document.body.classList.add('dark-mode');
        } else {
            document.body.classList.remove('dark-mode');
        }
    });
}

initializeDarkMode();

// ===== Analytics Tracking (Optional) =====
function trackEvent(eventName, eventData = {}) {
    console.log(`Event tracked: ${eventName}`, eventData);
    // You can integrate Google Analytics or similar here
}

// Track section views
sections.forEach(section => {
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                trackEvent('section_viewed', { section: entry.target.id });
            }
        });
    });
    observer.observe(section);
});

// ===== Export Functions (if needed for external use) =====
window.portfolioUtils = {
    showNotification,
    debounce,
    throttle,
    trackEvent
};