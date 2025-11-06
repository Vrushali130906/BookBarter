// Make functions globally accessible
window.updateProgressValue = function(value) {
    const progressValue = document.getElementById('progressValue');
    if (progressValue) {
        progressValue.textContent = value + '%';
        progressValue.style.color = '#667eea';
    }
};

window.setProgress = function(percentage) {
    const slider = document.getElementById('progressSlider');
    const progressValue = document.getElementById('progressValue');
    
    if (slider) {
        slider.value = percentage;
    }
    
    if (progressValue) {
        progressValue.textContent = percentage + '%';
        progressValue.style.color = '#667eea';
    }
};

window.closeReadingProgressModal = function() {
    const modal = document.getElementById('readingProgressModal');
    if (modal) {
        modal.remove();
    }
    delete window.currentReadingBook;
};

window.saveReadingProgress = function() {
    if (!window.currentReadingBook) {
        alert('Error: Book data not found. Please close and try again.');
        return;
    }
    
    const slider = document.getElementById('progressSlider');
    if (!slider) {
        alert('Error: Slider not found. Please close and try again.');
        return;
    }
    
    const newProgress = slider.value;
    const bookTitle = window.currentReadingBook.title;
    const author = window.currentReadingBook.author;
    const progressElement = window.currentReadingBook.progressElement;
    
    // Update the progress bar in the dashboard
    if (progressElement) {
        progressElement.style.width = newProgress + '%';
    }
    
    // Update the progress text
    const progressText = progressElement ? progressElement.parentElement.nextElementSibling : null;
    if (progressText) {
        const daysLeft = Math.max(0, Math.ceil((100 - newProgress) / 10));
        progressText.textContent = `${newProgress}% complete • ${daysLeft} days left`;
    }
    
    // Save to localStorage
    const userEmail = localStorage.getItem('currentUserEmail') || localStorage.getItem('userEmail');
    const storageKey = `readingProgress_${userEmail}`;
    const readingProgress = JSON.parse(localStorage.getItem(storageKey) || '{}');
    
    readingProgress[bookTitle] = {
        progress: parseInt(newProgress),
        author: author,
        lastUpdated: new Date().toISOString()
    };
    
    localStorage.setItem(storageKey, JSON.stringify(readingProgress));
    
    // Refresh the reading progress section
    if (typeof updateReadingProgressSection === 'function') {
        updateReadingProgressSection();
    }
    
    // Close modal
    window.closeReadingProgressModal();
    
    // Show success message
    if (newProgress == 100) {
        alert(`🎉 Congratulations! You've completed "${bookTitle}"!`);
        // Change book status from 'reading' to 'available'
        const booksKey = `books_${userEmail}`;
        const books = JSON.parse(localStorage.getItem(booksKey) || '[]');
        const bookIndex = books.findIndex(b => b.title === bookTitle);
        if (bookIndex !== -1) {
            books[bookIndex].status = 'available';
            localStorage.setItem(booksKey, JSON.stringify(books));
            
            if (typeof updateReadingProgressSection === 'function') updateReadingProgressSection();
            if (typeof updateBookStats === 'function') updateBookStats();
        }
    } else {
        alert(`✅ Reading progress updated to ${newProgress}%`);
    }
};

window.editBookDetails = function(bookTitle) {
    const viewDiv = document.getElementById('bookDetailsView');
    const editDiv = document.getElementById('bookEditForm');
    
    if (viewDiv && editDiv) {
        viewDiv.style.display = 'none';
        editDiv.style.display = 'block';
    } else {
        // If edit form doesn't exist, create it
        const userEmail = localStorage.getItem('currentUserEmail') || localStorage.getItem('userEmail');
        const storageKey = `books_${userEmail}`;
        const books = JSON.parse(localStorage.getItem(storageKey) || '[]');
        const book = books.find(b => b.title === bookTitle);
        
        if (!book) return;
        
        const modal = document.getElementById('bookDetailsModal');
        const modalContent = modal.querySelector('div[style*="background: white"]');
        
        const editFormHTML = `
            <div id="bookEditForm">
                <h2 style="margin-bottom: 24px; color: #1f2937; font-size: 1.75rem;">
                    <i class="fas fa-edit" style="color: #667eea; margin-right: 8px;"></i>
                    Edit Book Details
                </h2>
                
                <form id="editBookFormElement">
                    <div style="margin-bottom: 20px;">
                        <label style="display: block; margin-bottom: 8px; font-weight: 600; color: #374151;">
                            <i class="fas fa-book"></i> Book Title *
                        </label>
                        <input type="text" id="editBookTitle" value="${book.title}" required style="
                            width: 100%;
                            padding: 12px 16px;
                            border: 2px solid #e5e7eb;
                            border-radius: 10px;
                            font-size: 1rem;
                            outline: none;
                        ">
                    </div>
                    
                    <div style="margin-bottom: 20px;">
                        <label style="display: block; margin-bottom: 8px; font-weight: 600; color: #374151;">
                            <i class="fas fa-user-edit"></i> Author *
                        </label>
                        <input type="text" id="editBookAuthor" value="${book.author}" required style="
                            width: 100%;
                            padding: 12px 16px;
                            border: 2px solid #e5e7eb;
                            border-radius: 10px;
                            font-size: 1rem;
                            outline: none;
                        ">
                    </div>
                    
                    <div style="margin-bottom: 20px;">
                        <label style="display: block; margin-bottom: 8px; font-weight: 600; color: #374151;">
                            <i class="fas fa-tag"></i> Genre
                        </label>
                        <select id="editBookGenre" style="
                            width: 100%;
                            padding: 12px 16px;
                            border: 2px solid #e5e7eb;
                            border-radius: 10px;
                            font-size: 1rem;
                            outline: none;
                            cursor: pointer;
                        ">
                            <option value="">Select a genre</option>
                            <option value="Fiction" ${book.genre === 'Fiction' ? 'selected' : ''}>Fiction</option>
                            <option value="Non-Fiction" ${book.genre === 'Non-Fiction' ? 'selected' : ''}>Non-Fiction</option>
                            <option value="Mystery" ${book.genre === 'Mystery' ? 'selected' : ''}>Mystery</option>
                            <option value="Romance" ${book.genre === 'Romance' ? 'selected' : ''}>Romance</option>
                            <option value="Sci-Fi" ${book.genre === 'Sci-Fi' ? 'selected' : ''}>Sci-Fi</option>
                            <option value="Fantasy" ${book.genre === 'Fantasy' ? 'selected' : ''}>Fantasy</option>
                            <option value="Biography" ${book.genre === 'Biography' ? 'selected' : ''}>Biography</option>
                            <option value="History" ${book.genre === 'History' ? 'selected' : ''}>History</option>
                            <option value="Self-Help" ${book.genre === 'Self-Help' ? 'selected' : ''}>Self-Help</option>
                            <option value="Other" ${book.genre === 'Other' ? 'selected' : ''}>Other</option>
                        </select>
                    </div>
                    
                    <div style="margin-bottom: 20px;">
                        <label style="display: block; margin-bottom: 8px; font-weight: 600; color: #374151;">
                            <i class="fas fa-book-open"></i> Status
                        </label>
                        <select id="editBookStatus" style="
                            width: 100%;
                            padding: 12px 16px;
                            border: 2px solid #e5e7eb;
                            border-radius: 10px;
                            font-size: 1rem;
                            outline: none;
                            cursor: pointer;
                        ">
                            <option value="available" ${book.status === 'available' ? 'selected' : ''}>Available</option>
                            <option value="reading" ${book.status === 'reading' ? 'selected' : ''}>Currently Reading</option>
                            <option value="lent" ${book.status === 'lent' ? 'selected' : ''}>Lent Out</option>
                            <option value="completed" ${book.status === 'completed' ? 'selected' : ''}>Completed</option>
                        </select>
                    </div>
                    
                    <div id="editBorrowerNameDiv" style="margin-bottom: 20px; display: ${book.status === 'lent' ? 'block' : 'none'};">
                        <label style="display: block; margin-bottom: 8px; font-weight: 600; color: #374151;">
                            <i class="fas fa-user"></i> Borrower Name *
                        </label>
                        <input type="text" id="editBorrowerName" value="${book.borrower || ''}" style="
                            width: 100%;
                            padding: 12px 16px;
                            border: 2px solid #e5e7eb;
                            border-radius: 10px;
                            font-size: 1rem;
                            outline: none;
                        ">
                    </div>
                    
                    <div style="margin-bottom: 24px;">
                        <label style="display: flex; align-items: center; gap: 8px; cursor: pointer;">
                            <input type="checkbox" id="editBookAvailable" ${book.available ? 'checked' : ''} style="
                                width: 18px;
                                height: 18px;
                                cursor: pointer;
                                accent-color: #667eea;
                            ">
                            <span style="font-weight: 500; color: #374151;">Available for lending</span>
                        </label>
                    </div>
                    
                    <div style="display: flex; gap: 12px;">
                        <button type="submit" style="
                            flex: 1;
                            padding: 14px;
                            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
                            color: white;
                            border: none;
                            border-radius: 12px;
                            font-weight: 600;
                            font-size: 1rem;
                            cursor: pointer;
                        ">
                            <i class="fas fa-save"></i> Save Changes
                        </button>
                        <button type="button" onclick="cancelEdit('${book.title.replace(/'/g, "\\'")}')" style="
                            flex: 1;
                            padding: 14px;
                            background: white;
                            color: #667eea;
                            border: 2px solid #667eea;
                            border-radius: 12px;
                            font-weight: 600;
                            font-size: 1rem;
                            cursor: pointer;
                        ">
                            <i class="fas fa-times"></i> Cancel
                        </button>
                    </div>
                </form>
            </div>
        `;
        
        viewDiv.insertAdjacentHTML('afterend', editFormHTML);
        viewDiv.style.display = 'none';
        
        // Add event listener for status change
        const statusSelect = document.getElementById('editBookStatus');
        const borrowerDiv = document.getElementById('editBorrowerNameDiv');
        
        statusSelect.addEventListener('change', function() {
            if (this.value === 'lent') {
                borrowerDiv.style.display = 'block';
                document.getElementById('editBorrowerName').required = true;
            } else {
                borrowerDiv.style.display = 'none';
                document.getElementById('editBorrowerName').required = false;
            }
        });
        
        // Add form submit handler
        const form = document.getElementById('editBookFormElement');
        form.addEventListener('submit', function(e) {
            e.preventDefault();
            saveBookEdits(bookTitle);
        });
    }
};

window.cancelEdit = function(bookTitle) {
    const viewDiv = document.getElementById('bookDetailsView');
    const editDiv = document.getElementById('bookEditForm');
    
    if (viewDiv && editDiv) {
        viewDiv.style.display = 'block';
        editDiv.style.display = 'none';
    }
};

function saveBookEdits(oldTitle) {
    const newTitle = document.getElementById('editBookTitle').value.trim();
    const author = document.getElementById('editBookAuthor').value.trim();
    const genre = document.getElementById('editBookGenre').value;
    const status = document.getElementById('editBookStatus').value;
    const available = document.getElementById('editBookAvailable').checked;
    const borrower = document.getElementById('editBorrowerName').value.trim();
    
    if (!newTitle || !author) {
        alert('Please fill in all required fields!');
        return;
    }
    
    if (status === 'lent' && !borrower) {
        alert('Please enter the borrower\'s name!');
        return;
    }
    
    const userEmail = localStorage.getItem('currentUserEmail') || localStorage.getItem('userEmail');
    const storageKey = `books_${userEmail}`;
    const books = JSON.parse(localStorage.getItem(storageKey) || '[]');
    
    const bookIndex = books.findIndex(b => b.title === oldTitle);
    if (bookIndex === -1) {
        alert('Book not found!');
        return;
    }
    
    // Track if this is a new exchange
    const oldBook = books[bookIndex];
    const isNewExchange = status === 'lent' && oldBook.status !== 'lent' && borrower;
    
    // Update book
    books[bookIndex] = {
        ...books[bookIndex],
        title: newTitle,
        author: author,
        genre: genre || 'Unknown',
        status: status,
        available: available,
        borrower: status === 'lent' ? borrower : ''
    };
    
    localStorage.setItem(storageKey, JSON.stringify(books));
    
    // Log activity
    logActivity(`<strong>Book updated:</strong> "${newTitle}" by ${author}`, 'success');
    
    // Update UI
    updateBookStats();
    updateReadingProgressSection();
    updateChallenges();
    
    // Refresh library if on library page
    const librarySection = document.getElementById('library');
    if (librarySection && librarySection.style.display !== 'none') {
        loadLibraryFromStorage();
    }
    
    // Close modal and show success
    const modal = document.getElementById('bookDetailsModal');
    if (modal) modal.remove();
    
    alert(`✅ "${newTitle}" has been updated successfully!`);
}

window.toggleAvailability = function(bookTitle) {
    const userEmail = localStorage.getItem('currentUserEmail') || localStorage.getItem('userEmail');
    const storageKey = `books_${userEmail}`;
    const books = JSON.parse(localStorage.getItem(storageKey) || '[]');
    
    const bookIndex = books.findIndex(b => b.title === bookTitle);
    if (bookIndex === -1) return;
    
    books[bookIndex].available = !books[bookIndex].available;
    localStorage.setItem(storageKey, JSON.stringify(books));
    
    const statusElement = document.getElementById('availabilityStatus');
    if (statusElement) {
        statusElement.style.background = books[bookIndex].available ? '#10b981' : '#ef4444';
        statusElement.textContent = books[bookIndex].available ? 'For Lending' : 'Not For Lending';
    }
    
    alert(`Book is now ${books[bookIndex].available ? 'available' : 'not available'} for lending.`);
};

window.deleteBook = function(bookTitle) {
    if (confirm(`Are you sure you want to delete "${bookTitle}" from your library?`)) {
        const userEmail = localStorage.getItem('currentUserEmail') || localStorage.getItem('userEmail');
        const storageKey = `books_${userEmail}`;
        const books = JSON.parse(localStorage.getItem(storageKey) || '[]');
        
        const filteredBooks = books.filter(b => b.title !== bookTitle);
        localStorage.setItem(storageKey, JSON.stringify(filteredBooks));
        
        removeBookCard(bookTitle);
        document.getElementById('bookDetailsModal').remove();
        updateBookStats();
        
        alert('Book deleted successfully!');
    }
};

// Initialize sample community members
function initializeSampleCommunity() {
    // Check if sample members have already been initialized
    const sampleMembersInitialized = localStorage.getItem('sampleMembersInitialized');
    if (sampleMembersInitialized === 'true') {
        console.log('Sample community members already initialized, skipping');
        return;
    }
    
    // Get or create users array
    const users = JSON.parse(localStorage.getItem('users') || '[]');
    
    // Sample community members to add
    const sampleMembers = [
        { name: 'Alex Johnson', email: 'alex.johnson@bookbarter.com' },
        { name: 'Sarah Miller', email: 'sarah.miller@bookbarter.com' },
        { name: 'Michael Chen', email: 'michael.chen@bookbarter.com' },
        { name: 'Emily Davis', email: 'emily.davis@bookbarter.com' },
        { name: 'James Wilson', email: 'james.wilson@bookbarter.com' },
        { name: 'Olivia Brown', email: 'olivia.brown@bookbarter.com' },
        { name: 'David Martinez', email: 'david.martinez@bookbarter.com' },
        { name: 'Sophia Garcia', email: 'sophia.garcia@bookbarter.com' }
    ];
    
    // Add sample users to users array if they don't exist
    sampleMembers.forEach(member => {
        const existingUser = users.find(u => u.email.toLowerCase() === member.email.toLowerCase());
        if (!existingUser) {
            users.push({
                name: member.name,
                email: member.email,
                password: 'sample123', // Default password for sample users
                registeredDate: new Date(Date.now() - Math.random() * 30 * 24 * 60 * 60 * 1000).toISOString() // Random date within last 30 days
            });
        }
    });
    
    // Save updated users
    localStorage.setItem('users', JSON.stringify(users));
    
    // Get existing community members
    const existingMembers = JSON.parse(localStorage.getItem('communityMembers') || '[]');
    
    // Add sample members to community (only if they're not already there)
    const membersInCommunity = [...existingMembers];
    sampleMembers.slice(0, 6).forEach(member => {
        if (!membersInCommunity.includes(member.email)) {
            membersInCommunity.push(member.email);
        }
    });
    
    localStorage.setItem('communityMembers', JSON.stringify(membersInCommunity));
    localStorage.setItem('sampleMembersInitialized', 'true');
    
    console.log('Sample community initialized with', membersInCommunity.length, 'total members');
}

// Initialize sample active borrows and pending requests
function initializeSampleBorrows() {
    // Check if sample borrows have already been initialized
    const sampleBorrowsInitialized = localStorage.getItem('sampleBorrowsInitialized');
    if (sampleBorrowsInitialized === 'true') {
        console.log('Sample borrows already initialized, skipping');
        return;
    }
    
    const userEmail = localStorage.getItem('currentUserEmail') || localStorage.getItem('userEmail');
    if (!userEmail) {
        console.log('No user logged in, skipping sample borrows initialization');
        return;
    }
    
    // Get sample community members to use as owners/requesters
    const sampleMembers = JSON.parse(localStorage.getItem('communityMembers') || '[]');
    if (sampleMembers.length === 0) {
        console.log('No community members available for sample borrows');
        return;
    }
    
    // Get users data to get names
    const users = JSON.parse(localStorage.getItem('users') || '[]');
    const getUserName = (email) => {
        const user = users.find(u => u.email.toLowerCase() === email.toLowerCase());
        return user ? user.name : email.split('@')[0];
    };
    
    const userName = localStorage.getItem('userName') || 'User';
    
    // Sample books to borrow (already accepted) - MORE active borrows
    const sampleBorrows = [
        { title: 'To Kill a Mockingbird', author: 'Harper Lee', ownerIndex: 0 },
        { title: 'The Great Gatsby', author: 'F. Scott Fitzgerald', ownerIndex: 1 },
        { title: '1984', author: 'George Orwell', ownerIndex: 2 },
        { title: 'Pride and Prejudice', author: 'Jane Austen', ownerIndex: 3 },
        { title: 'The Catcher in the Rye', author: 'J.D. Salinger', ownerIndex: 4 }
    ];
    
    // Sample pending requests (incoming - other users requesting your books)
    const samplePendingRequests = [
        { title: 'The Alchemist', author: 'Paulo Coelho', requesterIndex: 0 },
        { title: 'Harry Potter and the Philosopher\'s Stone', author: 'J.K. Rowling', requesterIndex: 1 },
        { title: 'The Hobbit', author: 'J.R.R. Tolkien', requesterIndex: 2 },
        { title: 'Lord of the Flies', author: 'William Golding', requesterIndex: 3 },
        { title: 'Animal Farm', author: 'George Orwell', requesterIndex: 4 },
        { title: 'The Chronicles of Narnia', author: 'C.S. Lewis', requesterIndex: 0 },
        { title: 'The Kite Runner', author: 'Khaled Hosseini', requesterIndex: 1 }
    ];
    
    // Get all existing requests
    const allRequests = JSON.parse(localStorage.getItem('borrowRequests') || '[]');
    
    // Create accepted borrow requests for the current user (active borrows)
    sampleBorrows.forEach((book, index) => {
        const ownerEmail = sampleMembers[book.ownerIndex % sampleMembers.length];
        
        // Skip if owner is the current user
        if (ownerEmail === userEmail) return;
        
        // Check if this borrow already exists
        const existingBorrow = allRequests.find(req => 
            req.bookTitle === book.title && 
            req.requestedBy === userEmail && 
            req.status === 'accepted'
        );
        
        if (!existingBorrow) {
            const borrowRequest = {
                id: `sample-borrow-${Date.now()}-${index}`,
                bookTitle: book.title,
                author: book.author,
                requestedBy: userEmail,
                requestedByName: userName,
                ownerEmail: ownerEmail,
                status: 'accepted',
                createdAt: new Date(Date.now() - (index + 1) * 7 * 24 * 60 * 60 * 1000).toISOString(), // Different dates for each
                updatedAt: new Date(Date.now() - (index + 1) * 6 * 24 * 60 * 60 * 1000).toISOString() // Accepted a day after request
            };
            
            allRequests.push(borrowRequest);
        }
    });
    
    // Create pending requests (incoming - other users requesting your books)
    samplePendingRequests.forEach((book, index) => {
        let requesterEmail = sampleMembers[book.requesterIndex % sampleMembers.length];
        
        // Skip if requester is the current user (can't request own book)
        if (requesterEmail === userEmail) {
            // Use next available member
            const nextIndex = (book.requesterIndex + 1) % sampleMembers.length;
            let nextRequesterEmail = sampleMembers[nextIndex];
            if (nextRequesterEmail === userEmail && sampleMembers.length > 1) {
                // Use a different member
                const altIndex = (book.requesterIndex + 2) % sampleMembers.length;
                requesterEmail = sampleMembers[altIndex];
            } else {
                requesterEmail = nextRequesterEmail;
            }
        }
        
        const requesterName = getUserName(requesterEmail);
        
        // Check if this pending request already exists
        const existingRequest = allRequests.find(req => 
            req.bookTitle === book.title && 
            req.ownerEmail === userEmail && 
            req.requestedBy === requesterEmail &&
            req.status === 'pending'
        );
        
        if (!existingRequest && requesterEmail !== userEmail) {
            const pendingRequest = {
                id: `sample-pending-${Date.now()}-${index}`,
                bookTitle: book.title,
                author: book.author,
                requestedBy: requesterEmail,
                requestedByName: requesterName,
                ownerEmail: userEmail, // Current user owns these books
                status: 'pending',
                createdAt: new Date(Date.now() - (index + 1) * 2 * 24 * 60 * 60 * 1000).toISOString(), // Different dates for each
                updatedAt: new Date(Date.now() - (index + 1) * 2 * 24 * 60 * 60 * 1000).toISOString()
            };
            
            allRequests.push(pendingRequest);
        }
    });
    
    localStorage.setItem('borrowRequests', JSON.stringify(allRequests));
    localStorage.setItem('sampleBorrowsInitialized', 'true');
    
    console.log('Sample active borrows initialized:', sampleBorrows.length, 'books');
    console.log('Sample pending requests initialized:', samplePendingRequests.length, 'requests');
    
    // Update stats after initialization
    setTimeout(() => {
        updateRequestStats();
        const requestsSection = document.getElementById('requests');
        if (requestsSection && requestsSection.style.display !== 'none') {
            loadRequestsSection();
        }
    }, 500);
}

// Helper function to reset sample data (for testing)
window.resetSampleRequests = function() {
    localStorage.removeItem('sampleBorrowsInitialized');
    const userEmail = localStorage.getItem('currentUserEmail') || localStorage.getItem('userEmail');
    if (userEmail) {
        // Remove only sample requests
        const allRequests = JSON.parse(localStorage.getItem('borrowRequests') || '[]');
        const filteredRequests = allRequests.filter(req => 
            !req.id.startsWith('sample-')
        );
        localStorage.setItem('borrowRequests', JSON.stringify(filteredRequests));
        initializeSampleBorrows();
        alert('Sample requests have been reset!');
    }
}

// Check login status on page load
document.addEventListener('DOMContentLoaded', function() {
    // Initialize sample community members
    initializeSampleCommunity();
    
    // Redirect to login if not authenticated
    const isLoggedIn = localStorage.getItem('isLoggedIn');
    console.log('=== AUTH CHECK ===');
    console.log('isLoggedIn:', isLoggedIn);
    console.log('All localStorage items:', {...localStorage});
    
    if (isLoggedIn !== 'true') {
        window.location.href = 'auth.html';
        return;
    }
    
    checkLoginStatus();
    setupLogoutButton();
    updateWelcomeMessage();
    setupNavigation();
    updateCurrentDate();
    loadProfileData();
    loadExistingBooksToStorage();
    setupPageInteractions();
    setupSearchFilter();
    
    // Initialize sample active borrows (after user check)
    initializeSampleBorrows();
    
    updateBookStats();
    updateDashboardStats();
    updateReadingProgressSection();
    updateRecentActivity();
    
    // Update community stats
    console.log('Updating community stats...');
    updateCommunityStats();
    
    // Update request stats
    updateRequestStats();
    
    const viewAllBtn = document.querySelector('.view-all-btn');
    if (viewAllBtn) {
        viewAllBtn.addEventListener('click', function(e) {
            e.preventDefault();
            viewAllActivities();
        });
    }
});

function checkLoginStatus() {
    const isLoggedIn = localStorage.getItem('isLoggedIn');
    const userName = localStorage.getItem('userName');
    const loginBtn = document.getElementById('loginBtn');
    const userDropdown = document.getElementById('userDropdown');
    const userNameElement = document.getElementById('userName');
    
    if (isLoggedIn === 'true' && userName) {
        if (loginBtn) loginBtn.classList.add('hidden');
        if (userDropdown) {
            userDropdown.classList.remove('hidden');
            if (userNameElement) {
                userNameElement.textContent = userName;
            }
            
            if (!document.getElementById('logoutBtn')) {
                const logoutBtn = document.createElement('button');
                logoutBtn.id = 'logoutBtn';
                logoutBtn.className = 'logout-btn';
                logoutBtn.innerHTML = '<i class="fas fa-sign-out-alt"></i> Logout';
                logoutBtn.onclick = handleLogout;
                userDropdown.parentElement.appendChild(logoutBtn);
            }
        }
    } else {
        if (loginBtn) loginBtn.classList.remove('hidden');
        if (userDropdown) {
            userDropdown.classList.add('hidden');
        }
        
        const logoutBtn = document.getElementById('logoutBtn');
        if (logoutBtn) {
            logoutBtn.remove();
        }
    }
}

function setupLogoutButton() {
    const userDropdown = document.getElementById('userDropdown');
    if (userDropdown) {
        userDropdown.addEventListener('click', function() {
            // Optional: Show dropdown menu
        });
    }
}

function handleLogout() {
    if (confirm('Are you sure you want to logout?')) {
        localStorage.removeItem('isLoggedIn');
        localStorage.removeItem('userName');
        localStorage.removeItem('userEmail');
        localStorage.removeItem('currentUserEmail');
        
        alert('You have been logged out successfully!');
        window.location.href = 'auth.html';
    }
}

function updateWelcomeMessage() {
    const userName = localStorage.getItem('userName');
    const welcomeMessage = document.querySelector('.section-header h1');
    
    if (welcomeMessage && userName) {
        const displayName = userName.charAt(0).toUpperCase() + userName.slice(1);
        welcomeMessage.textContent = `Welcome back, ${displayName}! 📚`;
    }
}

function setupNavigation() {
    const navLinks = document.querySelectorAll('.nav-link');
    const sections = document.querySelectorAll('.dashboard-section');
    
    navLinks.forEach(link => {
        link.addEventListener('click', function(e) {
            e.preventDefault();
            
            navLinks.forEach(l => l.classList.remove('active'));
            this.classList.add('active');
            
            const target = this.getAttribute('href').substring(1);
            
            sections.forEach(section => {
                if (section.id === target) {
                    section.style.display = 'block';
                    section.style.animation = 'fadeIn 0.5s ease-out';
                } else {
                    section.style.display = 'none';
                }
            });
            
            if (target === 'library') {
                loadLibraryFromStorage();
                updateBookStats();
            }
            
            if (target === 'search' || target === 'find-books') {
                loadAvailableBooks();
            }
            
            if (target === 'requests') {
                loadRequestsSection();
                updateRequestStats();
            }
            
            if (target === 'profile') {
                loadProfileData();
                // Setup Save Changes button when profile section is opened
                setTimeout(() => {
                    setupSaveChangesButton();
                }, 100);
            }
        });
    });
}

function updateCurrentDate() {
    const dateElement = document.querySelector('.current-date');
    if (dateElement) {
        const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
        const currentDate = new Date().toLocaleDateString('en-US', options);
        dateElement.textContent = currentDate;
    }
}

function loadProfileData() {
    const userName = localStorage.getItem('userName');
    const userEmail = localStorage.getItem('currentUserEmail') || localStorage.getItem('userEmail');
    const userLocation = localStorage.getItem('userLocation') || '';
    const userBio = localStorage.getItem('userBio') || '';
    
    const profileName = document.getElementById('profileName');
    const profileEmail = document.getElementById('profileEmail');
    const settingsName = document.getElementById('settingsName');
    const settingsEmail = document.getElementById('settingsEmail');
    const settingsLocation = document.getElementById('settingsLocation');
    const settingsBio = document.getElementById('settingsBio');
    
    // Update profile display
    if (profileName && userName) profileName.textContent = userName;
    if (profileEmail && userEmail) profileEmail.textContent = userEmail;
    
    // Update settings form fields
    if (settingsName && userName) settingsName.value = userName;
    if (settingsEmail && userEmail) settingsEmail.value = userEmail;
    if (settingsLocation) settingsLocation.value = userLocation;
    if (settingsBio) settingsBio.value = userBio;
    
    // Also update menu name
    const userNameElement = document.getElementById('userName');
    if (userNameElement && userName) {
        userNameElement.textContent = userName;
    }
}

function loadExistingBooksToStorage() {
    // This function can be used to migrate default HTML books to localStorage if needed
}

function setupPageInteractions() {
    setTimeout(() => {
        setupDashboardFeatures();
        setupLibraryFeatures();
        setupSearchFeatures();
        setupRequestsFeatures();
        setupEventsFeatures();
        setupProfileFeatures();
    }, 100);
}

function setupDashboardFeatures() {
    const booksStatCard = document.getElementById('booksStatCard');
    
    if (booksStatCard && !booksStatCard.hasClickHandler) {
        booksStatCard.style.cursor = 'pointer';
        booksStatCard.style.transition = 'transform 0.2s, box-shadow 0.2s';
        
        booksStatCard.addEventListener('click', function() {
            // Navigate to library
            const libraryLink = document.querySelector('a[href="#library"]');
            if (libraryLink) libraryLink.click();
        });
        
        booksStatCard.addEventListener('mouseenter', function() {
            this.style.transform = 'translateY(-4px)';
            this.style.boxShadow = '0 8px 24px rgba(0, 0, 0, 0.15)';
        });
        
        booksStatCard.addEventListener('mouseleave', function() {
            this.style.transform = 'translateY(0)';
            this.style.boxShadow = '';
        });
        
        booksStatCard.hasClickHandler = true;
    }
    
    // Setup community stat card
    const communityStatCard = document.getElementById('communityStatCard');
    
    if (communityStatCard && !communityStatCard.hasClickHandler) {
        communityStatCard.style.cursor = 'pointer';
        communityStatCard.style.transition = 'transform 0.2s, box-shadow 0.2s';
        
        communityStatCard.addEventListener('click', function() {
            showCommunityMembersModal();
        });
        
        communityStatCard.addEventListener('mouseenter', function() {
            this.style.transform = 'translateY(-4px)';
            this.style.boxShadow = '0 8px 24px rgba(0, 0, 0, 0.15)';
        });
        
        communityStatCard.addEventListener('mouseleave', function() {
            this.style.transform = 'translateY(0)';
            this.style.boxShadow = '';
        });
        
        communityStatCard.hasClickHandler = true;
    }
    
    // Update community stats
    updateCommunityStats();
    
    // Setup View Requests button
    const viewRequestsBtn = document.querySelector('.action-btn.secondary');
    if (viewRequestsBtn && viewRequestsBtn.textContent.includes('View Requests')) {
        viewRequestsBtn.addEventListener('click', function() {
            const requestsLink = document.querySelector('a[href="#requests"]');
            if (requestsLink) {
                requestsLink.click();
                loadRequestsSection();
                updateRequestStats();
            }
        });
    }
    
    setupReadingProgressCards();
}

function setupReadingProgressCards() {
    updateReadingProgressSection();
}

function updateReadingProgressSection() {
    const userEmail = localStorage.getItem('currentUserEmail') || localStorage.getItem('userEmail');
    const storageKey = `books_${userEmail}`;
    const books = JSON.parse(localStorage.getItem(storageKey) || '[]');
    const readingProgressKey = `readingProgress_${userEmail}`;
    const readingProgress = JSON.parse(localStorage.getItem(readingProgressKey) || '{}');
    
    const readingBooks = books.filter(b => b.status === 'reading');
    
    const progressGrid = document.querySelector('.reading-progress-grid');
    if (!progressGrid) return;
    
    progressGrid.innerHTML = '';
    
    if (readingBooks.length === 0) {
        progressGrid.innerHTML = `
            <div style="grid-column: 1 / -1; text-align: center; padding: 40px; color: #6b7280;">
                <i class="fas fa-book-reader" style="font-size: 3rem; margin-bottom: 16px; opacity: 0.3;"></i>
                <p>No books currently being read.</p>
                <p style="font-size: 0.875rem; margin-top: 8px;">Go to My Library and change a book's status to "Currently Reading" to track your progress here.</p>
            </div>
        `;
        return;
    }
    
    readingBooks.forEach(book => {
        const progress = readingProgress[book.title]?.progress || 0;
        const daysLeft = Math.max(1, Math.ceil((100 - progress) / 10));
        
        const bookCard = document.createElement('div');
        bookCard.className = 'reading-book';
        bookCard.innerHTML = `
            <div class="book-cover-small">
                <img src="https://images.unsplash.com/photo-${Math.random() > 0.5 ? '1543002588-bfa74002ed7e' : '1512820790803-83ca734da794'}?w=150&h=200&fit=crop" alt="${book.title}">
            </div>
            <div class="reading-details">
                <h4>${book.title}</h4>
                <p class="author">${book.author}</p>
                <div class="reading-progress-bar">
                    <div class="reading-progress-fill" style="width: ${progress}%"></div>
                </div>
                <span class="progress-text">${progress}% complete • ${daysLeft} days left</span>
                <button onclick="showReadingProgressModal('${book.title.replace(/'/g, "\\'").replace(/"/g, '&quot;')}', '${book.author.replace(/'/g, "\\'").replace(/"/g, '&quot;')}', ${progress}, this.previousElementSibling.previousElementSibling.querySelector('.reading-progress-fill'))" style="
                    margin-top: 12px;
                    padding: 8px 16px;
                    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
                    color: white;
                    border: none;
                    border-radius: 8px;
                    font-weight: 600;
                    cursor: pointer;
                    font-size: 0.875rem;
                    width: 100%;
                    transition: transform 0.2s;
                " onmouseover="this.style.transform='translateY(-2px)'" onmouseout="this.style.transform='translateY(0)'">
                    <i class="fas fa-pencil-alt"></i> Update Progress
                </button>
            </div>
        `;
        
        progressGrid.appendChild(bookCard);
    });
    
    setTimeout(() => {
        const newReadingBooks = document.querySelectorAll('.reading-book');
        newReadingBooks.forEach(book => {
            // Remove cursor pointer since we have a button now
            book.style.transition = 'transform 0.2s';
            
            book.addEventListener('mouseenter', function() {
                this.style.transform = 'translateY(-2px)';
            });
            
            book.addEventListener('mouseleave', function() {
                this.style.transform = 'translateY(0)';
            });
        });
    }, 100);
}

function showReadingProgressModal(title, author, currentProgress, progressElement) {
    window.currentReadingBook = {
        title: title,
        author: author,
        progressElement: progressElement
    };
    
    const existingModal = document.getElementById('readingProgressModal');
    if (existingModal) {
        existingModal.remove();
    }
    
    const modal = document.createElement('div');
    modal.id = 'readingProgressModal';
    modal.style.cssText = `
        position: fixed;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
        background: rgba(0, 0, 0, 0.7);
        display: flex;
        align-items: center;
        justify-content: center;
        z-index: 9999;
        animation: fadeIn 0.2s ease-out;
    `;
    
    modal.innerHTML = `
        <div style="
            background: white;
            border-radius: 20px;
            padding: 40px;
            max-width: 500px;
            width: 90%;
            box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
            animation: slideUp 0.3s ease-out;
        ">
            <h2 style="margin-bottom: 12px; color: #1f2937; font-size: 1.75rem;">
                <i class="fas fa-book-reader" style="color: #667eea; margin-right: 8px;"></i>
                Update Reading Progress
            </h2>
            <p style="color: #6b7280; margin-bottom: 32px; font-size: 1rem;">
                <strong>${title}</strong><br>
                <span style="font-size: 0.9rem;">by ${author}</span>
            </p>
            
            <div style="margin-bottom: 32px;">
                <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 16px;">
                    <label style="font-weight: 600; color: #374151; font-size: 1rem;">Progress</label>
                    <span id="progressValue" style="font-size: 1.5rem; font-weight: 700; color: #667eea;">${currentProgress}%</span>
                </div>
                
                <input 
                    type="range" 
                    id="progressSlider" 
                    min="0" 
                    max="100" 
                    value="${currentProgress}" 
                    oninput="updateProgressValue(this.value)"
                    style="
                        width: 100%;
                        height: 8px;
                        border-radius: 4px;
                        background: linear-gradient(to right, #667eea 0%, #667eea ${currentProgress}%, #e5e7eb ${currentProgress}%, #e5e7eb 100%);
                        outline: none;
                        -webkit-appearance: none;
                        cursor: pointer;
                    "
                >
            </div>
            
            <div style="display: flex; gap: 12px;">
                <button 
                    onclick="saveReadingProgress()" 
                    style="
                        flex: 1;
                        padding: 14px;
                        background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
                        color: white;
                        border: none;
                        border-radius: 12px;
                        font-weight: 600;
                        font-size: 1rem;
                        cursor: pointer;
                        transition: transform 0.2s;
                    "
                    onmouseover="this.style.transform='translateY(-2px)'"
                    onmouseout="this.style.transform='translateY(0)'"
                >
                    <i class="fas fa-save"></i> Save Progress
                </button>
                <button 
                    onclick="closeReadingProgressModal()" 
                    style="
                        flex: 1;
                        padding: 14px;
                        background: white;
                        color: #667eea;
                        border: 2px solid #667eea;
                        border-radius: 12px;
                        font-weight: 600;
                        font-size: 1rem;
                        cursor: pointer;
                        transition: all 0.2s;
                    "
                    onmouseover="this.style.background='#667eea'; this.style.color='white'"
                    onmouseout="this.style.background='white'; this.style.color='#667eea'"
                >
                    <i class="fas fa-times"></i> Cancel
                </button>
            </div>
        </div>
    `;
    
    document.body.appendChild(modal);
    
    modal.addEventListener('click', function(e) {
        if (e.target === modal) {
            window.closeReadingProgressModal();
        }
    });
    
    const slider = document.getElementById('progressSlider');
    slider.addEventListener('input', function() {
        this.style.background = `linear-gradient(to right, #667eea 0%, #667eea ${this.value}%, #e5e7eb ${this.value}%, #e5e7eb 100%)`;
    });
}

function updateDashboardStats() {
    const userEmail = localStorage.getItem('currentUserEmail') || localStorage.getItem('userEmail');
    const storageKey = `books_${userEmail}`;
    const books = JSON.parse(localStorage.getItem(storageKey) || '[]');
    
    const totalBooks = books.length;
    const goalBooks = 30; // Goal: 30 books
    const progressPercentage = Math.min(Math.round((totalBooks / goalBooks) * 100), 100);
    
    // Update the books stat card
    const totalBooksCount = document.getElementById('totalBooksCount');
    const booksProgressBar = document.getElementById('booksProgressBar');
    const booksProgressText = document.getElementById('booksProgressText');
    
    if (totalBooksCount) totalBooksCount.textContent = totalBooks;
    if (booksProgressBar) booksProgressBar.style.width = progressPercentage + '%';
    if (booksProgressText) booksProgressText.textContent = `${progressPercentage}% of goal (${goalBooks} books)`;
}

function updateBookStats() {
    const userEmail = localStorage.getItem('currentUserEmail') || localStorage.getItem('userEmail');
    const storageKey = `books_${userEmail}`;
    const books = JSON.parse(localStorage.getItem(storageKey) || '[]');
    
    const totalBooks = books.length;
    const lentBooks = books.filter(b => b.status === 'lent').length;
    const readingBooks = books.filter(b => b.status === 'reading').length;
    
    const statCards = document.querySelectorAll('#library .stat-card');
    
    statCards.forEach(card => {
        const cardText = card.textContent;
        const h3 = card.querySelector('h3');
        
        if (cardText.includes('Total Books') && h3) {
            h3.textContent = totalBooks;
        }
        if (cardText.includes('Currently Lent') && h3) {
            h3.textContent = lentBooks;
        }
        if (cardText.includes('Currently Reading') && h3) {
            h3.textContent = readingBooks;
        }
    });
    
    updateDashboardStats();
}

function updateRecentActivity() {
    const userEmail = localStorage.getItem('currentUserEmail') || localStorage.getItem('userEmail');
    const activityKey = `activity_${userEmail}`;
    const activities = JSON.parse(localStorage.getItem(activityKey) || '[]');
    
    const activityList = document.querySelector('.activity-list');
    if (!activityList) return;
    
    if (activities.length === 0) {
        activityList.innerHTML = `
            <div style="text-align: center; padding: 32px; color: #9ca3af;">
                <i class="fas fa-inbox" style="font-size: 2.5rem; margin-bottom: 12px; opacity: 0.3;"></i>
                <p>No recent activity</p>
            </div>
        `;
        return;
    }
    
    const recentActivities = activities.slice(-3).reverse();
    
    activityList.innerHTML = '';
    
    recentActivities.forEach(activity => {
        const activityItem = document.createElement('div');
        activityItem.className = 'activity-item';
        
        const timeAgo = getTimeAgo(new Date(activity.timestamp));
        
        activityItem.innerHTML = `
            <div class="activity-icon ${activity.type}">
                <i class="fas fa-${getActivityIcon(activity.type)}"></i>
            </div>
            <div class="activity-content">
                <p>${activity.message}</p>
                <span class="activity-time">${timeAgo}</span>
            </div>
        `;
        
        activityList.appendChild(activityItem);
    });
}

function getActivityIcon(type) {
    const icons = {
        success: 'check-circle',
        info: 'info-circle',
        warning: 'exclamation-triangle',
        error: 'times-circle'
    };
    return icons[type] || 'circle';
}

function getTimeAgo(date) {
    const seconds = Math.floor((new Date() - date) / 1000);
    
    const intervals = {
        year: 31536000,
        month: 2592000,
        week: 604800,
        day: 86400,
        hour: 3600,
        minute: 60
    };
    
    for (const [unit, secondsInUnit] of Object.entries(intervals)) {
        const interval = Math.floor(seconds / secondsInUnit);
        if (interval >= 1) {
            return `${interval} ${unit}${interval > 1 ? 's' : ''} ago`;
        }
    }
    
    return 'Just now';
}

function logActivity(message, type = 'info') {
    const userEmail = localStorage.getItem('currentUserEmail') || localStorage.getItem('userEmail');
    const activityKey = `activity_${userEmail}`;
    const activities = JSON.parse(localStorage.getItem(activityKey) || '[]');
    
    activities.push({
        message: message,
        type: type,
        timestamp: new Date().toISOString()
    });
    
    if (activities.length > 50) {
        activities.shift();
    }
    
    localStorage.setItem(activityKey, JSON.stringify(activities));
    
    updateRecentActivity();
}

function setupLibraryFeatures() {
    const addBookBtn = document.getElementById('addBookBtn');
    if (addBookBtn && !addBookBtn.hasClickListener) {
        addBookBtn.addEventListener('click', showAddBookModal);
        addBookBtn.hasClickListener = true;
    }
    
    const quickActionButtons = document.querySelectorAll('.action-btn');
    quickActionButtons.forEach(btn => {
        const btnText = btn.textContent;
        
        if (btnText.includes('Add New Book') && !btn.hasClickListener) {
            btn.addEventListener('click', showAddBookModal);
            btn.hasClickListener = true;
        }
        
        if (btnText.includes('View Requests') && !btn.hasClickListener) {
            btn.addEventListener('click', function() {
                const navLinks = document.querySelectorAll('.nav-link');
                navLinks.forEach(link => {
                    if (link.textContent.includes('Requests')) {
                        link.click();
                    }
                });
            });
            btn.hasClickListener = true;
        }
    });
}

function loadLibraryFromStorage() {
    const userEmail = localStorage.getItem('currentUserEmail') || localStorage.getItem('userEmail');
    const storageKey = `books_${userEmail}`;
    const books = JSON.parse(localStorage.getItem(storageKey) || '[]');
    
    const libraryGrid = document.querySelector('#library > .container > div:last-child > div:last-child');
    
    if (!libraryGrid) return;
    
    libraryGrid.innerHTML = '';
    
    if (books.length === 0) {
        libraryGrid.innerHTML = `
            <div style="grid-column: 1 / -1; text-align: center; padding: 60px 20px; color: #6b7280;">
                <i class="fas fa-book" style="font-size: 4rem; margin-bottom: 20px; opacity: 0.3;"></i>
                <h3 style="margin-bottom: 12px; font-size: 1.5rem;">Your library is empty</h3>
                <p style="margin-bottom: 24px;">Start adding books to build your collection!</p>
                <button onclick="showAddBookModal()" style="
                    padding: 14px 28px;
                    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
                    color: white;
                    border: none;
                    border-radius: 12px;
                    font-weight: 600;
                    cursor: pointer;
                    font-size: 1rem;
                ">
                    <i class="fas fa-plus"></i> Add Your First Book
                </button>
            </div>
        `;
        return;
    }
    
    books.forEach(book => {
        addBookCardToLibrary(book);
    });
}

function addBookCardToLibrary(book) {
    const libraryGrid = document.querySelector('#library > .container > div:last-child > div:last-child');
    if (!libraryGrid) return;
    
    const existingCards = libraryGrid.querySelectorAll('.content-card');
    for (const card of existingCards) {
        const cardTitle = card.querySelector('h3')?.textContent;
        if (cardTitle === book.title) {
            return;
        }
    }
    
    const bookCard = document.createElement('div');
    bookCard.className = 'content-card';
    bookCard.style.cssText = 'cursor: pointer; transition: transform 0.2s;';
    
    const statusColors = {
        available: '#10b981',
        reading: '#3b82f6',
        lent: '#f59e0b',
        completed: '#8b5cf6'
    };
    
    const statusLabels = {
        available: 'Available',
        reading: 'Reading',
        lent: 'Lent Out',
        completed: 'Completed'
    };
    
    const randomImages = [
        'https://images.unsplash.com/photo-1543002588-bfa74002ed7e?w=300&h=400&fit=crop',
        'https://images.unsplash.com/photo-1512820790803-83ca734da794?w=300&h=400&fit=crop',
        'https://images.unsplash.com/photo-1532012197267-da84d127e765?w=300&h=400&fit=crop'
    ];
    const randomImage = randomImages[Math.floor(Math.random() * randomImages.length)];
    
    bookCard.innerHTML = `
        <img src="${randomImage}" style="width: 100%; height: 200px; object-fit: cover; border-radius: 16px 16px 0 0;" alt="${book.title}">
        <div style="padding: 20px;">
            <div style="display: flex; justify-content: space-between; align-items: start; margin-bottom: 12px;">
                <h3 style="margin: 0; flex: 1;">${book.title}</h3>
                <span style="
                    background: ${statusColors[book.status] || '#6b7280'};
                    color: white;
                    padding: 4px 12px;
                    border-radius: 20px;
                    font-size: 0.75rem;
                    font-weight: 600;
                    white-space: nowrap;
                    margin-left: 8px;
                ">${statusLabels[book.status] || book.status}</span>
            </div>
            <p class="author" style="margin-bottom: 8px; color: #6b7280;">${book.author}</p>
            <p style="color: #9ca3af; font-size: 0.875rem; margin-bottom: 12px;">
                <i class="fas fa-tag"></i> ${book.genre || 'Unknown'}
            </p>
            ${book.status === 'lent' && book.borrower ? `
                <p style="color: #f59e0b; font-size: 0.875rem; margin-bottom: 12px;">
                    <i class="fas fa-user"></i> Borrowed by ${book.borrower}
                </p>
            ` : ''}
            <div style="display: flex; gap: 8px; margin-top: 16px;">
                <button onclick="showBookDetails('${book.title.replace(/'/g, "\\'")}')" style="
                    flex: 1;
                    padding: 10px;
                    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
                    color: white;
                    border: none;
                    border-radius: 8px;
                    font-weight: 600;
                    cursor: pointer;
                    font-size: 0.9rem;
                ">
                    <i class="fas fa-info-circle"></i> Details
                </button>
            </div>
        </div>
    `;
    
    libraryGrid.appendChild(bookCard);
}

function removeBookCard(bookTitle) {
    const libraryGrid = document.querySelector('#library > .container > div:last-child > div:last-child');
    if (!libraryGrid) return;
    
    const cards = libraryGrid.querySelectorAll('.content-card');
    cards.forEach(card => {
        const cardTitle = card.querySelector('h3')?.textContent;
        if (cardTitle === bookTitle) {
            card.remove();
        }
    });
    
    const userEmail = localStorage.getItem('currentUserEmail') || localStorage.getItem('userEmail');
    const storageKey = `books_${userEmail}`;
    const books = JSON.parse(localStorage.getItem(storageKey) || '[]');
    
    if (books.length === 0) {
        libraryGrid.innerHTML = `
            <div style="grid-column: 1 / -1; text-align: center; padding: 60px 20px; color: #6b7280;">
                <i class="fas fa-book" style="font-size: 4rem; margin-bottom: 20px; opacity: 0.3;"></i>
                <h3 style="margin-bottom: 12px; font-size: 1.5rem;">Your library is empty</h3>
                <p style="margin-bottom: 24px;">Start adding books to build your collection!</p>
                <button onclick="showAddBookModal()" style="
                    padding: 14px 28px;
                    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
                    color: white;
                    border: none;
                    border-radius: 12px;
                    font-weight: 600;
                    cursor: pointer;
                    font-size: 1rem;
                ">
                    <i class="fas fa-plus"></i> Add Your First Book
                </button>
            </div>
        `;
    }
}

function trackBookExchange(bookTitle, exchangedWith, exchangeType) {
    const userEmail = localStorage.getItem('currentUserEmail') || localStorage.getItem('userEmail');
    const exchangesKey = `bookExchanges_${userEmail}`;
    const exchanges = JSON.parse(localStorage.getItem(exchangesKey) || '[]');
    
    const now = new Date();
    const exchange = {
        bookTitle: bookTitle,
        exchangedWith: exchangedWith,
        exchangeType: exchangeType,
        exchangeDate: now.toISOString(),
        month: now.getMonth(),
        year: now.getFullYear()
    };
    
    exchanges.push(exchange);
    localStorage.setItem(exchangesKey, JSON.stringify(exchanges));
    
    updateChallenges();
    
    logActivity(`<strong>Book exchanged:</strong> "${bookTitle}" ${exchangeType === 'lent' ? 'lent to' : 'borrowed from'} ${exchangedWith}`, 'success');
}

function updateChallenges() {
    updateMonthlyBooksChallenge();
    updateGenreDiversityChallenge();
}

function updateMonthlyBooksChallenge() {
    const userEmail = localStorage.getItem('currentUserEmail') || localStorage.getItem('userEmail');
    const storageKey = `books_${userEmail}`;
    const books = JSON.parse(localStorage.getItem(storageKey) || '[]');
    
    const now = new Date();
    const thisMonthBooks = books.filter(book => {
        const bookDate = new Date(book.dateAdded);
        return bookDate.getMonth() === now.getMonth() && bookDate.getFullYear() === now.getFullYear();
    });
    
    const bookCount = thisMonthBooks.length;
    const targetBooks = 12;
    const pointsPerBook = 125;
    const currentPoints = bookCount * pointsPerBook;
    const maxPoints = 1500;
    
    const challengeCards = document.querySelectorAll('.challenge-card');
    if (challengeCards.length > 0) {
        const monthlyBooksCard = challengeCards[0];
        const progressSpan = monthlyBooksCard.querySelector('.challenge-progress span');
        const fillBar = monthlyBooksCard.querySelector('.challenge-fill');
        const rewardSpan = monthlyBooksCard.querySelector('.challenge-reward span');
        
        if (progressSpan) progressSpan.textContent = `${bookCount}/${targetBooks} books`;
        if (fillBar) fillBar.style.width = `${Math.min((bookCount / targetBooks) * 100, 100)}%`;
        if (rewardSpan) rewardSpan.textContent = `${currentPoints}/${maxPoints} points`;
        
        // Make card clickable
        if (!monthlyBooksCard.hasClickHandler) {
            monthlyBooksCard.style.cursor = 'pointer';
            monthlyBooksCard.style.transition = 'transform 0.2s, box-shadow 0.2s';
            
            monthlyBooksCard.addEventListener('click', function() {
                showMonthlyBooksModal(thisMonthBooks, bookCount, currentPoints, maxPoints);
            });
            
            monthlyBooksCard.addEventListener('mouseenter', function() {
                this.style.transform = 'translateY(-4px)';
                this.style.boxShadow = '0 8px 24px rgba(0, 0, 0, 0.15)';
            });
            
            monthlyBooksCard.addEventListener('mouseleave', function() {
                this.style.transform = 'translateY(0)';
                this.style.boxShadow = '';
            });
            
            monthlyBooksCard.hasClickHandler = true;
        }
        
        if (bookCount >= targetBooks && !monthlyBooksCard.dataset.completed) {
            monthlyBooksCard.dataset.completed = 'true';
            setTimeout(() => {
                alert(`🏆 Congratulations! You've completed the Monthly Books Added challenge and earned ${maxPoints} points!`);
            }, 500);
        }
    }
}

function updateGenreDiversityChallenge() {
    const userEmail = localStorage.getItem('currentUserEmail') || localStorage.getItem('userEmail');
    const storageKey = `books_${userEmail}`;
    const books = JSON.parse(localStorage.getItem(storageKey) || '[]');
    
    const now = new Date();
    const thisMonthBooks = books.filter(book => {
        const bookDate = new Date(book.dateAdded);
        return bookDate.getMonth() === now.getMonth() && bookDate.getFullYear() === now.getFullYear();
    });
    
    // Get unique genres from this month's books
    const uniqueGenres = [...new Set(thisMonthBooks.map(book => book.genre).filter(genre => genre && genre !== 'Unknown'))];
    const genreCount = uniqueGenres.length;
    const targetGenres = 8;
    const pointsPerGenre = 625;
    const currentPoints = genreCount * pointsPerGenre;
    const maxPoints = 5000;
    
    const challengeCards = document.querySelectorAll('.challenge-card');
    if (challengeCards.length > 1) {
        const genreDiversityCard = challengeCards[1];
        const progressSpan = genreDiversityCard.querySelector('.challenge-progress span');
        const fillBar = genreDiversityCard.querySelector('.challenge-fill');
        const rewardSpan = genreDiversityCard.querySelector('.challenge-reward span');
        
        if (progressSpan) progressSpan.textContent = `${genreCount}/${targetGenres} genres`;
        if (fillBar) fillBar.style.width = `${Math.min((genreCount / targetGenres) * 100, 100)}%`;
        if (rewardSpan) rewardSpan.textContent = `${currentPoints}/${maxPoints} points`;
        
        // Make card clickable
        if (!genreDiversityCard.hasClickHandler) {
            genreDiversityCard.style.cursor = 'pointer';
            genreDiversityCard.style.transition = 'transform 0.2s, box-shadow 0.2s';
            
            genreDiversityCard.addEventListener('click', function() {
                showGenreDiversityModal(thisMonthBooks, uniqueGenres, genreCount, currentPoints, maxPoints);
            });
            
            genreDiversityCard.addEventListener('mouseenter', function() {
                this.style.transform = 'translateY(-4px)';
                this.style.boxShadow = '0 8px 24px rgba(0, 0, 0, 0.15)';
            });
            
            genreDiversityCard.addEventListener('mouseleave', function() {
                this.style.transform = 'translateY(0)';
                this.style.boxShadow = '';
            });
            
            genreDiversityCard.hasClickHandler = true;
        }
        
        if (genreCount >= targetGenres && !genreDiversityCard.dataset.completed) {
            genreDiversityCard.dataset.completed = 'true';
            setTimeout(() => {
                alert(`🏆 Congratulations! You've completed the Genre Diversity challenge and earned ${maxPoints} points! Genres: ${uniqueGenres.join(', ')}`);
            }, 500);
        }
    }
}

window.showBookDetails = function(bookTitle) {
    const userEmail = localStorage.getItem('currentUserEmail') || localStorage.getItem('userEmail');
    const storageKey = `books_${userEmail}`;
    const books = JSON.parse(localStorage.getItem(storageKey) || '[]');
    
    const book = books.find(b => b.title === bookTitle);
    if (!book) {
        alert('Book not found!');
        return;
    }
    
    const existingModal = document.getElementById('bookDetailsModal');
    if (existingModal) {
        existingModal.remove();
    }
    
    const statusColors = {
        available: '#10b981',
        reading: '#3b82f6',
        lent: '#f59e0b',
        completed: '#8b5cf6'
    };
    
    const statusLabels = {
        available: 'Available',
        reading: 'Currently Reading',
        lent: 'Lent Out',
        completed: 'Completed'
    };
    
    const modal = document.createElement('div');
    modal.id = 'bookDetailsModal';
    modal.style.cssText = `
        position: fixed;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
        background: rgba(0, 0, 0, 0.7);
        display: flex;
        align-items: center;
        justify-content: center;
        z-index: 9999;
        animation: fadeIn 0.2s ease-out;
        overflow-y: auto;
        padding: 20px;
    `;
    
    modal.innerHTML = `
        <div style="
            background: white;
            border-radius: 20px;
            padding: 40px;
            max-width: 600px;
            width: 100%;
            box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
            animation: slideUp 0.3s ease-out;
            max-height: 90vh;
            overflow-y: auto;
        ">
            <div id="bookDetailsView">
                <div style="display: flex; justify-content: space-between; align-items: start; margin-bottom: 24px;">
                    <h2 style="margin: 0; color: #1f2937; font-size: 1.75rem; flex: 1;">${book.title}</h2>
                    <span id="statusBadge" style="
                        background: ${statusColors[book.status]};
                        color: white;
                        padding: 6px 16px;
                        border-radius: 20px;
                        font-size: 0.875rem;
                        font-weight: 600;
                        margin-left: 12px;
                    ">${statusLabels[book.status]}</span>
                </div>
                
                <div style="margin-bottom: 32px;">
                    <p style="color: #6b7280; margin-bottom: 12px;">
                        <strong style="color: #374151;"><i class="fas fa-user-edit"></i> Author:</strong> ${book.author}
                    </p>
                    <p style="color: #6b7280; margin-bottom: 12px;">
                        <strong style="color: #374151;"><i class="fas fa-tag"></i> Genre:</strong> ${book.genre || 'Unknown'}
                    </p>
                    ${book.status === 'lent' && book.borrower ? `
                        <p style="color: #6b7280; margin-bottom: 12px;">
                            <strong style="color: #374151;"><i class="fas fa-user"></i> Borrowed by:</strong> ${book.borrower}
                        </p>
                    ` : ''}
                    <p style="color: #6b7280; margin-bottom: 12px;">
                        <strong style="color: #374151;"><i class="fas fa-calendar-plus"></i> Added:</strong> ${new Date(book.dateAdded).toLocaleDateString()}
                    </p>
                    <p style="color: #6b7280;">
                        <strong style="color: #374151;"><i class="fas fa-handshake"></i> Lending Status:</strong>
                        <span id="availabilityStatus" style="
                            display: inline-block;
                            background: ${book.available ? '#10b981' : '#ef4444'};
                            color: white;
                            padding: 4px 12px;
                            border-radius: 12px;
                            font-size: 0.8rem;
                            font-weight: 600;
                            margin-left: 8px;
                        ">${book.available ? 'For Lending' : 'Not For Lending'}</span>
                    </p>
                </div>
                
                <div style="display: flex; gap: 12px; flex-wrap: wrap;">
                    <button onclick="editBookDetails('${book.title.replace(/'/g, "\\'")}')" style="
                        padding: 12px 20px;
                        background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
                        color: white;
                        border: none;
                        border-radius: 10px;
                        font-weight: 600;
                        cursor: pointer;
                    ">
                        <i class="fas fa-edit"></i> Edit
                    </button>
                    <button onclick="toggleAvailability('${book.title.replace(/'/g, "\\'")}')" style="
                        padding: 12px 20px;
                        background: white;
                        color: #667eea;
                        border: 2px solid #667eea;
                        border-radius: 10px;
                        font-weight: 600;
                        cursor: pointer;
                    ">
                        <i class="fas fa-exchange-alt"></i> Toggle Availability
                    </button>
                    <button onclick="deleteBook('${book.title.replace(/'/g, "\\'")}')" style="
                        padding: 12px 20px;
                        background: white;
                        color: #ef4444;
                        border: 2px solid #ef4444;
                        border-radius: 10px;
                        font-weight: 600;
                        cursor: pointer;
                    ">
                        <i class="fas fa-trash"></i> Delete
                    </button>
                    <button onclick="document.getElementById('bookDetailsModal').remove()" style="
                        padding: 12px 20px;
                        background: #f3f4f6;
                        color: #6b7280;
                        border: none;
                        border-radius: 10px;
                        font-weight: 600;
                        cursor: pointer;
                    ">
                        <i class="fas fa-times"></i> Close
                    </button>
                </div>
            </div>
        </div>
    `;
    
    document.body.appendChild(modal);
    
    modal.addEventListener('click', function(e) {
        if (e.target === modal) {
            modal.remove();
        }
    });
};

function setupSearchFeatures() {
    // Load available books when Find Books section is opened
    loadAvailableBooks();
    
    // Setup search and filter functionality for Find Books section
    setupFindBooksSearch();
}

// Store available books data globally for filtering
let allAvailableBooksData = [];

// Load available books from community members
function loadAvailableBooks() {
    const container = document.getElementById('availableBooksContainer');
    if (!container) return;
    
    const userEmail = localStorage.getItem('currentUserEmail') || localStorage.getItem('userEmail');
    const communityMembers = JSON.parse(localStorage.getItem('communityMembers') || '[]');
    const users = JSON.parse(localStorage.getItem('users') || '[]');
    
    // Sample available books from community members
    const availableBooks = [
        { title: 'Harry Potter and the Philosopher\'s Stone', author: 'J.K. Rowling', genre: 'Fantasy', ownerIndex: 0, distance: '2.5 km', image: 'https://images.unsplash.com/photo-1532012197267-da84d127e765?w=300&h=400&fit=crop' },
        { title: 'The Great Gatsby', author: 'F. Scott Fitzgerald', genre: 'Fiction', ownerIndex: 1, distance: '1.8 km', image: 'https://images.unsplash.com/photo-1543002588-bfa74002ed7e?w=300&h=400&fit=crop' },
        { title: 'To Kill a Mockingbird', author: 'Harper Lee', genre: 'Fiction', ownerIndex: 2, distance: '3.2 km', image: 'https://images.unsplash.com/photo-1512820790803-83ca734da794?w=300&h=400&fit=crop' },
        { title: '1984', author: 'George Orwell', genre: 'Dystopian', ownerIndex: 3, distance: '4.1 km', image: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=300&h=400&fit=crop' },
        { title: 'Pride and Prejudice', author: 'Jane Austen', genre: 'Romance', ownerIndex: 4, distance: '2.9 km', image: 'https://images.unsplash.com/photo-1481627834876-b7833e8f5570?w=300&h=400&fit=crop' },
        { title: 'The Catcher in the Rye', author: 'J.D. Salinger', genre: 'Fiction', ownerIndex: 0, distance: '3.5 km', image: 'https://images.unsplash.com/photo-1519682337058-a94d519337bc?w=300&h=400&fit=crop' },
        { title: 'The Lord of the Rings', author: 'J.R.R. Tolkien', genre: 'Fantasy', ownerIndex: 1, distance: '1.2 km', image: 'https://images.unsplash.com/photo-1532012197267-da84d127e765?w=300&h=400&fit=crop' },
        { title: 'The Hobbit', author: 'J.R.R. Tolkien', genre: 'Fantasy', ownerIndex: 2, distance: '2.3 km', image: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=300&h=400&fit=crop' },
        { title: 'The Alchemist', author: 'Paulo Coelho', genre: 'Fiction', ownerIndex: 3, distance: '5.0 km', image: 'https://images.unsplash.com/photo-1519682337058-a94d519337bc?w=300&h=400&fit=crop' },
        { title: 'Animal Farm', author: 'George Orwell', genre: 'Satire', ownerIndex: 4, distance: '1.5 km', image: 'https://images.unsplash.com/photo-1481627834876-b7833e8f5570?w=300&h=400&fit=crop' },
        { title: 'The Chronicles of Narnia', author: 'C.S. Lewis', genre: 'Fantasy', ownerIndex: 0, distance: '3.8 km', image: 'https://images.unsplash.com/photo-1543002588-bfa74002ed7e?w=300&h=400&fit=crop' },
        { title: 'The Kite Runner', author: 'Khaled Hosseini', genre: 'Fiction', ownerIndex: 1, distance: '2.7 km', image: 'https://images.unsplash.com/photo-1512820790803-83ca734da794?w=300&h=400&fit=crop' }
    ];
    
    // If no community members, show a message
    if (communityMembers.length === 0) {
        container.innerHTML = `
            <div style="grid-column: 1 / -1; text-align: center; padding: 60px 20px; color: #9ca3af;">
                <i class="fas fa-book-open" style="font-size: 4rem; margin-bottom: 20px; opacity: 0.3;"></i>
                <h3 style="margin-bottom: 12px; font-size: 1.5rem; color: #6b7280;">No Books Available</h3>
                <p style="margin-bottom: 24px;">Join the community to discover books from other members!</p>
                <button onclick="document.querySelector('a[href=\\"#requests\\"]')?.click(); showCommunityMembersModal();" style="
                    padding: 12px 24px;
                    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
                    color: white;
                    border: none;
                    border-radius: 10px;
                    font-weight: 600;
                    cursor: pointer;
                ">
                    <i class="fas fa-users"></i> Join Community
                </button>
            </div>
        `;
        allAvailableBooksData = [];
        return;
    }
    
    // Store books data with owner info for filtering
    allAvailableBooksData = [];
    availableBooks.forEach(book => {
        const ownerEmail = communityMembers[book.ownerIndex % communityMembers.length];
        if (ownerEmail !== userEmail) {
            const owner = users.find(u => u.email.toLowerCase() === ownerEmail.toLowerCase());
            const ownerName = owner ? owner.name : ownerEmail.split('@')[0];
            allAvailableBooksData.push({
                ...book,
                ownerEmail: ownerEmail,
                ownerName: ownerName
            });
        }
    });
    
    // Render books (will apply filters if any)
    filterAndRenderBooks();
}

// Filter and render books based on search query and genre
function filterAndRenderBooks() {
    const container = document.getElementById('availableBooksContainer');
    if (!container) return;
    
    // Clear existing books
    container.innerHTML = '';
    
    const searchInput = document.getElementById('findBooksSearchInput');
    const genreSelect = document.getElementById('findBooksGenreFilter');
    
    const searchQuery = searchInput ? searchInput.value.trim().toLowerCase() : '';
    const selectedGenre = genreSelect ? genreSelect.value : '';
    
    // Filter books
    let filteredBooks = allAvailableBooksData.filter(book => {
        // Genre filter
        if (selectedGenre && book.genre !== selectedGenre) {
            return false;
        }
        
        // Search filter
        if (searchQuery) {
            const titleMatch = book.title.toLowerCase().includes(searchQuery);
            const authorMatch = book.author.toLowerCase().includes(searchQuery);
            const genreMatch = book.genre.toLowerCase().includes(searchQuery);
            return titleMatch || authorMatch || genreMatch;
        }
        
        return true;
    });
    
    // If no books found, show message
    if (filteredBooks.length === 0) {
        container.innerHTML = `
            <div style="grid-column: 1 / -1; text-align: center; padding: 60px 20px; color: #9ca3af;">
                <i class="fas fa-search" style="font-size: 4rem; margin-bottom: 20px; opacity: 0.3;"></i>
                <h3 style="margin-bottom: 12px; font-size: 1.5rem; color: #6b7280;">No Books Found</h3>
                <p style="margin-bottom: 24px;">${searchQuery || selectedGenre ? 'Try adjusting your search or filter criteria.' : 'No books available. Join the community to discover books!'}</p>
                ${!searchQuery && !selectedGenre ? `
                    <button onclick="document.querySelector('a[href=\\"#requests\\"]')?.click(); showCommunityMembersModal();" style="
                        padding: 12px 24px;
                        background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
                        color: white;
                        border: none;
                        border-radius: 10px;
                        font-weight: 600;
                        cursor: pointer;
                    ">
                        <i class="fas fa-users"></i> Join Community
                    </button>
                ` : ''}
            </div>
        `;
        return;
    }
    
    // Render filtered books
    filteredBooks.forEach(book => {
        const bookCard = document.createElement('div');
        bookCard.className = 'content-card';
        bookCard.style.cssText = 'transition: transform 0.2s;';
        bookCard.onmouseover = function() {
            this.style.transform = 'translateY(-4px)';
            this.style.boxShadow = '0 8px 24px rgba(0, 0, 0, 0.15)';
        };
        bookCard.onmouseout = function() {
            this.style.transform = 'translateY(0)';
            this.style.boxShadow = '';
        };
        
        bookCard.innerHTML = `
            <img src="${book.image}" style="width: 100%; height: 200px; object-fit: cover; border-radius: 16px 16px 0 0;" alt="${book.title}">
            <div style="padding: 20px;">
                <h3 style="margin: 0 0 8px 0; color: #1f2937; font-size: 1.1rem;">${book.title}</h3>
                <p class="author" style="margin: 0 0 8px 0; color: #6b7280; font-size: 0.95rem;">
                    <i class="fas fa-user-edit"></i> ${book.author}
                </p>
                <p style="margin: 0 0 8px 0; color: #9ca3af; font-size: 0.85rem;">
                    <i class="fas fa-tag"></i> ${book.genre}
                </p>
                <p style="margin: 0 0 12px 0; color: #9ca3af; font-size: 0.85rem;">
                    <i class="fas fa-map-marker-alt"></i> ${book.distance} away
                </p>
                <p style="margin: 0 0 12px 0; color: #667eea; font-size: 0.8rem;">
                    <i class="fas fa-user"></i> Owner: ${book.ownerName}
                </p>
                <button class="borrow-btn" data-title="${book.title.replace(/'/g, "\\'")}" data-author="${book.author.replace(/'/g, "\\'")}" data-owner="${book.ownerEmail}" style="
                    width: 100%;
                    padding: 12px;
                    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
                    color: white;
                    border: none;
                    border-radius: 10px;
                    font-weight: 600;
                    cursor: pointer;
                    transition: transform 0.2s;
                    font-size: 0.95rem;
                " onmouseover="this.style.transform='translateY(-2px)'" onmouseout="this.style.transform='translateY(0)'">
                    <i class="fas fa-hand-holding"></i> Request to Borrow
                </button>
            </div>
        `;
        
        container.appendChild(bookCard);
    });
    
    // Setup borrow button event listeners
    setupBorrowButtons();
}

// Setup search and filter functionality for Find Books section
function setupFindBooksSearch() {
    const searchInput = document.getElementById('findBooksSearchInput');
    const genreSelect = document.getElementById('findBooksGenreFilter');
    const searchBtn = document.getElementById('findBooksSearchBtn');
    
    // Search input event listeners
    if (searchInput) {
        searchInput.addEventListener('input', function() {
            filterAndRenderBooks();
        });
        
        searchInput.addEventListener('keypress', function(e) {
            if (e.key === 'Enter') {
                e.preventDefault();
                filterAndRenderBooks();
            }
        });
    }
    
    // Genre filter event listener
    if (genreSelect) {
        genreSelect.addEventListener('change', function() {
            filterAndRenderBooks();
        });
    }
    
    // Search button event listener
    if (searchBtn) {
        searchBtn.addEventListener('click', function() {
            filterAndRenderBooks();
        });
    }
}

function setupBorrowButtons() {
    const borrowButtons = document.querySelectorAll('.borrow-btn');
    borrowButtons.forEach(button => {
        // Remove existing listeners to avoid duplicates
        const newButton = button.cloneNode(true);
        button.parentNode.replaceChild(newButton, button);
        
        newButton.addEventListener('click', function() {
            const title = this.getAttribute('data-title') || this.closest('.content-card').querySelector('h3')?.textContent || 'Unknown Book';
            const author = this.getAttribute('data-author') || this.closest('.content-card').querySelector('.author')?.textContent.replace('👤 ', '').trim() || 'Unknown Author';
            const ownerEmail = this.getAttribute('data-owner') || null;
            sendBorrowRequest(title, author, ownerEmail);
        });
    });
}

function setupRequestsFeatures() {
    // Borrow buttons are now handled by setupBorrowButtons() in loadAvailableBooks()
    // This function is kept for compatibility
    
    // Setup stat card click handlers in Requests section
    setTimeout(() => {
        const pendingRequestsCard = document.querySelector('#requests .stat-card:first-child');
        const activeBorrowsCard = document.querySelector('#requests .stat-card:last-child');
        
        if (pendingRequestsCard && !pendingRequestsCard.hasClickHandler) {
            pendingRequestsCard.style.cursor = 'pointer';
            pendingRequestsCard.style.transition = 'transform 0.2s, box-shadow 0.2s';
            
            pendingRequestsCard.addEventListener('click', function() {
                // Scroll to sent requests section
                const sentRequestsSection = document.getElementById('sentRequestsList');
                if (sentRequestsSection) {
                    sentRequestsSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
                    // Highlight the section
                    sentRequestsSection.parentElement.style.border = '2px solid #667eea';
                    setTimeout(() => {
                        sentRequestsSection.parentElement.style.border = '';
                    }, 2000);
                }
            });
            
            pendingRequestsCard.addEventListener('mouseenter', function() {
                this.style.transform = 'translateY(-4px)';
                this.style.boxShadow = '0 8px 24px rgba(0, 0, 0, 0.15)';
            });
            
            pendingRequestsCard.addEventListener('mouseleave', function() {
                this.style.transform = 'translateY(0)';
                this.style.boxShadow = '';
            });
            
            pendingRequestsCard.hasClickHandler = true;
        }
        
        if (activeBorrowsCard && !activeBorrowsCard.hasClickHandler) {
            activeBorrowsCard.style.cursor = 'pointer';
            activeBorrowsCard.style.transition = 'transform 0.2s, box-shadow 0.2s';
            
            activeBorrowsCard.addEventListener('click', function() {
                // Scroll to active borrows section
                const activeBorrowsSection = document.getElementById('activeBorrowsList');
                if (activeBorrowsSection) {
                    activeBorrowsSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
                    // Highlight the section
                    activeBorrowsSection.parentElement.style.border = '2px solid #667eea';
                    setTimeout(() => {
                        activeBorrowsSection.parentElement.style.border = '';
                    }, 2000);
                }
            });
            
            activeBorrowsCard.addEventListener('mouseenter', function() {
                this.style.transform = 'translateY(-4px)';
                this.style.boxShadow = '0 8px 24px rgba(0, 0, 0, 0.15)';
            });
            
            activeBorrowsCard.addEventListener('mouseleave', function() {
                this.style.transform = 'translateY(0)';
                this.style.boxShadow = '';
            });
            
            activeBorrowsCard.hasClickHandler = true;
        }
    }, 500);
}

// Request Management Functions
function sendBorrowRequest(bookTitle, author, ownerEmail = null) {
    const userEmail = localStorage.getItem('currentUserEmail') || localStorage.getItem('userEmail');
    const userName = localStorage.getItem('userName') || 'User';
    
    if (!userEmail) {
        alert('Please log in to send a request!');
        return;
    }
    
    // For demo, if no ownerEmail provided, use a sample owner
    if (!ownerEmail) {
        const sampleMembers = JSON.parse(localStorage.getItem('communityMembers') || '[]');
        if (sampleMembers.length > 0) {
            ownerEmail = sampleMembers[0]; // Use first sample member as owner
        } else {
            ownerEmail = 'sample@bookbarter.com'; // Default sample owner
        }
    }
    
    // Get all requests
    const allRequests = JSON.parse(localStorage.getItem('borrowRequests') || '[]');
    
    // Check if request already exists
    const existingRequest = allRequests.find(req => 
        req.bookTitle === bookTitle && 
        req.requestedBy === userEmail && 
        req.status === 'pending'
    );
    
    if (existingRequest) {
        alert('You have already sent a request for this book!');
        return;
    }
    
    // Create new request
    const newRequest = {
        id: Date.now().toString(),
        bookTitle: bookTitle,
        author: author,
        requestedBy: userEmail,
        requestedByName: userName,
        ownerEmail: ownerEmail,
        status: 'pending', // pending, accepted, rejected, completed
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
    };
    
    allRequests.push(newRequest);
    localStorage.setItem('borrowRequests', JSON.stringify(allRequests));
    
    alert(`✅ Request sent for "${bookTitle}" by ${author}!`);
    logActivity(`<strong>Request sent:</strong> "${bookTitle}" by ${author}`, 'success');
    
    // Always update stats immediately
    updateRequestStats();
    
    // Update requests section if visible
    const requestsSection = document.getElementById('requests');
    if (requestsSection && requestsSection.style.display !== 'none') {
        loadRequestsSection();
    } else {
        // If requests section is not visible, still refresh it when it's opened
        // This ensures the request will show when user navigates to Requests
        setTimeout(() => {
            updateRequestStats();
        }, 100);
    }
}

function loadRequestsSection() {
    const userEmail = localStorage.getItem('currentUserEmail') || localStorage.getItem('userEmail');
    if (!userEmail) return;
    
    const allRequests = JSON.parse(localStorage.getItem('borrowRequests') || '[]');
    const users = JSON.parse(localStorage.getItem('users') || '[]');
    
    // Get user info helper
    const getUserInfo = (email) => {
        const user = users.find(u => u.email.toLowerCase() === email.toLowerCase());
        return user ? { name: user.name, email: user.email } : { name: email.split('@')[0], email: email };
    };
    
    // Incoming requests (requests for books you own)
    const incomingRequests = allRequests.filter(req => 
        req.ownerEmail === userEmail && req.status === 'pending'
    );
    
    // Active borrows (requests you made that were accepted)
    const activeBorrows = allRequests.filter(req => 
        req.requestedBy === userEmail && req.status === 'accepted'
    );
    
    // Sent requests (requests you made that are pending)
    const sentRequests = allRequests.filter(req => 
        req.requestedBy === userEmail && req.status === 'pending'
    );
    
    // Render incoming requests
    renderRequestsList('incomingRequestsList', incomingRequests, 'incoming', getUserInfo);
    const incomingBadge = document.getElementById('incomingRequestsBadge');
    if (incomingBadge) incomingBadge.textContent = incomingRequests.length;
    
    // Render active borrows
    renderBorrowsList('activeBorrowsList', activeBorrows);
    const activeBadge = document.getElementById('activeBorrowsBadge');
    if (activeBadge) activeBadge.textContent = activeBorrows.length;
    
    // Render sent requests
    renderRequestsList('sentRequestsList', sentRequests, 'sent', getUserInfo);
    const sentBadge = document.getElementById('sentRequestsBadge');
    if (sentBadge) sentBadge.textContent = sentRequests.length;
    
    console.log('Requests loaded:', {
        incoming: incomingRequests.length,
        active: activeBorrows.length,
        sent: sentRequests.length
    });
}

function renderRequestsList(containerId, requests, type, getUserInfo) {
    const container = document.getElementById(containerId);
    if (!container) return;
    
    if (requests.length === 0) {
        container.innerHTML = `
            <div style="text-align: center; padding: 40px; color: #9ca3af;">
                <i class="fas fa-${type === 'incoming' ? 'inbox' : 'paper-plane'}" style="font-size: 3rem; margin-bottom: 12px; opacity: 0.3;"></i>
                <p>No ${type === 'incoming' ? 'incoming' : 'sent'} requests</p>
            </div>
        `;
        return;
    }
    
    container.innerHTML = requests.map(req => {
        const requesterInfo = getUserInfo(req.requestedBy);
        const ownerInfo = getUserInfo(req.ownerEmail);
        
        if (type === 'incoming') {
            return `
                <div style="
                    padding: 20px;
                    background: white;
                    border: 2px solid #e5e7eb;
                    border-radius: 12px;
                    margin-bottom: 16px;
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                    gap: 20px;
                ">
                    <div style="flex: 1;">
                        <h4 style="margin: 0 0 8px 0; color: #1f2937; font-size: 1.1rem;">
                            <i class="fas fa-book" style="color: #667eea; margin-right: 8px;"></i>
                            ${req.bookTitle}
                        </h4>
                        <p style="margin: 0 0 4px 0; color: #6b7280; font-size: 0.9rem;">
                            <strong>Author:</strong> ${req.author}
                        </p>
                        <p style="margin: 0; color: #9ca3af; font-size: 0.85rem;">
                            <i class="fas fa-user"></i> Requested by <strong>${requesterInfo.name}</strong>
                        </p>
                        <p style="margin: 8px 0 0 0; color: #9ca3af; font-size: 0.75rem;">
                            ${new Date(req.createdAt).toLocaleDateString()}
                        </p>
                    </div>
                    <div style="display: flex; gap: 12px;">
                        <button onclick="handleRequest('${req.id}', 'accept')" style="
                            padding: 10px 20px;
                            background: linear-gradient(135deg, #10b981 0%, #059669 100%);
                            color: white;
                            border: none;
                            border-radius: 8px;
                            font-weight: 600;
                            cursor: pointer;
                            transition: transform 0.2s;
                        " onmouseover="this.style.transform='translateY(-2px)'" onmouseout="this.style.transform='translateY(0)'">
                            <i class="fas fa-check"></i> Accept
                        </button>
                        <button onclick="handleRequest('${req.id}', 'reject')" style="
                            padding: 10px 20px;
                            background: white;
                            color: #ef4444;
                            border: 2px solid #ef4444;
                            border-radius: 8px;
                            font-weight: 600;
                            cursor: pointer;
                            transition: all 0.2s;
                        " onmouseover="this.style.background='#ef4444'; this.style.color='white'" onmouseout="this.style.background='white'; this.style.color='#ef4444'">
                            <i class="fas fa-times"></i> Reject
                        </button>
                    </div>
                </div>
            `;
        } else {
            return `
                <div style="
                    padding: 20px;
                    background: white;
                    border: 2px solid #e5e7eb;
                    border-radius: 12px;
                    margin-bottom: 16px;
                ">
                    <div style="display: flex; justify-content: space-between; align-items: start;">
                        <div style="flex: 1;">
                            <h4 style="margin: 0 0 8px 0; color: #1f2937; font-size: 1.1rem;">
                                <i class="fas fa-book" style="color: #667eea; margin-right: 8px;"></i>
                                ${req.bookTitle}
                            </h4>
                            <p style="margin: 0 0 4px 0; color: #6b7280; font-size: 0.9rem;">
                                <strong>Author:</strong> ${req.author}
                            </p>
                            <p style="margin: 0; color: #9ca3af; font-size: 0.85rem;">
                                <i class="fas fa-user"></i> Owner: <strong>${ownerInfo.name}</strong>
                            </p>
                            <p style="margin: 8px 0 0 0; color: #9ca3af; font-size: 0.75rem;">
                                Sent on ${new Date(req.createdAt).toLocaleDateString()}
                            </p>
                        </div>
                        <span style="
                            padding: 6px 12px;
                            background: #fbbf24;
                            color: white;
                            border-radius: 12px;
                            font-size: 0.75rem;
                            font-weight: 600;
                        ">
                            Pending
                        </span>
                    </div>
                    <button onclick="cancelRequest('${req.id}')" style="
                        margin-top: 12px;
                        padding: 8px 16px;
                        background: white;
                        color: #6b7280;
                        border: 2px solid #e5e7eb;
                        border-radius: 8px;
                        font-weight: 500;
                        cursor: pointer;
                        font-size: 0.875rem;
                    ">
                        <i class="fas fa-times"></i> Cancel Request
                    </button>
                </div>
            `;
        }
    }).join('');
}

function renderBorrowsList(containerId, borrows) {
    const container = document.getElementById(containerId);
    if (!container) return;
    
    if (borrows.length === 0) {
        container.innerHTML = `
            <div style="text-align: center; padding: 40px; color: #9ca3af;">
                <i class="fas fa-book-reader" style="font-size: 3rem; margin-bottom: 12px; opacity: 0.3;"></i>
                <p>No active borrows</p>
            </div>
        `;
        return;
    }
    
    const users = JSON.parse(localStorage.getItem('users') || '[]');
    const getUserInfo = (email) => {
        const user = users.find(u => u.email.toLowerCase() === email.toLowerCase());
        return user ? { name: user.name, email: user.email } : { name: email.split('@')[0], email: email };
    };
    
    container.innerHTML = borrows.map(req => {
        const ownerInfo = getUserInfo(req.ownerEmail);
        return `
            <div style="
                padding: 20px;
                background: white;
                border: 2px solid #e5e7eb;
                border-radius: 12px;
                margin-bottom: 16px;
            ">
                <div style="display: flex; justify-content: space-between; align-items: start;">
                    <div style="flex: 1;">
                        <h4 style="margin: 0 0 8px 0; color: #1f2937; font-size: 1.1rem;">
                            <i class="fas fa-book" style="color: #10b981; margin-right: 8px;"></i>
                            ${req.bookTitle}
                        </h4>
                        <p style="margin: 0 0 4px 0; color: #6b7280; font-size: 0.9rem;">
                            <strong>Author:</strong> ${req.author}
                        </p>
                        <p style="margin: 0; color: #9ca3af; font-size: 0.85rem;">
                            <i class="fas fa-user"></i> Borrowed from <strong>${ownerInfo.name}</strong>
                        </p>
                        <p style="margin: 8px 0 0 0; color: #9ca3af; font-size: 0.75rem;">
                            Accepted on ${new Date(req.updatedAt).toLocaleDateString()}
                        </p>
                    </div>
                    <span style="
                        padding: 6px 12px;
                        background: #10b981;
                        color: white;
                        border-radius: 12px;
                        font-size: 0.75rem;
                        font-weight: 600;
                    ">
                        Active
                    </span>
                </div>
                <button onclick="returnBook('${req.id}')" style="
                    margin-top: 12px;
                    padding: 8px 16px;
                    background: white;
                    color: #10b981;
                    border: 2px solid #10b981;
                    border-radius: 8px;
                    font-weight: 500;
                    cursor: pointer;
                    font-size: 0.875rem;
                ">
                    <i class="fas fa-undo"></i> Mark as Returned
                </button>
            </div>
        `;
    }).join('');
}

window.handleRequest = function(requestId, action) {
    const allRequests = JSON.parse(localStorage.getItem('borrowRequests') || '[]');
    const requestIndex = allRequests.findIndex(req => req.id === requestId);
    
    if (requestIndex === -1) {
        alert('Request not found!');
        return;
    }
    
    const request = allRequests[requestIndex];
    
    if (action === 'accept') {
        allRequests[requestIndex].status = 'accepted';
        allRequests[requestIndex].updatedAt = new Date().toISOString();
        alert(`✅ Request accepted! "${request.bookTitle}" is now borrowed by ${request.requestedByName}.`);
        logActivity(`<strong>Request accepted:</strong> "${request.bookTitle}" by ${request.author}`, 'success');
    } else if (action === 'reject') {
        allRequests[requestIndex].status = 'rejected';
        allRequests[requestIndex].updatedAt = new Date().toISOString();
        alert(`Request rejected for "${request.bookTitle}".`);
        logActivity(`<strong>Request rejected:</strong> "${request.bookTitle}" by ${request.author}`, 'warning');
    }
    
    localStorage.setItem('borrowRequests', JSON.stringify(allRequests));
    
    // Refresh the requests section
    loadRequestsSection();
    updateRequestStats();
    
    console.log('Request handled:', { action, requestId, bookTitle: request.bookTitle });
}

window.cancelRequest = function(requestId) {
    if (!confirm('Are you sure you want to cancel this request?')) return;
    
    const allRequests = JSON.parse(localStorage.getItem('borrowRequests') || '[]');
    const requestIndex = allRequests.findIndex(req => req.id === requestId);
    
    if (requestIndex === -1) {
        alert('Request not found!');
        return;
    }
    
    const request = allRequests[requestIndex];
    allRequests.splice(requestIndex, 1);
    localStorage.setItem('borrowRequests', JSON.stringify(allRequests));
    
    alert('Request cancelled.');
    logActivity(`<strong>Request cancelled:</strong> "${request.bookTitle}"`, 'info');
    loadRequestsSection();
    updateRequestStats();
}

window.returnBook = function(requestId) {
    if (!confirm('Have you returned this book?')) return;
    
    const allRequests = JSON.parse(localStorage.getItem('borrowRequests') || '[]');
    const requestIndex = allRequests.findIndex(req => req.id === requestId);
    
    if (requestIndex === -1) {
        alert('Request not found!');
        return;
    }
    
    const request = allRequests[requestIndex];
    allRequests[requestIndex].status = 'completed';
    allRequests[requestIndex].updatedAt = new Date().toISOString();
    localStorage.setItem('borrowRequests', JSON.stringify(allRequests));
    
    alert(`✅ Book "${request.bookTitle}" marked as returned.`);
    logActivity(`<strong>Book returned:</strong> "${request.bookTitle}" by ${request.author}`, 'success');
    loadRequestsSection();
    updateRequestStats();
}

function updateRequestStats() {
    const userEmail = localStorage.getItem('currentUserEmail') || localStorage.getItem('userEmail');
    if (!userEmail) return;
    
    const allRequests = JSON.parse(localStorage.getItem('borrowRequests') || '[]');
    
    // Pending requests (requests you sent that are waiting for response)
    const pendingRequests = allRequests.filter(req => 
        req.requestedBy === userEmail && req.status === 'pending'
    );
    
    // Active borrows (requests you made that were accepted)
    const activeBorrows = allRequests.filter(req => 
        req.requestedBy === userEmail && req.status === 'accepted'
    );
    
    // Update stats
    const pendingCountEl = document.getElementById('pendingRequestsCount');
    const activeBorrowsCountEl = document.getElementById('activeBorrowsCount');
    
    if (pendingCountEl) pendingCountEl.textContent = pendingRequests.length;
    if (activeBorrowsCountEl) activeBorrowsCountEl.textContent = activeBorrows.length;
    
    console.log('Request Stats Updated:', { 
        pendingRequests: pendingRequests.length, 
        activeBorrows: activeBorrows.length 
    });
}

function setupEventsFeatures() {
    // Placeholder for events features
}

function setupProfileFeatures() {
    // Load profile data when profile section is opened
    loadProfileData();
    
    // Setup Save Changes button - use a more reliable approach
    setupSaveChangesButton();
    
    // Setup Edit Profile button
    const editProfileBtn = document.querySelector('#profile button.action-btn.primary');
    if (editProfileBtn && editProfileBtn.textContent.includes('Edit Profile') && !editProfileBtn.hasClickListener) {
        editProfileBtn.addEventListener('click', function() {
            // Scroll to settings
            const settingsCard = document.querySelector('#profile .content-card:last-child');
            if (settingsCard) {
                settingsCard.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }
        });
        editProfileBtn.hasClickListener = true;
    }
}

function setupSaveChangesButton() {
    // Try multiple selectors to find the Save Changes button
    const profileSection = document.getElementById('profile');
    if (!profileSection) return;
    
    // Find all buttons with class action-btn primary in profile section
    const allButtons = profileSection.querySelectorAll('.action-btn.primary');
    
    allButtons.forEach(button => {
        // Check if this is the Save Changes button
        const buttonText = button.textContent.trim();
        if (buttonText.includes('Save Changes') && !button.hasClickListener) {
            // Remove any existing listeners by cloning
            const newButton = button.cloneNode(true);
            button.parentNode.replaceChild(newButton, button);
            
            // Add click listener
            newButton.addEventListener('click', function(e) {
                e.preventDefault();
                e.stopPropagation();
                console.log('Save Changes button clicked');
                saveProfileChanges();
            });
            
            newButton.hasClickListener = true;
            console.log('Save Changes button setup complete');
        }
    });
    
    // Also try direct onclick as fallback
    const saveBtn = Array.from(allButtons).find(btn => btn.textContent.includes('Save Changes'));
    if (saveBtn && !saveBtn.onclick) {
        saveBtn.onclick = function(e) {
            e.preventDefault();
            e.stopPropagation();
            console.log('Save Changes button clicked (onclick)');
            saveProfileChanges();
        };
    }
}

window.saveProfileChanges = function() {
    const settingsName = document.getElementById('settingsName');
    const settingsEmail = document.getElementById('settingsEmail');
    const settingsLocation = document.getElementById('settingsLocation');
    const settingsBio = document.getElementById('settingsBio');
    
    if (!settingsName || !settingsEmail) {
        alert('Profile settings not found!');
        return false;
    }
    
    const newName = settingsName.value.trim();
    const newEmail = settingsEmail.value.trim();
    const newLocation = settingsLocation ? settingsLocation.value.trim() : '';
    const newBio = settingsBio ? settingsBio.value.trim() : '';
    
    console.log('Profile data to save:', { newName, newEmail, newLocation, newBio });
    
    if (!newName) {
        alert('Please enter your name!');
        settingsName.focus();
        return false;
    }
    
    if (!newEmail) {
        alert('Please enter your email!');
        settingsEmail.focus();
        return false;
    }
    
    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(newEmail)) {
        alert('Please enter a valid email address!');
        settingsEmail.focus();
        return false;
    }
    
    try {
        const userEmail = localStorage.getItem('currentUserEmail') || localStorage.getItem('userEmail');
        const oldEmail = localStorage.getItem('userEmail');
        
        // Update localStorage
        localStorage.setItem('userName', newName);
        localStorage.setItem('userEmail', newEmail);
        if (newLocation) localStorage.setItem('userLocation', newLocation);
        if (newBio) localStorage.setItem('userBio', newBio);
        
        // Update currentUserEmail if it matches
        if (localStorage.getItem('currentUserEmail') === oldEmail || localStorage.getItem('currentUserEmail') === userEmail) {
            localStorage.setItem('currentUserEmail', newEmail);
        }
        
        // Update users array
        const users = JSON.parse(localStorage.getItem('users') || '[]');
        const userIndex = users.findIndex(u => u.email === oldEmail || u.email === userEmail);
        if (userIndex !== -1) {
            users[userIndex].name = newName;
            users[userIndex].email = newEmail;
            if (newLocation) users[userIndex].location = newLocation;
            if (newBio) users[userIndex].bio = newBio;
            localStorage.setItem('users', JSON.stringify(users));
        } else {
            // Add new user if not found
            users.push({
                name: newName,
                email: newEmail,
                location: newLocation,
                bio: newBio
            });
            localStorage.setItem('users', JSON.stringify(users));
        }
        
        // Update UI elements
        updateUserNameInMenu(newName);
        updateProfileDisplay(newName, newEmail);
        
        alert('✅ Profile updated successfully!');
        logActivity(`<strong>Profile updated:</strong> Name changed to ${newName}`, 'success');
        
        // Reload profile data to show updated values
        setTimeout(() => {
            loadProfileData();
        }, 100);
        
        console.log('Profile saved successfully');
        return true;
    } catch (error) {
        console.error('Error saving profile:', error);
        alert('❌ Error saving profile. Please try again.');
        return false;
    }
}

function updateUserNameInMenu(newName) {
    // Update menu name
    const userNameElement = document.getElementById('userName');
    if (userNameElement) {
        userNameElement.textContent = newName;
    }
    
    // Also update in checkLoginStatus function call
    checkLoginStatus();
}

function updateProfileDisplay(newName, newEmail) {
    // Update profile name display
    const profileName = document.getElementById('profileName');
    if (profileName) {
        profileName.textContent = newName;
    }
    
    // Update profile email display
    const profileEmail = document.getElementById('profileEmail');
    if (profileEmail) {
        profileEmail.textContent = newEmail;
    }
    
    // Reload profile data to ensure consistency
    loadProfileData();
}

function setupSearchFilter() {
    const searchInput = document.querySelector('.search-input');
    if (searchInput && !searchInput.hasEventListener) {
        searchInput.addEventListener('input', function() {
            performSearch(this.value);
        });
        
        searchInput.addEventListener('keypress', function(e) {
            if (e.key === 'Enter') {
                e.preventDefault();
                performSearch(this.value);
            }
        });
        
        searchInput.hasEventListener = true;
    }
    
    // Make search icon clickable
    const searchIcon = document.querySelector('.search-icon');
    if (searchIcon && !searchIcon.hasEventListener) {
        searchIcon.style.cursor = 'pointer';
        searchIcon.addEventListener('click', function() {
            const searchInput = document.querySelector('.search-input');
            if (searchInput) {
                performSearch(searchInput.value);
            }
        });
        searchIcon.hasEventListener = true;
    }
}

function performSearch(query) {
    if (!query || query.trim().length === 0) {
        return;
    }
    
    const searchQuery = query.trim().toLowerCase();
    const userEmail = localStorage.getItem('currentUserEmail') || localStorage.getItem('userEmail');
    const storageKey = `books_${userEmail}`;
    const books = JSON.parse(localStorage.getItem(storageKey) || '[]');
    
    // Search by title, author, or genre
    const results = books.filter(book => {
        const titleMatch = book.title.toLowerCase().includes(searchQuery);
        const authorMatch = book.author.toLowerCase().includes(searchQuery);
        const genreMatch = book.genre && book.genre.toLowerCase().includes(searchQuery);
        
        return titleMatch || authorMatch || genreMatch;
    });
    
    showSearchResults(results, searchQuery);
}

function showSearchResults(results, query) {
    // Remove any existing search results modal
    const existingModal = document.getElementById('searchResultsModal');
    if (existingModal) {
        existingModal.remove();
    }
    
    const modal = document.createElement('div');
    modal.id = 'searchResultsModal';
    modal.style.cssText = `
        position: fixed;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
        background: rgba(0, 0, 0, 0.7);
        display: flex;
        align-items: center;
        justify-content: center;
        z-index: 9999;
        padding: 20px;
    `;
    
    const resultsHTML = results.length > 0 ? results.map(book => {
        const statusColors = {
            available: '#10b981',
            reading: '#3b82f6',
            lent: '#f59e0b',
            completed: '#8b5cf6'
        };
        
        const statusLabels = {
            available: 'Available',
            reading: 'Reading',
            lent: 'Lent Out',
            completed: 'Completed'
        };
        
        const availabilityBadge = book.available ? 
            '<span style="background: #10b981; color: white; padding: 4px 12px; border-radius: 12px; font-size: 0.75rem; font-weight: 600; margin-left: 8px;">For Lending</span>' :
            '<span style="background: #ef4444; color: white; padding: 4px 12px; border-radius: 12px; font-size: 0.75rem; font-weight: 600; margin-left: 8px;">Not For Lending</span>';
        
        return `
            <div style="
                padding: 16px;
                background: white;
                border-radius: 12px;
                margin-bottom: 12px;
                border: 2px solid #e5e7eb;
                transition: all 0.2s;
                cursor: pointer;
            " onmouseover="this.style.borderColor='#667eea'; this.style.transform='translateY(-2px)'" onmouseout="this.style.borderColor='#e5e7eb'; this.style.transform='translateY(0)'" onclick="showBookDetails('${book.title.replace(/'/g, "\\'")}'); const modal = document.getElementById('searchResultsModal'); if (modal) modal.remove();">
                <div style="display: flex; justify-content: space-between; align-items: start; margin-bottom: 8px;">
                    <div style="flex: 1;">
                        <h3 style="margin: 0 0 4px 0; color: #1f2937; font-size: 1.1rem;">${book.title}</h3>
                        <p style="margin: 0 0 8px 0; color: #6b7280; font-size: 0.9rem;">
                            <i class="fas fa-user"></i> ${book.author}
                        </p>
                        <p style="margin: 0; color: #9ca3af; font-size: 0.85rem;">
                            <i class="fas fa-tag"></i> ${book.genre || 'Unknown'}
                        </p>
                    </div>
                    <div style="display: flex; flex-direction: column; align-items: flex-end; gap: 8px;">
                        <span style="
                            background: ${statusColors[book.status] || '#6b7280'};
                            color: white;
                            padding: 6px 14px;
                            border-radius: 16px;
                            font-size: 0.8rem;
                            font-weight: 600;
                        ">${statusLabels[book.status] || book.status}</span>
                        ${availabilityBadge}
                    </div>
                </div>
                ${book.status === 'lent' && book.borrower ? `
                    <p style="margin: 8px 0 0 0; color: #f59e0b; font-size: 0.85rem;">
                        <i class="fas fa-user-clock"></i> Borrowed by ${book.borrower}
                    </p>
                ` : ''}
                <div style="margin-top: 12px; padding-top: 12px; border-top: 1px solid #e5e7eb;">
                    <p style="margin: 0; color: #9ca3af; font-size: 0.8rem;">
                        <i class="fas fa-calendar-plus"></i> Added: ${new Date(book.dateAdded).toLocaleDateString()}
                    </p>
                </div>
            </div>
        `;
    }).join('') : `
        <div style="text-align: center; padding: 60px 20px; color: #9ca3af;">
            <i class="fas fa-search" style="font-size: 4rem; margin-bottom: 20px; opacity: 0.3;"></i>
            <h3 style="margin-bottom: 12px; font-size: 1.5rem; color: #6b7280;">No Results Found</h3>
            <p style="margin-bottom: 8px;">We couldn't find any books matching "${query}"</p>
            <p style="font-size: 0.9rem;">Try searching by:</p>
            <ul style="list-style: none; padding: 0; margin-top: 12px;">
                <li style="margin: 4px 0;"><i class="fas fa-book" style="color: #667eea;"></i> Book title</li>
                <li style="margin: 4px 0;"><i class="fas fa-user-edit" style="color: #667eea;"></i> Author name</li>
                <li style="margin: 4px 0;"><i class="fas fa-tag" style="color: #667eea;"></i> Genre</li>
            </ul>
        </div>
    `;
    
    modal.innerHTML = `
        <div style="
            background: white;
            border-radius: 20px;
            max-width: 700px;
            width: 100%;
            max-height: 85vh;
            overflow: hidden;
            box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
        ">
            <div style="
                padding: 24px;
                border-bottom: 2px solid #e5e7eb;
                background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
                color: white;
            ">
                <h2 style="margin: 0 0 8px 0; font-size: 1.75rem;">
                    <i class="fas fa-search"></i> Search Results
                </h2>
                <p style="margin: 0; opacity: 0.9; font-size: 0.95rem;">
                    Searching for: "<strong>${query}</strong>"
                </p>
            </div>
            
            <div style="padding: 24px; background: #f9fafb;">
                <div style="
                    background: white;
                    padding: 16px;
                    border-radius: 12px;
                    margin-bottom: 16px;
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                ">
                    <div>
                        <span style="font-weight: 600; color: #1f2937; font-size: 1.1rem;">
                            ${results.length}
                        </span>
                        <span style="color: #6b7280; margin-left: 8px;">
                            result${results.length !== 1 ? 's' : ''} found
                        </span>
                    </div>
                    <div style="color: #667eea; font-size: 0.9rem;">
                        <i class="fas fa-info-circle"></i> Click on a book for details
                    </div>
                </div>
            </div>
            
            <div style="
                padding: 0 24px 24px 24px;
                max-height: calc(85vh - 240px);
                overflow-y: auto;
            ">
                ${resultsHTML}
            </div>
            
            <div style="padding: 20px 24px; border-top: 1px solid #e5e7eb; text-align: right;">
                <button onclick="const modal = document.getElementById('searchResultsModal'); if (modal) modal.remove();" style="
                    padding: 12px 24px;
                    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
                    color: white;
                    border: none;
                    border-radius: 10px;
                    font-weight: 600;
                    cursor: pointer;
                    transition: transform 0.2s;
                " onmouseover="this.style.transform='translateY(-2px)'" onmouseout="this.style.transform='translateY(0)'">
                    Close
                </button>
            </div>
        </div>
    `;
    
    document.body.appendChild(modal);
    
    modal.addEventListener('click', function(e) {
        if (e.target === modal) {
            modal.remove();
        }
    });
}

function showBooksListModal() {
    // Navigate to library instead
    const libraryLink = document.querySelector('a[href="#library"]');
    if (libraryLink) libraryLink.click();
}

window.showJoinCommunityModal = function() {
    // Get actual community member count
    const communityMembers = JSON.parse(localStorage.getItem('communityMembers') || '[]');
    const memberCount = communityMembers.length;
    const userEmail = localStorage.getItem('currentUserEmail') || localStorage.getItem('userEmail');
    const isAlreadyMember = communityMembers.includes(userEmail);
    
    const modal = document.createElement('div');
    modal.style.cssText = `
        position: fixed;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
        background: rgba(0, 0, 0, 0.7);
        display: flex;
        align-items: center;
        justify-content: center;
        z-index: 9999;
        animation: fadeIn 0.2s ease-out;
        padding: 20px;
    `;
    
    if (isAlreadyMember) {
        // Show member features if already joined
        modal.innerHTML = `
            <div style="
                background: white;
                border-radius: 20px;
                padding: 40px;
                max-width: 500px;
                width: 100%;
                box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
                animation: slideUp 0.3s ease-out;
                text-align: center;
            ">
                <div style="
                    width: 80px;
                    height: 80px;
                    border-radius: 50%;
                    background: linear-gradient(135deg, #10b981 0%, #059669 100%);
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    margin: 0 auto 24px;
                    font-size: 2.5rem;
                    color: white;
                ">
                    <i class="fas fa-check-circle"></i>
                </div>
                
                <h2 style="margin-bottom: 16px; color: #1f2937; font-size: 1.75rem;">
                    You're a Community Member!
                </h2>
                <p style="color: #6b7280; margin-bottom: 32px; font-size: 1rem; line-height: 1.6;">
                    You're part of our amazing community of <strong>${memberCount} members</strong>. Start chatting with other book lovers!
                </p>
                
                <div style="background: #f3f4f6; padding: 20px; border-radius: 12px; margin-bottom: 24px;">
                    <h3 style="font-size: 1rem; margin-bottom: 16px; color: #1f2937; text-align: center;">
                        <i class="fas fa-comments" style="color: #667eea;"></i> Community Chat
                    </h3>
                    <p style="color: #6b7280; font-size: 0.9rem; margin-bottom: 16px; text-align: center;">
                        Connect and chat with ${memberCount - 1} other member${memberCount - 1 !== 1 ? 's' : ''}
                    </p>
                    <button id="openChatButton" style="
                        width: 100%;
                        padding: 14px 20px;
                        background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
                        color: white;
                        border: none;
                        border-radius: 10px;
                        font-weight: 600;
                        font-size: 1rem;
                        cursor: pointer;
                        transition: transform 0.2s;
                    " onmouseover="this.style.transform='translateY(-2px)'" onmouseout="this.style.transform='translateY(0)'">
                        <i class="fas fa-comments"></i> Open Chat
                    </button>
                </div>
                
                <button id="closeMemberModalButton" style="
                    width: 100%;
                    padding: 14px 24px;
                    background: white;
                    color: #667eea;
                    border: 2px solid #667eea;
                    border-radius: 12px;
                    font-weight: 600;
                    font-size: 1rem;
                    cursor: pointer;
                    transition: all 0.2s;
                " onmouseover="this.style.background='#f3f4f6'" onmouseout="this.style.background='white'">
                    <i class="fas fa-times"></i> Close
                </button>
            </div>
        `;
        
        // Add event listeners after modal is in DOM
        setTimeout(() => {
            const openChatBtn = document.getElementById('openChatButton');
            const closeModalBtn = document.getElementById('closeMemberModalButton');
            
            if (openChatBtn) {
                openChatBtn.addEventListener('click', function() {
                    openCommunityChat();
                });
            }
            
            if (closeModalBtn) {
                closeModalBtn.addEventListener('click', function() {
                    modal.remove();
                });
            }
        }, 100);
    } else {
        // Show join invitation
        modal.innerHTML = `
            <div style="
                background: white;
                border-radius: 20px;
                padding: 40px;
                max-width: 500px;
                width: 100%;
                box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
                animation: slideUp 0.3s ease-out;
                text-align: center;
            ">
                <div style="
                    width: 80px;
                    height: 80px;
                    border-radius: 50%;
                    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    margin: 0 auto 24px;
                    font-size: 2.5rem;
                    color: white;
                ">
                    <i class="fas fa-users"></i>
                </div>
                
                <h2 style="margin-bottom: 16px; color: #1f2937; font-size: 1.75rem;">
                    Join Our Community
                </h2>
                <p style="color: #6b7280; margin-bottom: 32px; font-size: 1rem; line-height: 1.6;">
                    Connect with fellow book lovers and chat with other readers in your area. Join our growing community of <strong>${memberCount} member${memberCount !== 1 ? 's' : ''}</strong>!
                </p>
                
                <div style="background: #f3f4f6; padding: 20px; border-radius: 12px; margin-bottom: 24px;">
                    <h3 style="font-size: 1rem; margin-bottom: 12px; color: #1f2937; text-align: center;">
                        <i class="fas fa-comments" style="color: #667eea;"></i> Community Chat Access
                    </h3>
                    <p style="color: #6b7280; font-size: 0.9rem; text-align: center; margin-bottom: 16px;">
                        Chat directly with other community members, share book recommendations, and discuss your favorite reads.
                    </p>
                    <div style="background: white; padding: 16px; border-radius: 8px; margin-top: 12px;">
                        <div style="display: flex; align-items: center; gap: 12px; margin-bottom: 12px;">
                            <i class="fas fa-check-circle" style="color: #10b981; font-size: 1.2rem;"></i>
                            <span style="color: #374151; font-size: 0.9rem;">Real-time messaging</span>
                        </div>
                        <div style="display: flex; align-items: center; gap: 12px; margin-bottom: 12px;">
                            <i class="fas fa-check-circle" style="color: #10b981; font-size: 1.2rem;"></i>
                            <span style="color: #374151; font-size: 0.9rem;">Connect with book lovers</span>
                        </div>
                        <div style="display: flex; align-items: center; gap: 12px;">
                            <i class="fas fa-check-circle" style="color: #10b981; font-size: 1.2rem;"></i>
                            <span style="color: #374151; font-size: 0.9rem;">Share and discover books</span>
                        </div>
                    </div>
                </div>
                
                <div style="display: flex; gap: 12px;">
                    <button onclick="joinCommunity()" style="
                        flex: 1;
                        padding: 14px 24px;
                        background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
                        color: white;
                        border: none;
                        border-radius: 12px;
                        font-weight: 600;
                        font-size: 1rem;
                        cursor: pointer;
                        transition: transform 0.2s;
                    " onmouseover="this.style.transform='translateY(-2px)'" onmouseout="this.style.transform='translateY(0)'">
                        <i class="fas fa-user-plus"></i> Join Community
                    </button>
                    <button onclick="this.closest('div[style*=\"position: fixed\"]').remove()" style="
                        flex: 1;
                        padding: 14px 24px;
                        background: white;
                        color: #667eea;
                        border: 2px solid #667eea;
                        border-radius: 12px;
                        font-weight: 600;
                        font-size: 1rem;
                        cursor: pointer;
                        transition: all 0.2s;
                    " onmouseover="this.style.background='#667eea'; this.style.color='white'" onmouseout="this.style.background='white'; this.style.color='#667eea'">
                        <i class="fas fa-times"></i> Maybe Later
                    </button>
                </div>
            </div>
        `;
    }
    
    document.body.appendChild(modal);
    
    modal.addEventListener('click', function(e) {
        if (e.target === modal) {
            modal.remove();
        }
    });
};

window.joinCommunity = function() {
    const userEmail = localStorage.getItem('currentUserEmail') || localStorage.getItem('userEmail');
    
    console.log('Join Community Debug:', { userEmail });
    
    // Check if user is logged in
    if (!userEmail) {
        alert('Please log in first to join the community!');
        // Redirect to login if needed
        const loginBtn = document.getElementById('loginBtn');
        if (loginBtn) {
            loginBtn.click();
        }
        return;
    }
    
    // Get or create community members list
    const communityMembers = JSON.parse(localStorage.getItem('communityMembers') || '[]');
    
    // Add user if not already a member
    if (!communityMembers.includes(userEmail)) {
        communityMembers.push(userEmail);
        localStorage.setItem('communityMembers', JSON.stringify(communityMembers));
        console.log('Added user to community members');
    } else {
        console.log('User already in community members');
        alert('You are already a member of the community!');
        return;
    }
    
    console.log('Community members after join:', communityMembers);
    
    // Update community stats immediately
    updateCommunityStats();
    
    // Close modal
    const modal = document.querySelector('div[style*="position: fixed"]');
    if (modal) modal.remove();
    
    // Show success message
    alert(`🎉 Welcome to the BookBarter community! You are now member #${communityMembers.length}. You can now chat with other members and join reading events.`);
    
    logActivity('<strong>Community:</strong> Joined the BookBarter community', 'success');
    
    // Show members modal after joining so user can see all members
    setTimeout(() => {
        showCommunityMembersModal();
    }, 500);
};

// Community chat feature
window.openCommunityChat = function(selectedMemberEmail = null, selectedMemberName = null) {
    const modal = document.querySelector('div[style*="position: fixed"]');
    if (modal) modal.remove();
    
    const userEmail = localStorage.getItem('currentUserEmail') || localStorage.getItem('userEmail');
    const userName = localStorage.getItem('userName') || 'User';
    const communityMembers = JSON.parse(localStorage.getItem('communityMembers') || '[]');
    const otherMembers = communityMembers.filter(email => email !== userEmail);
    
    // Store selected member for direct chat
    const chatMemberEmail = selectedMemberEmail || null;
    const chatMemberName = selectedMemberName || (selectedMemberEmail ? selectedMemberEmail.split('@')[0] : null);
    
    if (chatMemberEmail) {
        sessionStorage.setItem('selectedChatMember', chatMemberEmail);
        sessionStorage.setItem('selectedChatMemberName', chatMemberName);
    } else {
        sessionStorage.removeItem('selectedChatMember');
        sessionStorage.removeItem('selectedChatMemberName');
    }
    
    const chatModal = document.createElement('div');
    chatModal.id = 'communityChatModal';
    chatModal.style.cssText = `
        position: fixed;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
        background: rgba(0, 0, 0, 0.7);
        display: flex;
        align-items: center;
        justify-content: center;
        z-index: 9999;
        padding: 20px;
    `;
    
    chatModal.innerHTML = `
        <div style="
            background: white;
            border-radius: 20px;
            width: 100%;
            max-width: 800px;
            height: 85vh;
            max-height: 700px;
            box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
            display: flex;
            flex-direction: column;
            overflow: hidden;
        ">
            <!-- Chat Header -->
            <div style="
                padding: 20px 24px;
                border-bottom: 2px solid #e5e7eb;
                background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
                color: white;
                display: flex;
                justify-content: space-between;
                align-items: center;
            ">
                <div>
                    <h2 style="margin: 0 0 4px 0; font-size: 1.5rem;">
                        <i class="fas fa-comments"></i> ${chatMemberName ? `Chat with ${chatMemberName}` : 'Community Chat'}
                    </h2>
                    <p style="margin: 0; font-size: 0.875rem; opacity: 0.9;">
                        ${chatMemberEmail ? 'Direct message' : `${otherMembers.length} member${otherMembers.length !== 1 ? 's' : ''} online`}
                    </p>
                </div>
                <button onclick="document.getElementById('communityChatModal').remove()" style="
                    background: rgba(255, 255, 255, 0.2);
                    border: none;
                    color: white;
                    width: 36px;
                    height: 36px;
                    border-radius: 50%;
                    cursor: pointer;
                    font-size: 1.2rem;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    transition: background 0.2s;
                " onmouseover="this.style.background='rgba(255, 255, 255, 0.3)'" onmouseout="this.style.background='rgba(255, 255, 255, 0.2)'">
                    <i class="fas fa-times"></i>
                </button>
            </div>
            
            <!-- Members List -->
            <div style="
                padding: 16px 24px;
                background: #f9fafb;
                border-bottom: 1px solid #e5e7eb;
            ">
                <div style="display: flex; gap: 12px; overflow-x: auto; padding-bottom: 8px;">
                    ${otherMembers.length === 0 ? `
                        <div style="
                            padding: 12px;
                            background: white;
                            border-radius: 8px;
                            color: #6b7280;
                            font-size: 0.875rem;
                            width: 100%;
                            text-align: center;
                        ">
                            <i class="fas fa-users"></i> No other members online yet
                        </div>
                    ` : otherMembers.map((email, index) => `
                        <div style="
                            display: flex;
                            align-items: center;
                            gap: 8px;
                            padding: 8px 12px;
                            background: white;
                            border-radius: 20px;
                            white-space: nowrap;
                            box-shadow: 0 2px 4px rgba(0, 0, 0, 0.05);
                        ">
                            <div style="
                                width: 8px;
                                height: 8px;
                                border-radius: 50%;
                                background: #10b981;
                            "></div>
                            <span style="font-size: 0.875rem; color: #374151; font-weight: 500;">
                                ${email.split('@')[0]}
                            </span>
                        </div>
                    `).join('')}
                </div>
            </div>
            
            <!-- Chat Messages Area -->
            <div id="chatMessagesArea" style="
                flex: 1;
                padding: 20px 24px;
                overflow-y: auto;
                background: #f9fafb;
                display: flex;
                flex-direction: column;
                gap: 16px;
            ">
                <div style="text-align: center; padding: 20px; color: #9ca3af;">
                    <i class="fas fa-comments" style="font-size: 3rem; margin-bottom: 12px; opacity: 0.3;"></i>
                    <p style="margin: 0; font-size: 0.875rem;">Start chatting with community members!</p>
                </div>
            </div>
            
            <!-- Message Input -->
            <div style="
                padding: 20px 24px;
                border-top: 2px solid #e5e7eb;
                background: white;
            ">
                <form id="chatMessageForm" style="display: flex; gap: 12px;">
                    <input 
                        type="text" 
                        id="chatMessageInput" 
                        placeholder="Type your message..." 
                        required
                        style="
                            flex: 1;
                            padding: 12px 16px;
                            border: 2px solid #e5e7eb;
                            border-radius: 12px;
                            font-size: 1rem;
                            outline: none;
                            transition: border-color 0.2s;
                        "
                        onfocus="this.style.borderColor='#667eea'"
                        onblur="this.style.borderColor='#e5e7eb'"
                    >
                    <button type="submit" style="
                        padding: 12px 24px;
                        background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
                        color: white;
                        border: none;
                        border-radius: 12px;
                        font-weight: 600;
                        cursor: pointer;
                        transition: transform 0.2s;
                        white-space: nowrap;
                    " onmouseover="this.style.transform='translateY(-2px)'" onmouseout="this.style.transform='translateY(0)'">
                        <i class="fas fa-paper-plane"></i> Send
                    </button>
                </form>
            </div>
        </div>
    `;
    
    document.body.appendChild(chatModal);
    
    // Load existing messages
    loadChatMessages();
    
    // Handle message submission
    const chatForm = document.getElementById('chatMessageForm');
    const chatInput = document.getElementById('chatMessageInput');
    
    chatForm.addEventListener('submit', function(e) {
        e.preventDefault();
        
        const message = chatInput.value.trim();
        if (!message) return;
        
        // Get selected member for direct messaging
        const selectedMemberEmail = sessionStorage.getItem('selectedChatMember');
        
        // Save message
        const chatMessages = JSON.parse(localStorage.getItem('communityChat') || '[]');
        chatMessages.push({
            sender: userName,
            senderEmail: userEmail,
            message: message,
            timestamp: new Date().toISOString(),
            recipient: selectedMemberEmail || null // Store recipient for direct messages
        });
        localStorage.setItem('communityChat', JSON.stringify(chatMessages));
        
        // Clear input
        chatInput.value = '';
        
        // Reload messages
        loadChatMessages();
    });
    
    chatModal.addEventListener('click', function(e) {
        if (e.target === chatModal) {
            chatModal.remove();
        }
    });
};

function loadChatMessages() {
    const messagesArea = document.getElementById('chatMessagesArea');
    if (!messagesArea) return;
    
    const chatMessages = JSON.parse(localStorage.getItem('communityChat') || '[]');
    const userEmail = localStorage.getItem('currentUserEmail') || localStorage.getItem('userEmail');
    const selectedMemberEmail = sessionStorage.getItem('selectedChatMember');
    
    // Filter messages for direct chat if a member is selected
    let filteredMessages = chatMessages;
    if (selectedMemberEmail) {
        // Show messages between current user and selected member (direct messages)
        filteredMessages = chatMessages.filter(msg => {
            const isFromUser = msg.senderEmail === userEmail;
            const isFromSelected = msg.senderEmail === selectedMemberEmail;
            const isToSelected = msg.recipient === selectedMemberEmail;
            const isToUser = msg.recipient === userEmail;
            const isGroupMessage = !msg.recipient || msg.recipient === null;
            
            // Show messages where:
            // 1. User sent to selected member (direct message)
            // 2. Selected member sent to user (direct message reply)
            // 3. Either party sent a group message (for backward compatibility)
            return (isFromUser && (isToSelected || isGroupMessage)) || 
                   (isFromSelected && (isToUser || isGroupMessage));
        });
    } else {
        // Show all community messages (group chat) - messages without a specific recipient
        filteredMessages = chatMessages.filter(msg => !msg.recipient || msg.recipient === null);
    }
    
    if (filteredMessages.length === 0) {
        messagesArea.innerHTML = `
            <div style="text-align: center; padding: 20px; color: #9ca3af;">
                <i class="fas fa-comments" style="font-size: 3rem; margin-bottom: 12px; opacity: 0.3;"></i>
                <p style="margin: 0; font-size: 0.875rem;">${selectedMemberEmail ? 'Start a conversation!' : 'Start chatting with community members!'}</p>
            </div>
        `;
        return;
    }
    
    messagesArea.innerHTML = filteredMessages.map(msg => {
        const isOwnMessage = msg.senderEmail === userEmail;
        const time = new Date(msg.timestamp).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
        
        return `
            <div style="
                display: flex;
                justify-content: ${isOwnMessage ? 'flex-end' : 'flex-start'};
                margin-bottom: 12px;
            ">
                <div style="
                    max-width: 70%;
                    background: ${isOwnMessage ? 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)' : 'white'};
                    color: ${isOwnMessage ? 'white' : '#1f2937'};
                    padding: 12px 16px;
                    border-radius: ${isOwnMessage ? '16px 16px 4px 16px' : '16px 16px 16px 4px'};
                    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
                ">
                    ${!isOwnMessage ? `<div style="font-weight: 600; font-size: 0.75rem; margin-bottom: 4px; opacity: 0.8;">${msg.sender}</div>` : ''}
                    <div style="word-wrap: break-word;">${msg.message}</div>
                    <div style="font-size: 0.7rem; margin-top: 4px; opacity: 0.7; text-align: right;">${time}</div>
                </div>
            </div>
        `;
    }).join('');
    
    // Scroll to bottom
    messagesArea.scrollTop = messagesArea.scrollHeight;
}

// Remove old community feature functions
window.openChatFeature = function() {
    openCommunityChat();
};

window.openRecommendations = function() {
    openCommunityChat();
};

window.openReadingClubs = function() {
    openCommunityChat();
};

window.openChallenges = function() {
    openCommunityChat();
};

window.openEvents = function() {
    openCommunityChat();
};

function showCommunityMembersModal() {
    // Remove any existing community members modal
    const existingModal = document.getElementById('communityMembersModal');
    if (existingModal) {
        existingModal.remove();
    }
    
    const communityMembers = JSON.parse(localStorage.getItem('communityMembers') || '[]');
    const totalMembers = communityMembers.length;
    const userEmail = localStorage.getItem('currentUserEmail') || localStorage.getItem('userEmail');
    
    console.log('Community Members Modal Debug:', { communityMembers, totalMembers, userEmail });
    
    // Get users data to show member info
    const users = JSON.parse(localStorage.getItem('users') || '[]');
    
    const modal = document.createElement('div');
    modal.id = 'communityMembersModal';
    modal.style.cssText = `
        position: fixed;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
        background: rgba(0, 0, 0, 0.7);
        display: flex;
        align-items: center;
        justify-content: center;
        z-index: 9999;
        padding: 20px;
    `;
    
    const membersListHTML = communityMembers.length > 0 ? communityMembers.map((memberEmail, index) => {
        const user = users.find(u => u.email.toLowerCase() === memberEmail.toLowerCase());
        const memberName = user ? user.name : memberEmail.split('@')[0];
        const isCurrentUser = memberEmail.toLowerCase() === userEmail.toLowerCase();
        
        // Random book count for display (in real app, would count from their library)
        const booksShared = Math.floor(Math.random() * 20) + 5;
        
        const avatarColors = ['#667eea', '#764ba2', '#f093fb', '#4facfe', '#43e97b', '#fa709a'];
        const avatarColor = avatarColors[index % avatarColors.length];
        
        return `
            <div style="
                padding: 16px;
                background: white;
                border-radius: 12px;
                margin-bottom: 12px;
                border: 2px solid ${isCurrentUser ? '#667eea' : '#e5e7eb'};
                display: flex;
                align-items: center;
                gap: 16px;
                transition: all 0.2s;
                cursor: pointer;
            " onmouseover="this.style.transform='translateY(-2px)'; this.style.boxShadow='0 4px 12px rgba(0,0,0,0.1)'" onmouseout="this.style.transform='translateY(0)'; this.style.boxShadow='none'">
                <div style="
                    width: 50px;
                    height: 50px;
                    border-radius: 50%;
                    background: ${avatarColor};
                    color: white;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    font-size: 1.25rem;
                    font-weight: 700;
                    flex-shrink: 0;
                ">
                    ${memberName.charAt(0).toUpperCase()}
                </div>
                <div style="flex: 1;">
                    <div style="display: flex; align-items: center; gap: 8px; margin-bottom: 4px;">
                        <h4 style="margin: 0; color: #1f2937; font-size: 1rem;">${memberName}</h4>
                        ${isCurrentUser ? '<span style="background: #667eea; color: white; padding: 2px 8px; border-radius: 8px; font-size: 0.7rem; font-weight: 600;">YOU</span>' : ''}
                    </div>
                    <p style="margin: 0; color: #6b7280; font-size: 0.875rem;">
                        <i class="fas fa-book"></i> ${booksShared} books shared
                    </p>
                </div>
                ${!isCurrentUser ? `
                    <button onclick="connectWithMember('${memberName}', '${memberEmail}'); event.stopPropagation();" style="
                        padding: 8px 16px;
                        background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
                        color: white;
                        border: none;
                        border-radius: 8px;
                        font-weight: 600;
                        font-size: 0.85rem;
                        cursor: pointer;
                        transition: transform 0.2s;
                        white-space: nowrap;
                    " onmouseover="this.style.transform='scale(1.05)'" onmouseout="this.style.transform='scale(1)'">
                        <i class="fas fa-comments"></i> Connect
                    </button>
                ` : ''}
            </div>
        `;
    }).join('') : `
        <div style="text-align: center; padding: 60px 20px; color: #9ca3af;">
            <i class="fas fa-users" style="font-size: 4rem; margin-bottom: 20px; opacity: 0.3;"></i>
            <h3 style="margin-bottom: 12px; font-size: 1.5rem; color: #6b7280;">No Community Members Yet</h3>
            <p style="margin-bottom: 24px;">Be the first to join our community!</p>
            <button onclick="window.joinCommunity(); const modal = document.getElementById('communityMembersModal'); if (modal) modal.remove();" style="
                padding: 12px 24px;
                background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
                color: white;
                border: none;
                border-radius: 10px;
                font-weight: 600;
                cursor: pointer;
                transition: transform 0.2s;
            " onmouseover="this.style.transform='translateY(-2px)'" onmouseout="this.style.transform='translateY(0)'">
                <i class="fas fa-user-plus"></i> Join Community
            </button>
        </div>
    `;
    
    modal.innerHTML = `
        <div style="
            background: white;
            border-radius: 20px;
            max-width: 700px;
            width: 100%;
            max-height: 85vh;
            overflow: hidden;
            box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
            animation: slideUp 0.3s ease-out;
        ">
            <div style="
                padding: 24px;
                border-bottom: 2px solid #e5e7eb;
                background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
                color: white;
                display: flex;
                justify-content: space-between;
                align-items: center;
            ">
                <div>
                    <h2 style="margin: 0 0 8px 0; font-size: 1.75rem;">
                        <i class="fas fa-users"></i> Community Members
                    </h2>
                    <p style="margin: 0; opacity: 0.9; font-size: 0.95rem;">
                        Connect with fellow book lovers
                    </p>
                </div>
                <button onclick="const modal = document.getElementById('communityMembersModal'); if (modal) modal.remove();" style="
                    background: rgba(255, 255, 255, 0.2);
                    border: none;
                    color: white;
                    width: 36px;
                    height: 36px;
                    border-radius: 50%;
                    cursor: pointer;
                    font-size: 1.2rem;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    transition: background 0.2s;
                " onmouseover="this.style.background='rgba(255, 255, 255, 0.3)'" onmouseout="this.style.background='rgba(255, 255, 255, 0.2)'">
                    <i class="fas fa-times"></i>
                </button>
            </div>
            
            <div style="padding: 24px; background: #f9fafb;">
                <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 16px; margin-bottom: 20px;">
                    <div style="background: white; padding: 20px; border-radius: 12px; text-align: center;">
                        <div style="font-size: 2.5rem; font-weight: 700; color: #667eea; margin-bottom: 4px;">
                            ${totalMembers}
                        </div>
                        <div style="color: #6b7280; font-size: 0.875rem;">Total Members</div>
                    </div>
                    <div style="background: white; padding: 20px; border-radius: 12px; text-align: center;">
                        <div style="font-size: 2.5rem; font-weight: 700; color: #10b981; margin-bottom: 4px;">
                            +${Math.min(totalMembers, 12)}
                        </div>
                        <div style="color: #6b7280; font-size: 0.875rem;">New This Week</div>
                    </div>
                </div>
                
                ${totalMembers > 0 ? `
                    <div style="margin-bottom: 16px;">
                        <input 
                            type="text" 
                            id="memberSearchInput" 
                            placeholder="Search members by name..."
                            oninput="filterMembers(this.value)"
                            style="
                                width: 100%;
                                padding: 12px 16px;
                                border: 2px solid #e5e7eb;
                                border-radius: 10px;
                                font-size: 1rem;
                                outline: none;
                            "
                            onfocus="this.style.borderColor='#667eea'"
                            onblur="this.style.borderColor='#e5e7eb'"
                        >
                    </div>
                ` : ''}
            </div>
            
            <div id="membersListContainer" style="
                padding: 0 24px 24px 24px;
                max-height: calc(85vh - 380px);
                overflow-y: auto;
            ">
                ${membersListHTML}
            </div>
            
            ${totalMembers > 0 && !communityMembers.includes(userEmail) ? `
                <div style="padding: 20px 24px; border-top: 1px solid #e5e7eb; background: #f9fafb;">
                    <button onclick="showJoinCommunityModal(); const modal = document.getElementById('communityMembersModal'); if (modal) modal.remove();" style="
                        width: 100%;
                        padding: 14px 24px;
                        background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
                        color: white;
                        border: none;
                        border-radius: 10px;
                        font-weight: 600;
                        cursor: pointer;
                        font-size: 1rem;
                        transition: transform 0.2s;
                    " onmouseover="this.style.transform='translateY(-2px)'" onmouseout="this.style.transform='translateY(0)'">
                        <i class="fas fa-user-plus"></i> Join Community
                    </button>
                </div>
            ` : ''}
        </div>
    `;
    
    document.body.appendChild(modal);
    
    modal.addEventListener('click', function(e) {
        if (e.target === modal) {
            modal.remove();
        }
    });
}

window.filterMembers = function(searchTerm) {
    const memberCards = document.querySelectorAll('#membersListContainer > div');
    const query = searchTerm.toLowerCase();
    
    memberCards.forEach(card => {
        const memberName = card.querySelector('h4').textContent.toLowerCase();
        if (memberName.includes(query)) {
            card.style.display = 'flex';
        } else {
            card.style.display = 'none';
        }
    });
};

window.connectWithMember = function(memberName, memberEmail) {
    // Close the members modal
    const modal = document.getElementById('communityMembersModal');
    if (modal) modal.remove();
    
    // Open chat directly with the selected member
    openCommunityChat(memberEmail, memberName);
    
    // Log the connection
    logActivity(`<strong>Community:</strong> Started chatting with ${memberName}`, 'success');
};

function updateCommunityStats() {
    const communityMembers = JSON.parse(localStorage.getItem('communityMembers') || '[]');
    const totalMembers = communityMembers.length;
    const newMembersThisWeek = Math.min(totalMembers, 12);
    
    console.log('Community Members Debug:', { communityMembers, totalMembers });
    
    const memberCountElement = document.getElementById('communityMemberCount');
    const newMembersTextElement = document.getElementById('newMembersText');
    
    if (memberCountElement) {
        memberCountElement.textContent = totalMembers;
    }
    
    if (newMembersTextElement) {
        newMembersTextElement.textContent = `+${newMembersThisWeek} this week`;
    }
    
    // Also update on dashboard load
    if (totalMembers > 0) {
        const communityStatCard = document.getElementById('communityStatCard');
        if (communityStatCard) {
            communityStatCard.style.cursor = 'pointer';
            communityStatCard.title = 'Click to view community members';
        }
    }
}

window.showChangePasswordModal = function() {
    const modal = document.createElement('div');
    modal.id = 'changePasswordModal';
    modal.style.cssText = `
        position: fixed;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
        background: rgba(0, 0, 0, 0.7);
        display: flex;
        align-items: center;
        justify-content: center;
        z-index: 9999;
        padding: 20px;
    `;
    
    modal.innerHTML = `
        <div style="
            background: white;
            border-radius: 20px;
            padding: 40px;
            max-width: 500px;
            width: 100%;
            box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
            animation: slideUp 0.3s ease-out;
        ">
            <div style="
                width: 60px;
                height: 60px;
                border-radius: 50%;
                background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
                display: flex;
                align-items: center;
                justify-content: center;
                margin: 0 auto 24px;
                font-size: 1.75rem;
                color: white;
            ">
                <i class="fas fa-key"></i>
            </div>
            
            <h2 style="margin-bottom: 8px; color: #1f2937; text-align: center; font-size: 1.75rem;">
                Change Password
            </h2>
            <p style="color: #6b7280; margin-bottom: 32px; text-align: center; font-size: 0.95rem;">
                Enter your current password and choose a new one
            </p>
            
            <form id="changePasswordForm">
                <div style="margin-bottom: 20px;">
                    <label style="display: block; margin-bottom: 8px; font-weight: 600; color: #374151;">
                        <i class="fas fa-lock"></i> Current Password
                    </label>
                    <input 
                        type="password" 
                        id="currentPassword" 
                        required 
                        placeholder="Enter current password"
                        style="
                            width: 100%;
                            padding: 12px 16px;
                            border: 2px solid #e5e7eb;
                            border-radius: 10px;
                            font-size: 1rem;
                            outline: none;
                            transition: border-color 0.2s;
                        "
                        onfocus="this.style.borderColor='#667eea'"
                        onblur="this.style.borderColor='#e5e7eb'"
                    >
                </div>
                
                <div style="margin-bottom: 20px;">
                    <label style="display: block; margin-bottom: 8px; font-weight: 600; color: #374151;">
                        <i class="fas fa-key"></i> New Password
                    </label>
                    <input 
                        type="password" 
                        id="newPassword" 
                        required 
                        minlength="6"
                        placeholder="Enter new password (min. 6 characters)"
                        style="
                            width: 100%;
                            padding: 12px 16px;
                            border: 2px solid #e5e7eb;
                            border-radius: 10px;
                            font-size: 1rem;
                            outline: none;
                            transition: border-color 0.2s;
                        "
                        onfocus="this.style.borderColor='#667eea'"
                        onblur="this.style.borderColor='#e5e7eb'"
                    >
                </div>
                
                <div style="margin-bottom: 24px;">
                    <label style="display: block; margin-bottom: 8px; font-weight: 600; color: #374151;">
                        <i class="fas fa-check-circle"></i> Confirm New Password
                    </label>
                    <input 
                        type="password" 
                        id="confirmNewPassword" 
                        required 
                        minlength="6"
                        placeholder="Confirm new password"
                        style="
                            width: 100%;
                            padding: 12px 16px;
                            border: 2px solid #e5e7eb;
                            border-radius: 10px;
                            font-size: 1rem;
                            outline: none;
                            transition: border-color 0.2s;
                        "
                        onfocus="this.style.borderColor='#667eea'"
                        onblur="this.style.borderColor='#e5e7eb'"
                    >
                </div>
                
                <div style="display: flex; gap: 12px;">
                    <button type="submit" style="
                        flex: 1;
                        padding: 14px 24px;
                        background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
                        color: white;
                        border: none;
                        border-radius: 12px;
                        font-weight: 600;
                        font-size: 1rem;
                        cursor: pointer;
                        transition: transform 0.2s;
                    " onmouseover="this.style.transform='translateY(-2px)'" onmouseout="this.style.transform='translateY(0)'">
                        <i class="fas fa-save"></i> Save New Password
                    </button>
                    <button type="button" onclick="document.getElementById('changePasswordModal').remove()" style="
                        flex: 1;
                        padding: 14px 24px;
                        background: white;
                        color: #667eea;
                        border: 2px solid #667eea;
                        border-radius: 12px;
                        font-weight: 600;
                        font-size: 1rem;
                        cursor: pointer;
                        transition: all 0.2s;
                    " onmouseover="this.style.background='#667eea'; this.style.color='white'" onmouseout="this.style.background='white'; this.style.color='#667eea'">
                        <i class="fas fa-times"></i> Cancel
                    </button>
                </div>
            </form>
        </div>
    `;
    
    document.body.appendChild(modal);
    
    // Handle form submission
    const form = document.getElementById('changePasswordForm');
    form.addEventListener('submit', function(e) {
        e.preventDefault();
        
        const currentPassword = document.getElementById('currentPassword').value;
        const newPassword = document.getElementById('newPassword').value;
        const confirmNewPassword = document.getElementById('confirmNewPassword').value;
        
        // Validate passwords
        if (newPassword.length < 6) {
            alert('❌ New password must be at least 6 characters long!');
            return;
        }
        
        if (newPassword !== confirmNewPassword) {
            alert('❌ New passwords do not match!');
            return;
        }
        
        // Get current user
        const userEmail = localStorage.getItem('currentUserEmail') || localStorage.getItem('userEmail');
        const users = JSON.parse(localStorage.getItem('users') || '[]');
        const userIndex = users.findIndex(u => u.email.toLowerCase() === userEmail.toLowerCase());
        
        if (userIndex === -1) {
            alert('❌ User not found!');
            return;
        }
        
        // Verify current password
        if (users[userIndex].password !== currentPassword) {
            alert('❌ Current password is incorrect!');
            return;
        }
        
        // Update password
        users[userIndex].password = newPassword;
        localStorage.setItem('users', JSON.stringify(users));
        
        // Log activity
        logActivity('<strong>Security:</strong> Password changed successfully', 'success');
        
        // Close modal
        modal.remove();
        
        // Show success message
        alert('✅ Password changed successfully! Please remember your new password.');
    });
    
    modal.addEventListener('click', function(e) {
        if (e.target === modal) {
            modal.remove();
        }
    });
};

function viewAllActivities() {
    const userEmail = localStorage.getItem('currentUserEmail') || localStorage.getItem('userEmail');
    const activityKey = `activity_${userEmail}`;
    const activities = JSON.parse(localStorage.getItem(activityKey) || '[]');
    
    if (activities.length === 0) {
        alert('No activities to show yet!');
        return;
    }
    
    const modal = document.createElement('div');
    modal.style.cssText = `
        position: fixed;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
        background: rgba(0, 0, 0, 0.7);
        display: flex;
        align-items: center;
        justify-content: center;
        z-index: 9999;
        padding: 20px;
    `;
    
    let activityHTML = activities.reverse().map(activity => `
        <div style="
            padding: 16px;
            border-bottom: 1px solid #e5e7eb;
            display: flex;
            gap: 12px;
        ">
            <div style="
                width: 32px;
                height: 32px;
                border-radius: 50%;
                background: ${activity.type === 'success' ? '#d1fae5' : activity.type === 'warning' ? '#fed7aa' : '#dbeafe'};
                color: ${activity.type === 'success' ? '#059669' : activity.type === 'warning' ? '#ea580c' : '#2563eb'};
                display: flex;
                align-items: center;
                justify-content: center;
                flex-shrink: 0;
            ">
                <i class="fas fa-${getActivityIcon(activity.type)}"></i>
            </div>
            <div style="flex: 1;">
                <p style="margin: 0 0 4px 0; color: #374151;">${activity.message}</p>
                <span style="font-size: 0.875rem; color: #9ca3af;">${getTimeAgo(new Date(activity.timestamp))}</span>
            </div>
        </div>
    `).join('');
    
    modal.innerHTML = `
        <div style="
            background: white;
            border-radius: 20px;
            max-width: 600px;
            width: 100%;
            max-height: 80vh;
            overflow: hidden;
            box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
        ">
            <div style="padding: 24px; border-bottom: 1px solid #e5e7eb;">
                <h2 style="margin: 0; color: #1f2937;">
                    <i class="fas fa-clock" style="color: #667eea; margin-right: 8px;"></i>
                    All Activities
                </h2>
            </div>
            <div style="overflow-y: auto; max-height: calc(80vh - 140px);">
                ${activityHTML}
            </div>
            <div style="padding: 20px; border-top: 1px solid #e5e7eb; text-align: right;">
                <button onclick="this.closest('div[style*=\"position: fixed\"]').remove()" style="
                    padding: 10px 20px;
                    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
                    color: white;
                    border: none;
                    border-radius: 10px;
                    font-weight: 600;
                    cursor: pointer;
                ">
                    Close
                </button>
            </div>
        </div>
    `;
    
    document.body.appendChild(modal);
    
    modal.addEventListener('click', function(e) {
        if (e.target === modal) {
            modal.remove();
        }
    });
}

function showMonthlyBooksModal(thisMonthBooks, bookCount, currentPoints, maxPoints) {
    const modal = document.createElement('div');
    modal.style.cssText = `
        position: fixed;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
        background: rgba(0, 0, 0, 0.7);
        display: flex;
        align-items: center;
        justify-content: center;
        z-index: 9999;
        padding: 20px;
    `;
    
    const booksListHTML = thisMonthBooks.length > 0 ? thisMonthBooks.map((book, index) => `
        <div style="
            padding: 12px;
            background: ${index % 2 === 0 ? '#f9fafb' : 'white'};
            border-radius: 8px;
            display: flex;
            justify-content: space-between;
            align-items: center;
        ">
            <div>
                <strong style="color: #1f2937;">${book.title}</strong>
                <p style="margin: 4px 0 0 0; color: #6b7280; font-size: 0.875rem;">
                    ${book.author} • ${new Date(book.dateAdded).toLocaleDateString()}
                </p>
            </div>
            <div style="
                background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
                color: white;
                padding: 4px 12px;
                border-radius: 12px;
                font-weight: 600;
                font-size: 0.875rem;
            ">
                +125 pts
            </div>
        </div>
    `).join('') : `
        <div style="text-align: center; padding: 40px; color: #9ca3af;">
            <i class="fas fa-book" style="font-size: 3rem; margin-bottom: 12px; opacity: 0.3;"></i>
            <p>No books added this month yet.</p>
            <p style="font-size: 0.875rem; margin-top: 8px;">Start adding books to earn points!</p>
        </div>
    `;
    
    modal.innerHTML = `
        <div style="
            background: white;
            border-radius: 20px;
            max-width: 600px;
            width: 100%;
            max-height: 80vh;
            overflow: hidden;
            box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
        ">
            <div style="
                padding: 24px;
                border-bottom: 2px solid #e5e7eb;
                background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
                color: white;
            ">
                <h2 style="margin: 0 0 8px 0; font-size: 1.75rem;">
                    <i class="fas fa-book"></i> Monthly Books Added
                </h2>
                <p style="margin: 0; opacity: 0.9; font-size: 0.95rem;">Track your monthly book additions</p>
            </div>
            
            <div style="padding: 24px; background: #f3f4f6;">
                <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 16px; margin-bottom: 20px;">
                    <div style="background: white; padding: 20px; border-radius: 12px; text-align: center;">
                        <div style="font-size: 2.5rem; font-weight: 700; color: #667eea; margin-bottom: 4px;">
                            ${bookCount}
                        </div>
                        <div style="color: #6b7280; font-size: 0.875rem;">Books Added</div>
                        <div style="color: #9ca3af; font-size: 0.75rem; margin-top: 4px;">Target: 12</div>
                    </div>
                    <div style="background: white; padding: 20px; border-radius: 12px; text-align: center;">
                        <div style="font-size: 2.5rem; font-weight: 700; color: #f59e0b; margin-bottom: 4px;">
                            ${currentPoints}
                        </div>
                        <div style="color: #6b7280; font-size: 0.875rem;">Points Earned</div>
                        <div style="color: #9ca3af; font-size: 0.75rem; margin-top: 4px;">Max: ${maxPoints}</div>
                    </div>
                </div>
                
                <div style="background: white; padding: 16px; border-radius: 12px; margin-bottom: 20px;">
                    <div style="display: flex; justify-content: space-between; margin-bottom: 8px;">
                        <span style="font-weight: 600; color: #374151;">Progress</span>
                        <span style="font-weight: 600; color: #667eea;">${Math.round((bookCount / 12) * 100)}%</span>
                    </div>
                    <div style="width: 100%; height: 12px; background: #e5e7eb; border-radius: 6px; overflow: hidden;">
                        <div style="
                            width: ${Math.min((bookCount / 12) * 100, 100)}%;
                            height: 100%;
                            background: linear-gradient(90deg, #667eea 0%, #764ba2 100%);
                            transition: width 0.5s ease;
                        "></div>
                    </div>
                    <div style="margin-top: 8px; font-size: 0.875rem; color: #6b7280;">
                        ${12 - bookCount} more book${12 - bookCount !== 1 ? 's' : ''} needed to complete
                    </div>
                </div>
            </div>
            
            <div style="padding: 0 24px 24px 24px;">
                <h3 style="margin: 0 0 12px 0; color: #1f2937; font-size: 1.1rem;">
                    <i class="fas fa-list"></i> Books Added This Month
                </h3>
                <div style="max-height: 300px; overflow-y: auto;">
                    ${booksListHTML}
                </div>
            </div>
            
            <div style="padding: 20px 24px; border-top: 1px solid #e5e7eb; text-align: right;">
                <button onclick="this.closest('div[style*=\"position: fixed\"]').remove()" style="
                    padding: 12px 24px;
                    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
                    color: white;
                    border: none;
                    border-radius: 10px;
                    font-weight: 600;
                    cursor: pointer;
                ">
                    Close
                </button>
            </div>
        </div>
    `;
    
    document.body.appendChild(modal);
    
    modal.addEventListener('click', function(e) {
        if (e.target === modal) {
            modal.remove();
        }
    });
}

function showGenreDiversityModal(thisMonthBooks, uniqueGenres, genreCount, currentPoints, maxPoints) {
    const modal = document.createElement('div');
    modal.style.cssText = `
        position: fixed;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
        background: rgba(0, 0, 0, 0.7);
        display: flex;
        align-items: center;
        justify-content: center;
        z-index: 9999;
        padding: 20px;
    `;
    
    // Count books per genre
    const genreCounts = {};
    thisMonthBooks.forEach(book => {
        if (book.genre && book.genre !== 'Unknown') {
            genreCounts[book.genre] = (genreCounts[book.genre] || 0) + 1;
        }
    });
    
    const genresHTML = uniqueGenres.length > 0 ? uniqueGenres.map((genre, index) => `
        <div style="
            padding: 12px;
            background: ${index % 2 === 0 ? '#f9fafb' : 'white'};
            border-radius: 8px;
            display: flex;
            justify-content: space-between;
            align-items: center;
        ">
            <div style="display: flex; align-items: center; gap: 12px;">
                <div style="
                    width: 40px;
                    height: 40px;
                    border-radius: 50%;
                    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
                    color: white;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    font-weight: 700;
                ">
                    ${index + 1}
                </div>
                <div>
                    <strong style="color: #1f2937;">${genre}</strong>
                    <p style="margin: 2px 0 0 0; color: #6b7280; font-size: 0.875rem;">
                        ${genreCounts[genre]} book${genreCounts[genre] !== 1 ? 's' : ''}
                    </p>
                </div>
            </div>
            <div style="
                background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
                color: white;
                padding: 4px 12px;
                border-radius: 12px;
                font-weight: 600;
                font-size: 0.875rem;
            ">
                +625 pts
            </div>
        </div>
    `).join('') : `
        <div style="text-align: center; padding: 40px; color: #9ca3af;">
            <i class="fas fa-palette" style="font-size: 3rem; margin-bottom: 12px; opacity: 0.3;"></i>
            <p>No genres tracked this month yet.</p>
            <p style="font-size: 0.875rem; margin-top: 8px;">Add books from different genres to earn points!</p>
        </div>
    `;
    
    modal.innerHTML = `
        <div style="
            background: white;
            border-radius: 20px;
            max-width: 600px;
            width: 100%;
            max-height: 80vh;
            overflow: hidden;
            box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
        ">
            <div style="
                padding: 24px;
                border-bottom: 2px solid #e5e7eb;
                background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
                color: white;
            ">
                <h2 style="margin: 0 0 8px 0; font-size: 1.75rem;">
                    <i class="fas fa-palette"></i> Genre Diversity
                </h2>
                <p style="margin: 0; opacity: 0.9; font-size: 0.95rem;">Explore different book genres</p>
            </div>
            
            <div style="padding: 24px; background: #f3f4f6;">
                <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 16px; margin-bottom: 20px;">
                    <div style="background: white; padding: 20px; border-radius: 12px; text-align: center;">
                        <div style="font-size: 2.5rem; font-weight: 700; color: #667eea; margin-bottom: 4px;">
                            ${genreCount}
                        </div>
                        <div style="color: #6b7280; font-size: 0.875rem;">Genres</div>
                        <div style="color: #9ca3af; font-size: 0.75rem; margin-top: 4px;">Target: 8</div>
                    </div>
                    <div style="background: white; padding: 20px; border-radius: 12px; text-align: center;">
                        <div style="font-size: 2.5rem; font-weight: 700; color: #f59e0b; margin-bottom: 4px;">
                            ${currentPoints}
                        </div>
                        <div style="color: #6b7280; font-size: 0.875rem;">Points Earned</div>
                        <div style="color: #9ca3af; font-size: 0.75rem; margin-top: 4px;">Max: ${maxPoints}</div>
                    </div>
                </div>
                
                <div style="background: white; padding: 16px; border-radius: 12px; margin-bottom: 20px;">
                    <div style="display: flex; justify-content: space-between; margin-bottom: 8px;">
                        <span style="font-weight: 600; color: #374151;">Progress</span>
                        <span style="font-weight: 600; color: #667eea;">${Math.round((genreCount / 8) * 100)}%</span>
                    </div>
                    <div style="width: 100%; height: 12px; background: #e5e7eb; border-radius: 6px; overflow: hidden;">
                        <div style="
                            width: ${Math.min((genreCount / 8) * 100, 100)}%;
                            height: 100%;
                            background: linear-gradient(90deg, #667eea 0%, #764ba2 100%);
                            transition: width 0.5s ease;
                        "></div>
                    </div>
                    <div style="margin-top: 8px; font-size: 0.875rem; color: #6b7280;">
                        ${8 - genreCount} more genre${8 - genreCount !== 1 ? 's' : ''} needed to complete
                    </div>
                </div>
            </div>
            
            <div style="padding: 0 24px 24px 24px;">
                <h3 style="margin: 0 0 12px 0; color: #1f2937; font-size: 1.1rem;">
                    <i class="fas fa-list"></i> Genres Collected This Month
                </h3>
                <div style="max-height: 300px; overflow-y: auto;">
                    ${genresHTML}
                </div>
            </div>
            
            <div style="padding: 20px 24px; border-top: 1px solid #e5e7eb; text-align: right;">
                <button onclick="this.closest('div[style*=\"position: fixed\"]').remove()" style="
                    padding: 12px 24px;
                    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
                    color: white;
                    border: none;
                    border-radius: 10px;
                    font-weight: 600;
                    cursor: pointer;
                ">
                    Close
                </button>
            </div>
        </div>
    `;
    
    document.body.appendChild(modal);
    
    modal.addEventListener('click', function(e) {
        if (e.target === modal) {
            modal.remove();
        }
    });
}

function showAddBookModal() {
    const existingModal = document.getElementById('addBookModal');
    if (existingModal) {
        existingModal.remove();
    }
    
    const modal = document.createElement('div');
    modal.id = 'addBookModal';
    modal.style.cssText = `
        position: fixed;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
        background: rgba(0, 0, 0, 0.7);
        display: flex;
        align-items: center;
        justify-content: center;
        z-index: 9999;
        animation: fadeIn 0.2s ease-out;
        overflow-y: auto;
        padding: 20px;
    `;
    
    modal.innerHTML = `
        <div style="
            background: white;
            border-radius: 20px;
            padding: 40px;
            max-width: 600px;
            width: 100%;
            box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
            animation: slideUp 0.3s ease-out;
            max-height: 90vh;
            overflow-y: auto;
        ">
            <h2 style="margin-bottom: 8px; color: #1f2937; font-size: 1.75rem;">
                <i class="fas fa-plus-circle" style="color: #667eea; margin-right: 8px;"></i>
                Add New Book
            </h2>
            <p style="color: #6b7280; margin-bottom: 32px;">Fill in the details of the book you want to add to your library.</p>
            
            <form id="addBookForm">
                <div style="margin-bottom: 20px;">
                    <label style="display: block; margin-bottom: 8px; font-weight: 600; color: #374151;">
                        <i class="fas fa-book"></i> Book Title *
                    </label>
                    <input type="text" id="bookTitle" required style="
                        width: 100%;
                        padding: 12px 16px;
                        border: 2px solid #e5e7eb;
                        border-radius: 10px;
                        font-size: 1rem;
                        outline: none;
                        transition: border-color 0.2s;
                    " placeholder="Enter book title">
                </div>
                
                <div style="margin-bottom: 20px;">
                    <label style="display: block; margin-bottom: 8px; font-weight: 600; color: #374151;">
                        <i class="fas fa-user-edit"></i> Author *
                    </label>
                    <input type="text" id="bookAuthor" required style="
                        width: 100%;
                        padding: 12px 16px;
                        border: 2px solid #e5e7eb;
                        border-radius: 10px;
                        font-size: 1rem;
                        outline: none;
                    " placeholder="Enter author name">
                </div>
                
                <div style="margin-bottom: 20px;">
                    <label style="display: block; margin-bottom: 8px; font-weight: 600; color: #374151;">
                        <i class="fas fa-tag"></i> Genre
                    </label>
                    <select id="bookGenre" style="
                        width: 100%;
                        padding: 12px 16px;
                        border: 2px solid #e5e7eb;
                        border-radius: 10px;
                        font-size: 1rem;
                        outline: none;
                        cursor: pointer;
                    ">
                        <option value="">Select a genre</option>
                        <option value="Fiction">Fiction</option>
                        <option value="Non-Fiction">Non-Fiction</option>
                        <option value="Mystery">Mystery</option>
                        <option value="Romance">Romance</option>
                        <option value="Sci-Fi">Sci-Fi</option>
                        <option value="Fantasy">Fantasy</option>
                        <option value="Biography">Biography</option>
                        <option value="History">History</option>
                        <option value="Self-Help">Self-Help</option>
                        <option value="Other">Other</option>
                    </select>
                </div>
                
                <div style="margin-bottom: 20px;">
                    <label style="display: block; margin-bottom: 8px; font-weight: 600; color: #374151;">
                        <i class="fas fa-book-open"></i> Status
                    </label>
                    <select id="bookStatus" style="
                        width: 100%;
                        padding: 12px 16px;
                        border: 2px solid #e5e7eb;
                        border-radius: 10px;
                        font-size: 1rem;
                        outline: none;
                        cursor: pointer;
                    ">
                        <option value="available">Available</option>
                        <option value="reading">Currently Reading</option>
                        <option value="lent">Lent Out</option>
                        <option value="completed">Completed</option>
                    </select>
                </div>
                
                <div id="borrowerNameDiv" style="margin-bottom: 20px; display: none;">
                    <label style="display: block; margin-bottom: 8px; font-weight: 600; color: #374151;">
                        <i class="fas fa-user"></i> Borrower Name *
                    </label>
                    <input type="text" id="borrowerName" style="
                        width: 100%;
                        padding: 12px 16px;
                        border: 2px solid #e5e7eb;
                        border-radius: 10px;
                        font-size: 1rem;
                        outline: none;
                    " placeholder="Enter borrower's name">
                </div>
                
                <div style="margin-bottom: 24px;">
                    <label style="display: flex; align-items: center; gap: 8px; cursor: pointer;">
                        <input type="checkbox" id="bookAvailable" checked style="
                            width: 18px;
                            height: 18px;
                            cursor: pointer;
                            accent-color: #667eea;
                        ">
                        <span style="font-weight: 500; color: #374151;">Available for lending</span>
                    </label>
                </div>
                
                <div style="display: flex; gap: 12px;">
                    <button type="submit" style="
                        flex: 1;
                        padding: 14px;
                        background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
                        color: white;
                        border: none;
                        border-radius: 12px;
                        font-weight: 600;
                        font-size: 1rem;
                        cursor: pointer;
                        transition: transform 0.2s;
                    ">
                        <i class="fas fa-check"></i> Add Book
                    </button>
                    <button type="button" onclick="document.getElementById('addBookModal').remove()" style="
                        flex: 1;
                        padding: 14px;
                        background: white;
                        color: #667eea;
                        border: 2px solid #667eea;
                        border-radius: 12px;
                        font-weight: 600;
                        font-size: 1rem;
                        cursor: pointer;
                    ">
                        <i class="fas fa-times"></i> Cancel
                    </button>
                </div>
            </form>
        </div>
    `;
    
    document.body.appendChild(modal);
    
    const statusSelect = document.getElementById('bookStatus');
    const borrowerDiv = document.getElementById('borrowerNameDiv');
    
    statusSelect.addEventListener('change', function() {
        if (this.value === 'lent') {
            borrowerDiv.style.display = 'block';
            document.getElementById('borrowerName').required = true;
        } else {
            borrowerDiv.style.display = 'none';
            document.getElementById('borrowerName').required = false;
        }
    });
    
    const form = document.getElementById('addBookForm');
    form.addEventListener('submit', function(e) {
        e.preventDefault();
        
        const title = document.getElementById('bookTitle').value.trim();
        const author = document.getElementById('bookAuthor').value.trim();
        const genre = document.getElementById('bookGenre').value;
        const status = document.getElementById('bookStatus').value;
        const available = document.getElementById('bookAvailable').checked;
        const borrower = document.getElementById('borrowerName').value.trim();
        
        if (!title || !author) {
            alert('Please fill in all required fields!');
            return;
        }
        
        if (status === 'lent' && !borrower) {
            alert('Please enter the borrower\'s name!');
            return;
        }
        
        const userEmail = localStorage.getItem('currentUserEmail') || localStorage.getItem('userEmail');
        const storageKey = `books_${userEmail}`;
        const books = JSON.parse(localStorage.getItem(storageKey) || '[]');
        
        const newBook = {
            title: title,
            author: author,
            genre: genre || 'Unknown',
            status: status,
            available: available,
            borrower: status === 'lent' ? borrower : '',
            dateAdded: new Date().toISOString()
        };
        
        books.push(newBook);
        localStorage.setItem(storageKey, JSON.stringify(books));
        
        logActivity(`<strong>Book added:</strong> "${title}" by ${author}`, 'success');
        
        addBookCardToLibrary(newBook);
        updateBookStats();
        updateReadingProgressSection();
        updateChallenges();
        
        modal.remove();
        
        alert(`✅ "${title}" has been added to your library!`);
    });
    
    modal.addEventListener('click', function(e) {
        if (e.target === modal) {
            modal.remove();
        }
    });
}
