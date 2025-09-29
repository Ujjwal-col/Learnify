// -------------------------
// API CONFIGURATION
// -------------------------
// IMPORTANT: Ensure your Django server is running on this port (e.g., python manage.py runserver 8000)
const API_BASE_URL = "http://127.0.0.1:8000"; 
const AI_API_URL = `${API_BASE_URL}/ai-recommendation/`;
const LOGIN_API_URL = `${API_BASE_URL}/login/`;
const SIGNUP_API_URL = `${API_BASE_URL}/signup/`;


// -------------------------
// DOM ELEMENT CACHING
// -------------------------
const categoryBtn = document.getElementById("categoryBtn");
const categoryPopup = document.getElementById("categoryPopup");
const userBtn = document.getElementById("userBtn");
const userPopup = document.getElementById("userPopup");
const closeUserPopup = document.getElementById("closeUserPopup");
const authPopup = document.getElementById("authPopup");
const loginBtn = document.getElementById("loginBtn");
const signupBtn = document.getElementById("signupBtn");
const authCloseBtn = document.querySelector(".auth-close-btn");
const authTitle = document.getElementById("authTitle");
const authConfirmPassword = document.getElementById("authConfirmPassword");
const authSubmitBtn = document.getElementById("authSubmitBtn");
const authToggleText = document.getElementById("authToggleText");
const toggleAuthMode = document.getElementById("toggleAuthMode");
const authForm = document.getElementById("authForm");
const logoutBtn = document.getElementById("logoutBtn");
const courseGrid = document.querySelector('.course-grid');

// State tracker for the Auth form (true = Login, false = Sign Up)
let isLoginMode = true; 

// -------------------------
// ANIMATION HELPER FUNCTIONS (UPDATED)
// -------------------------

/**
 * Opens the popup with a fade-in animation.
 * @param {HTMLElement} popup - The popup element.
 */
function openPopup(popup) {
    if (!popup) return;
    popup.style.display = 'block'; 
    // Wait a moment for display:block to register before adding 'show' for opacity transition
    setTimeout(() => {
        popup.classList.add('show');
        popup.setAttribute("aria-hidden", "false");
    }, 10);
}

/**
 * Closes the popup with a fade-out animation.
 * @param {HTMLElement} popup - The popup element.
 */
function closePopup(popup) {
    if (!popup) return;
    popup.classList.remove('show');
    popup.setAttribute("aria-hidden", "true");
    // Wait for the 300ms CSS transition to finish before hiding the element entirely
    setTimeout(() => {
        popup.style.display = 'none';
    }, 300);
}


// -------------------------
// AUTH POPUP FUNCTIONS
// -------------------------

// Function to update the modal content based on mode (Login/Sign Up)
function updateAuthModal() {
    if (isLoginMode) {
        authTitle.textContent = "Login";
        authConfirmPassword.style.display = "none";
        authConfirmPassword.required = false;
        authSubmitBtn.textContent = "Login";
        authToggleText.textContent = "Don't have an account?";
        toggleAuthMode.textContent = "Sign Up";
    } else {
        authTitle.textContent = "Sign Up";
        authConfirmPassword.style.display = "block";
        authConfirmPassword.required = true;
        authSubmitBtn.textContent = "Sign Up";
        authToggleText.textContent = "Already have an account?";
        toggleAuthMode.textContent = "Login";
    }
}

// Function to handle the actual fetch request to the backend
async function handleAuthSubmission(e) {
    e.preventDefault();
    
    const email = document.getElementById("authEmail").value;
    const password = document.getElementById("authPassword").value;
    const confirmPassword = document.getElementById("authConfirmPassword").value;
    
    // Client-side validation for Sign Up
    if (!isLoginMode && password !== confirmPassword) {
        // Using alert() as a temporary placeholder for user feedback
        alert("Passwords do not match!"); 
        return;
    }

    const endpoint = isLoginMode ? LOGIN_API_URL : SIGNUP_API_URL;
    const requestBody = { email: email, password: password };

    try {
        const response = await fetch(endpoint, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(requestBody)
        });

        // Try to parse JSON data, but handle case where response is empty
        let responseData = {};
        try {
            responseData = await response.json();
        } catch (e) {
            // Server might return 201 Created with no body, that's okay.
        }
        
        if (response.ok) {
            // 200/201 Success status
            localStorage.setItem("isLoggedIn", "true");
            localStorage.setItem("userEmail", email);
            // Using alert() as a temporary placeholder for user feedback
            alert(`${isLoginMode ? 'Login' : 'Sign Up'} successful! Welcome back!`);
            window.location.reload(); 
        } else {
            // Handle API errors (400, 401, 500)
            const errorMessage = responseData.error || responseData.message || `An unknown server error occurred (Status: ${response.status}).`;
            // Using alert() as a temporary placeholder for user feedback
            alert(`Error: ${errorMessage}`);
            console.error("Server Error:", errorMessage);
        }

    } catch (networkError) {
        // This catches network issues (server down, CORS failure)
        console.error("Network Fetch Error:", networkError);
        // Using alert() as a temporary placeholder for user feedback
        alert("Something went wrong. Please check if your backend server is running on port 8000 and CORS is configured.");
    } finally {
        closePopup(authPopup); // Use closePopup for animated fade-out
    }
}

// Attach the main form submission listener
if (authForm) {
    authForm.addEventListener("submit", handleAuthSubmission);
}

// Attach listeners for opening the modal
if (loginBtn && authPopup) {
    loginBtn.onclick = () => {
        isLoginMode = true;
        updateAuthModal();
        openPopup(authPopup); // Use openPopup for animated fade-in
    };
}

if (signupBtn && authPopup) {
    signupBtn.onclick = () => {
        isLoginMode = false;
        updateAuthModal();
        openPopup(authPopup); // Use openPopup for animated fade-in
    };
}

// Toggle between Login and Sign Up mode
if (toggleAuthMode) {
    toggleAuthMode.onclick = (e) => {
        e.preventDefault();
        isLoginMode = !isLoginMode;
        updateAuthModal();
    };
}

// Close Auth Popup button
if (authCloseBtn) {
    authCloseBtn.onclick = () => {
        closePopup(authPopup); // Use closePopup for animated fade-out
    };
}

// -------------------------
// AI RECOMMENDATION LOGIC (INDEX.HTML ONLY)
// -------------------------

const aiGreeting = document.getElementById('aiGreeting');
const mainContentSections = document.querySelectorAll('.strength-section, .progress-section, .recommended');
const videoPlayerSection = document.getElementById("videoPlayerSection");
const youtubeVideoIframe = document.getElementById("youtubeVideo");
const videoTitleElement = document.getElementById("videoTitle");


/**
 * Fetches the personalized AI recommendation from the Django backend.
 */
async function fetchAIRecommendation() {
    const userEmail = localStorage.getItem("userEmail") || "Guest User";
    const aiTextElement = document.getElementById('aiText');
    const startLearningBtn = document.getElementById('startLearningBtn');
    
    // Set loading state
    aiTextElement.innerHTML = "Your personal AI tutor is generating a recommendation... <i class='fas fa-spinner fa-spin'></i>";
    startLearningBtn.disabled = true;

    try {
        // Get user preferences if available
        const storedSubjects = localStorage.getItem("preferredSubjects") || "general learning";
        const userData = `User ${userEmail} is interested in ${storedSubjects}.`;
        const url = `${AI_API_URL}?user_data=${encodeURIComponent(userData)}`;

        const response = await fetch(url, { method: 'GET' });
        const data = await response.json();

        if (response.ok) {
            // Display the generated AI text
            const aiRecommendation = data.recommendation;
            
            // Basic formatting: look for first line as a title
            const lines = aiRecommendation.split('\n');
            const title = lines[0].trim().replace(/[*#]/g, ''); 
            const text = lines.slice(1).join('\n').trim();

            aiTextElement.innerHTML = `<h3 style="font-style:normal;">${title}</h3><p>${text}</p>`;
        } else {
            console.error("Failed to fetch AI recommendation:", data.error);
            aiTextElement.textContent = `Error: Could not fetch AI guidance. ${data.error}`;
        }
    } catch (error) {
        console.error("Network error during AI fetch:", error);
        aiTextElement.textContent = "Network Error: Could not connect to the AI service.";
    } finally {
        startLearningBtn.disabled = false;
    }
}


// -------------------------
// PURCHASE AND COURSE LOGIC (COURSES.HTML ONLY)
// -------------------------

/**
 * Simulates the purchase of a course using local storage.
 * This function is called via onclick from courses.html.
 * @param {string} courseId - The unique ID of the course.
 */
window.simulatePurchase = function(courseId) {
    if (!localStorage.getItem('isLoggedIn')) {
        // Using alert() as a temporary placeholder for user feedback
        alert("Please log in or sign up before purchasing a course.");
        return;
    }

    const courseElement = document.querySelector(`[data-course-id="${courseId}"]`);
    const purchaseBtn = courseElement ? courseElement.querySelector('button') : null;
    
    if (purchaseBtn) {
        // Grant "purchased" status
        localStorage.setItem(`course-${courseId}-purchased`, 'true');

        // Show success message and update the button immediately
        const accessMessage = document.getElementById('accessMessage');
        if (accessMessage) {
            accessMessage.textContent = `Demo purchase successful! You now have lifetime access to the ${courseId} course.`;
            openPopup(accessMessage); // Use openPopup for fade-in effect on message
            setTimeout(() => { closePopup(accessMessage); }, 5000); // Use closePopup for fade-out
        }
        
        // Change button text and color
        updateCourseCard(courseElement, courseId);
    }
};

/**
 * Updates the course card UI based on purchase status.
 * @param {HTMLElement} card - The course card DOM element.
 * @param {string} courseId - The course ID.
 */
function updateCourseCard(card, courseId) {
    const purchased = localStorage.getItem(`course-${courseId}-purchased`) === 'true';
    const purchaseBtn = card.querySelector('button');
    const videoId = card.getAttribute('data-video-id');
    const courseTitle = card.querySelector('h4').textContent;

    if (purchased) {
        purchaseBtn.textContent = `Access Course: ${courseTitle}`;
        purchaseBtn.className = 'status-purchased';
        // Change the onclick handler to redirect to the video page (or start the video)
        purchaseBtn.onclick = () => {
             // Redirecting to index.html with query parameters to showcase the video
             window.location.href = `index.html?watch=${videoId}&title=${encodeURIComponent(courseTitle)}`;
        };
    } else {
        // Re-attach the simulatePurchase handler if not purchased
        purchaseBtn.className = 'status-free';
        purchaseBtn.onclick = () => simulatePurchase(courseId);
    }
}

/**
 * Runs on page load to initialize all course cards.
 */
function initializeCourseCards() {
    if (courseGrid) {
        document.querySelectorAll('.course-card').forEach(card => {
            const courseId = card.getAttribute('data-course-id');
            updateCourseCard(card, courseId);
        });
    }
}

// -------------------------
// PAGE & AUTHENTICATION CHECK
// -------------------------

const isLoggedIn = localStorage.getItem("isLoggedIn");
const authContainer = document.querySelector('.auth-buttons-container');
const isDashboard = document.title.includes('Learnify') && !document.title.includes('Courses');

// --- VIDEO WATCH LOGIC (Runs on index.html) ---
const urlParams = new URLSearchParams(window.location.search);
const videoToWatch = urlParams.get('watch');
const videoTitle = urlParams.get('title');

if (videoToWatch && videoPlayerSection) {
    if (youtubeVideoIframe && videoTitleElement) {
        videoTitleElement.textContent = decodeURIComponent(videoTitle || 'Course Video');
        youtubeVideoIframe.src = `https://www.youtube.com/embed/${videoToWatch}`;
        videoPlayerSection.style.display = "block";
    }
    // Hide other non-essential dashboard sections if watching a video
    document.querySelectorAll('.strength-section, .progress-section, .recommended').forEach(section => {
        section.style.display = 'none';
    });
}
// ---------------------------------------------------


if (isLoggedIn) {
    // === LOGGED IN STATE ===
    if (userBtn) userBtn.style.display = 'block';
    if (authContainer) authContainer.style.display = 'none';

    // Handle initial visit/AI Greeting (Only on index.html, and only if not watching a video)
    if (isDashboard && !videoToWatch) { 
        const isFirstVisit = !localStorage.getItem('hasVisited');
        if (isFirstVisit) {
            if (aiGreeting) openPopup(aiGreeting); // Use openPopup for fade-in
            mainContentSections.forEach(section => {
                section.style.display = 'none';
            });
            fetchAIRecommendation(); 

            const startLearningBtn = document.getElementById('startLearningBtn');
            if (startLearningBtn) {
                startLearningBtn.addEventListener('click', () => {
                    localStorage.setItem('hasVisited', 'true');
                    if (aiGreeting) closePopup(aiGreeting); // Use closePopup for fade-out
                    mainContentSections.forEach(section => {
                        section.style.display = 'block';
                    });
                    const categoryBtn = document.getElementById("categoryBtn");
                    if (categoryBtn) categoryBtn.click();
                });
            }
        } else {
            // If not a first-time user, show the main content
            if (aiGreeting) aiGreeting.style.display = 'none';
            mainContentSections.forEach(section => {
                section.style.display = 'block';
            });
        }
    }
    
    // Initialize course cards if we are on the courses page
    initializeCourseCards();

} else {
    // === LOGGED OUT STATE ===
    if (userBtn) userBtn.style.display = 'none';
    if (authContainer) authContainer.style.display = 'flex';

    // Only force authentication if on index.html
    if (isDashboard) {
        // Hide dashboard sections and force the login popup on index.html
        document.querySelectorAll('.strength-section, .progress-section, .recommended, #aiGreeting, #videoPlayerSection').forEach(section => {
            section.style.display = 'none';
        });
        if (authPopup) {
            openPopup(authPopup); // Use openPopup for fade-in
            isLoginMode = true;
            updateAuthModal();
        }
    }
}

// -------------------------
// USER POPUP & LOGOUT LOGIC
// -------------------------

// Populate User Email
const emailField = document.getElementById("userEmail");
if (emailField) {
    emailField.textContent = localStorage.getItem("userEmail") || 'N/A';
}

// Listener to OPEN the User Popup when the user icon is clicked (FIXED)
if (userBtn && userPopup) {
    userBtn.onclick = () => {
        openPopup(userPopup); // Use openPopup for fade-in
    };
}

// Close User Popup
if (closeUserPopup) {
    closeUserPopup.onclick = () => {
        closePopup(userPopup); // Use closePopup for fade-out
    };
}

// Logout functionality
if (logoutBtn) {
    logoutBtn.onclick = () => {
        localStorage.removeItem("isLoggedIn");
        localStorage.removeItem("userEmail");
        localStorage.removeItem("hasVisited"); // Resetting for the next login
        
        // Clear all course purchases for demo reset
        for (const key in localStorage) {
            if (key.startsWith('course-')) {
                localStorage.removeItem(key);
            }
        }
        
        window.location.reload(); 
    };
}


// -------------------------
// CATEGORY POPUP LOGIC (Only functional on index.html)
// -------------------------

if (categoryBtn && categoryPopup) {
  const closeBtn = categoryPopup.querySelector(".close-btn");

  categoryBtn.onclick = () => {
    openPopup(categoryPopup); // Use openPopup for fade-in
  };

  closeBtn.onclick = () => {
    closePopup(categoryPopup); // Use closePopup for fade-out
  };

  // Handle category selection
  categoryPopup.querySelectorAll(".subjects li").forEach(item => {
    item.addEventListener("click", () => {
      const selectedSubject = item.textContent.trim();
      
      // Using alert() as a temporary placeholder for user feedback
      alert(`Category selected: ${selectedSubject}. View full courses in the "My Course" section!`);

      closePopup(categoryPopup); // Use closePopup for fade-out
    });
  });
}


// -------------------------
// UNIVERSAL CLOSE (click outside)
// -------------------------
window.onclick = (event) => {
  // Check if the click target is the backdrop of the category or user popup
  if (event.target === categoryPopup) {
    closePopup(categoryPopup);
  }
  if (event.target === userPopup) {
    closePopup(userPopup);
  }
  // New close logic for authPopup
  if (event.target === authPopup) {
      // Only allow closing the Auth modal by clicking the backdrop if the user is logged in (i.e., they accidentally opened it)
      if (isLoggedIn) {
          closePopup(authPopup);
      }
  }
};


// -------------------------
// SIDEBAR ACTIVE LINK
// -------------------------
const currentPage = window.location.pathname.split("/").pop();
const sidebarLinks = document.querySelectorAll(".sidebar ul li a");

sidebarLinks.forEach(link => {
  const linkPage = link.getAttribute("href");
  // Check if current page matches the link's href or if it's the root index page
  if (linkPage === currentPage || (linkPage === "index.html" && (currentPage === "" || currentPage === "index.html"))) {
    link.classList.add("active");
  } else {
    link.classList.remove("active");
  }
});

// Final initialization check on window load
window.onload = function() {
    initializeCourseCards();
};
