// ==========================================
// GLOBAL VARIABLES
// ==========================================
let modulesData = [];
let apkData = [];

// ==========================================
// PARTICLE CANVAS BACKGROUND
// ==========================================
function initParticles() {
    const canvas = document.getElementById('particleCanvas');
    const ctx = canvas.getContext('2d');
    
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    
    const particles = [];
    const particleCount = 100;
    
    class Particle {
        constructor() {
            this.x = Math.random() * canvas.width;
            this.y = Math.random() * canvas.height;
            this.vx = (Math.random() - 0.5) * 0.5;
            this.vy = (Math.random() - 0.5) * 0.5;
            this.radius = Math.random() * 2;
        }
        
        update() {
            this.x += this.vx;
            this.y += this.vy;
            
            if (this.x < 0 || this.x > canvas.width) this.vx *= -1;
            if (this.y < 0 || this.y > canvas.height) this.vy *= -1;
        }
        
        draw() {
            ctx.beginPath();
            ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
            ctx.fillStyle = 'rgba(0, 245, 255, 0.5)';
            ctx.fill();
        }
    }
    
    // Create particles
    for (let i = 0; i < particleCount; i++) {
        particles.push(new Particle());
    }
    
    // Animation loop
    function animate() {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        
        particles.forEach(particle => {
            particle.update();
            particle.draw();
        });
        
        // Draw connections
        particles.forEach((p1, i) => {
            particles.slice(i + 1).forEach(p2 => {
                const dx = p1.x - p2.x;
                const dy = p1.y - p2.y;
                const distance = Math.sqrt(dx * dx + dy * dy);
                
                if (distance < 150) {
                    ctx.beginPath();
                    ctx.strokeStyle = `rgba(0, 245, 255, ${1 - distance / 150})`;
                    ctx.lineWidth = 0.5;
                    ctx.moveTo(p1.x, p1.y);
                    ctx.lineTo(p2.x, p2.y);
                    ctx.stroke();
                }
            });
        });
        
        requestAnimationFrame(animate);
    }
    
    animate();
    
    // Resize handler
    window.addEventListener('resize', () => {
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
    });
}

// ==========================================
// WELCOME POPUP
// ==========================================
function showWelcomePopup() {
    const popup = document.getElementById('welcomePopup');
    setTimeout(() => {
        popup.classList.add('active');
    }, 500);
}

function closeWelcomePopup() {
    const popup = document.getElementById('welcomePopup');
    popup.classList.remove('active');
}

// ==========================================
// NAVBAR FUNCTIONALITY
// ==========================================
function initNavbar() {
    const navbar = document.getElementById('navbar');
    const navToggle = document.getElementById('navToggle');
    const navMenu = document.getElementById('navMenu');
    const navLinks = document.querySelectorAll('.nav-link');
    
    // Scroll effect
    window.addEventListener('scroll', () => {
        if (window.scrollY > 100) {
            navbar.classList.add('scrolled');
        } else {
            navbar.classList.remove('scrolled');
        }
    });
    
    // Mobile menu toggle
    navToggle.addEventListener('click', () => {
        navToggle.classList.toggle('active');
        navMenu.classList.toggle('active');
    });
    
    // Close menu on link click
    navLinks.forEach(link => {
        link.addEventListener('click', () => {
            navToggle.classList.remove('active');
            navMenu.classList.remove('active');
        });
    });
    
    // Smooth scroll
    navLinks.forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            const targetId = link.getAttribute('href');
            const targetSection = document.querySelector(targetId);
            
            if (targetSection) {
                const offsetTop = targetSection.offsetTop - 80;
                window.scrollTo({
                    top: offsetTop,
                    behavior: 'smooth'
                });
            }
        });
    });
}

// ==========================================
// THEME TOGGLE
// ==========================================
function initThemeToggle() {
    const themeToggle = document.getElementById('themeToggle');
    const themeIcon = document.querySelector('.theme-icon');
    
    // Load saved theme
    const savedTheme = localStorage.getItem('theme') || 'dark';
    document.documentElement.setAttribute('data-theme', savedTheme);
    updateThemeIcon(savedTheme, themeIcon);
    
    themeToggle.addEventListener('click', () => {
        const currentTheme = document.documentElement.getAttribute('data-theme');
        const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
        
        document.documentElement.setAttribute('data-theme', newTheme);
        localStorage.setItem('theme', newTheme);
        updateThemeIcon(newTheme, themeIcon);
    });
}

function updateThemeIcon(theme, iconElement) {
    iconElement.textContent = theme === 'dark' ? '🌙' : '☀️';
}

// ==========================================
// TOAST NOTIFICATION
// ==========================================
function showToast(message, duration = 3000) {
    const toast = document.getElementById('toast');
    toast.textContent = message;
    toast.classList.add('show');
    
    setTimeout(() => {
        toast.classList.remove('show');
    }, duration);
}

// ==========================================
// LOADING OVERLAY
// ==========================================
function showLoading() {
    const loading = document.getElementById('loadingOverlay');
    loading.classList.add('active');
}

function hideLoading() {
    const loading = document.getElementById('loadingOverlay');
    loading.classList.remove('active');
}

// ==========================================
// LOAD MODULES DATA
// ==========================================
async function loadModules() {
    try {
        const response = await fetch('modules.json');
        modulesData = await response.json();
        renderModules(modulesData);
    } catch (error) {
        console.error('Error loading modules:', error);
        showToast('❌ Không thể tải modules');
    }
}

function renderModules(modules) {
    const grid = document.getElementById('modulesGrid');
    
    if (modules.length === 0) {
        grid.innerHTML = '<p style="text-align: center; color: var(--text-secondary); grid-column: 1/-1;">Không tìm thấy module nào</p>';
        return;
    }
    
    grid.innerHTML = modules.map(module => `
        <div class="module-card" data-aos="fade-up">
            <span class="module-icon">${module.icon}</span>
            <h3 class="module-name">${module.name}</h3>
            <p class="module-description">${module.description}</p>
            <div class="module-actions">
                <button class="module-btn btn-copy" onclick="copyModule('${module.id}')">
                    <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                        <rect x="5" y="5" width="9" height="9" rx="1" stroke="currentColor" stroke-width="1.5"/>
                        <path d="M3 11V3C3 2.44772 3.44772 2 4 2H11" stroke="currentColor" stroke-width="1.5"/>
                    </svg>
                    Copy Code
                </button>
                <button class="module-btn btn-download" onclick="downloadModule('${module.id}')">
                    <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                        <path d="M8 2V10M8 10L5 7M8 10L11 7M2 14H14" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>
                    </svg>
                    Download
                </button>
            </div>
        </div>
    `).join('');
}

function copyModule(moduleId) {
    const module = modulesData.find(m => m.id === moduleId);
    if (!module) return;
    
    navigator.clipboard.writeText(module.code).then(() => {
        showToast('✅ Đã copy code thành công!');
    }).catch(() => {
        showToast('❌ Không thể copy code');
    });
}

function downloadModule(moduleId) {
    const module = modulesData.find(m => m.id === moduleId);
    if (!module) return;
    
    const blob = new Blob([module.code], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${module.name.toLowerCase().replace(/\s+/g, '-')}.js`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    
    showToast('✅ Đã tải file thành công!');
}

// ==========================================
// SEARCH MODULES
// ==========================================
function initSearch() {
    const searchInput = document.getElementById('moduleSearch');
    
    searchInput.addEventListener('input', (e) => {
        const query = e.target.value.toLowerCase();
        const filtered = modulesData.filter(module => 
            module.name.toLowerCase().includes(query) || 
            module.description.toLowerCase().includes(query)
        );
        renderModules(filtered);
    });
}

// ==========================================
// LOAD APK DATA
// ==========================================
async function loadAPKs() {
    try {
        const response = await fetch('apk.json');
        apkData = await response.json();
        renderAPKs(apkData);
    } catch (error) {
        console.error('Error loading APKs:', error);
        showToast('❌ Không thể tải danh sách APK');
    }
}

function renderAPKs(apks) {
    const grid = document.getElementById('apkGrid');
    
    grid.innerHTML = apks.map(apk => `
        <div class="apk-card" data-aos="fade-up">
            <div class="apk-header">
                <div class="apk-icon">${apk.icon}</div>
                <div class="apk-info">
                    <h3 class="apk-name">${apk.name}</h3>
                    <div class="apk-meta">
                        <span>v${apk.version}</span>
                        <span>•</span>
                        <span>${apk.size}</span>
                    </div>
                </div>
            </div>
            <p class="apk-description">${apk.description}</p>
            <button class="apk-download-btn" onclick="downloadAPK('${apk.id}')">
                <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
                    <path d="M10 3V13M10 13L6 9M10 13L14 9M3 17H17" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
                </svg>
                Tải xuống APK
            </button>
        </div>
    `).join('');
}

function downloadAPK(apkId) {
    const apk = apkData.find(a => a.id === apkId);
    if (!apk) return;
    
    // Show confirmation popup
    const confirmed = confirm(`Bạn có muốn tải "${apk.name}" (${apk.size})?`);
    if (!confirmed) return;
    
    // Show loading
    showLoading();
    
    // Simulate download delay
    setTimeout(() => {
        window.open(apk.downloadUrl, '_blank');
        hideLoading();
        showToast('✅ Đang tải APK...');
    }, 1000);
}

// ==========================================
// FAQ ACCORDION
// ==========================================
function initFAQ() {
    const faqItems = document.querySelectorAll('.faq-item');
    
    faqItems.forEach(item => {
        const question = item.querySelector('.faq-question');
        
        question.addEventListener('click', () => {
            // Close other items
            faqItems.forEach(otherItem => {
                if (otherItem !== item) {
                    otherItem.classList.remove('active');
                }
            });
            
            // Toggle current item
            item.classList.toggle('active');
        });
    });
}

// ==========================================
// SCROLL TO TOP
// ==========================================
function initScrollTop() {
    const scrollBtn = document.getElementById('scrollTopBtn');
    
    window.addEventListener('scroll', () => {
        if (window.scrollY > 500) {
            scrollBtn.classList.add('show');
        } else {
            scrollBtn.classList.remove('show');
        }
    });
    
    scrollBtn.addEventListener('click', () => {
        window.scrollTo({
            top: 0,
            behavior: 'smooth'
        });
    });
}

// ==========================================
// LAZY LOAD IMAGES
// ==========================================
function initLazyLoad() {
    const images = document.querySelectorAll('img[data-src]');
    
    const imageObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const img = entry.target;
                img.src = img.dataset.src;
                img.removeAttribute('data-src');
                observer.unobserve(img);
            }
        });
    });
    
    images.forEach(img => imageObserver.observe(img));
}

// ==========================================
// SMOOTH REVEAL ANIMATIONS
// ==========================================
function initScrollAnimations() {
    const elements = document.querySelectorAll('[data-aos]');
    
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('aos-animate');
            }
        });
    }, {
        threshold: 0.1,
        rootMargin: '0px 0px -100px 0px'
    });
    
    elements.forEach(el => observer.observe(el));
}

// ==========================================
// RIPPLE EFFECT FOR BUTTONS
// ==========================================
function initRippleEffect() {
    const buttons = document.querySelectorAll('.btn, .module-btn, .apk-download-btn');
    
    buttons.forEach(button => {
        button.addEventListener('click', function(e) {
            const ripple = document.createElement('span');
            const rect = this.getBoundingClientRect();
            const size = Math.max(rect.width, rect.height);
            const x = e.clientX - rect.left - size / 2;
            const y = e.clientY - rect.top - size / 2;
            
            ripple.style.cssText = `
                position: absolute;
                width: ${size}px;
                height: ${size}px;
                left: ${x}px;
                top: ${y}px;
                border-radius: 50%;
                background: rgba(255, 255, 255, 0.5);
                transform: scale(0);
                animation: ripple 0.6s ease-out;
                pointer-events: none;
            `;
            
            this.appendChild(ripple);
            
            setTimeout(() => ripple.remove(), 600);
        });
    });
    
    // Add ripple animation to CSS
    if (!document.getElementById('ripple-style')) {
        const style = document.createElement('style');
        style.id = 'ripple-style';
        style.textContent = `
            @keyframes ripple {
                to {
                    transform: scale(4);
                    opacity: 0;
                }
            }
        `;
        document.head.appendChild(style);
    }
}

// ==========================================
// INITIALIZE AOS LIBRARY
// ==========================================
function initAOS() {
    if (typeof AOS !== 'undefined') {
        AOS.init({
            duration: 800,
            easing: 'ease-out-cubic',
            once: true,
            offset: 100
        });
    }
}

// ==========================================
// PERFORMANCE OPTIMIZATION
// ==========================================
// Debounce function for performance
function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}

// Throttle function for scroll events
function throttle(func, limit) {
    let inThrottle;
    return function() {
        const args = arguments;
        const context = this;
        if (!inThrottle) {
            func.apply(context, args);
            inThrottle = true;
            setTimeout(() => inThrottle = false, limit);
        }
    };
}

// ==========================================
// ANALYTICS (Optional)
// ==========================================
function trackEvent(eventName, eventData) {
    // Add your analytics tracking here
    console.log('Event:', eventName, eventData);
}

// ==========================================
// ERROR HANDLING
// ==========================================
window.addEventListener('error', (e) => {
    console.error('Global error:', e.error);
    // You can add error reporting service here
});

window.addEventListener('unhandledrejection', (e) => {
    console.error('Unhandled promise rejection:', e.reason);
});

// ==========================================
// MAIN INITIALIZATION
// ==========================================
document.addEventListener('DOMContentLoaded', () => {
    // Initialize all components
    initParticles();
    initNavbar();
    initThemeToggle();
    initScrollTop();
    initLazyLoad();
    initScrollAnimations();
    initRippleEffect();
    initAOS();
    initFAQ();
    initSearch();
    
    // Load data
    loadModules();
    loadAPKs();
    
    // Show welcome popup
    showWelcomePopup();
    
    // Track page view
    trackEvent('page_view', { page: 'home' });
});

// ==========================================
// SERVICE WORKER (Optional - for PWA)
// ==========================================
if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
        // Uncomment to enable service worker
        // navigator.serviceWorker.register('/sw.js')
        //     .then(reg => console.log('Service Worker registered'))
        //     .catch(err => console.log('Service Worker registration failed'));
    });
}

// ==========================================
// EXPORT FUNCTIONS (if using modules)
// ==========================================
if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
        showToast,
        showLoading,
        hideLoading,
        copyModule,
        downloadModule,
        downloadAPK
    };
}
