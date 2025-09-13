// Main website JavaScript
class SalonWebsite {
    constructor() {
        this.socket = null;
        this.init();
    }

    init() {
        this.initSocket();
        this.initNavigation();
        this.loadServices();
        this.loadStaff();
        this.checkAdminAccess();
        this.initScrollEffects();
    }

    initSocket() {
        this.socket = io();
        
        this.socket.on('servicesUpdated', (service) => {
            this.loadServices();
        });
        
        this.socket.on('serviceDeleted', (data) => {
            this.loadServices();
        });
        
        this.socket.on('staffUpdated', (staff) => {
            this.loadStaff();
        });
        
        this.socket.on('staffDeleted', (data) => {
            this.loadStaff();
        });
    }

    initNavigation() {
        const hamburger = document.getElementById('hamburger');
        const navMenu = document.getElementById('nav-menu');

        if (hamburger && navMenu) {
            hamburger.addEventListener('click', () => {
                hamburger.classList.toggle('active');
                navMenu.classList.toggle('active');
            });
        }

        // Smooth scrolling for navigation links
        document.querySelectorAll('a[href^="#"]').forEach(anchor => {
            anchor.addEventListener('click', function (e) {
                e.preventDefault();
                const target = document.querySelector(this.getAttribute('href'));
                if (target) {
                    target.scrollIntoView({
                        behavior: 'smooth',
                        block: 'start'
                    });
                }
            });
        });
    }

    initScrollEffects() {
        const navbar = document.getElementById('navbar');
        
        window.addEventListener('scroll', () => {
            if (window.scrollY > 100) {
                navbar.classList.add('scrolled');
            } else {
                navbar.classList.remove('scrolled');
            }
        });
    }

    async loadServices() {
        try {
            const response = await fetch('/api/services');
            const services = await response.json();
            
            const servicesGrid = document.getElementById('servicesGrid');
            const servicesEmpty = document.getElementById('servicesEmpty');
            
            if (services.length === 0) {
                servicesGrid.style.display = 'none';
                servicesEmpty.style.display = 'block';
            } else {
                servicesGrid.style.display = 'grid';
                servicesEmpty.style.display = 'none';
                
                servicesGrid.innerHTML = services.map(service => `
                    <div class="service-card">
                        <h3>${service.name}</h3>
                        <p>${service.description || 'Professional service tailored to your needs.'}</p>
                        <div class="service-meta">
                            <span class="service-price">₹${service.price}</span>
                            <span class="service-duration">${service.duration} mins</span>
                        </div>
                    </div>
                `).join('');
            }
        } catch (error) {
            console.error('Error loading services:', error);
            this.showError('Failed to load services');
        }
    }

    async loadStaff() {
        try {
            const response = await fetch('/api/staff');
            const staff = await response.json();
            
            const staffGrid = document.getElementById('staffGrid');
            const staffEmpty = document.getElementById('staffEmpty');
            
            if (staff.length === 0) {
                staffGrid.style.display = 'none';
                staffEmpty.style.display = 'block';
            } else {
                staffGrid.style.display = 'grid';
                staffEmpty.style.display = 'none';
                
                staffGrid.innerHTML = staff.map(member => `
                    <div class="staff-card">
                        <div class="staff-image">
                            ${member.photo_url ? 
                                `<img src="${member.photo_url}" alt="${member.name}">` : 
                                '👤'
                            }
                        </div>
                        <div class="staff-info">
                            <h3>${member.name}</h3>
                            <p class="staff-specialization">${member.specialization || 'Beauty Specialist'}</p>
                            <p class="staff-experience">${member.experience || 0} years experience</p>
                        </div>
                    </div>
                `).join('');
            }
        } catch (error) {
            console.error('Error loading staff:', error);
            this.showError('Failed to load staff');
        }
    }

    checkAdminAccess() {
        const token = localStorage.getItem('token');
        const user = JSON.parse(localStorage.getItem('user') || '{}');
        
        const adminButtonContainer = document.getElementById('adminButtonContainer');
        
        if (token && user.role === 'admin') {
            adminButtonContainer.style.display = 'block';
        } else {
            adminButtonContainer.style.display = 'none';
        }
    }

    showError(message) {
        // Create a simple toast notification
        const toast = document.createElement('div');
        toast.className = 'toast error';
        toast.textContent = message;
        toast.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            background: #dc3545;
            color: white;
            padding: 1rem 1.5rem;
            border-radius: 8px;
            box-shadow: 0 4px 12px rgba(0,0,0,0.15);
            z-index: 10000;
            animation: slideIn 0.3s ease;
        `;
        
        document.body.appendChild(toast);
        
        setTimeout(() => {
            toast.remove();
        }, 5000);
    }
}

// Initialize the website when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    new SalonWebsite();
});

// Add CSS for toast animation
const style = document.createElement('style');
style.textContent = `
    @keyframes slideIn {
        from {
            transform: translateX(100%);
            opacity: 0;
        }
        to {
            transform: translateX(0);
            opacity: 1;
        }
    }
`;
document.head.appendChild(style);