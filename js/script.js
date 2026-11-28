/* ============================================================
   FADIPE AYOMIDE PORTFOLIO - JAVASCRIPT
   Navigation, filtering, UI helpers, and form support
   ============================================================ */

// ==================== MOBILE MENU TOGGLE ====================
document.addEventListener('DOMContentLoaded', function() {
    const hamburger = document.querySelector('.hamburger');
    const navLinks = document.querySelector('.nav-links');
    const navItems = document.querySelectorAll('.nav-links a');

    if (hamburger && navLinks) {
        hamburger.addEventListener('click', function() {
            hamburger.classList.toggle('active');
            navLinks.classList.toggle('active');
        });

        navItems.forEach(item => {
            item.addEventListener('click', function() {
                hamburger.classList.remove('active');
                navLinks.classList.remove('active');
            });
        });

        document.addEventListener('click', function(event) {
            const isClickInsideNav = navLinks.contains(event.target);
            const isClickInsideHamburger = hamburger.contains(event.target);

            if (!isClickInsideNav && !isClickInsideHamburger && navLinks.classList.contains('active')) {
                hamburger.classList.remove('active');
                navLinks.classList.remove('active');
            }
        });
    }
});

// ==================== ACTIVE NAV LINK ====================
document.addEventListener('DOMContentLoaded', function() {
    const navLinks = document.querySelectorAll('.nav-links a');
    const currentPage = window.location.pathname.split('/').pop() || 'index.html';

    navLinks.forEach(link => {
        const href = link.getAttribute('href');
        if (href === currentPage) {
            link.classList.add('active');
        } else {
            link.classList.remove('active');
        }
    });
});

// ==================== SMOOTH SCROLL ====================
document.addEventListener('DOMContentLoaded', function() {
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function(e) {
            const targetSelector = this.getAttribute('href');
            if (!targetSelector || targetSelector === '#') return;

            const target = document.querySelector(targetSelector);
            if (target) {
                e.preventDefault();
                target.scrollIntoView({
                    behavior: 'smooth',
                    block: 'start'
                });
            }
        });
    });
});

// ==================== SCROLL ANIMATIONS ====================
document.addEventListener('DOMContentLoaded', function() {
    const animateElements = document.querySelectorAll(
        '.project-card, .service-card, .skill-item, .stat-card'
    );

    if ('IntersectionObserver' in window && animateElements.length > 0) {
        const observer = new IntersectionObserver(function(entries, obs) {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('fade-in');
                    obs.unobserve(entry.target);
                }
            });
        }, {
            threshold: 0.1,
            rootMargin: '0px 0px -50px 0px'
        });

        animateElements.forEach(element => observer.observe(element));
    } else {
        animateElements.forEach(element => element.classList.add('fade-in'));
    }
});

// ==================== PORTFOLIO FILTER ====================
document.addEventListener('DOMContentLoaded', function() {
    const filterButtons = document.querySelectorAll('.filter-btn');
    const portfolioItems = document.querySelectorAll('.portfolio-item');

    if (filterButtons.length > 0 && portfolioItems.length > 0) {
        filterButtons.forEach(button => {
            button.addEventListener('click', function() {
                const filterValue = this.getAttribute('data-filter');

                filterButtons.forEach(btn => btn.classList.remove('active'));
                this.classList.add('active');

                portfolioItems.forEach(item => {
                    const category = item.getAttribute('data-category');
                    const shouldShow = filterValue === 'all' || category === filterValue;

                    if (shouldShow) {
                        item.style.display = 'block';
                        setTimeout(() => item.classList.add('fade-in'), 10);
                    } else {
                        item.style.display = 'none';
                        item.classList.remove('fade-in');
                    }
                });
            });
        });
    }
});

// ==================== CONTACT FORM SUBMISSION GUARD ====================
const submissionLimiter = {
    lastSubmissionTime: 0,
    minInterval: 3000,

    canSubmit: function() {
        const now = Date.now();
        if (now - this.lastSubmissionTime > this.minInterval) {
            this.lastSubmissionTime = now;
            return true;
        }
        return false;
    }
};

document.addEventListener('DOMContentLoaded', function() {
    const contactForm = document.querySelector('.contact-form');
    if (contactForm) {
        contactForm.addEventListener('submit', function(e) {
            if (!submissionLimiter.canSubmit()) {
                e.preventDefault();
                showNotification('Please wait a moment before submitting again.', 'error');
            }
        });
    }
});

// ==================== COUNTER ANIMATION ====================
document.addEventListener('DOMContentLoaded', function() {
    const statCards = document.querySelectorAll('.stat-card h3');

    statCards.forEach(card => {
        const originalText = card.textContent.trim();
        const match = originalText.match(/\d+/);
        if (!match) return;

        const finalValue = parseInt(match[0], 10);
        if (isNaN(finalValue) || finalValue === 0) return;

        const suffix = originalText.replace(/\d+/, '');
        let currentValue = 0;
        const increment = Math.max(1, Math.ceil(finalValue / 40));

        const counter = setInterval(() => {
            currentValue += increment;
            if (currentValue >= finalValue) {
                card.textContent = originalText;
                clearInterval(counter);
            } else {
                card.textContent = currentValue + suffix;
            }
        }, 30);
    });
});

// ==================== COPY TO CLIPBOARD ====================
function copyToClipboard(text) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text)
            .then(() => showNotification('Copied to clipboard!'))
            .catch(() => fallbackCopyToClipboard(text));
    } else {
        fallbackCopyToClipboard(text);
    }
}

function fallbackCopyToClipboard(text) {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    document.body.appendChild(textarea);
    textarea.select();
    document.execCommand('copy');
    document.body.removeChild(textarea);
    showNotification('Copied to clipboard!');
}

// ==================== NOTIFICATION SYSTEM ====================
function showNotification(message, type = 'success') {
    const notification = document.createElement('div');
    notification.className = `notification notification-${type}`;
    notification.textContent = message;
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background-color: ${type === 'success' ? '#28a745' : '#dc3545'};
        color: white;
        padding: 15px 20px;
        border-radius: 8px;
        box-shadow: 0 2px 10px rgba(0,0,0,0.2);
        z-index: 10000;
    `;

    document.body.appendChild(notification);

    setTimeout(() => {
        notification.remove();
    }, 3000);
}

// ==================== KEYBOARD SHORTCUTS ====================
document.addEventListener('keydown', function(e) {
    if (e.altKey && e.key.toLowerCase() === 'c') {
        const contactSection = document.querySelector('.contact-section');
        if (contactSection) {
            contactSection.scrollIntoView({ behavior: 'smooth' });
        }
    }

    if (e.altKey && e.key.toLowerCase() === 'h') {
        window.location.href = 'index.html';
    }
});

// ==================== SCROLL TO TOP BUTTON ====================
document.addEventListener('DOMContentLoaded', function() {
    const scrollTopBtn = document.createElement('button');
    scrollTopBtn.id = 'scrollTopBtn';
    scrollTopBtn.setAttribute('aria-label', 'Scroll to top');
    scrollTopBtn.innerHTML = '<i class="fas fa-arrow-up"></i>';
    scrollTopBtn.style.cssText = `
        position: fixed;
        bottom: 30px;
        right: 30px;
        background-color: #007bff;
        color: white;
        border: none;
        border-radius: 50%;
        width: 50px;
        height: 50px;
        font-size: 20px;
        cursor: pointer;
        display: none;
        z-index: 999;
        transition: all 0.3s ease;
        box-shadow: 0 2px 10px rgba(0,0,0,0.2);
    `;

    document.body.appendChild(scrollTopBtn);

    window.addEventListener('scroll', function() {
        scrollTopBtn.style.display = window.scrollY > 300 ? 'block' : 'none';
    });

    scrollTopBtn.addEventListener('click', function() {
        window.scrollTo({
            top: 0,
            behavior: 'smooth'
        });
    });

    scrollTopBtn.addEventListener('mouseover', function() {
        this.style.backgroundColor = '#0056b3';
        this.style.transform = 'scale(1.1)';
    });

    scrollTopBtn.addEventListener('mouseout', function() {
        this.style.backgroundColor = '#007bff';
        this.style.transform = 'scale(1)';
    });
});

// ==================== PAGE LOAD & ARIA LABELS ====================
window.addEventListener('load', function() {
    document.body.classList.add('loaded');
});

document.addEventListener('DOMContentLoaded', function() {
    const socialLinks = document.querySelectorAll('.social-links a');
    socialLinks.forEach(link => {
        const title = link.getAttribute('title');
        if (title) {
            link.setAttribute('aria-label', title);
        }
    });
});

// ==================== SMOOTH PAGE TRANSITIONS ====================
document.addEventListener('DOMContentLoaded', function() {
    const navLinks = document.querySelectorAll('a:not([target="_blank"])');

    navLinks.forEach(link => {
        link.addEventListener('click', function(e) {
            const href = this.getAttribute('href');
            if (!href || href.startsWith('#')) return;

            if (!href.startsWith('http') && !href.startsWith('mailto') && !href.startsWith('tel')) {
                e.preventDefault();
                document.body.style.opacity = '0.7';
                setTimeout(() => {
                    window.location.href = href;
                }, 150);
            }
        });
    });
});

// ==================== CONSOLE INFO ====================
console.log('%cFadipe Ayomide John - Portfolio', 'font-size: 16px; color: #007bff; font-weight: bold;');
console.log('%cEmail: fadipeayomide17@gmail.com | WhatsApp: +2349033212713', 'font-size: 13px; color: #28a745;');