// Feedback Page JavaScript

// DOM Content Loaded
document.addEventListener('DOMContentLoaded', function() {
    initializeFeedbackPage();
});

// Initialize Feedback Page
function initializeFeedbackPage() {
    setupRatingSystem();
    setupFormValidation();
}

// Setup Star Rating System
function setupRatingSystem() {
    const stars = document.querySelectorAll('.rating-stars i');
    const ratingInput = document.getElementById('rating');
    const ratingText = document.querySelector('.rating-text');
    
    stars.forEach((star, index) => {
        star.addEventListener('click', function() {
            const rating = index + 1;
            ratingInput.value = rating;
            
            // Update star display
            stars.forEach((s, i) => {
                if (i < rating) {
                    s.classList.remove('far');
                    s.classList.add('fas');
                    s.style.color = '#ffc107';
                } else {
                    s.classList.remove('fas');
                    s.classList.add('far');
                    s.style.color = '#dee2e6';
                }
            });
            
            // Update rating text
            const ratingTexts = {
                1: 'Very Poor - Very bad experience',
                2: 'Poor - Needs improvement',
                3: 'Average - Okay, but could be better',
                4: 'Good - Had a good experience',
                5: 'Excellent - Absolutely wonderful!'
            };
            
            ratingText.textContent = ratingTexts[rating];
            ratingText.style.color = rating >= 4 ? '#198754' : rating >= 3 ? '#ffc107' : '#dc3545';
        });
        
        // Hover effect
        star.addEventListener('mouseenter', function() {
            const rating = index + 1;
            stars.forEach((s, i) => {
                if (i < rating) {
                    s.style.color = '#ffc107';
                } else {
                    s.style.color = '#dee2e6';
                }
            });
        });
    });
    
    // Reset on mouse leave
    const ratingContainer = document.querySelector('.rating-stars');
    ratingContainer.addEventListener('mouseleave', function() {
        const currentRating = parseInt(ratingInput.value) || 0;
        stars.forEach((s, i) => {
            if (i < currentRating) {
                s.style.color = '#ffc107';
            } else {
                s.style.color = '#dee2e6';
            }
        });
    });
}

// Setup Form Validation
function setupFormValidation() {
    const form = document.getElementById('feedbackForm');
    
    form.addEventListener('submit', function(event) {
        event.preventDefault();
        
        if (validateFeedbackForm()) {
            submitFeedback();
        }
    });
    
    // Real-time validation
    const requiredFields = form.querySelectorAll('[required]');
    requiredFields.forEach(field => {
        field.addEventListener('blur', function() {
            validateField(this);
        });
        
        field.addEventListener('input', function() {
            if (this.classList.contains('is-invalid')) {
                validateField(this);
            }
        });
    });
}

// Validate Individual Field
function validateField(field) {
    const value = field.value.trim();
    let isValid = true;
    let message = '';
    
    // Check if required field is empty
    if (field.hasAttribute('required') && value === '') {
        isValid = false;
        message = 'This field is required';
    }
    
    // Email validation
    if (field.type === 'email' && value !== '') {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(value)) {
            isValid = false;
            message = 'Please enter a valid email address';
        }
    }
    
    // Phone validation
    if (field.id === 'phone' && value !== '') {
        const phoneRegex = /^[+]?[\d\s-()]+$/;
        if (!phoneRegex.test(value) || value.length < 10) {
            isValid = false;
            message = 'Please enter a valid phone number';
        }
    }
    
    // Rating validation
    if (field.id === 'rating') {
        const rating = parseInt(value);
        if (!rating || rating < 1 || rating > 5) {
            isValid = false;
            message = 'Please provide a rating';
        }
    }
    
    // Message length validation
    if (field.id === 'message' && value !== '') {
        if (value.length < 10) {
            isValid = false;
            message = 'Message should be at least 10 characters long';
        }
    }
    
    // Update field styling
    if (isValid) {
        field.classList.remove('is-invalid');
        field.classList.add('is-valid');
    } else {
        field.classList.remove('is-valid');
        field.classList.add('is-invalid');
        
        // Update error message
        const feedback = field.parentNode.querySelector('.invalid-feedback');
        if (feedback) {
            feedback.textContent = message;
        }
    }
    
    return isValid;
}

// Validate Entire Form
function validateFeedbackForm() {
    const form = document.getElementById('feedbackForm');
    const requiredFields = form.querySelectorAll('[required]');
    let isFormValid = true;
    
    requiredFields.forEach(field => {
        if (!validateField(field)) {
            isFormValid = false;
        }
    });
    
    return isFormValid;
}

// Submit Feedback (Demo)
function submitFeedback() {
    const form = document.getElementById('feedbackForm');
    const formData = new FormData(form);
    
    // Show loading state
    const submitBtn = form.querySelector('button[type="submit"]');
    const originalText = submitBtn.innerHTML;
    submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin me-2"></i>Submitting...';
    submitBtn.disabled = true;
    
    // Simulate submission (since this is demo)
    setTimeout(() => {
        // Reset button
        submitBtn.innerHTML = originalText;
        submitBtn.disabled = false;
        
        // Show success message
        showSuccessMessage();
        
        // Reset form after success
        setTimeout(() => {
            resetFeedbackForm();
        }, 2000);
        
    }, 2000);
}

// Show Success Message
function showSuccessMessage() {
    // Remove existing alerts
    const existingAlerts = document.querySelectorAll('.feedback-success-alert');
    existingAlerts.forEach(alert => alert.remove());
    
    const successAlert = document.createElement('div');
    successAlert.className = 'alert alert-success feedback-success-alert';
    successAlert.innerHTML = `
        <div class="d-flex align-items-center">
            <i class="fas fa-check-circle fa-2x me-3"></i>
            <div>
                <h5 class="mb-1">Feedback Successfully Submitted!</h5>
                <p class="mb-0">Your feedback has been received. Our team will review it and take appropriate action.</p>
            </div>
        </div>
    `;
    
    // Insert before form
    const formCard = document.querySelector('.feedback-card');
    formCard.parentNode.insertBefore(successAlert, formCard);
    
    // Scroll to success message
    successAlert.scrollIntoView({ behavior: 'smooth', block: 'center' });
    
    // Auto remove after 5 seconds
    setTimeout(() => {
        if (successAlert && successAlert.parentNode) {
            successAlert.remove();
        }
    }, 5000);
}

// Reset Feedback Form
function resetFeedbackForm() {
    const form = document.getElementById('feedbackForm');
    
    // Reset form fields
    form.reset();
    
    // Reset validation states
    const validatedFields = form.querySelectorAll('.is-valid, .is-invalid');
    validatedFields.forEach(field => {
        field.classList.remove('is-valid', 'is-invalid');
    });
    
    // Reset star rating
    const stars = document.querySelectorAll('.rating-stars i');
    const ratingText = document.querySelector('.rating-text');
    
    stars.forEach(star => {
        star.classList.remove('fas');
        star.classList.add('far');
        star.style.color = '#dee2e6';
    });
    
    ratingText.textContent = 'Click to rate';
    ratingText.style.color = '';
    
    document.getElementById('rating').value = '';
}

// Auto-save draft functionality
function setupAutoSave() {
    const form = document.getElementById('feedbackForm');
    const fields = form.querySelectorAll('input, select, textarea');
    
    fields.forEach(field => {
        field.addEventListener('input', debounce(function() {
            saveDraft();
        }, 1000));
    });
    
    // Load draft on page load
    loadDraft();
}

// Save Draft to Local Storage
function saveDraft() {
    const form = document.getElementById('feedbackForm');
    const formData = new FormData(form);
    const draft = {};
    
    for (let [key, value] of formData.entries()) {
        draft[key] = value;
    }
    
    localStorage.setItem('feedbackDraft', JSON.stringify(draft));
}

// Load Draft from Local Storage
function loadDraft() {
    const draft = localStorage.getItem('feedbackDraft');
    if (!draft) return;
    
    try {
        const draftData = JSON.parse(draft);
        const form = document.getElementById('feedbackForm');
        
        Object.keys(draftData).forEach(key => {
            const field = form.querySelector(`[name="${key}"]`);
            if (field) {
                field.value = draftData[key];
                
                // Handle rating stars
                if (key === 'rating') {
                    const rating = parseInt(draftData[key]);
                    if (rating >= 1 && rating <= 5) {
                        const event = new Event('click');
                        const star = document.querySelector(`[data-rating="${rating}"]`);
                        if (star) {
                            star.dispatchEvent(event);
                        }
                    }
                }
            }
        });
        
    } catch (error) {
        console.error('Error loading draft:', error);
    }
}

// Clear Draft
function clearDraft() {
    localStorage.removeItem('feedbackDraft');
}

// Initialize auto-save after DOM load
document.addEventListener('DOMContentLoaded', function() {
    setTimeout(setupAutoSave, 1000);
});