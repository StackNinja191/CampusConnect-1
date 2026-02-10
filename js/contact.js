// Contact Page JavaScript
let contactsData = null;

// DOM Content Loaded
document.addEventListener('DOMContentLoaded', function() {
    initializeContactPage();
});

// Initialize Contact Page
function initializeContactPage() {
    loadContactsData();
    setupContactForm();
}

// Load Contacts Data
async function loadContactsData() {
    try {
        const response = await fetch('../data/contacts.json');
        const data = await response.json();
        contactsData = data;
        
        displayCollegeInfo(data.college_info);
        displayCoordinators(data.coordinators);
        
    } catch (error) {
        console.error('Failed to load contacts data:', error); // Changed from Hindi
        displayContactsError();
    }
}

// Display College Information
function displayCollegeInfo(collegeInfo) {
    // Update address
    const addressElement = document.getElementById('collegeAddress');
    if (addressElement) {
        addressElement.innerHTML = `
            <strong>${collegeInfo.name}</strong><br>
            ${collegeInfo.address}<br>
            <small class="text-primary">Est. ${collegeInfo.established}</small>
        `;
    }
    
    // Update phone
    const phoneElement = document.getElementById('mainPhone');
    if (phoneElement) {
        phoneElement.innerHTML = `
            <a href="tel:${collegeInfo.main_phone}" class="text-decoration-none">${collegeInfo.main_phone}</a>
        `;
    }
    
    // Update email
    const emailElement = document.getElementById('collegeEmail');
    if (emailElement) {
        emailElement.innerHTML = `
            <a href="mailto:${collegeInfo.email}" class="text-decoration-none">${collegeInfo.email}</a>
        `;
    }
    
    // Update map address
    const mapAddresses = document.querySelectorAll('#mapAddress');
    mapAddresses.forEach(element => {
        element.textContent = collegeInfo.address;
    });
}

// Display Coordinators
function displayCoordinators(coordinators) {
    const container = document.getElementById('coordinatorsContainer');
    
    if (!coordinators || coordinators.length === 0) {
        container.innerHTML = `
            <div class="col-12 text-center">
                <div class="alert alert-info">
                    <i class="fas fa-info-circle me-2"></i>
                    Coordinators information currently unavailable
                </div>
            </div>
        `;
        return;
    }
    
    let coordinatorsHTML = '';
    
    coordinators.forEach(coordinator => {
        coordinatorsHTML += `
            <div class="col-lg-6 col-xl-4">
                <div class="coordinator-card h-100">
                    <div class="coordinator-body">
                        <div class="coordinator-avatar mb-3">
                            <i class="fas fa-user-circle fa-4x text-primary"></i>
                        </div>
                        <h5 class="coordinator-name">${coordinator.name}</h5>
                        <p class="coordinator-position text-primary mb-3">${coordinator.position}</p>
                        
                        <div class="coordinator-details">
                            <div class="contact-item mb-2">
                                <i class="fas fa-envelope text-muted me-2"></i>
                                <a href="mailto:${coordinator.email}" class="text-decoration-none">
                                    ${coordinator.email}
                                </a>
                            </div>
                            <div class="contact-item mb-2">
                                <i class="fas fa-phone text-muted me-2"></i>
                                <a href="tel:${coordinator.phone}" class="text-decoration-none">
                                    ${coordinator.phone}
                                </a>
                            </div>
                            <div class="contact-item mb-2">
                                <i class="fas fa-map-marker-alt text-muted me-2"></i>
                                <span>${coordinator.office}</span>
                            </div>
                            <div class="contact-item">
                                <i class="fas fa-tag text-muted me-2"></i>
                                <span class="badge bg-light text-dark">${coordinator.specialization}</span>
                            </div>
                        </div>
                        
                        <div class="coordinator-actions mt-3">
                            <button class="btn btn-sm btn-outline-primary me-2" 
                                    onclick="composeEmail('${coordinator.email}', '${coordinator.name}')">
                                <i class="fas fa-envelope me-1"></i>Email
                            </button>
                            <button class="btn btn-sm btn-outline-success" 
                                    onclick="makeCall('${coordinator.phone}')">
                                <i class="fas fa-phone me-1"></i>Call
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        `;
    });
    
    container.innerHTML = coordinatorsHTML;
}

// Setup Contact Form
function setupContactForm() {
    const form = document.getElementById('contactForm');
    
    if (form) {
        form.addEventListener('submit', function(event) {
            event.preventDefault();
            handleContactFormSubmit();
        });
        
        // Setup form validation
        setupContactFormValidation();
    }
}

// Setup Contact Form Validation
function setupContactFormValidation() {
    const form = document.getElementById('contactForm');
    const requiredFields = form.querySelectorAll('[required]');
    
    requiredFields.forEach(field => {
        field.addEventListener('blur', function() {
            validateContactField(this);
        });
        
        field.addEventListener('input', function() {
            if (this.classList.contains('is-invalid')) {
                validateContactField(this);
            }
        });
    });
}

// Validate Contact Form Field
function validateContactField(field) {
    const value = field.value.trim();
    let isValid = true;
    
    // Check if required field is empty
    if (field.hasAttribute('required') && value === '') {
        isValid = false;
    }
    
    // Email validation
    if (field.type === 'email' && value !== '') {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(value)) {
            isValid = false;
        }
    }
    
    // Phone validation
    if (field.type === 'tel' && value !== '') {
        // Updated regex for Pakistan phone numbers (more flexible, but still basic)
        const phoneRegex = /^((\+92)|(0092))?-?(\d{3})?-?(\d{7})$|^\d{10}$|^\d{11}$/; 
        if (!phoneRegex.test(value) || value.length < 10) { // Assuming min 10 digits for Pakistan
            isValid = false;
        }
    }
    
    // Update field styling
    if (isValid) {
        field.classList.remove('is-invalid');
        field.classList.add('is-valid');
    } else {
        field.classList.remove('is-valid');
        field.classList.add('is-invalid');
    }
    
    return isValid;
}

// Handle Contact Form Submit
function handleContactFormSubmit() {
    const form = document.getElementById('contactForm');
    const requiredFields = form.querySelectorAll('[required]');
    let isValid = true;
    
    // Validate all required fields
    requiredFields.forEach(field => {
        if (!validateContactField(field)) {
            isValid = false;
        }
    });
    
    if (!isValid) {
        showNotification('Please fill all required fields correctly', 'danger');
        return;
    }
    
    // Show loading state
    const submitBtn = form.querySelector('button[type="submit"]');
    const originalText = submitBtn.innerHTML;
    submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin me-2"></i>Sending...';
    submitBtn.disabled = true;
    
    // Simulate form submission
    setTimeout(() => {
        // Reset button
        submitBtn.innerHTML = originalText;
        submitBtn.disabled = false;
        
        // Show success message
        showContactSuccess();
        
        // Reset form
        setTimeout(() => {
            form.reset();
            form.querySelectorAll('.is-valid, .is-invalid').forEach(field => {
                field.classList.remove('is-valid', 'is-invalid');
            });
        }, 2000);
        
    }, 2000);
}

// Show Contact Success Message
function showContactSuccess() {
    showNotification('Message successfully sent! Our team will contact you soon.', 'success'); // Changed from Hindi
}

// Compose Email
function composeEmail(email, name) {
    const subject = encodeURIComponent('Inquiry from NITM Event Portal');
    const body = encodeURIComponent(`Dear ${name},\n\nI would like to inquire about...\n\nBest regards`);
    
    window.open(`mailto:${email}?subject=${subject}&body=${body}`, '_blank');
}

// Make Phone Call
function makeCall(phone) {
    window.open(`tel:${phone}`, '_self');
}

// Open Google Maps
// function openGoogleMaps() {
//     if (contactsData && contactsData.college_info) {
//         const address = encodeURIComponent(contactsData.college_info.address);
//         // Using generic Pakistan coordinates for fallback
//         const latitude = contactsData.college_info.map_coordinates.latitude || 31.5204; 
//         const longitude = contactsData.college_info.map_coordinates.longitude || 74.3587; 
//         const url = `https://www.google.com/maps/search/?api=1&query=${latitude},${longitude}(${address})`;
//         window.open(url, '_blank');
//     } else {
//         // Fallback coordinates for Lahore, Pakistan
//         const url = 'https://www.google.com/maps/search/?api=1&query=31.5204,74.3587';
//         window.open(url, '_blank');
//     }
// }

// Display Contacts Error
function displayContactsError() {
    const containers = ['coordinatorsContainer'];
    
    containers.forEach(containerId => {
        const container = document.getElementById(containerId);
        if (container) {
            container.innerHTML = `
                <div class="col-12 text-center">
                    <div class="alert alert-danger">
                        <i class="fas fa-exclamation-triangle me-2"></i>
                        There was a problem loading contact information. Please refresh the page.
                    </div>
                </div>
            `; // Changed from Hindi
        }
    });
    
    // Set fallback contact info (updated to Pakistani details)
    const fallbackInfo = {
        name: 'NITM - National Institute of Technology & Management',
        address: 'Defence Housing Authority (DHA), Lahore, Punjab - 54792, Pakistan',
        main_phone: '+92 42 XXXXXXX',
        email: 'info@nitm.edu.pk'
    };
    
    displayCollegeInfo(fallbackInfo);
}