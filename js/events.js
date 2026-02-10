// Events Page JavaScript
let allEvents = [];
let filteredEvents = [];
let currentView = 'grid';

// DOM Content Loaded
document.addEventListener('DOMContentLoaded', function() {
    initializeEventsPage();
});

// Initialize Events Page
function initializeEventsPage() {
    loadAllEvents();
    setupEventListeners();
}

// Load All Events
async function loadAllEvents() {
    try {
        const response = await fetch('../data/events.json');
        const data = await response.json();
        allEvents = data.events;
        filteredEvents = [...allEvents];
        
        displayEvents(filteredEvents);
        updateEventsCount();
        
    } catch (error) {
        console.error('Events load nahi ho sake:', error);
        displayEventsError();
    }
}

// Setup Event Listeners
function setupEventListeners() {
    // Search functionality
    const searchInput = document.getElementById('searchInput');
    if (searchInput) {
        searchInput.addEventListener('input', debounce(handleSearch, 300));
    }
    
    // Filter functionality
    const categoryFilter = document.getElementById('categoryFilter');
    const statusFilter = document.getElementById('statusFilter');
    const sortBy = document.getElementById('sortBy');
    
    if (categoryFilter) categoryFilter.addEventListener('change', applyFilters);
    if (statusFilter) statusFilter.addEventListener('change', applyFilters);
    if (sortBy) sortBy.addEventListener('change', applyFilters);
    
    // View toggle
    const gridView = document.getElementById('gridView');
    const listView = document.getElementById('listView');
    
    if (gridView) gridView.addEventListener('click', () => setView('grid'));
    if (listView) listView.addEventListener('click', () => setView('list'));
}

// Handle Search
function handleSearch() {
    const searchTerm = document.getElementById('searchInput').value.toLowerCase();
    
    if (searchTerm === '') {
        filteredEvents = [...allEvents];
    } else {
        filteredEvents = allEvents.filter(event => 
            event.name.toLowerCase().includes(searchTerm) ||
            event.description.toLowerCase().includes(searchTerm) ||
            event.venue.toLowerCase().includes(searchTerm) ||
            event.organizer.toLowerCase().includes(searchTerm)
        );
    }
    
    applyFilters();
}

// Apply Filters
function applyFilters() {
    let events = [...filteredEvents];
    
    // Category filter
    const categoryFilter = document.getElementById('categoryFilter');
    if (categoryFilter && categoryFilter.value !== 'all') {
        events = events.filter(event => event.category === categoryFilter.value);
    }
    
    // Status filter  
    const statusFilter = document.getElementById('statusFilter');
    if (statusFilter && statusFilter.value !== 'all') {
        events = events.filter(event => event.status === statusFilter.value);
    }
    
    // Sorting
    const sortBy = document.getElementById('sortBy');
    if (sortBy) {
        const sortField = sortBy.value;
        events = sortEvents(events, sortField);
    }
    
    displayEvents(events);
    updateEventsCount(events.length);
}

// Sort Events
function sortEvents(events, sortBy) {
    return events.sort((a, b) => {
        switch (sortBy) {
            case 'date':
                return new Date(a.date) - new Date(b.date);
            case 'name':
                return a.name.localeCompare(b.name);
            case 'category':
                return a.category.localeCompare(b.category);
            default:
                return 0;
        }
    });
}

// Display Events
function displayEvents(events) {
    const container = document.getElementById('eventsContainer');
    const noResults = document.getElementById('noResults');
    
    if (events.length === 0) {
        container.innerHTML = '';
        noResults.style.display = 'block';
        return;
    }
    
    noResults.style.display = 'none';
    
    if (currentView === 'grid') {
        displayEventsGrid(events, container);
    } else {
        displayEventsList(events, container);
    }
}

// Display Events in Grid View
function displayEventsGrid(events, container) {
    let eventsHTML = '';
    
    events.forEach(event => {
        const eventDate = formatDate(event.date);
        const categoryClass = `category-${event.category}`;
        const statusBadge = getStatusBadge(event.status);
        
        eventsHTML += `
            <div class="col-lg-4 col-md-6">
                <div class="event-card" data-event-id="${event.id}">
                    <div class="event-card-img" style="background-image: url('${event.image}');">
                        <span class="event-category ${categoryClass}">${getCategoryName(event.category)}</span>
                        ${statusBadge}
                    </div>
                    <div class="event-card-body">
                        <h5 class="event-title">${event.name}</h5>
                        <div class="event-date">
                            <i class="far fa-calendar me-2"></i>${eventDate}
                        </div>
                        <div class="event-venue">
                            <i class="fas fa-map-marker-alt me-2"></i>${event.venue}
                        </div>
                        <div class="event-time">
                            <i class="far fa-clock me-2"></i>${event.time}
                        </div>
                        <div class="event-description">
                            ${event.description}
                        </div>
                        <div class="d-flex justify-content-between align-items-center mt-3">
                            <small class="text-muted">
                                <i class="fas fa-user me-1"></i>${event.organizer}
                            </small>
                            <div class="event-actions">
                                <button class="btn btn-sm btn-outline-info me-2" onclick="showEventDetails(${event.id})">
                                    <i class="fas fa-info-circle me-1"></i>Details
                                </button>
                                <button class="btn btn-sm btn-outline-primary bookmark-btn" onclick="bookmarkEvent(${event.id})" data-event-id="${event.id}">
                                    <i class="far fa-bookmark me-1"></i>
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        `;
    });
    
    container.innerHTML = eventsHTML;
    updateBookmarkButtons();
}

// Display Events in List View
function displayEventsList(events, container) {
    let eventsHTML = '';
    
    events.forEach(event => {
        const eventDate = formatDate(event.date);
        const categoryClass = `category-${event.category}`;
        const statusBadge = getStatusBadge(event.status);
        
        eventsHTML += `
            <div class="col-12">
                <div class="event-list-item" data-event-id="${event.id}">
                    <div class="row align-items-center">
                        <div class="col-md-3">
                            <div class="event-list-img" style="background-image: url('${event.image}');">
                                <span class="event-category ${categoryClass}">${getCategoryName(event.category)}</span>
                                ${statusBadge}
                            </div>
                        </div>
                        <div class="col-md-9">
                            <div class="event-list-content">
                                <h5 class="event-title mb-2">${event.name}</h5>
                                <div class="event-meta mb-2">
                                    <span class="me-4"><i class="far fa-calendar me-1"></i>${eventDate}</span>
                                    <span class="me-4"><i class="far fa-clock me-1"></i>${event.time}</span>
                                    <span><i class="fas fa-map-marker-alt me-1"></i>${event.venue}</span>
                                </div>
                                <p class="event-description mb-2">${event.description}</p>
                                <div class="d-flex justify-content-between align-items-center">
                                    <small class="text-muted">
                                        <i class="fas fa-user me-1"></i>${event.organizer}
                                    </small>
                                    <div class="event-actions">
                                        <button class="btn btn-sm btn-outline-info me-2" onclick="showEventDetails(${event.id})">
                                            <i class="fas fa-info-circle me-1"></i>Details
                                        </button>
                                        <button class="btn btn-sm btn-outline-primary bookmark-btn" onclick="bookmarkEvent(${event.id})" data-event-id="${event.id}">
                                            <i class="far fa-bookmark me-1"></i>
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        `;
    });
    
    container.innerHTML = eventsHTML;
    updateBookmarkButtons();
}

// Get Status Badge
function getStatusBadge(status) {
    const badges = {
        'upcoming': '<span class="status-badge bg-success">Upcoming</span>',
        'ongoing': '<span class="status-badge bg-warning">Ongoing</span>',
        'past': '<span class="status-badge bg-secondary">Past</span>'
    };
    return badges[status] || '';
}

// Set View (Grid/List)
function setView(viewType) {
    currentView = viewType;
    
    const gridBtn = document.getElementById('gridView');
    const listBtn = document.getElementById('listView');
    
    if (viewType === 'grid') {
        gridBtn.classList.add('active');
        listBtn.classList.remove('active');
    } else {
        listBtn.classList.add('active');
        gridBtn.classList.remove('active');
    }
    
    // Re-display events with new view
    applyFilters();
}

// Show Event Details Modal
function showEventDetails(eventId) {
    const event = allEvents.find(e => e.id === eventId);
    if (!event) return;
    
    const modal = new bootstrap.Modal(document.getElementById('eventModal'));
    const modalTitle = document.getElementById('eventModalTitle');
    const modalBody = document.getElementById('eventModalBody');
    const bookmarkBtn = document.getElementById('bookmarkModalBtn');
    
    modalTitle.textContent = event.name;
    
    modalBody.innerHTML = `
        <div class="row">
            <div class="col-md-6">
                <img src="${event.image}" alt="${event.name}" class="img-fluid rounded mb-3">
            </div>
            <div class="col-md-6">
                <h6 class="text-primary">Event Details</h6>
                <div class="event-detail-item mb-2">
                    <strong><i class="far fa-calendar me-2"></i>Date:</strong> ${formatDate(event.date)}
                </div>
                <div class="event-detail-item mb-2">
                    <strong><i class="far fa-clock me-2"></i>Time:</strong> ${event.time}
                </div>
                <div class="event-detail-item mb-2">
                    <strong><i class="fas fa-map-marker-alt me-2"></i>Venue:</strong> ${event.venue}
                </div>
                <div class="event-detail-item mb-2">
                    <strong><i class="fas fa-tag me-2"></i>Category:</strong> ${getCategoryName(event.category)}
                </div>
                <div class="event-detail-item mb-2">
                    <strong><i class="fas fa-user me-2"></i>Organizer:</strong> ${event.organizer}
                </div>
                <div class="event-detail-item mb-2">
                    <strong><i class="fas fa-info-circle me-2"></i>Status:</strong> 
                    <span class="badge bg-${event.status === 'upcoming' ? 'success' : event.status === 'ongoing' ? 'warning' : 'secondary'}">${event.status}</span>
                </div>
            </div>
        </div>
        <hr>
        <div class="row">
            <div class="col-12">
                <h6 class="text-primary">Description</h6>
                <p>${event.description}</p>
            </div>
        </div>
    `;
    
    // Update bookmark button
    const bookmarkedEvents = JSON.parse(localStorage.getItem('bookmarkedEvents')) || [];
    const isBookmarked = bookmarkedEvents.includes(eventId);
    
    bookmarkBtn.innerHTML = isBookmarked ? 
        '<i class="fas fa-bookmark me-1"></i>Bookmarked' : 
        '<i class="far fa-bookmark me-1"></i>Bookmark';
    
    bookmarkBtn.className = isBookmarked ? 'btn btn-primary' : 'btn btn-outline-primary';
    
    bookmarkBtn.onclick = function() {
        bookmarkEvent(eventId);
        // Update modal button
        setTimeout(() => {
            const updated = JSON.parse(localStorage.getItem('bookmarkedEvents')) || [];
            const newState = updated.includes(eventId);
            bookmarkBtn.innerHTML = newState ? 
                '<i class="fas fa-bookmark me-1"></i>Bookmarked' : 
                '<i class="far fa-bookmark me-1"></i>Bookmark';
            bookmarkBtn.className = newState ? 'btn btn-primary' : 'btn btn-outline-primary';
        }, 100);
    };
    
    modal.show();
}

// Update Events Count
function updateEventsCount(count = null) {
    const countElement = document.getElementById('eventsCount');
    if (countElement) {
        const total = count !== null ? count : allEvents.length;
        countElement.textContent = `Total ${total} events found`;
    }
}

// Display Events Error
function displayEventsError() {
    const container = document.getElementById('eventsContainer');
    container.innerHTML = `
        <div class="col-12 text-center">
            <div class="alert alert-danger">
                <i class="fas fa-exclamation-triangle me-2"></i>
                Events load karne mein problem hui. Please page refresh kren.
            </div>
        </div>
    `;
}

// Bookmark Function

// Bookmark Event


function bookmarkEvent(eventId) {
    let bookmarkedEvents = JSON.parse(localStorage.getItem("bookmarkedEvents")) || [];

    if (bookmarkedEvents.includes(eventId)) {
        // remove if already bookmarked
        bookmarkedEvents = bookmarkedEvents.filter(id => id !== eventId);
    } else {
        bookmarkedEvents.push(eventId);
    }

    localStorage.setItem("bookmarkedEvents", JSON.stringify(bookmarkedEvents));
    updateBookmarkButtons();
    updateBookmarkCount();
}

// Update Bookmark Buttons UI
function updateBookmarkButtons() {
    const bookmarkedEvents = JSON.parse(localStorage.getItem("bookmarkedEvents")) || [];
    document.querySelectorAll(".bookmark-btn").forEach(btn => {
        const eventId = parseInt(btn.getAttribute("data-event-id"));
        if (bookmarkedEvents.includes(eventId)) {
            btn.innerHTML = '<i class="fas fa-bookmark me-1"></i>';
            btn.classList.add("btn-primary");
            btn.classList.remove("btn-outline-primary");
        } else {
            btn.innerHTML = '<i class="far fa-bookmark me-1"></i>';
            btn.classList.add("btn-outline-primary");
            btn.classList.remove("btn-primary");
        }
    });
}

// Update Bookmark Count in Navbar
function updateBookmarkCount() {
    const bookmarkedEvents = JSON.parse(localStorage.getItem("bookmarkedEvents")) || [];
    const countEl = document.getElementById("bookmarkCount");
    if (countEl) {
        countEl.textContent = bookmarkedEvents.length;
    }
}

// Initialize bookmark count on page load
document.addEventListener("DOMContentLoaded", updateBookmarkCount);




