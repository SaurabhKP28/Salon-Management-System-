// Customer Dashboard JavaScript
class CustomerDashboard {
    constructor() {
        this.socket = null;
        this.currentStep = 1;
        this.bookingData = {};
        this.init();
    }

    init() {
        this.checkAuth();
        this.initSocket();
        this.initNavigation();
        this.initBookingWizard();
        this.initModals();
        this.loadUserData();
        this.loadDashboardData();
    }

    checkAuth() {
        const token = localStorage.getItem('token');
        const user = JSON.parse(localStorage.getItem('user') || '{}');

        if (!token || user.role !== 'customer') {
            window.location.href = '/login.html';
            return;
        }

        // Set user name in sidebar
        const userName = document.getElementById('userName');
        if (userName) {
            userName.textContent = user.name;
        }

        // Show admin panel button if user is admin
        this.checkAdminAccess();
    }

    checkAdminAccess() {
        const user = JSON.parse(localStorage.getItem('user') || '{}');
        const adminButtonContainer = document.getElementById('adminButtonContainer');
        
        if (user.role === 'admin' && adminButtonContainer) {
            adminButtonContainer.style.display = 'block';
        }
    }

    initSocket() {
        this.socket = io();
        
        this.socket.on('servicesUpdated', () => {
            this.loadServices();
        });
        
        this.socket.on('serviceDeleted', () => {
            this.loadServices();
        });
        
        this.socket.on('staffUpdated', () => {
            this.loadStaff();
        });
        
        this.socket.on('staffDeleted', () => {
            this.loadStaff();
        });
    }

    initNavigation() {
        const menuItems = document.querySelectorAll('.menu-item');
        const pages = document.querySelectorAll('.page');

        menuItems.forEach(item => {
            item.addEventListener('click', () => {
                const targetPage = item.dataset.page;
                
                // Update active menu item
                menuItems.forEach(mi => mi.classList.remove('active'));
                item.classList.add('active');
                
                // Show target page
                pages.forEach(page => {
                    page.style.display = 'none';
                    page.classList.remove('active');
                });
                
                const targetPageElement = document.getElementById(targetPage + 'Page');
                if (targetPageElement) {
                    targetPageElement.style.display = 'block';
                    targetPageElement.classList.add('active');
                }

                // Load page-specific data
                this.loadPageData(targetPage);
            });
        });
    }

    initBookingWizard() {
        const nextBtn = document.getElementById('nextStep');
        const prevBtn = document.getElementById('prevStep');
        const proceedPaymentBtn = document.getElementById('proceedPayment');

        if (nextBtn) {
            nextBtn.addEventListener('click', () => this.nextStep());
        }

        if (prevBtn) {
            prevBtn.addEventListener('click', () => this.prevStep());
        }

        if (proceedPaymentBtn) {
            proceedPaymentBtn.addEventListener('click', () => this.proceedToPayment());
        }

        // Set minimum date to today
        const dateInput = document.getElementById('appointmentDate');
        if (dateInput) {
            const today = new Date().toISOString().split('T')[0];
            dateInput.min = today;
            dateInput.addEventListener('change', () => this.loadTimeSlots());
        }
    }

    initModals() {
        // Review modal
        const reviewModal = document.getElementById('reviewModal');
        const reviewForm = document.getElementById('reviewForm');
        const stars = document.querySelectorAll('.star');

        // Star rating functionality
        stars.forEach((star, index) => {
            star.addEventListener('click', () => {
                const rating = index + 1;
                document.getElementById('reviewRating').value = rating;
                
                stars.forEach((s, i) => {
                    if (i < rating) {
                        s.classList.add('active');
                    } else {
                        s.classList.remove('active');
                    }
                });
            });
        });

        if (reviewForm) {
            reviewForm.addEventListener('submit', (e) => this.submitReview(e));
        }

        // Close modal functionality
        document.querySelectorAll('.modal-close').forEach(closeBtn => {
            closeBtn.addEventListener('click', () => {
                closeBtn.closest('.modal').classList.remove('active');
            });
        });

        // Close modal on backdrop click
        document.querySelectorAll('.modal').forEach(modal => {
            modal.addEventListener('click', (e) => {
                if (e.target === modal) {
                    modal.classList.remove('active');
                }
            });
        });
    }

    async loadUserData() {
        try {
            const token = localStorage.getItem('token');
            if (!token) {
                window.location.href = '/login.html';
                return;
            }

            const response = await fetch('/api/customers/profile', {
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });

            if (response.status === 401 || response.status === 403) {
                localStorage.removeItem('token');
                localStorage.removeItem('user');
                window.location.href = '/login.html';
                return;
            }

            if (response.ok) {
                const profile = await response.json();
                this.populateProfileForm(profile);
            } else {
                console.error('Failed to load user data:', response.status);
            }
        } catch (error) {
            console.error('Error loading user data:', error);
        }
    }

    async loadDashboardData() {
        await this.loadRecentAppointments();
    }

    async loadRecentAppointments() {
        try {
            const token = localStorage.getItem('token');
            if (!token) return;

            const response = await fetch('/api/appointments', {
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });

            if (response.ok) {
                const appointments = await response.json();
                const recentAppointments = appointments.slice(0, 3);
                
                const container = document.getElementById('recentAppointments');
                if (container) {
                    if (recentAppointments.length === 0) {
                        container.innerHTML = '<p>No appointments yet. <a href="#" onclick="customerDashboard.switchToPage(\'booking\')">Book your first appointment!</a></p>';
                    } else {
                        container.innerHTML = recentAppointments.map(apt => `
                            <div class="appointment-card">
                                <div class="appointment-info">
                                    <h4>${apt.service_name}</h4>
                                    <p>Staff: ${apt.staff_name}</p>
                                    <p>Date: ${new Date(apt.appointment_date).toLocaleDateString()}</p>
                                    <p>Status: <span class="status-${apt.status}">${apt.status}</span></p>
                                </div>
                            </div>
                        `).join('');
                    }
                }
            }
        } catch (error) {
            console.error('Error loading recent appointments:', error);
        }
    }

    switchToPage(pageName) {
        const menuItem = document.querySelector(`[data-page="${pageName}"]`);
        if (menuItem) {
            menuItem.click();
        }
    }

    loadPageData(page) {
        switch (page) {
            case 'home':
                this.loadRecentAppointments();
                break;
            case 'services':
                this.loadServices();
                break;
            case 'staff':
                this.loadStaff();
                break;
            case 'booking':
                this.loadBookingData();
                break;
            case 'appointments':
                this.loadAppointments();
                break;
            case 'profile':
                this.loadUserData();
                break;
        }
    }

    async loadServices() {
        try {
            const response = await fetch('/api/services');
            const services = await response.json();
            
            this.renderServices(services, 'customerServicesGrid', 'customerServicesEmpty');
            this.renderBookingServices(services);
        } catch (error) {
            console.error('Error loading services:', error);
        }
    }
/*
    async loadStaff() {
        try {
            const response = await fetch('/api/staff');
            const staff = await response.json();
            
            this.renderStaff(staff, 'customerStaffGrid', 'customerStaffEmpty');
        } catch (error) {
            console.error('Error loading staff:', error);
        }
    }

    async loadBookingData() {
        await Promise.all([
            this.loadServices(),
            this.loadStaff()
        ]);
    }
*/

async loadStaff(gridId = 'customerStaffGrid', emptyId = 'customerStaffEmpty') {
    try {
        const response = await fetch('/api/staff');
        const staff = await response.json();
        
        this.renderStaff(staff, gridId, emptyId);
    } catch (error) {
        console.error('Error loading staff:', error);
    }
}


async loadBookingData() {
    await Promise.all([
        this.loadServices(),
        this.loadStaff('bookingStaffGrid', 'bookingStaffEmpty') // <-- render staff in booking step
    ]);
}


    renderServices(services, gridId, emptyId) {
        const grid = document.getElementById(gridId);
        const empty = document.getElementById(emptyId);
        
        if (services.length === 0) {
            if (grid) grid.style.display = 'none';
            if (empty) empty.style.display = 'block';
        } else {
            if (grid) {
                grid.style.display = 'grid';
                grid.innerHTML = services.map(service => `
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
            if (empty) empty.style.display = 'none';
        }
    }

    renderBookingServices(services) {
        const grid = document.getElementById('bookingServicesGrid');
        if (!grid) return;

        if (services.length === 0) {
            grid.innerHTML = '<p class="text-center">No services available for booking.</p>';
            return;
        }

        grid.innerHTML = services.map(service => `
            <div class="service-card" data-service-id="${service.id}" data-service-name="${service.name}" data-service-price="${service.price}">
                <h3>${service.name}</h3>
                <p>${service.description || 'Professional service tailored to your needs.'}</p>
                <div class="service-meta">
                    <span class="service-price">₹${service.price}</span>
                    <span class="service-duration">${service.duration} mins</span>
                </div>
            </div>
        `).join('');

        // Add click handlers for service selection
        grid.querySelectorAll('.service-card').forEach(card => {
            card.addEventListener('click', () => {
                grid.querySelectorAll('.service-card').forEach(c => c.classList.remove('selected'));
                card.classList.add('selected');
                
                this.bookingData.service_id = card.dataset.serviceId;
                this.bookingData.service_name = card.dataset.serviceName;
                this.bookingData.service_price = card.dataset.servicePrice;
            });
        });
    }

    renderStaff(staff, gridId, emptyId) {
        const grid = document.getElementById(gridId);
        const empty = document.getElementById(emptyId);
        
        if (staff.length === 0) {
            if (grid) grid.style.display = 'none';
            if (empty) empty.style.display = 'block';
        } else {
            if (grid) {
                grid.style.display = 'grid';
                grid.innerHTML = staff.map(member => `
                    <div class="staff-card" ${gridId === 'bookingStaffGrid' ? `data-staff-id="${member.id}" data-staff-name="${member.name}"` : ''}>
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

                // Add click handlers for booking staff selection
                if (gridId === 'bookingStaffGrid') {
                    grid.querySelectorAll('.staff-card').forEach(card => {
                        card.addEventListener('click', () => {
                            grid.querySelectorAll('.staff-card').forEach(c => c.classList.remove('selected'));
                            card.classList.add('selected');
                            
                            this.bookingData.staff_id = card.dataset.staffId;
                            this.bookingData.staff_name = card.dataset.staffName;
                            
                            this.loadTimeSlots();
                        });
                    });
                }
            }
            if (empty) empty.style.display = 'none';
        }
    }

    async loadTimeSlots() {
        const staffId = this.bookingData.staff_id;
        const date = document.getElementById('appointmentDate').value;
        
        if (!staffId || !date) return;

        try {
            const response = await fetch(`/api/appointments/available-slots?staff_id=${staffId}&date=${date}`);
            const slots = await response.json();
            
            const container = document.getElementById('timeSlots');
            if (container) {
                if (slots.length === 0) {
                    container.innerHTML = '<p class="text-center">No available time slots for this date.</p>';
                } else {
                    container.innerHTML = slots.map(slot => `
                        <div class="time-slot" data-time="${slot}">
                            ${this.formatTime(slot)}
                        </div>
                    `).join('');

                    // Add click handlers for time slot selection
                    container.querySelectorAll('.time-slot').forEach(slot => {
                        slot.addEventListener('click', () => {
                            container.querySelectorAll('.time-slot').forEach(s => s.classList.remove('selected'));
                            slot.classList.add('selected');
                            
                            this.bookingData.appointment_time = slot.dataset.time;
                        });
                    });
                }
            }
        } catch (error) {
            console.error('Error loading time slots:', error);
        }
    }

    formatTime(timeString) {
        const [hours, minutes] = timeString.split(':');
        const hour = parseInt(hours);
        const ampm = hour >= 12 ? 'PM' : 'AM';
        const displayHour = hour % 12 || 12;
        return `${displayHour}:${minutes} ${ampm}`;
    }

    nextStep() {
        if (this.validateCurrentStep()) {
            this.currentStep++;
            this.updateBookingWizard();
        }
    }

    prevStep() {
        this.currentStep--;
        this.updateBookingWizard();
    }

    validateCurrentStep() {
        switch (this.currentStep) {
            case 1:
                if (!this.bookingData.service_id) {
                    this.showMessage('Please select a service', 'error');
                    return false;
                }
                break;
            case 2:
                if (!this.bookingData.staff_id) {
                    this.showMessage('Please select a staff member', 'error');
                    return false;
                }
                const date = document.getElementById('appointmentDate').value;
                if (!date) {
                    this.showMessage('Please select a date', 'error');
                    return false;
                }
                this.bookingData.appointment_date = date;
                break;
            case 3:
                if (!this.bookingData.appointment_time) {
                    this.showMessage('Please select a time slot', 'error');
                    return false;
                }
                break;
        }
        return true;
    }

    updateBookingWizard() {
        // Update step indicators
        document.querySelectorAll('.step').forEach((step, index) => {
            const stepNumber = index + 1;
            step.classList.remove('active', 'completed');
            
            if (stepNumber < this.currentStep) {
                step.classList.add('completed');
            } else if (stepNumber === this.currentStep) {
                step.classList.add('active');
            }
        });

        // Show/hide step content
        document.querySelectorAll('.booking-step').forEach((step, index) => {
            const stepNumber = index + 1;
            step.classList.remove('active');
            
            if (stepNumber === this.currentStep) {
                step.classList.add('active');
            }
        });

        // Update navigation buttons
        const prevBtn = document.getElementById('prevStep');
        const nextBtn = document.getElementById('nextStep');
        
        if (prevBtn) {
            prevBtn.style.display = this.currentStep > 1 ? 'block' : 'none';
        }
        
        if (nextBtn) {
            nextBtn.style.display = this.currentStep < 4 ? 'block' : 'none';
        }

        // Update summary on final step
        if (this.currentStep === 4) {
            this.updateBookingSummary();
        }
    }

    updateBookingSummary() {
        document.getElementById('summaryService').textContent = this.bookingData.service_name || '-';
        document.getElementById('summaryStaff').textContent = this.bookingData.staff_name || '-';
        document.getElementById('summaryDate').textContent = this.bookingData.appointment_date ? 
            new Date(this.bookingData.appointment_date).toLocaleDateString() : '-';
        document.getElementById('summaryTime').textContent = this.bookingData.appointment_time ? 
            this.formatTime(this.bookingData.appointment_time) : '-';
        document.getElementById('summaryTotal').textContent = this.bookingData.service_price ? 
            `₹${this.bookingData.service_price}` : '₹0';
    }

    async proceedToPayment() {
        try {
            this.showLoading(true);
            
            // Create appointment first
            const token = localStorage.getItem('token');
            if (!token) {
                window.location.href = '/login.html';
                return;
            }

            const appointmentResponse = await fetch('/api/appointments', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({
                    service_id: this.bookingData.service_id,
                    staff_id: this.bookingData.staff_id,
                    appointment_date: this.bookingData.appointment_date,
                    appointment_time: this.bookingData.appointment_time
                })
            });

            if (appointmentResponse.status === 401 || appointmentResponse.status === 403) {
                localStorage.removeItem('token');
                localStorage.removeItem('user');
                window.location.href = '/login.html';
                return;
            }

            if (!appointmentResponse.ok) {
                const error = await appointmentResponse.json();
                throw new Error(error.message);
            }

            const appointment = await appointmentResponse.json();
            
            // Create payment order
            const orderResponse = await fetch('/api/payments/create-order', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({
                    appointment_id: appointment.id
                })
            });

            if (!orderResponse.ok) {
                throw new Error('Failed to create payment order');
            }

            const orderData = await orderResponse.json();
            
            // Initialize Razorpay
            const options = {
                key: orderData.key_id,
                amount: orderData.amount,
                currency: orderData.currency,
                name: 'Elite Salon',
                description: `Payment for ${this.bookingData.service_name}`,
                order_id: orderData.order_id,
                handler: (response) => this.handlePaymentSuccess(response, appointment.id),
                prefill: {
                    name: JSON.parse(localStorage.getItem('user')).name,
                    email: JSON.parse(localStorage.getItem('user')).email
                },
                theme: {
                    color: '#8B4513'
                }
            };

            const rzp = new Razorpay(options);
            rzp.open();
            
        } catch (error) {
            console.error('Payment error:', error);
            this.showMessage(error.message || 'Payment failed', 'error');
        } finally {
            this.showLoading(false);
        }
    }

    async handlePaymentSuccess(response, appointmentId) {
        try {
            const token = localStorage.getItem('token');
            const verifyResponse = await fetch('/api/payments/verify', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({
                    razorpay_order_id: response.razorpay_order_id,
                    razorpay_payment_id: response.razorpay_payment_id,
                    razorpay_signature: response.razorpay_signature,
                    appointment_id: appointmentId
                })
            });

            if (verifyResponse.ok) {
                this.showMessage('Payment successful! Booking confirmed.', 'success');
                
                // Reset booking wizard
                this.currentStep = 1;
                this.bookingData = {};
                this.updateBookingWizard();
                
                // Switch to appointments page
                setTimeout(() => {
                    document.querySelector('[data-page="appointments"]').click();
                }, 2000);
            } else {
                throw new Error('Payment verification failed');
            }
        } catch (error) {
            console.error('Payment verification error:', error);
            this.showMessage('Payment verification failed', 'error');
        }
    }

    async loadAppointments() {
        try {
            const token = localStorage.getItem('token');
            if (!token) {
                window.location.href = '/login.html';
                return;
            }

            const status = document.getElementById('appointmentStatusFilter')?.value || '';
            const url = status ? `/api/appointments?status=${status}` : '/api/appointments';
            
            const response = await fetch(url, {
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });

            if (response.status === 401 || response.status === 403) {
                localStorage.removeItem('token');
                localStorage.removeItem('user');
                window.location.href = '/login.html';
                return;
            }

            if (response.ok) {
                const appointments = await response.json();
                this.renderAppointments(appointments);
            }
        } catch (error) {
            console.error('Error loading appointments:', error);
        }
    }

    renderAppointments(appointments) {
        const container = document.getElementById('appointmentsList');
        if (!container) return;

        if (appointments.length === 0) {
            container.innerHTML = '<div class="empty-state"><h3>No appointments found</h3><p>Book your first appointment to get started!</p></div>';
            return;
        }

        container.innerHTML = appointments.map(apt => `
            <div class="appointment-card">
                <div class="appointment-header">
                    <div class="appointment-info">
                        <h4>${apt.service_name}</h4>
                        <div class="appointment-meta">
                            <p>Staff: ${apt.staff_name}</p>
                            <p>Date: ${new Date(apt.appointment_date).toLocaleDateString()}</p>
                            <p>Time: ${apt.appointment_time}</p>
                            <p>Amount: ₹${apt.total_amount}</p>
                            ${apt.payment_id ? `<p>Payment ID: ${apt.payment_id}</p>` : ''}
                        </div>
                    </div>
                    <span class="appointment-status status-${apt.status}">${apt.status}</span>
                </div>
                ${apt.status === 'confirmed' && apt.payment_status === 'completed' ? `
                    <div class="appointment-actions">
                        <button class="btn btn-primary btn-sm" onclick="customerDashboard.openReviewModal(${apt.id})">
                            Leave Review
                        </button>
                    </div>
                ` : ''}
            </div>
        `).join('');
    }

    openReviewModal(appointmentId) {
        document.getElementById('reviewAppointmentId').value = appointmentId;
        document.getElementById('reviewModal').classList.add('active');
        
        // Reset form
        document.getElementById('reviewForm').reset();
        document.getElementById('reviewRating').value = '';
        document.querySelectorAll('.star').forEach(star => star.classList.remove('active'));
    }

    async submitReview(e) {
        e.preventDefault();
        
        const formData = new FormData(e.target);
        const reviewData = {
            appointment_id: formData.get('appointment_id') || document.getElementById('reviewAppointmentId').value,
            rating: document.getElementById('reviewRating').value,
            comment: formData.get('comment')
        };

        if (!reviewData.rating) {
            this.showMessage('Please select a rating', 'error');
            return;
        }

        try {
            const token = localStorage.getItem('token');
            if (!token) {
                window.location.href = '/login.html';
                return;
            }

            const response = await fetch('/api/reviews', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify(reviewData)
            });

            if (response.status === 401 || response.status === 403) {
                localStorage.removeItem('token');
                localStorage.removeItem('user');
                window.location.href = '/login.html';
                return;
            }

            if (response.ok) {
                this.showMessage('Review submitted successfully!', 'success');
                document.getElementById('reviewModal').classList.remove('active');
                this.loadAppointments(); // Refresh appointments
            } else {
                const error = await response.json();
                this.showMessage(error.message || 'Failed to submit review', 'error');
            }
        } catch (error) {
            console.error('Error submitting review:', error);
            this.showMessage('Network error. Please try again.', 'error');
        }
    }

    populateProfileForm(profile) {
        document.getElementById('profileName').value = profile.name || '';
        document.getElementById('profileEmail').value = profile.email || '';
        document.getElementById('profileMobile').value = profile.mobile_number || '';
        document.getElementById('profileCity').value = profile.city || '';
        document.getElementById('profileApartment').value = profile.apartment_number || '';
        document.getElementById('profileAddress').value = profile.address || '';
    }

    showLoading(show) {
        const loadingOverlay = document.getElementById('loadingOverlay');
        if (loadingOverlay) {
            if (show) {
                loadingOverlay.classList.add('active');
            } else {
                loadingOverlay.classList.remove('active');
            }
        }
    }

    showMessage(message, type = 'info') {
        const toast = document.createElement('div');
        toast.className = `toast ${type}`;
        toast.textContent = message;
        toast.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            padding: 1rem 1.5rem;
            border-radius: 8px;
            color: white;
            font-weight: 500;
            z-index: 10000;
            animation: slideIn 0.3s ease;
            max-width: 300px;
        `;

        switch (type) {
            case 'success':
                toast.style.background = '#28a745';
                break;
            case 'error':
                toast.style.background = '#dc3545';
                break;
            default:
                toast.style.background = '#007bff';
        }

        document.body.appendChild(toast);

        setTimeout(() => {
            toast.remove();
        }, 5000);
    }
}

// Global functions for event handlers
function logout() {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    window.location.href = '/login.html';
}

function closeReviewModal() {
    document.getElementById('reviewModal').classList.remove('active');
}

// Initialize dashboard
let customerDashboard;
document.addEventListener('DOMContentLoaded', () => {
    customerDashboard = new CustomerDashboard();
    
    // Initialize appointment status filter
    const statusFilter = document.getElementById('appointmentStatusFilter');
    if (statusFilter) {
        statusFilter.addEventListener('change', () => {
            customerDashboard.loadAppointments();
        });
    }
    
    // Initialize profile form
    const profileForm = document.getElementById('profileForm');
    if (profileForm) {
        profileForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            
            const formData = new FormData(e.target);
            const profileData = {
                name: formData.get('name'),
                mobile_number: formData.get('mobile_number'),
                city: formData.get('city'),
                apartment_number: formData.get('apartment_number'),
                address: formData.get('address')
            };

            try {
                const token = localStorage.getItem('token');
                const response = await fetch('/api/customers/profile', {
                    method: 'PUT',
                    headers: {
                        'Content-Type': 'application/json',
                        'Authorization': `Bearer ${token}`
                    },
                    body: JSON.stringify(profileData)
                });

                if (response.ok) {
                    customerDashboard.showMessage('Profile updated successfully!', 'success');
                } else {
                    const error = await response.json();
                    customerDashboard.showMessage(error.message || 'Failed to update profile', 'error');
                }
            } catch (error) {
                console.error('Error updating profile:', error);
                customerDashboard.showMessage('Network error. Please try again.', 'error');
            }
        });
    }
});