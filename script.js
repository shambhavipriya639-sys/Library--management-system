// ============================================
// LOGIN PAGE FUNCTIONALITY
// ============================================

// Get DOM elements for login
const loginForm = document.getElementById('loginForm');
const usernameInput = document.getElementById('username');
const passwordInput = document.getElementById('password');
const togglePasswordBtn = document.getElementById('togglePassword');
const rememberMeCheckbox = document.getElementById('rememberMe');
const usernameError = document.getElementById('usernameError');
const passwordError = document.getElementById('passwordError');
const loginError = document.getElementById('loginError');

// Get DOM elements for dashboard
const loginScreen = document.getElementById('loginScreen');
const dashboardScreen = document.getElementById('dashboardScreen');
const logoutBtn = document.getElementById('logoutBtn');
const welcomeUser = document.getElementById('welcomeUser');
const tabButtons = document.querySelectorAll('.tab-button');
const tabPanes = document.querySelectorAll('.tab-pane');

// Sample user credentials (for demo purposes)
const validUsers = [
    { username: 'admin', password: 'admin123' },
    { username: 'user', password: 'user123' },
    { username: 'librarian', password: 'lib123' }
];

// Toggle password visibility
togglePasswordBtn.addEventListener('click', function(e) {
    e.preventDefault();
    const type = passwordInput.getAttribute('type') === 'password' ? 'text' : 'password';
    passwordInput.setAttribute('type', type);
    
    // Change eye icon
    const eyeIcon = togglePasswordBtn.querySelector('.eye-icon');
    eyeIcon.textContent = type === 'password' ? '👁️' : '👁️‍🗨️';
});

// Clear error message when user starts typing
usernameInput.addEventListener('input', function() {
    usernameError.textContent = '';
    usernameError.classList.remove('show');
    loginError.textContent = '';
    loginError.classList.remove('show');
});

passwordInput.addEventListener('input', function() {
    passwordError.textContent = '';
    passwordError.classList.remove('show');
    loginError.textContent = '';
    loginError.classList.remove('show');
});

// Form submission
loginForm.addEventListener('submit', function(e) {
    e.preventDefault();
    
    // Reset previous errors
    usernameError.textContent = '';
    passwordError.textContent = '';
    loginError.textContent = '';
    usernameError.classList.remove('show');
    passwordError.classList.remove('show');
    loginError.classList.remove('show');
    
    // Get input values
    const username = usernameInput.value.trim();
    const password = passwordInput.value.trim();
    
    // Validate inputs
    let isValid = true;
    
    if (username === '') {
        usernameError.textContent = 'Username is required';
        usernameError.classList.add('show');
        isValid = false;
    }
    
    if (password === '') {
        passwordError.textContent = 'Password is required';
        passwordError.classList.add('show');
        isValid = false;
    }
    
    if (!isValid) {
        return;
    }
    
    // Validate username and password
    const user = validUsers.find(u => u.username === username && u.password === password);
    
    if (user) {
        // Successful login
        handleSuccessfulLogin(username);
    } else {
        // Check if username exists
        const usernameExists = validUsers.some(u => u.username === username);
        
        if (usernameExists) {
            passwordError.textContent = 'Incorrect password';
            passwordError.classList.add('show');
        } else {
            loginError.textContent = 'Invalid username or password';
            loginError.classList.add('show');
        }
    }
});

// Handle successful login
function handleSuccessfulLogin(username) {
    // Save credentials if "Remember me" is checked
    if (rememberMeCheckbox.checked) {
        localStorage.setItem('rememberedUsername', username);
        localStorage.setItem('rememberMe', 'true');
    } else {
        localStorage.removeItem('rememberedUsername');
        localStorage.removeItem('rememberMe');
    }
    
    // Save login info to session storage
    sessionStorage.setItem('loggedInUser', username);
    sessionStorage.setItem('loginTime', new Date().toLocaleString());
    
    // Navigate to dashboard
    navigateToDashboard(username);
    
    // Clear form
    loginForm.reset();
    passwordInput.setAttribute('type', 'password');
}

// Navigate to dashboard
function navigateToDashboard(username) {
    // Hide login screen, show dashboard
    loginScreen.style.display = 'none';
    dashboardScreen.style.display = 'flex';
    
    // Update welcome message
    const firstName = username.charAt(0).toUpperCase() + username.slice(1);
    welcomeUser.textContent = `Welcome, ${firstName}!`;
}

// Logout functionality
logoutBtn.addEventListener('click', function() {
    if (confirm('Are you sure you want to logout?')) {
        // Clear session
        sessionStorage.removeItem('loggedInUser');
        sessionStorage.removeItem('loginTime');
        
        // Show login screen, hide dashboard
        loginScreen.style.display = 'flex';
        dashboardScreen.style.display = 'none';
        
        // Clear login form
        loginForm.reset();
        passwordInput.setAttribute('type', 'password');
        
        // Focus on username input
        usernameInput.focus();
    }
});

// ============================================
// DASHBOARD TAB FUNCTIONALITY
// ============================================

// Tab switching
tabButtons.forEach(button => {
    button.addEventListener('click', function() {
        const tabName = this.getAttribute('data-tab');
        
        // Remove active class from all buttons
        tabButtons.forEach(btn => btn.classList.remove('active'));
        
        // Remove active class from all panes
        tabPanes.forEach(pane => pane.classList.remove('active'));
        
        // Add active class to clicked button
        this.classList.add('active');
        
        // Show the corresponding pane
        const tabPane = document.getElementById(tabName);
        if (tabPane) {
            tabPane.classList.add('active');
        }
    });
});

// Load remembered username on page load
window.addEventListener('DOMContentLoaded', function() {
    const rememberedUsername = localStorage.getItem('rememberedUsername');
    const rememberMeValue = localStorage.getItem('rememberMe');
    
    if (rememberedUsername && rememberMeValue === 'true') {
        usernameInput.value = rememberedUsername;
        rememberMeCheckbox.checked = true;
        passwordInput.focus();
    }
    
    // Check if user is already logged in
    const loggedInUser = sessionStorage.getItem('loggedInUser');
    if (loggedInUser) {
        navigateToDashboard(loggedInUser);
    }
});

// Add input validation for username (alphanumeric and underscore only)
usernameInput.addEventListener('change', function() {
    const value = this.value.trim();
    if (value && !/^[a-zA-Z0-9_]+$/.test(value)) {
        usernameError.textContent = 'Username can only contain letters, numbers, and underscores';
        usernameError.classList.add('show');
        this.value = '';
    }
});

// Prevent form submission with Enter key if fields are empty
loginForm.addEventListener('keypress', function(e) {
    if (e.key === 'Enter') {
        e.preventDefault();
        loginForm.dispatchEvent(new Event('submit'));
    }
});

// Add smooth focus effect
document.querySelectorAll('.form-input').forEach(input => {
    input.addEventListener('focus', function() {
        this.parentElement.parentElement.classList.add('focused');
    });
    
    input.addEventListener('blur', function() {
        this.parentElement.parentElement.classList.remove('focused');
    });
});
