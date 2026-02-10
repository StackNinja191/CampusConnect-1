

// Global Variables
let eventsData = [];

// DOM Content Loaded Event
document.addEventListener('DOMContentLoaded', function() {
    initializeApp();
});

// Initialize Application
function initializeApp() {
    loadEventTicker(); // <-- Added call for the ticker
    loadUpcomingEvents();
    initializeCounters();
    initializeScrollEffects();
    initializeNavigation();
}

// Load events for the highlight ticker
async function loadEventTicker() {
  try {
    // Corrected path relative to main.js
    const response = await fetch('../data/main.json');
    const data = await response.json();
    const ticker = document.getElementById('eventTicker');

    if (data && data.upcoming_events && data.upcoming_events.length > 0) {
      ticker.innerHTML = data.upcoming_events
        .map(event => `<span>${event.event}</span>`)
        .join(' • ');
    } else {
      ticker.innerHTML = `<span>No upcoming events found.</span>`;
    }
  } catch (error) {
    console.error('Error loading ticker events:', error);
    document.getElementById('eventTicker').innerHTML = `<span>Error loading events.</span>`;
  }
}

// Load Upcoming Events for Home Page Cards
async function loadUpcomingEvents() {
    try {
        // Corrected path relative to main.js
        const response = await fetch('../data/events.json');
        const data = await response.json();
        eventsData = data.events;
        
        // Filter upcoming events
        const upcomingEvents = eventsData.filter(event => event.status === 'upcoming').slice(0, 3);
        
        displayUpcomingEvents(upcomingEvents);
    } catch (error) {
        console.error('Failed to load events:', error);
        displayErrorMessage();
    }
}

// Display Upcoming Events
function displayUpcomingEvents(events) {
    const container = document.getElementById('upcomingEventsContainer');
    
    if (events.length === 0) {
        container.innerHTML = `
            <div class="col-12 text-center">
                <div class="alert alert-info">
                    <i class="fas fa-info-circle me-2"></i>
                    No upcoming events at the moment. New events will be announced soon!
                </div>
            </div>
        `;
        return;
    }
    
    let eventsHTML = '';
    
    events.forEach(event => {
        const eventDate = formatDate(event.date);
        const categoryClass = `category-${event.category}`;
        
        eventsHTML += `
            <div class="col-lg-4 col-md-6">
                <div class="event-card">
                    <div class="event-card-img" style="background-image: url('${event.image}');">
                        <span class="event-category ${categoryClass}">${getCategoryName(event.category)}</span>
                    </div>
                    <div class="event-card-body">
                        <h5 class="event-title">${event.name}</h5>
                        <div class="event-date">
                            <i class="far fa-calendar me-2"></i>${eventDate}
                        </div>
                        <div class="event-venue">
                            <i class="fas fa-map-marker-alt me-2"></i>${event.venue}
                        </div>
                        <div class="event-description">
                            ${event.description}
                        </div>
                        <div class="d-flex justify-content-between align-items-center">
                            <small class="text-muted">
                                <i class="fas fa-user me-1"></i>${event.organizer}
                            </small>
                            <button class="btn btn-sm btn-outline-primary" onclick="bookmarkEvent(${event.id})">
                                <i class="far fa-bookmark me-1"></i>Save
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        `;
    });
    
    container.innerHTML = eventsHTML;
}

// Display Error Message
function displayErrorMessage() {
    const container = document.getElementById('upcomingEventsContainer');
    container.innerHTML = `
        <div class="col-12 text-center">
            <div class="alert alert-danger">
                <i class="fas fa-exclamation-triangle me-2"></i>
                There was a problem loading events. Please refresh the page.
            </div>
        </div>
    `;
}

// Format Date
function formatDate(dateString) {
    const options = { 
        year: 'numeric', 
        month: 'long', 
        day: 'numeric' 
    };
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', options); 
}

// Get Category Name
function getCategoryName(category) {
    const categories = {
        'technical': 'Technical',
        'cultural': 'Cultural', 
        'sports': 'Sports',
        'academic': 'Academic',
        'departmental': 'Departmental'
    };
    return categories[category] || category;
}

// Bookmark Event Function
function bookmarkEvent(eventId) {
    let bookmarkedEvents = JSON.parse(localStorage.getItem('bookmarkedEvents')) || [];
    
    if (bookmarkedEvents.includes(eventId)) {
        bookmarkedEvents = bookmarkedEvents.filter(id => id !== eventId);
        showNotification('Event removed from bookmarks', 'info');
    } else {
        bookmarkedEvents.push(eventId);
        showNotification('Event bookmarked successfully', 'success');
    }
    
    localStorage.setItem('bookmarkedEvents', JSON.stringify(bookmarkedEvents));
    updateBookmarkButtons();
}

// Update Bookmark Buttons
function updateBookmarkButtons() {
    const bookmarkedEvents = JSON.parse(localStorage.getItem('bookmarkedEvents')) || [];
    const bookmarkButtons = document.querySelectorAll('[onclick*="bookmarkEvent"]');
    
    bookmarkButtons.forEach(button => {
        const eventId = parseInt(button.getAttribute('onclick').match(/\d+/)[0]);
        const icon = button.querySelector('i');
        
        if (bookmarkedEvents.includes(eventId)) {
            icon.className = 'fas fa-bookmark me-1';
            button.classList.remove('btn-outline-primary');
            button.classList.add('btn-primary');
        } else {
            icon.className = 'far fa-bookmark me-1';
            button.classList.remove('btn-primary');
            button.classList.add('btn-outline-primary');
        }
    });
}

// Show Notification
function showNotification(message, type = 'info') {
    const existingNotifications = document.querySelectorAll('.custom-notification');
    existingNotifications.forEach(notification => notification.remove());
    
    const notification = document.createElement('div');
    notification.className = `custom-notification alert alert-${type} alert-dismissible fade show`;
    notification.style.cssText = `
        position: fixed;
        top: 100px;
        right: 20px;
        z-index: 9999;
        max-width: 300px;
        box-shadow: 0 5px 15px rgba(0,0,0,0.1);
    `;
    
    notification.innerHTML = `
        <div class="d-flex align-items-center">
            <i class="fas fa-${type === 'success' ? 'check-circle' : 'info-circle'} me-2"></i>
            <span>${message}</span>
            <button type="button" class="btn-close" data-bs-dismiss="alert"></button>
        </div>
    `;
    
    document.body.appendChild(notification);
    
    setTimeout(() => {
        if (notification && notification.parentNode) {
            notification.remove();
        }
    }, 3000);
}

// Initialize Counters Animation
function initializeCounters() {
    const counters = document.querySelectorAll('.stat-number');
    const observerOptions = {
        threshold: 0.7
    };
    
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                animateCounter(entry.target);
                observer.unobserve(entry.target);
            }
        });
    }, observerOptions);
    
    counters.forEach(counter => {
        observer.observe(counter);
    });
}

// Animate Counter
function animateCounter(counter) {
    const target = parseInt(counter.getAttribute('data-count'));
    const increment = target / 50;
    let current = 0;
    
    const timer = setInterval(() => {
        current += increment;
        if (current >= target) {
            current = target;
            clearInterval(timer);
        }
        counter.textContent = Math.floor(current);
    }, 40);
}

// Initialize Scroll Effects
function initializeScrollEffects() {
    const scrollTopBtn = createScrollTopButton();
    
    window.addEventListener('scroll', () => {
        if (window.pageYOffset > 300) {
            scrollTopBtn.style.display = 'block';
        } else {
            scrollTopBtn.style.display = 'none';
        }
        
        const navbar = document.querySelector('.navbar');
        if (window.pageYOffset > 100) {
            navbar.style.background = 'rgba(33, 37, 41, 0.98)';
        } else {
            navbar.style.background = 'rgba(33, 37, 41, 0.95)';
        }
    });
}

// Create Scroll to Top Button
function createScrollTopButton() {
    const button = document.createElement('button');
    button.className = 'scroll-top';
    button.innerHTML = '<i class="fas fa-chevron-up"></i>';
    button.addEventListener('click', () => {
        window.scrollTo({
            top: 0,
            behavior: 'smooth'
        });
    });
    document.body.appendChild(button);
    return button;
}

// Initialize Navigation
function initializeNavigation() {
    const currentPage = window.location.pathname;
    const navLinks = document.querySelectorAll('.nav-link');
    
    navLinks.forEach(link => {
        if (link.getAttribute('href') === currentPage || 
            (currentPage.includes('index.html') && link.getAttribute('href') === 'index.html') ||
            (currentPage === '/' && link.getAttribute('href') === 'index.html')) {
            link.classList.add('active');
        }
    });
    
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

// Utility Functions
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

// Search functionality (for future pages)
function performSearch(query, data) {
    return data.filter(item => 
        item.name.toLowerCase().includes(query.toLowerCase()) ||
        item.description.toLowerCase().includes(query.toLowerCase()) ||
        item.category.toLowerCase().includes(query.toLowerCase())
    );
}

// Filter functionality (for future pages)
function filterByCategory(category, data) {
    if (category === 'all') return data;
    return data.filter(item => item.category === category);
}

// Sort functionality (for future pages)
function sortData(data, sortBy, order = 'asc') {
    return data.sort((a, b) => {
        let aValue = a[sortBy];
        let bValue = b[sortBy];
        
        if (sortBy === 'date') {
            aValue = new Date(aValue);
            bValue = new Date(bValue);
        }
        
        if (order === 'asc') {
            return aValue > bValue ? 1 : -1;
        } else {
            return aValue < bValue ? 1 : -1;
        }
    });
}

// Initialize bookmark buttons after events load
document.addEventListener('DOMContentLoaded', function() {
    setTimeout(updateBookmarkButtons, 1000);
});

// Removed:
// bookmarkEvent

  // Update Bookmark Count (Navbar)
//   function updateBookmarkCount() {
//     const saved = JSON.parse(localStorage.getItem("bookmarkedEvents")) || [];
//     document.getElementById("bookmarkCount").textContent = saved.length;
//   }

  // Jab page load ho to count update ho jaye
//   document.addEventListener("DOMContentLoaded", updateBookmarkCount);


  // main.js

document.addEventListener("DOMContentLoaded", function() {
    // Other initializations if any
    // Removed: updateBookmarkCount(); // Ensure count is updated on page load for all pages
});


// Removed:
// Function to update bookmark count in the navbar across all pages
// function updateBookmarkCount() {
//     const saved = JSON.parse(localStorage.getItem("bookmarkedEvents")) || [];
//     const bookmarkCountElement = document.getElementById("bookmarkCount");
//     if (bookmarkCountElement) {
//         bookmarkCountElement.textContent = saved.length;
//     }
// }

// You might have other functions in main.js
// For example, for the event ticker or stats animation
// loadUpcomingEventsTicker();
// animateStats();

// Add any other global functions here