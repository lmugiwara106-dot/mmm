// ==========================================
// FIREBASE - VISITOR COUNTER
// ==========================================

function updateVisitorCount() {
    const visitorRef = database.ref('stats/visitors');
    
    // Cek apakah user sudah pernah visit hari ini
    const today = new Date().toDateString();
    const lastVisit = localStorage.getItem('lastVisit');
    const userId = getUserId(); // Generate unique user ID
    
    if (lastVisit !== today) {
        // Increment visitor count
        visitorRef.transaction((currentCount) => {
            return (currentCount || 0) + 1;
        });
        
        // Save user visit
        database.ref(`visitors/${userId}`).set({
            lastVisit: today,
            timestamp: firebase.database.ServerValue.TIMESTAMP
        });
        
        localStorage.setItem('lastVisit', today);
    }
    
    // Listen to visitor count updates (real-time)
    visitorRef.on('value', (snapshot) => {
        const count = snapshot.val() || 0;
        const element = document.getElementById('visitorCount');
        if (element) {
            animateCounter('visitorCount', 0, count, 2000);
        }
    });
}

// ==========================================
// FIREBASE - LIKE SYSTEM
// ==========================================

function initializeLikeSystem() {
    const likeRef = database.ref('stats/likes');
    const userId = getUserId();
    const userLikeRef = database.ref(`likes/${userId}`);
    
    // Check if user already liked
    userLikeRef.once('value', (snapshot) => {
        const hasLiked = snapshot.exists();
        updateLikeButtonState(hasLiked);
    });
    
    // Listen to like count updates (real-time)
    likeRef.on('value', (snapshot) => {
        const count = snapshot.val() || 0;
        const element = document.getElementById('likeCount');
        if (element) {
            animateCounter('likeCount', 0, count, 2000);
        }
    });
}

function addLike() {
    const userId = getUserId();
    const likeRef = database.ref('stats/likes');
    const userLikeRef = database.ref(`likes/${userId}`);
    
    // Check if user already liked
    userLikeRef.once('value', (snapshot) => {
        if (snapshot.exists()) {
            alert('Anda sudah memberikan suka sebelumnya! 😊');
            return;
        }
        
        // Increment like count
        likeRef.transaction((currentCount) => {
            return (currentCount || 0) + 1;
        });
        
        // Save user like
        userLikeRef.set({
            timestamp: firebase.database.ServerValue.TIMESTAMP
        });
        
        // Update button state
        updateLikeButtonState(true);
        
        // Show animation
        const likeBtn = document.getElementById('likeBtn');
        if (likeBtn) {
            createFloatingHearts(likeBtn);
        }
        
        console.log('Like added successfully!');
    });
}

// ==========================================
// HELPER FUNCTIONS
// ==========================================

function getUserId() {
    // Generate atau ambil unique user ID
    let userId = localStorage.getItem('userId');
    
    if (!userId) {
        userId = 'user_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
        localStorage.setItem('userId', userId);
    }
    
    return userId;
}

function updateLikeButtonState(hasLiked) {
    const likeBtn = document.getElementById('likeBtn');
    const likeText = document.getElementById('likeText');
    const likeIcon = likeBtn ? likeBtn.querySelector('i') : null;
    
    if (!likeBtn) return;
    
    if (hasLiked) {
        likeBtn.classList.add('liked');
        if (likeIcon) {
            likeIcon.classList.remove('far');
            likeIcon.classList.add('fas');
        }
        if (likeText) {
            likeText.textContent = 'Disukai';
        }
    } else {
        likeBtn.classList.remove('liked');
        if (likeIcon) {
            likeIcon.classList.remove('fas');
            likeIcon.classList.add('far');
        }
        if (likeText) {
            likeText.textContent = 'Suka';
        }
    }
}

function animateCounter(elementId, start, end, duration) {
    const element = document.getElementById(elementId);
    if (!element) return;
    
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

function createFloatingHearts(button) {
    if (!button) return;
    
    const rect = button.getBoundingClientRect();
    let heartBurst = document.getElementById('heartBurst');
    
    if (!heartBurst) {
        heartBurst = document.createElement('div');
        heartBurst.id = 'heartBurst';
        document.body.appendChild(heartBurst);
    }
    
    for (let i = 0; i < 10; i++) {
        const heart = document.createElement('div');
        heart.classList.add('floating-heart');
        heart.innerHTML = '❤️';
        
        const randomX = (Math.random() - 0.5) * 120;
        const randomDelay = Math.random() * 0.3;
        
        heart.style.left = rect.left + rect.width/2 + randomX + 'px';
        heart.style.top = rect.top + window.scrollY + 'px';
        heart.style.animationDelay = randomDelay + 's';
        
        heartBurst.appendChild(heart);
        
        setTimeout(() => {
            if (heart.parentNode) {
                heart.parentNode.removeChild(heart);
            }
        }, 2000 + (randomDelay * 1000));
    }
}

// ==========================================
// INITIALIZE ON PAGE LOAD
// ==========================================

window.addEventListener('DOMContentLoaded', function() {
    console.log('Initializing Firebase stats...');
    updateVisitorCount();
    initializeLikeSystem();
});