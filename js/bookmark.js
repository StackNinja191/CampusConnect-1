

let allEvents = [];

document.addEventListener("DOMContentLoaded", function () {
  loadBookmarkedEvents();
  // Removed: updateBookmarkCount(); // Initial update when the page loads

  // Toggle view
  document.getElementById("gridViewBtn")?.addEventListener("click", () => {
    document.getElementById("bookmarksContainer").classList.remove("list-view");
  });

  document.getElementById("listViewBtn")?.addEventListener("click", () => {
    document.getElementById("bookmarksContainer").classList.add("list-view");
  });
});

// Load Bookmarked Events
async function loadBookmarkedEvents() {
  try {
    const response = await fetch("../data/events.json");
    const data = await response.json();
    allEvents = data.events;

    const bookmarkedIds = JSON.parse(localStorage.getItem("bookmarkedEvents")) || [];
    const bookmarkedEvents = allEvents.filter(ev => bookmarkedIds.includes(ev.id));

    const container = document.getElementById("bookmarksContainer");
    const noBookmarks = document.getElementById("noBookmarks");

    if (bookmarkedEvents.length === 0) {
      noBookmarks.style.display = "block";
      container.innerHTML = "";
      // Removed: updateBookmarkCount(); // Update count even if no bookmarks
      return;
    }

    noBookmarks.style.display = "none";
    let html = "";
    bookmarkedEvents.forEach(event => {
      html += `
        <div class="col-md-4 mb-4 event-card">
          <div class="card h-100">
            <img src="${event.image}" class="card-img-top" alt="${event.name}">
            <div class="card-body">
              <h5 class="card-title">${event.name}</h5>
              <p class="card-text">${event.description.substring(0, 100)}...</p>
              <p><i class="far fa-calendar"></i> ${event.date} | <i class="fas fa-map-marker-alt"></i> ${event.venue}</p>
              <button class="btn btn-sm btn-primary" onclick="showEventDetails(${event.id})">Details</button>
              <button class="btn btn-sm btn-danger" onclick="removeBookmark(${event.id})">Remove</button>
            </div>
          </div>
        </div>`;
    });
    container.innerHTML = html;

    // Removed: updateBookmarkCount();
  } catch (err) {
    console.error("Error loading bookmarks:", err);
  }
}

// Show Event Modal
function showEventDetails(eventId) {
  const event = allEvents.find(ev => ev.id === eventId);
  if (!event) return;

  document.getElementById("eventModalTitle").innerText = event.name;
  document.getElementById("eventModalImage").src = event.image;
  document.getElementById("eventModalDescription").innerText = event.description;
  document.getElementById("eventModalDate").innerText = event.date;
  document.getElementById("eventModalVenue").innerText = event.venue;

  const modal = new bootstrap.Modal(document.getElementById("eventModal"));
  modal.show();
}

// Remove Bookmark
function removeBookmark(eventId) {
  let saved = JSON.parse(localStorage.getItem("bookmarkedEvents")) || [];
  saved = saved.filter(id => id !== eventId);
  localStorage.setItem("bookmarkedEvents", JSON.stringify(saved));
  loadBookmarkedEvents(); // Reload events to update the display
  // Removed: updateBookmarkCount(); // Update the count immediately
}

// Removed:
// Update Bookmark Count (Navbar)
// function updateBookmarkCount() {
//   const saved = JSON.parse(localStorage.getItem("bookmarkedEvents")) || [];
//   const bookmarkCountElement = document.getElementById("bookmarkCount");
//   if (bookmarkCountElement) {
//     bookmarkCountElement.textContent = saved.length;
//   }
// }