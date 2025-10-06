// Application Data
const appData = {
  "buses": [
    {"id": "BUS001", "route": "Route 1", "location": {"lat": 28.6139, "lng": 77.2090}, "status": "On Time", "eta": "5 min", "destination": "City Center", "occupancy": "60%"},
    {"id": "BUS002", "route": "Route 2", "location": {"lat": 28.6229, "lng": 77.2194}, "status": "Delayed", "eta": "12 min", "destination": "University", "occupancy": "80%"},
    {"id": "BUS003", "route": "Route 3", "location": {"lat": 28.6059, "lng": 77.2334}, "status": "Arriving Soon", "eta": "2 min", "destination": "Hospital", "occupancy": "45%"}
  ],
  "routes": [
    {"id": "R001", "name": "Route 1", "destination": "City Center", "stops": ["Stop A", "Stop B", "Stop C", "City Center"], "frequency": "Every 15 min", "firstBus": "6:00 AM", "lastBus": "10:00 PM"},
    {"id": "R002", "name": "Route 2", "destination": "University", "stops": ["Stop D", "Stop E", "Stop F", "University"], "frequency": "Every 10 min", "firstBus": "6:30 AM", "lastBus": "11:00 PM"},
    {"id": "R003", "name": "Route 3", "destination": "Hospital", "stops": ["Stop G", "Stop H", "Stop I", "Hospital"], "frequency": "Every 20 min", "firstBus": "7:00 AM", "lastBus": "9:00 PM"}
  ],
  "statistics": {
    "totalBuses": 25,
    "activeRoutes": 8,
    "dailyRiders": 1250,
    "citiesCovered": 3
  },
  "team": [
    {"name": "Alex Johnson", "role": "Lead Developer", "image": "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&h=150&fit=crop&crop=face"},
    {"name": "Sarah Chen", "role": "UI/UX Designer", "image": "https://images.unsplash.com/photo-1494790108755-2616b612b786?w=150&h=150&fit=crop&crop=face"},
    {"name": "Mike Rodriguez", "role": "IoT Specialist", "image": "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150&h=150&fit=crop&crop=face"}
  ]
};

// Global state
let currentSection = 'home';
let autoUpdateEnabled = false;
let autoUpdateInterval = null;
let isLoggedIn = false;

// DOM Elements
const sections = document.querySelectorAll('.section');
const navLinks = document.querySelectorAll('.nav-link');
const navToggle = document.getElementById('nav-toggle');
const navMenu = document.getElementById('nav-menu');
const loadingOverlay = document.getElementById('loading-overlay');
const toastContainer = document.getElementById('toast-container');

// Initialize application
document.addEventListener('DOMContentLoaded', function() {
    initializeNavigation();
    initializeHomepage();
    initializeTracking();
    initializeRoutes();
    initializeDashboard();
    initializeAbout();
    animateCounters();
});

// Navigation System
function initializeNavigation() {
    // Navigation link clicks
    navLinks.forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            const targetSection = link.getAttribute('href').substring(1);
            navigateToSection(targetSection);
        });
    });

    // Mobile navigation toggle
    navToggle.addEventListener('click', () => {
        navMenu.classList.toggle('active');
    });

    // Close mobile menu on link click
    navLinks.forEach(link => {
        link.addEventListener('click', () => {
            navMenu.classList.remove('active');
        });
    });
}

function navigateToSection(sectionId) {
    // Hide all sections
    sections.forEach(section => {
        section.classList.remove('active');
    });

    // Show target section
    const targetSection = document.getElementById(sectionId);
    if (targetSection) {
        targetSection.classList.add('active');
        currentSection = sectionId;
    }

    // Update navigation active state
    navLinks.forEach(link => {
        link.classList.remove('active');
        if (link.getAttribute('href') === `#${sectionId}`) {
            link.classList.add('active');
        }
    });

    // Scroll to top
    window.scrollTo(0, 0);
}

// Homepage Functions
function initializeHomepage() {
    // Add intersection observer for animations
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('animate');
            }
        });
    });

    // Observe value cards
    const valueCards = document.querySelectorAll('.value-card');
    valueCards.forEach(card => observer.observe(card));
}

function animateCounters() {
    const statNumbers = document.querySelectorAll('.stat-number');
    
    statNumbers.forEach(stat => {
        const target = parseInt(stat.getAttribute('data-count'));
        let current = 0;
        const increment = target / 50;
        const timer = setInterval(() => {
            current += increment;
            if (current >= target) {
                current = target;
                clearInterval(timer);
            }
            stat.textContent = Math.floor(current).toLocaleString();
        }, 40);
    });
}

// Tracking Functions
function initializeTracking() {
    const searchInput = document.getElementById('track-search');
    const refreshBtn = document.getElementById('refresh-btn');
    const autoUpdateToggle = document.getElementById('auto-update');
    const routeFilter = document.getElementById('route-filter');

    // Search functionality
    searchInput.addEventListener('input', (e) => {
        const searchTerm = e.target.value.toLowerCase();
        filterBuses(searchTerm);
    });

    // Refresh button
    refreshBtn.addEventListener('click', () => {
        refreshBtn.classList.add('fa-spin');
        setTimeout(() => {
            refreshBtn.classList.remove('fa-spin');
            updateBusData();
            showToast('Bus data updated successfully!');
        }, 1000);
    });

    // Auto-update toggle
    autoUpdateToggle.addEventListener('change', (e) => {
        autoUpdateEnabled = e.target.checked;
        if (autoUpdateEnabled) {
            autoUpdateInterval = setInterval(updateBusData, 30000); // Update every 30 seconds
            showToast('Auto-update enabled');
        } else {
            clearInterval(autoUpdateInterval);
            showToast('Auto-update disabled');
        }
    });

    // Route filter
    routeFilter.addEventListener('change', (e) => {
        const selectedRoute = e.target.value;
        filterBusesByRoute(selectedRoute);
    });

    // Initialize bus list
    renderBusList();

    // Add bus marker click handlers
    const busMarkers = document.querySelectorAll('.bus-marker');
    busMarkers.forEach(marker => {
        marker.addEventListener('click', () => {
            const busId = marker.getAttribute('data-bus');
            highlightBusInList(busId);
        });
    });
}

function renderBusList() {
    const busList = document.getElementById('bus-list');
    busList.innerHTML = '';

    appData.buses.forEach(bus => {
        const busItem = createBusItem(bus);
        busList.appendChild(busItem);
    });
}

function createBusItem(bus) {
    const busItem = document.createElement('div');
    busItem.className = 'bus-item';
    busItem.setAttribute('data-bus-id', bus.id);
    busItem.setAttribute('data-route', bus.route);

    const statusClass = bus.status.toLowerCase().replace(' ', '-');

    busItem.innerHTML = `
        <div class="bus-header">
            <span class="bus-id">${bus.id}</span>
            <span class="bus-eta">${bus.eta}</span>
        </div>
        <div class="bus-route">${bus.route} → ${bus.destination}</div>
        <div class="bus-details">
            <span class="bus-status ${statusClass}">${bus.status}</span>
            <span class="bus-occupancy">Occupancy: ${bus.occupancy}</span>
        </div>
    `;

    // Add click handler for bus item
    busItem.addEventListener('click', () => {
        highlightBusOnMap(bus.id);
    });

    return busItem;
}

function filterBuses(searchTerm) {
    const busItems = document.querySelectorAll('.bus-item');
    busItems.forEach(item => {
        const text = item.textContent.toLowerCase();
        if (text.includes(searchTerm)) {
            item.style.display = 'block';
        } else {
            item.style.display = 'none';
        }
    });
}

function filterBusesByRoute(route) {
    const busItems = document.querySelectorAll('.bus-item');
    busItems.forEach(item => {
        const busRoute = item.getAttribute('data-route');
        if (!route || busRoute === route) {
            item.style.display = 'block';
        } else {
            item.style.display = 'none';
        }
    });
}

function highlightBusInList(busId) {
    const busItems = document.querySelectorAll('.bus-item');
    busItems.forEach(item => {
        item.classList.remove('highlighted');
        if (item.getAttribute('data-bus-id') === busId) {
            item.classList.add('highlighted');
            item.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
    });
}

function highlightBusOnMap(busId) {
    const markers = document.querySelectorAll('.bus-marker');
    markers.forEach(marker => {
        marker.classList.remove('highlighted');
        if (marker.getAttribute('data-bus') === busId) {
            marker.classList.add('highlighted');
        }
    });
}

function updateBusData() {
    // Simulate real-time updates by randomly changing ETA and status
    appData.buses.forEach(bus => {
        // Randomly adjust ETA
        const currentEta = parseInt(bus.eta);
        const variation = Math.random() * 2 - 1; // -1 to +1 minute
        const newEta = Math.max(1, Math.round(currentEta + variation));
        bus.eta = `${newEta} min`;

        // Occasionally change status
        if (Math.random() < 0.1) { // 10% chance
            const statuses = ['On Time', 'Delayed', 'Arriving Soon'];
            bus.status = statuses[Math.floor(Math.random() * statuses.length)];
        }

        // Update occupancy
        const occupancyValue = Math.max(20, Math.min(100, parseInt(bus.occupancy) + Math.round(Math.random() * 10 - 5)));
        bus.occupancy = `${occupancyValue}%`;
    });

    // Re-render bus list
    renderBusList();
}

// Routes Functions
function initializeRoutes() {
    renderRoutesGrid();
}

function renderRoutesGrid() {
    const routesGrid = document.getElementById('routes-grid');
    routesGrid.innerHTML = '';

    appData.routes.forEach(route => {
        const routeCard = createRouteCard(route);
        routesGrid.appendChild(routeCard);
    });
}

function createRouteCard(route) {
    const routeCard = document.createElement('div');
    routeCard.className = 'route-card';

    const stopsHtml = route.stops.map(stop => 
        `<span class="stop-tag">${stop}</span>`
    ).join('');

    routeCard.innerHTML = `
        <div class="route-header">
            <div>
                <div class="route-number">${route.name}</div>
                <div class="route-frequency">${route.frequency}</div>
            </div>
        </div>
        <div class="route-body">
            <h4 class="route-destination">${route.destination}</h4>
            <div class="route-stops">
                <h5>Stops</h5>
                <div class="stops-list">${stopsHtml}</div>
            </div>
            <div class="route-times">
                <span>First Bus: ${route.firstBus}</span>
                <span>Last Bus: ${route.lastBus}</span>
            </div>
            <div class="route-actions">
                <button class="btn btn--primary btn--sm" onclick="subscribeToRoute('${route.id}')">
                    <i class="fas fa-bell"></i>
                    Subscribe to Alerts
                </button>
                <button class="btn btn--outline btn--sm" onclick="viewRouteDetails('${route.id}')">
                    <i class="fas fa-map"></i>
                    View Map
                </button>
            </div>
        </div>
    `;

    return routeCard;
}

function subscribeToRoute(routeId) {
    showToast(`Subscribed to alerts for ${routeId}!`);
}

function viewRouteDetails(routeId) {
    const route = appData.routes.find(r => r.id === routeId);
    showToast(`Viewing route details for ${route.name}`);
}

// Dashboard Functions
function initializeDashboard() {
    const loginForm = document.getElementById('login-form');
    const logoutBtn = document.getElementById('logout-btn');

    loginForm.addEventListener('submit', handleLogin);
    logoutBtn.addEventListener('click', handleLogout);
}

function handleLogin(e) {
    e.preventDefault();
    
    const username = document.getElementById('username').value;
    const password = document.getElementById('password').value;

    // Simple validation (in real app, this would be secure authentication)
    if (username === 'admin' && password === 'citytrack123') {
        showLoading();
        
        setTimeout(() => {
            hideLoading();
            isLoggedIn = true;
            document.getElementById('dashboard-login').classList.add('hidden');
            document.getElementById('dashboard-content').classList.remove('hidden');
            showToast('Successfully logged in to dashboard!');
            animateDashboardWidgets();
        }, 1500);
    } else {
        showToast('Invalid credentials. Try admin/citytrack123', 'error');
    }
}

function handleLogout() {
    isLoggedIn = false;
    document.getElementById('dashboard-login').classList.remove('hidden');
    document.getElementById('dashboard-content').classList.add('hidden');
    document.getElementById('login-form').reset();
    showToast('Logged out successfully');
}

function animateDashboardWidgets() {
    // Animate chart bars
    const chartBars = document.querySelectorAll('.chart-bar');
    chartBars.forEach((bar, index) => {
        setTimeout(() => {
            bar.style.height = bar.getAttribute('data-value') ? 
                `${(parseInt(bar.getAttribute('data-value')) / 1250) * 100}%` : 
                bar.style.height;
        }, index * 100);
    });

    // Animate popularity bars
    const popularityFills = document.querySelectorAll('.popularity-fill');
    popularityFills.forEach((fill, index) => {
        setTimeout(() => {
            fill.style.width = fill.style.width;
        }, index * 150);
    });
}

// About Functions
function initializeAbout() {
    renderTeamGrid();
    initializeContactForm();
    initializeFAQ();
}

function renderTeamGrid() {
    const teamGrid = document.getElementById('team-grid');
    teamGrid.innerHTML = '';

    appData.team.forEach(member => {
        const memberCard = createTeamMemberCard(member);
        teamGrid.appendChild(memberCard);
    });
}

function createTeamMemberCard(member) {
    const memberCard = document.createElement('div');
    memberCard.className = 'team-member';

    memberCard.innerHTML = `
        <div class="member-avatar">
            <img src="${member.image}" alt="${member.name}" loading="lazy">
        </div>
        <div class="member-name">${member.name}</div>
        <div class="member-role">${member.role}</div>
    `;

    return memberCard;
}

function initializeContactForm() {
    const contactForm = document.getElementById('contact-form');
    contactForm.addEventListener('submit', handleContactSubmit);
}

function handleContactSubmit(e) {
    e.preventDefault();
    
    const name = document.getElementById('contact-name').value;
    const email = document.getElementById('contact-email').value;
    const message = document.getElementById('contact-message').value;

    // Validate form
    if (!name || !email || !message) {
        showToast('Please fill in all fields', 'error');
        return;
    }

    if (!isValidEmail(email)) {
        showToast('Please enter a valid email address', 'error');
        return;
    }

    showLoading();

    // Simulate form submission
    setTimeout(() => {
        hideLoading();
        showToast('Message sent successfully! We\'ll get back to you soon.');
        contactForm.reset();
    }, 2000);
}

function initializeFAQ() {
    const faqItems = document.querySelectorAll('.faq-item');
    faqItems.forEach(item => {
        const question = item.querySelector('.faq-question');
        const answer = item.querySelector('.faq-answer');
        
        question.addEventListener('click', () => {
            const isOpen = item.classList.contains('open');
            
            // Close all FAQ items
            faqItems.forEach(faq => {
                faq.classList.remove('open');
                faq.querySelector('.faq-answer').style.display = 'none';
            });
            
            // Open clicked item if it wasn't already open
            if (!isOpen) {
                item.classList.add('open');
                answer.style.display = 'block';
            }
        });
    });
}

// Utility Functions
function showLoading() {
    loadingOverlay.classList.remove('hidden');
}

function hideLoading() {
    loadingOverlay.classList.add('hidden');
}

function showToast(message, type = 'success') {
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    toast.innerHTML = `
        <div class="toast-content">
            <i class="fas ${type === 'error' ? 'fa-exclamation-circle' : 'fa-check-circle'}"></i>
            <span>${message}</span>
        </div>
    `;

    toastContainer.appendChild(toast);

    // Auto-remove toast after 5 seconds
    setTimeout(() => {
        toast.style.animation = 'slideOut 0.3s ease-out forwards';
        setTimeout(() => {
            if (toast.parentNode) {
                toast.parentNode.removeChild(toast);
            }
        }, 300);
    }, 5000);

    // Add click to dismiss
    toast.addEventListener('click', () => {
        toast.style.animation = 'slideOut 0.3s ease-out forwards';
        setTimeout(() => {
            if (toast.parentNode) {
                toast.parentNode.removeChild(toast);
            }
        }, 300);
    });
}

function isValidEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
}

// Smooth scrolling for internal links
function smoothScrollTo(element) {
    element.scrollIntoView({
        behavior: 'smooth',
        block: 'start'
    });
}

// Add CSS animation keyframes for slideOut
const style = document.createElement('style');
style.textContent = `
    @keyframes slideOut {
        from { transform: translateX(0); opacity: 1; }
        to { transform: translateX(100%); opacity: 0; }
    }
    
    .bus-item.highlighted {
        background: var(--color-bg-1);
        border-color: var(--color-primary);
        transform: translateX(8px);
    }
    
    .bus-marker.highlighted {
        transform: scale(1.2);
        z-index: 20;
    }
    
    .nav-menu.active {
        display: flex;
        position: absolute;
        top: 100%;
        left: 0;
        right: 0;
        background: var(--color-surface);
        flex-direction: column;
        padding: var(--space-16);
        border: 1px solid var(--color-border);
        border-radius: var(--radius-base);
        box-shadow: var(--shadow-lg);
    }
    
    .toast-content {
        display: flex;
        align-items: center;
        gap: var(--space-8);
    }
    
    .faq-item {
        cursor: pointer;
    }
    
    .faq-item.open .faq-question::after {
        content: ' ▼';
    }
    
    .faq-item:not(.open) .faq-question::after {
        content: ' ►';
    }
    
    .faq-answer {
        display: none;
        margin-top: var(--space-8);
        padding-top: var(--space-8);
        border-top: 1px solid var(--color-border);
    }
`;
document.head.appendChild(style);

// Initialize keyboard navigation
document.addEventListener('keydown', (e) => {
    // ESC key to close modals/overlays
    if (e.key === 'Escape') {
        hideLoading();
        navMenu.classList.remove('active');
    }
    
    // Tab navigation for accessibility
    if (e.key === 'Tab') {
        // Handle tab navigation for better accessibility
        const focusableElements = document.querySelectorAll(
            'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
        );
        
        const firstElement = focusableElements[0];
        const lastElement = focusableElements[focusableElements.length - 1];
        
        if (e.shiftKey && document.activeElement === firstElement) {
            lastElement.focus();
            e.preventDefault();
        } else if (!e.shiftKey && document.activeElement === lastElement) {
            firstElement.focus();
            e.preventDefault();
        }
    }
});

// Handle window resize for responsive behavior
window.addEventListener('resize', () => {
    // Close mobile menu on resize to larger screen
    if (window.innerWidth > 768) {
        navMenu.classList.remove('active');
    }
});

// Performance optimization: Lazy load images
const imageObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            const img = entry.target;
            img.src = img.dataset.src;
            img.classList.remove('lazy');
            imageObserver.unobserve(img);
        }
    });
});

// Apply lazy loading to images
document.querySelectorAll('img[data-src]').forEach(img => {
    imageObserver.observe(img);
});

// Add page visibility API for auto-update optimization
document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible' && autoUpdateEnabled) {
        // Resume auto-update when page becomes visible
        if (!autoUpdateInterval) {
            autoUpdateInterval = setInterval(updateBusData, 30000);
        }
    } else {
        // Pause auto-update when page is hidden to save resources
        if (autoUpdateInterval) {
            clearInterval(autoUpdateInterval);
            autoUpdateInterval = null;
        }
    }
});

console.log('CityTrack Bus Tracking System Initialized Successfully! 🚌');