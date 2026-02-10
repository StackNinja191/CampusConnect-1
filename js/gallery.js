// gallery/gallery.js

let galleryData = [];
let filteredGallery = [];
let currentView = 'masonry';

document.addEventListener('DOMContentLoaded', () => {
  loadGalleryData();
  setupFilters();
});

async function loadGalleryData() {
  try {
    const response = await fetch('../data/gallery.json');
    const data = await response.json();
    galleryData = data.gallery;
    filteredGallery = [...galleryData];
    displayGallery();
  } catch (err) {
    console.error("Failed to load gallery:", err);
    document.getElementById('galleryContainer').innerHTML = '<div class="col-12 text-center text-danger">Error loading gallery data</div>';
  }
}

function setupFilters() {
  document.getElementById('yearFilter').addEventListener('change', applyFilters);
  document.getElementById('categoryFilter').addEventListener('change', applyFilters);

  document.getElementById('masonryView').addEventListener('click', () => {
    currentView = 'masonry';
    toggleViewButtons();
    displayGallery();
  });

  document.getElementById('gridView').addEventListener('click', () => {
    currentView = 'grid';
    toggleViewButtons();
    displayGallery();
  });
}

function applyFilters() {
  const year = document.getElementById('yearFilter').value;
  const category = document.getElementById('categoryFilter').value;

  filteredGallery = galleryData.filter(item => {
    return (year === 'all' || item.year === year) &&
           (category === 'all' || item.category === category);
  });

  displayGallery();
}

function toggleViewButtons() {
  document.getElementById('masonryView').classList.toggle('active', currentView === 'masonry');
  document.getElementById('gridView').classList.toggle('active', currentView === 'grid');
}

function displayGallery() {
  const container = document.getElementById('galleryContainer');
  if (!filteredGallery.length) {
    container.innerHTML = `<div class="col-12 text-center"><p>No images found for selected filters.</p></div>`;
    return;
  }

  let html = '';
  filteredGallery.forEach(item => {
    item.images.forEach(img => {
      html += `
        <div class="${currentView === 'grid' ? 'col-md-4' : 'col-md-6'} mb-4">
          <div class="gallery-item" data-bs-toggle="modal" data-bs-target="#imageModal"
               onclick="showModal('${img.url}', '${img.caption}', '${item.event_name}')">
            <img src="${img.url}" alt="${img.caption}" class="img-fluid rounded shadow-sm" />
            <div class="mt-2 small text-muted">${item.event_name} • ${item.year}</div>
          </div>
        </div>
      `;
    });
  });

  container.innerHTML = html;
}

window.showModal = (url, caption, title) => {
  document.getElementById('modalImage').src = url;
  document.getElementById('imageModalTitle').textContent = title;
  document.getElementById('imageCaption').textContent = caption;
};
