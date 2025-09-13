// Admin Dashboard JavaScript
class AdminDashboard {
    constructor() {
        this.socket = null;
        this.init();
    }

    init() {
        this.checkAuth();
        this.initSocket();
        this.initNavigation();
        this.initModals();
        this.loadDashboardData();
    }

    checkAuth() {
        const token = localStorage.getItem('token');
        const user = JSON.parse(localStorage.getItem('user') || '{}');

        if (!token || user.role !== 'admin') {
            window.location.href = '/login.html';
            return;
        }
    }

    initSocket() {
        this.socket = io();
        
        this.socket.on('newReview', () => {
            this.loadReviews();
            this.loadOverviewData();
        });
        
        this.socket.on('reviewUpdated', () => {
            this.loadReviews();
        });
        
        this.socket.on('reviewDeleted', () => {
            this.loadReviews();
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

    initModals() {
        // Service modal
        const addServiceBtn = document.getElementById('addServiceBtn');
        const serviceForm = document.getElementById('serviceForm');
        
        if (addServiceBtn) {
            addServiceBtn.addEventListener('click', () => this.openServiceModal());
        }
        
        if (serviceForm) {
            serviceForm.addEventListener('submit', (e) => this.handleServiceSubmit(e));
        }

        // Staff modal
        const addStaffBtn = document.getElementById('addStaffBtn');
        const staffForm = document.getElementById('staffForm');
        
        if (addStaffBtn) {
            addStaffBtn.addEventListener('click', () => this.openStaffModal());
        }
        
        if (staffForm) {
            staffForm.addEventListener('submit', (e) => this.handleStaffSubmit(e));
        }

        // Review reply modal
        const reviewReplyForm = document.getElementById('reviewReplyForm');
        if (reviewReplyForm) {
            reviewReplyForm.addEventListener('submit', (e) => this.handleReviewReplySubmit(e));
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

    async loadDashboardData() {
        await this.loadOverviewData();
    }

    async loadOverviewData() {
        try {
            const token = localStorage.getItem('token');
            if (!token) {
                window.location.href = '/login.html';
                return;
            }
            
            // Load statistics
            const statsResponse = await fetch('/api/customers/statistics', {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            
            if (statsResponse.status === 401 || statsResponse.status === 403) {
                localStorage.removeItem('token');
                localStorage.removeItem('user');
                window.location.href = '/login.html';
                return;
            }

            if (statsResponse.ok) {
                const stats = await statsResponse.json();
                document.getElementById('monthlyRevenue').textContent = `₹${stats.monthlyPaymentTotal}`;
                document.getElementById('totalAppointments').textContent = stats.totalAppointments;
                document.getElementById('totalCustomers').textContent = stats.totalCustomers;
            }

            // Load recent appointments
            const appointmentsResponse = await fetch('/api/appointments', {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            
            if (appointmentsResponse.status === 401 || appointmentsResponse.status === 403) {
                localStorage.removeItem('token');
                localStorage.removeItem('user');
                window.location.href = '/login.html';
                return;
            }

            if (appointmentsResponse.ok) {
                const appointments = await appointmentsResponse.json();
                const recentAppointments = appointments.slice(0, 5);
                
                const container = document.getElementById('overviewAppointments');
                if (container) {
                    container.innerHTML = recentAppointments.map(apt => `
                        <div class="appointment-card">
                            <div class="appointment-header">
                                <div class="appointment-info">
                                    <h4>${apt.customer_name}</h4>
                                    <div class="appointment-meta">
                                        <p>Service: ${apt.service_name}</p>
                                        <p>Staff: ${apt.staff_name}</p>
                                        <p>Date: ${new Date(apt.appointment_date).toLocaleDateString()}</p>
                                        <p>Amount: ₹${apt.total_amount}</p>
                                    </div>
                                </div>
                                <span class="appointment-status status-${apt.status}">${apt.status}</span>
                            </div>
                        </div>
                    `).join('');
                }
            }

            // Load recent reviews
            const reviewsResponse = await fetch('/api/reviews');
            if (reviewsResponse.ok) {
                const reviews = await reviewsResponse.json();
                const recentReviews = reviews.slice(0, 3);
                
                // Calculate average rating
                const avgRating = reviews.length > 0 ? 
                    (reviews.reduce((sum, review) => sum + review.rating, 0) / reviews.length).toFixed(1) : 
                    '0.0';
                document.getElementById('avgRating').textContent = avgRating;
                
                const container = document.getElementById('overviewReviews');
                if (container) {
                    container.innerHTML = recentReviews.map(review => `
                        <div class="review-card">
                            <div class="review-header">
                                <div class="review-info">
                                    <h4>${review.customer_name}</h4>
                                    <div class="review-meta">
                                        <p>Service: ${review.service_name}</p>
                                        <p>Staff: ${review.staff_name}</p>
                                    </div>
                                </div>
                                <div class="review-rating">
                                    ${'★'.repeat(review.rating)}${'☆'.repeat(5 - review.rating)}
                                </div>
                            </div>
                            ${review.comment ? `<p class="review-comment">${review.comment}</p>` : ''}
                        </div>
                    `).join('');
                }
            }
        } catch (error) {
            console.error('Error loading overview data:', error);
        }
    }

    loadPageData(page) {
        switch (page) {
            case 'overview':
                this.loadOverviewData();
                break;
            case 'services':
                this.loadServices();
                break;
            case 'staff':
                this.loadStaff();
                break;
            case 'appointments':
                this.loadAppointments();
                break;
            case 'customers':
                this.loadCustomers();
                break;
            case 'reviews':
                this.loadReviews();
                break;
        }
    }

    async loadServices() {
        try {
            const response = await fetch('/api/services');
            const services = await response.json();
            
            const container = document.getElementById('adminServicesGrid');
            if (container) {
                if (services.length === 0) {
                    container.innerHTML = '<div class="empty-state"><h3>No services available</h3><p>Add your first service to get started.</p></div>';
                } else {
                    container.innerHTML = services.map(service => `
                        <div class="service-card admin-service-card">
                            <div class="card-actions">
                                <button class="btn btn-primary btn-sm" onclick="adminDashboard.editService(${service.id})">Edit</button>
                                <button class="btn btn-danger btn-sm" onclick="adminDashboard.deleteService(${service.id})">Delete</button>
                            </div>
                            <h3>${service.name}</h3>
                            <p>${service.description || 'Professional service tailored to your needs.'}</p>
                            <div class="service-meta">
                                <span class="service-price">₹${service.price}</span>
                                <span class="service-duration">${service.duration} mins</span>
                            </div>
                        </div>
                    `).join('');
                }
            }
        } catch (error) {
            console.error('Error loading services:', error);
        }
    }

    async loadStaff() {
        try {
            const response = await fetch('/api/staff');
            const staff = await response.json();
            
            const container = document.getElementById('adminStaffGrid');
            if (container) {
                if (staff.length === 0) {
                    container.innerHTML = '<div class="empty-state"><h3>No staff members</h3><p>Add your first staff member to get started.</p></div>';
                } else {
                    container.innerHTML = staff.map(member => `
                        <div class="staff-card admin-staff-card">
                            <div class="card-actions">
                                <button class="btn btn-primary btn-sm" onclick="adminDashboard.editStaff(${member.id})">Edit</button>
                                <button class="btn btn-danger btn-sm" onclick="adminDashboard.deleteStaff(${member.id})">Delete</button>
                            </div>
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
            }
        } catch (error) {
            console.error('Error loading staff:', error);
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
                headers: { 'Authorization': `Bearer ${token}` }
            });
            
            if (response.status === 401 || response.status === 403) {
                localStorage.removeItem('token');
                localStorage.removeItem('user');
                window.location.href = '/login.html';
                return;
            }

            const appointments = await response.json();
            
            const tbody = document.getElementById('appointmentsTableBody');
            if (tbody) {
                tbody.innerHTML = appointments.map(apt => `
                    <tr>
                        <td>${apt.customer_name}</td>
                        <td>${apt.service_name}</td>
                        <td>${apt.staff_name}</td>
                        <td>${new Date(apt.appointment_date).toLocaleDateString()}</td>
                        <td>${apt.appointment_time}</td>
                        <td>₹${apt.total_amount}</td>
                        <td><span class="status-badge status-${apt.status}">${apt.status}</span></td>
                        <td>
                            <div class="table-actions">
                                <select onchange="adminDashboard.updateAppointmentStatus(${apt.id}, this.value)">
                                    <option value="">Change Status</option>
                                    <option value="pending" ${apt.status === 'pending' ? 'selected' : ''}>Pending</option>
                                    <option value="confirmed" ${apt.status === 'confirmed' ? 'selected' : ''}>Confirmed</option>
                                    <option value="completed" ${apt.status === 'completed' ? 'selected' : ''}>Completed</option>
                                    <option value="cancelled" ${apt.status === 'cancelled' ? 'selected' : ''}>Cancelled</option>
                                </select>
                            </div>
                        </td>
                    </tr>
                `).join('');
            }
        } catch (error) {
            console.error('Error loading appointments:', error);
        }
    }

    async loadCustomers() {
        try {
            const token = localStorage.getItem('token');
            if (!token) {
                window.location.href = '/login.html';
                return;
            }

            const search = document.getElementById('customerSearchInput')?.value || '';
            const url = search ? `/api/customers?search=${encodeURIComponent(search)}` : '/api/customers';
            
            const response = await fetch(url, {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            
            if (response.status === 401 || response.status === 403) {
                localStorage.removeItem('token');
                localStorage.removeItem('user');
                window.location.href = '/login.html';
                return;
            }

            const customers = await response.json();
            
            const tbody = document.getElementById('customersTableBody');
            if (tbody) {
                tbody.innerHTML = customers.map(customer => `
                    <tr>
                        <td>${customer.name}</td>
                        <td>${customer.email}</td>
                        <td>${customer.city || '-'}</td>
                        <td>${customer.total_appointments}</td>
                        <td>₹${customer.total_spent}</td>
                        <td>${new Date(customer.created_at).toLocaleDateString()}</td>
                        <td>
                            <div class="table-actions">
                                <button class="btn btn-danger btn-sm" onclick="adminDashboard.deleteCustomer(${customer.id})">Delete</button>
                            </div>
                        </td>
                    </tr>
                `).join('');
            }
        } catch (error) {
            console.error('Error loading customers:', error);
        }
    }

    async loadReviews() {
        try {
            const response = await fetch('/api/reviews');
            const reviews = await response.json();
            
            const container = document.getElementById('reviewsList');
            if (container) {
                container.innerHTML = reviews.map(review => `
                    <div class="review-card">
                        <div class="review-header">
                            <div class="review-info">
                                <h4>${review.customer_name}</h4>
                                <div class="review-meta">
                                    <p>Service: ${review.service_name}</p>
                                    <p>Staff: ${review.staff_name}</p>
                                    <p>Date: ${new Date(review.created_at).toLocaleDateString()}</p>
                                </div>
                            </div>
                            <div class="review-rating">
                                ${'★'.repeat(review.rating)}${'☆'.repeat(5 - review.rating)}
                            </div>
                        </div>
                        ${review.comment ? `<p class="review-comment">${review.comment}</p>` : ''}
                        ${review.admin_reply ? `
                            <div class="review-reply">
                                <div class="review-reply-header">Admin Reply:</div>
                                <p>${review.admin_reply}</p>
                            </div>
                        ` : ''}
                        <div class="review-actions">
                            ${!review.admin_reply ? `
                                <button class="btn btn-primary btn-sm" onclick="adminDashboard.openReviewReplyModal(${review.id})">Reply</button>
                            ` : ''}
                            <button class="btn btn-danger btn-sm" onclick="adminDashboard.deleteReview(${review.id})">Delete</button>
                        </div>
                    </div>
                `).join('');
            }
        } catch (error) {
            console.error('Error loading reviews:', error);
        }
    }

    // Service Management
    openServiceModal(serviceId = null) {
        const modal = document.getElementById('serviceModal');
        const title = document.getElementById('serviceModalTitle');
        const form = document.getElementById('serviceForm');
        
        if (serviceId) {
            title.textContent = 'Edit Service';
            this.loadServiceData(serviceId);
        } else {
            title.textContent = 'Add Service';
            form.reset();
            document.getElementById('serviceId').value = '';
        }
        
        modal.classList.add('active');
    }

    async loadServiceData(serviceId) {
        try {
            const response = await fetch(`/api/services/${serviceId}`);
            const service = await response.json();
            
            document.getElementById('serviceId').value = service.id;
            document.getElementById('serviceName').value = service.name;
            document.getElementById('serviceDescription').value = service.description || '';
            document.getElementById('servicePrice').value = service.price;
            document.getElementById('serviceDuration').value = service.duration;
        } catch (error) {
            console.error('Error loading service data:', error);
        }
    }

    async handleServiceSubmit(e) {
        e.preventDefault();
        
        const serviceId = document.getElementById('serviceId').value;
        const serviceName = document.getElementById('serviceName').value;
        const serviceDescription = document.getElementById('serviceDescription').value;
        const servicePrice = document.getElementById('servicePrice').value;
        const serviceDuration = document.getElementById('serviceDuration').value;
        
        const serviceData = {
            name: serviceName,
            description: serviceDescription,
            price: parseFloat(servicePrice),
            duration: parseInt(serviceDuration)
        };

        const isEdit = !!serviceId;

        try {
            const token = localStorage.getItem('token');
            if (!token) {
                window.location.href = '/login.html';
                return;
            }

            const url = isEdit ? `/api/services/${serviceId}` : '/api/services';
            const method = isEdit ? 'PUT' : 'POST';
            
            const response = await fetch(url, {
                method,
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify(serviceData)
            });

            if (response.status === 401 || response.status === 403) {
                localStorage.removeItem('token');
                localStorage.removeItem('user');
                window.location.href = '/login.html';
                return;
            }

            if (response.ok) {
                this.showMessage(`Service ${isEdit ? 'updated' : 'created'} successfully!`, 'success');
                document.getElementById('serviceModal').classList.remove('active');
                this.loadServices();
            } else {
                const error = await response.json();
                this.showMessage(error.message || 'Operation failed', 'error');
            }
        } catch (error) {
            console.error('Error saving service:', error);
            this.showMessage('Network error. Please try again.', 'error');
        }
    }

    async editService(serviceId) {
        this.openServiceModal(serviceId);
    }

    async deleteService(serviceId) {
        if (!confirm('Are you sure you want to delete this service?')) return;

        try {
            const token = localStorage.getItem('token');
            if (!token) {
                window.location.href = '/login.html';
                return;
            }

            const response = await fetch(`/api/services/${serviceId}`, {
                method: 'DELETE',
                headers: { 'Authorization': `Bearer ${token}` }
            });

            if (response.status === 401 || response.status === 403) {
                localStorage.removeItem('token');
                localStorage.removeItem('user');
                window.location.href = '/login.html';
                return;
            }

            if (response.ok) {
                this.showMessage('Service deleted successfully!', 'success');
                this.loadServices();
            } else {
                const error = await response.json();
                this.showMessage(error.message || 'Delete failed', 'error');
            }
        } catch (error) {
            console.error('Error deleting service:', error);
            this.showMessage('Network error. Please try again.', 'error');
        }
    }

    // Staff Management
    openStaffModal(staffId = null) {
        const modal = document.getElementById('staffModal');
        const title = document.getElementById('staffModalTitle');
        const form = document.getElementById('staffForm');
        
        if (staffId) {
            title.textContent = 'Edit Staff';
            this.loadStaffData(staffId);
        } else {
            title.textContent = 'Add Staff';
            form.reset();
            document.getElementById('staffId').value = '';
            // Uncheck all checkboxes
            form.querySelectorAll('input[type="checkbox"]').forEach(cb => cb.checked = false);
        }
        
        modal.classList.add('active');
    }

    async loadStaffData(staffId) {
        try {
            const response = await fetch(`/api/staff/${staffId}`);
            const staff = await response.json();
            
            document.getElementById('staffId').value = staff.id;
            document.getElementById('staffName').value = staff.name;
            document.getElementById('staffSpecialization').value = staff.specialization || '';
            document.getElementById('staffExperience').value = staff.experience || 0;
            document.getElementById('staffPhoto').value = staff.photo_url || '';
            
            // Set available days checkboxes
            const availableDays = staff.available_days ? JSON.parse(staff.available_days) : [];
            document.querySelectorAll('input[type="checkbox"]').forEach(cb => {
                cb.checked = availableDays.includes(cb.value);
            });
        } catch (error) {
            console.error('Error loading staff data:', error);
        }
    }

    async handleStaffSubmit(e) {
        e.preventDefault();
        
        const staffId = document.getElementById('staffId').value;
        const staffName = document.getElementById('staffName').value;
        const staffSpecialization = document.getElementById('staffSpecialization').value;
        const staffExperience = document.getElementById('staffExperience').value;
        const staffPhoto = document.getElementById('staffPhoto').value;
        
        const availableDays = Array.from(e.target.querySelectorAll('input[type="checkbox"]:checked'))
            .map(cb => cb.value);
        
        const staffData = {
            name: staffName,
            specialization: staffSpecialization,
            experience: parseInt(staffExperience) || 0,
            photo_url: staffPhoto,
            available_days: availableDays
        };

        const isEdit = !!staffId;

        try {
            const token = localStorage.getItem('token');
            if (!token) {
                window.location.href = '/login.html';
                return;
            }

            const url = isEdit ? `/api/staff/${staffId}` : '/api/staff';
            const method = isEdit ? 'PUT' : 'POST';
            
            const response = await fetch(url, {
                method,
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify(staffData)
            });

            if (response.status === 401 || response.status === 403) {
                localStorage.removeItem('token');
                localStorage.removeItem('user');
                window.location.href = '/login.html';
                return;
            }

            if (response.ok) {
                this.showMessage(`Staff ${isEdit ? 'updated' : 'added'} successfully!`, 'success');
                document.getElementById('staffModal').classList.remove('active');
                this.loadStaff();
            } else {
                const error = await response.json();
                this.showMessage(error.message || 'Operation failed', 'error');
            }
        } catch (error) {
            console.error('Error saving staff:', error);
            this.showMessage('Network error. Please try again.', 'error');
        }
    }

    async editStaff(staffId) {
        this.openStaffModal(staffId);
    }

    async deleteStaff(staffId) {
        if (!confirm('Are you sure you want to delete this staff member?')) return;

        try {
            const token = localStorage.getItem('token');
            if (!token) {
                window.location.href = '/login.html';
                return;
            }

            const response = await fetch(`/api/staff/${staffId}`, {
                method: 'DELETE',
                headers: { 'Authorization': `Bearer ${token}` }
            });

            if (response.status === 401 || response.status === 403) {
                localStorage.removeItem('token');
                localStorage.removeItem('user');
                window.location.href = '/login.html';
                return;
            }

            if (response.ok) {
                this.showMessage('Staff member deleted successfully!', 'success');
                this.loadStaff();
            } else {
                const error = await response.json();
                this.showMessage(error.message || 'Delete failed', 'error');
            }
        } catch (error) {
            console.error('Error deleting staff:', error);
            this.showMessage('Network error. Please try again.', 'error');
        }
    }

    // Appointment Management
    async updateAppointmentStatus(appointmentId, status) {
        if (!status) return;

        try {
            const token = localStorage.getItem('token');
            if (!token) {
                window.location.href = '/login.html';
                return;
            }

            const response = await fetch(`/api/appointments/${appointmentId}/status`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({ status })
            });

            if (response.status === 401 || response.status === 403) {
                localStorage.removeItem('token');
                localStorage.removeItem('user');
                window.location.href = '/login.html';
                return;
            }

            if (response.ok) {
                this.showMessage('Appointment status updated successfully!', 'success');
                this.loadAppointments();
            } else {
                const error = await response.json();
                this.showMessage(error.message || 'Update failed', 'error');
            }
        } catch (error) {
            console.error('Error updating appointment status:', error);
            this.showMessage('Network error. Please try again.', 'error');
        }
    }

    // Customer Management
    async deleteCustomer(customerId) {
        if (!confirm('Are you sure you want to delete this customer? This will also delete all their appointments and reviews.')) return;

        try {
            const token = localStorage.getItem('token');
            if (!token) {
                window.location.href = '/login.html';
                return;
            }

            const response = await fetch(`/api/customers/${customerId}`, {
                method: 'DELETE',
                headers: { 'Authorization': `Bearer ${token}` }
            });

            if (response.status === 401 || response.status === 403) {
                localStorage.removeItem('token');
                localStorage.removeItem('user');
                window.location.href = '/login.html';
                return;
            }

            if (response.ok) {
                this.showMessage('Customer deleted successfully!', 'success');
                this.loadCustomers();
            } else {
                const error = await response.json();
                this.showMessage(error.message || 'Delete failed', 'error');
            }
        } catch (error) {
            console.error('Error deleting customer:', error);
            this.showMessage('Network error. Please try again.', 'error');
        }
    }

    // Review Management
    openReviewReplyModal(reviewId) {
        document.getElementById('reviewReplyId').value = reviewId;
        document.getElementById('reviewReplyModal').classList.add('active');
        document.getElementById('adminReply').value = '';
    }

    async handleReviewReplySubmit(e) {
        e.preventDefault();
        
        const reviewId = document.getElementById('reviewReplyId').value;
        const adminReply = document.getElementById('adminReply').value;

        try {
            const token = localStorage.getItem('token');
            if (!token) {
                window.location.href = '/login.html';
                return;
            }

            const response = await fetch(`/api/reviews/${reviewId}/reply`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({ admin_reply: adminReply })
            });

            if (response.status === 401 || response.status === 403) {
                localStorage.removeItem('token');
                localStorage.removeItem('user');
                window.location.href = '/login.html';
                return;
            }

            if (response.ok) {
                this.showMessage('Reply added successfully!', 'success');
                document.getElementById('reviewReplyModal').classList.remove('active');
                this.loadReviews();
            } else {
                const error = await response.json();
                this.showMessage(error.message || 'Reply failed', 'error');
            }
        } catch (error) {
            console.error('Error adding reply:', error);
            this.showMessage('Network error. Please try again.', 'error');
        }
    }

    async deleteReview(reviewId) {
        if (!confirm('Are you sure you want to delete this review?')) return;

        try {
            const token = localStorage.getItem('token');
            if (!token) {
                window.location.href = '/login.html';
                return;
            }

            const response = await fetch(`/api/reviews/${reviewId}`, {
                method: 'DELETE',
                headers: { 'Authorization': `Bearer ${token}` }
            });

            if (response.status === 401 || response.status === 403) {
                localStorage.removeItem('token');
                localStorage.removeItem('user');
                window.location.href = '/login.html';
                return;
            }

            if (response.ok) {
                this.showMessage('Review deleted successfully!', 'success');
                this.loadReviews();
            } else {
                const error = await response.json();
                this.showMessage(error.message || 'Delete failed', 'error');
            }
        } catch (error) {
            console.error('Error deleting review:', error);
            this.showMessage('Network error. Please try again.', 'error');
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

function closeServiceModal() {
    document.getElementById('serviceModal').classList.remove('active');
}

function closeStaffModal() {
    document.getElementById('staffModal').classList.remove('active');
}

function closeReviewReplyModal() {
    document.getElementById('reviewReplyModal').classList.remove('active');
}

// Initialize dashboard
let adminDashboard;
document.addEventListener('DOMContentLoaded', () => {
    adminDashboard = new AdminDashboard();
    
    // Initialize filters
    const appointmentStatusFilter = document.getElementById('appointmentStatusFilter');
    if (appointmentStatusFilter) {
        appointmentStatusFilter.addEventListener('change', () => {
            adminDashboard.loadAppointments();
        });
    }
    
    const customerSearchInput = document.getElementById('customerSearchInput');
    if (customerSearchInput) {
        let searchTimeout;
        customerSearchInput.addEventListener('input', () => {
            clearTimeout(searchTimeout);
            searchTimeout = setTimeout(() => {
                adminDashboard.loadCustomers();
            }, 500);
        });
    }
});