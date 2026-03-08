// ===== FLIPBOOK FUNCTIONALITY =====

let currentPage = 1;
let totalPages = 0;

document.addEventListener('DOMContentLoaded', function() {
    initFlipbook();
});

function initFlipbook() {
    const pages = document.querySelectorAll('.page');
    totalPages = pages.length;
    
    document.getElementById('totalPages').textContent = totalPages;
    
    const prevBtn = document.getElementById('prevPage');
    const nextBtn = document.getElementById('nextPage');
    
    if (prevBtn && nextBtn) {
        prevBtn.addEventListener('click', () => navigatePage('prev'));
        nextBtn.addEventListener('click', () => navigatePage('next'));
    }
    
    // Keyboard navigation
    document.addEventListener('keydown', function(e) {
        if (e.key === 'ArrowLeft') {
            navigatePage('prev');
        } else if (e.key === 'ArrowRight') {
            navigatePage('next');
        }
    });
    
    updatePage();
}

function navigatePage(direction) {
    const pages = document.querySelectorAll('.page');
    
    if (direction === 'prev' && currentPage > 1) {
        currentPage--;
    } else if (direction === 'next' && currentPage < totalPages) {
        currentPage++;
    }
    
    updatePage();
}

function updatePage() {
    const pages = document.querySelectorAll('.page');
    const prevBtn = document.getElementById('prevPage');
    const nextBtn = document.getElementById('nextPage');
    
    // Hide all pages
    pages.forEach(page => page.classList.remove('active'));
    
    // Show current page
    const currentPageElement = document.querySelector(`.page[data-page="${currentPage}"]`);
    if (currentPageElement) {
        currentPageElement.classList.add('active');
    }
    
    // Update page counter
    document.getElementById('currentPage').textContent = currentPage;
    
    // Update button states
    if (prevBtn) {
        prevBtn.disabled = currentPage === 1;
    }
    if (nextBtn) {
        nextBtn.disabled = currentPage === totalPages;
    }
    
    // Update progress
    updateProgress();
    
    // Scroll to top
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

function updateProgress() {
    const progressBar = document.getElementById('progressBar');
    const progressPercent = document.getElementById('progressPercent');
    
    if (progressBar && progressPercent) {
        const progress = (currentPage / totalPages) * 100;
        progressBar.style.width = progress + '%';
        progressPercent.textContent = Math.round(progress);
    }
}

function goToPage(pageNumber) {
    if (pageNumber >= 1 && pageNumber <= totalPages) {
        currentPage = pageNumber;
        updatePage();
    }
}

// ===== SMOOTH SCROLL FOR FLIPBOOK =====
document.querySelectorAll('.flipbook a[href^="#"]').forEach(anchor => {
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

// ===== DOWNLOAD BUTTON =====
const downloadBtn = document.querySelector('.btn-download');
if (downloadBtn) {
    downloadBtn.addEventListener('click', function() {
        // Show download notification
        showNotification('Download akan segera dimulai...', 'info');
        
        // Simulate download (in real implementation, this would trigger actual PDF download)
        setTimeout(() => {
            showNotification('Materi berhasil didownload!', 'success');
        }, 1500);
    });
}

// ===== NOTIFICATION SYSTEM =====
function showNotification(message, type = 'info') {
    // Remove existing notification
    const existingNotification = document.querySelector('.notification');
    if (existingNotification) {
        existingNotification.remove();
    }
    
    // Create notification
    const notification = document.createElement('div');
    notification.className = `notification notification-${type}`;
    notification.innerHTML = `
        <span>${message}</span>
        <button onclick="this.parentElement.remove()">✕</button>
    `;
    
    // Add styles
    const style = document.createElement('style');
    style.textContent = `
        .notification {
            position: fixed;
            top: 100px;
            right: 20px;
            padding: 1rem 1.5rem;
            background: var(--white);
            border-radius: 10px;
            box-shadow: var(--shadow-lg);
            display: flex;
            align-items: center;
            gap: 1rem;
            z-index: 9999;
            animation: slideIn 0.3s ease;
        }
        
        @keyframes slideIn {
            from {
                transform: translateX(400px);
                opacity: 0;
            }
            to {
                transform: translateX(0);
                opacity: 1;
            }
        }
        
        .notification-info {
            border-left: 4px solid #2196f3;
        }
        
        .notification-success {
            border-left: 4px solid #4caf50;
        }
        
        .notification-error {
            border-left: 4px solid #f44336;
        }
        
        .notification button {
            background: none;
            border: none;
            font-size: 1.2rem;
            cursor: pointer;
            color: var(--text-light);
        }
        
        .notification button:hover {
            color: var(--text-dark);
        }
    `;
    
    if (!document.querySelector('style[data-notification-style]')) {
        style.setAttribute('data-notification-style', 'true');
        document.head.appendChild(style);
    }
    
    document.body.appendChild(notification);
    
    // Auto remove after 5 seconds
    setTimeout(() => {
        if (notification.parentElement) {
            notification.style.animation = 'slideOut 0.3s ease';
            setTimeout(() => notification.remove(), 300);
        }
    }, 5000);
}

// Add slideOut animation
const slideOutStyle = document.createElement('style');
slideOutStyle.textContent = `
    @keyframes slideOut {
        to {
            transform: translateX(400px);
            opacity: 0;
        }
    }
`;
document.head.appendChild(slideOutStyle);

// ===== PAGE BOOKMARKS =====
function bookmarkPage() {
    const bookmarkedPages = JSON.parse(localStorage.getItem('bookmarkedPages') || '[]');
    
    if (bookmarkedPages.includes(currentPage)) {
        // Remove bookmark
        const index = bookmarkedPages.indexOf(currentPage);
        bookmarkedPages.splice(index, 1);
        showNotification('Bookmark dihapus', 'info');
    } else {
        // Add bookmark
        bookmarkedPages.push(currentPage);
        showNotification('Halaman di-bookmark!', 'success');
    }
    
    localStorage.setItem('bookmarkedPages', JSON.stringify(bookmarkedPages));
}

// ===== READING PROGRESS TRACKING =====
function trackReadingProgress() {
    const progressData = {
        lastPage: currentPage,
        timestamp: new Date().toISOString(),
        totalPages: totalPages
    };
    
    const pagePath = window.location.pathname;
    localStorage.setItem(`reading_progress_${pagePath}`, JSON.stringify(progressData));
}

// Save progress when changing pages
setInterval(trackReadingProgress, 5000);

// Restore progress on page load
function restoreReadingProgress() {
    const pagePath = window.location.pathname;
    const savedProgress = localStorage.getItem(`reading_progress_${pagePath}`);
    
    if (savedProgress) {
        const progressData = JSON.parse(savedProgress);
        if (progressData.lastPage > 1) {
            const restore = confirm(`Lanjutkan dari halaman ${progressData.lastPage}?`);
            if (restore) {
                goToPage(progressData.lastPage);
            }
        }
    }
}

// Check for saved progress after a short delay
setTimeout(restoreReadingProgress, 1000);

// ===== PRINT FUNCTIONALITY =====
function printPage() {
    window.print();
}

// ===== FULLSCREEN MODE =====
function toggleFullscreen() {
    const flipbookContainer = document.querySelector('.flipbook-container');
    
    if (!document.fullscreenElement) {
        flipbookContainer.requestFullscreen().catch(err => {
            console.log('Fullscreen error:', err);
        });
    } else {
        document.exitFullscreen();
    }
}

// ===== TEXT SIZE ADJUSTMENT =====
let textSize = 100; // percentage

function adjustTextSize(action) {
    const pageContent = document.querySelectorAll('.page-content');
    
    if (action === 'increase' && textSize < 150) {
        textSize += 10;
    } else if (action === 'decrease' && textSize > 70) {
        textSize -= 10;
    } else if (action === 'reset') {
        textSize = 100;
    }
    
    pageContent.forEach(content => {
        content.style.fontSize = textSize + '%';
    });
    
    showNotification(`Ukuran teks: ${textSize}%`, 'info');
}

// ===== SEARCH FUNCTIONALITY =====
function searchContent(query) {
    if (!query) return;
    
    const pages = document.querySelectorAll('.page');
    const results = [];
    
    pages.forEach((page, index) => {
        const content = page.textContent.toLowerCase();
        if (content.includes(query.toLowerCase())) {
            results.push(index + 1);
        }
    });
    
    if (results.length > 0) {
        showNotification(`Ditemukan di ${results.length} halaman`, 'success');
        goToPage(results[0]);
    } else {
        showNotification('Tidak ditemukan hasil', 'info');
    }
}

// ===== NOTES FUNCTIONALITY =====
function addNote() {
    const note = prompt('Tambahkan catatan untuk halaman ini:');
    if (note) {
        const notes = JSON.parse(localStorage.getItem('pageNotes') || '{}');
        const pageKey = `${window.location.pathname}_page_${currentPage}`;
        notes[pageKey] = {
            note: note,
            timestamp: new Date().toISOString()
        };
        localStorage.setItem('pageNotes', JSON.stringify(notes));
        showNotification('Catatan disimpan!', 'success');
    }
}

function viewNotes() {
    const notes = JSON.parse(localStorage.getItem('pageNotes') || '{}');
    const pageKey = `${window.location.pathname}_page_${currentPage}`;
    
    if (notes[pageKey]) {
        alert(`Catatan Anda:\n\n${notes[pageKey].note}\n\nDisimpan pada: ${new Date(notes[pageKey].timestamp).toLocaleString()}`);
    } else {
        showNotification('Belum ada catatan di halaman ini', 'info');
    }
}

console.log('📖 Flipbook loaded successfully!');
console.log(`Total pages: ${totalPages}`);

// ==========================================
// VISITOR COUNTER
// ==========================================

function updateVisitorCount() {
    const today = new Date().toDateString();
    const lastVisit = localStorage.getItem('lastVisit');
    
    if (lastVisit !== today) {
        let totalVisitors = parseInt(localStorage.getItem('totalVisitors') || 0);
        totalVisitors++;
        localStorage.setItem('totalVisitors', totalVisitors);
        localStorage.setItem('lastVisit', today);
    }
    
    const count = localStorage.getItem('totalVisitors') || 0;
    document.getElementById('visitorCount').textContent = count;
    animateCounter('visitorCount', 0, parseInt(count), 1000);
}

function animateCounter(elementId, start, end, duration) {
    const element = document.getElementById(elementId);
    const range = end - start;
    const increment = range / (duration / 16);
    let current = start;
    
    const timer = setInterval(() => {
        current += increment;
        if (current >= end) {
            element.textContent = end;
            clearInterval(timer);
        } else {
            element.textContent = Math.floor(current);
        }
    }, 16);
}

// ==========================================
// LIKE SYSTEM (TANPA UNLIKE)
// ==========================================

window.addEventListener('load', function() {
    updateVisitorCount();
    updateLikeDisplay();
});

function addLike() {
    // Cek apakah sudah pernah like
    let hasLiked = localStorage.getItem('userLiked') === 'true';
    
    // Jika sudah like, tidak bisa like lagi
    if (hasLiked) {
        return;
    }
    
    const likeBtn = document.getElementById('likeBtn');
    const likeText = document.getElementById('likeText');
    const likeIcon = likeBtn.querySelector('i');
    
    // Tambah count
    let count = parseInt(localStorage.getItem('likeCount') || 0);
    count++;
    
    // Simpan status like
    localStorage.setItem('userLiked', 'true');
    localStorage.setItem('likeCount', count);
    
    // Update tampilan
    likeBtn.classList.add('liked');
    likeIcon.classList.remove('far');
    likeIcon.classList.add('fas');
    likeText.textContent = 'Disukai';
    
    // Animasi
    likeBtn.style.animation = 'pulse 0.5s ease';
    likeIcon.style.animation = 'heartBeat 0.5s ease';
    
    // Animasi hati terbang
    createFloatingHearts(likeBtn);
    
    // Update counter
    updateLikeDisplay();
}

function updateLikeDisplay() {
    const likeBtn = document.getElementById('likeBtn');
    const likeCount = document.getElementById('likeCount');
    const likeText = document.getElementById('likeText');
    const likeIcon = likeBtn.querySelector('i');
    
    let hasLiked = localStorage.getItem('userLiked') === 'true';
    let count = parseInt(localStorage.getItem('likeCount') || 0);
    
    likeCount.textContent = count;
    
    if (hasLiked) {
        likeBtn.classList.add('liked');
        likeIcon.classList.remove('far');
        likeIcon.classList.add('fas');
        likeText.textContent = 'Disukai';
    } else {
        likeBtn.classList.remove('liked');
        likeIcon.classList.remove('fas');
        likeIcon.classList.add('far');
        likeText.textContent = 'Suka';
    }
}

function createFloatingHearts(button) {
    const rect = button.getBoundingClientRect();
    const heartBurst = document.getElementById('heartBurst');
    
    for (let i = 0; i < 6; i++) {
        const heart = document.createElement('div');
        heart.classList.add('floating-heart');
        heart.innerHTML = '❤️';
        
        const randomX = (Math.random() - 0.5) * 80;
        heart.style.left = rect.left + rect.width/2 + randomX + 'px';
        heart.style.top = rect.top + 'px';
        
        heartBurst.appendChild(heart);
        setTimeout(() => heart.remove(), 1500);
    }
}