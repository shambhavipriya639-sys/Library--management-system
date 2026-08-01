const loginForm = document.getElementById('loginForm');
const usernameInput = document.getElementById('username');
const passwordInput = document.getElementById('password');
const togglePasswordBtn = document.getElementById('togglePassword');
const rememberMeCheckbox = document.getElementById('rememberMe');
const usernameError = document.getElementById('usernameError');
const passwordError = document.getElementById('passwordError');
const loginError = document.getElementById('loginError');

const loginScreen = document.getElementById('loginScreen');
const dashboardScreen = document.getElementById('dashboardScreen');
const logoutBtn = document.getElementById('logoutBtn');
const welcomeUser = document.getElementById('welcomeUser');
const tabButtons = document.querySelectorAll('.tab-button');
const tabPanes = document.querySelectorAll('.tab-pane');

const memberSelect = document.getElementById('memberSelect');
const bookSelect = document.getElementById('bookSelect');
const issueMessage = document.getElementById('issueMessage');
const returnMessage = document.getElementById('returnMessage');
const borrowRecordSelect = document.getElementById('borrowRecordSelect');
const booksTableBody = document.getElementById('booksTableBody');
const bookSearch = document.getElementById('bookSearch');
const memberNameInput = document.getElementById('memberNameInput');
const memberUsernameInput = document.getElementById('memberUsernameInput');
const memberEmailInput = document.getElementById('memberEmailInput');
const memberPasswordInput = document.getElementById('memberPasswordInput');
const memberPhoneInput = document.getElementById('memberPhoneInput');
const memberMessage = document.getElementById('memberMessage');
const bookTitleInput = document.getElementById('bookTitleInput');
const bookAuthorInput = document.getElementById('bookAuthorInput');
const bookIsbnInput = document.getElementById('bookIsbnInput');
const bookQuantityInput = document.getElementById('bookQuantityInput');
const addBookMessage = document.getElementById('addBookMessage');
const totalBooksCount = document.getElementById('totalBooksCount');
const activeMembersCount = document.getElementById('activeMembersCount');
const issuedBooksCount = document.getElementById('issuedBooksCount');
const overdueBooksCount = document.getElementById('overdueBooksCount');

let books = [];
let members = [];
let borrowRecords = [];

function setStatus(element, message, isError = false) {
    element.textContent = message;
    element.className = `status-message ${isError ? 'error' : 'success'}`;
}

function clearStatus() {
    [issueMessage, returnMessage, memberMessage].forEach((element) => {
        element.textContent = '';
        element.className = 'status-message';
    });
}

async function apiRequest(endpoint, options = {}) {
    const response = await fetch(endpoint, {
        headers: { 'Content-Type': 'application/json' },
        ...options
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) {
        throw new Error(data.error || 'Request failed');
    }
    return data;
}

function setRoleBasedUI(role) {
    const adminOnlyElements = document.querySelectorAll('.admin-only, .admin-only-panel');
    const isAdmin = role === 'admin';
    adminOnlyElements.forEach((element) => {
        element.style.display = isAdmin ? '' : 'none';
    });

    if (!isAdmin) {
        document.querySelector('.tab-button.active')?.classList.remove('active');
        document.querySelector('[data-tab="view-books"]')?.classList.add('active');
        document.querySelectorAll('.tab-pane').forEach((pane) => pane.classList.remove('active'));
        document.getElementById('view-books').classList.add('active');
    }
}

function populateSelect(selectElement, options, placeholder = 'Select an option') {
    selectElement.innerHTML = '';
    if (!options.length) {
        const emptyOption = document.createElement('option');
        emptyOption.textContent = placeholder;
        selectElement.appendChild(emptyOption);
        return;
    }

    options.forEach((item) => {
        const option = document.createElement('option');
        option.value = item.value;
        option.textContent = item.label;
        selectElement.appendChild(option);
    });
}

async function loadBooks() {
    books = await apiRequest('/books');
    renderBooksTable();
    updateReports();
    populateSelect(bookSelect, books.map((book) => ({ value: book.id, label: `${book.title} (${book.available}/${book.quantity} available)` })));
}

async function loadMembers() {
    members = await apiRequest('/members');
    populateSelect(memberSelect, members.map((member) => ({ value: member.id, label: `${member.name} (${member.email})` })));
    updateReports();
}

async function loadBorrowRecords() {
    borrowRecords = await apiRequest('/borrowed');
    const activeRecords = borrowRecords.filter((record) => !record.returned_at);
    populateSelect(borrowRecordSelect, activeRecords.map((record) => ({ value: record.id, label: `${record.title} - ${record.name} (${record.borrowed_at})` })));
    updateReports();
}

function renderBooksTable() {
    const searchTerm = bookSearch.value.trim().toLowerCase();
    const filteredBooks = books.filter((book) => {
        const text = `${book.title} ${book.author} ${book.isbn}`.toLowerCase();
        return text.includes(searchTerm);
    });

    if (!filteredBooks.length) {
        booksTableBody.innerHTML = '<tr><td colspan="6" class="empty-state-row">No books found.</td></tr>';
        return;
    }

    booksTableBody.innerHTML = filteredBooks.map((book) => `
        <tr>
            <td>${book.id}</td>
            <td>${book.title}</td>
            <td>${book.author}</td>
            <td>${book.isbn}</td>
            <td>${book.quantity}</td>
            <td>${book.available}</td>
        </tr>
    `).join('');
}

function updateReports() {
    totalBooksCount.textContent = books.length;
    activeMembersCount.textContent = members.length;
    const activeBorrows = borrowRecords.filter((record) => !record.returned_at).length;
    issuedBooksCount.textContent = activeBorrows;

    let overdue = 0;
    const today = new Date();
    borrowRecords.forEach((record) => {
        if (record.returned_at) {
            return;
        }
        const borrowedDate = new Date(record.borrowed_at);
        borrowedDate.setDate(borrowedDate.getDate() + 7);
        if (today > borrowedDate) {
            overdue += 1;
        }
    });
    overdueBooksCount.textContent = overdue;
}

async function loadDashboardData() {
    await Promise.all([loadBooks(), loadMembers(), loadBorrowRecords()]);
    renderBooksTable();
}

togglePasswordBtn.addEventListener('click', function (e) {
    e.preventDefault();
    const type = passwordInput.getAttribute('type') === 'password' ? 'text' : 'password';
    passwordInput.setAttribute('type', type);
    const eyeIcon = togglePasswordBtn.querySelector('.eye-icon');
    eyeIcon.textContent = type === 'password' ? '👁️' : '👁️‍🗨️';
});

usernameInput.addEventListener('input', function () {
    usernameError.textContent = '';
    usernameError.classList.remove('show');
    loginError.textContent = '';
    loginError.classList.remove('show');
});

passwordInput.addEventListener('input', function () {
    passwordError.textContent = '';
    passwordError.classList.remove('show');
    loginError.textContent = '';
    loginError.classList.remove('show');
});

loginForm.addEventListener('submit', async function (e) {
    e.preventDefault();
    usernameError.textContent = '';
    passwordError.textContent = '';
    loginError.textContent = '';
    usernameError.classList.remove('show');
    passwordError.classList.remove('show');
    loginError.classList.remove('show');

    const username = usernameInput.value.trim();
    const password = passwordInput.value.trim();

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

    try {
        const result = await apiRequest('/login', {
            method: 'POST',
            body: JSON.stringify({ username, password })
        });
        handleSuccessfulLogin(result.user.name, result.role);
    } catch (error) {
        loginError.textContent = error.message;
        loginError.classList.add('show');
    }
});

function handleSuccessfulLogin(username, role) {
    if (rememberMeCheckbox.checked) {
        localStorage.setItem('rememberedUsername', username);
        localStorage.setItem('rememberMe', 'true');
    } else {
        localStorage.removeItem('rememberedUsername');
        localStorage.removeItem('rememberMe');
    }

    sessionStorage.setItem('loggedInUser', username);
    sessionStorage.setItem('userRole', role);
    sessionStorage.setItem('loginTime', new Date().toLocaleString());
    navigateToDashboard(username, role);
    loginForm.reset();
    passwordInput.setAttribute('type', 'password');
}

function navigateToDashboard(username, role = sessionStorage.getItem('userRole') || 'user') {
    loginScreen.style.display = 'none';
    dashboardScreen.style.display = 'flex';
    const firstName = username.charAt(0).toUpperCase() + username.slice(1);
    welcomeUser.textContent = `Welcome, ${firstName}!`;
    setRoleBasedUI(role);
}

logoutBtn.addEventListener('click', function () {
    if (confirm('Are you sure you want to logout?')) {
        sessionStorage.removeItem('loggedInUser');
        sessionStorage.removeItem('userRole');
        sessionStorage.removeItem('loginTime');
        loginScreen.style.display = 'flex';
        dashboardScreen.style.display = 'none';
        loginForm.reset();
        passwordInput.setAttribute('type', 'password');
        usernameInput.focus();
    }
});

tabButtons.forEach((button) => {
    button.addEventListener('click', function () {
        const tabName = this.getAttribute('data-tab');
        tabButtons.forEach((btn) => btn.classList.remove('active'));
        tabPanes.forEach((pane) => pane.classList.remove('active'));
        this.classList.add('active');

        const tabPane = document.getElementById(tabName);
        if (tabPane) {
            tabPane.classList.add('active');
        }
    });
});

window.addEventListener('DOMContentLoaded', function () {
    const rememberedUsername = localStorage.getItem('rememberedUsername');
    const rememberMeValue = localStorage.getItem('rememberMe');

    if (rememberedUsername && rememberMeValue === 'true') {
        usernameInput.value = rememberedUsername;
        rememberMeCheckbox.checked = true;
        passwordInput.focus();
    }

    const loggedInUser = sessionStorage.getItem('loggedInUser');
    if (loggedInUser) {
        navigateToDashboard(loggedInUser, sessionStorage.getItem('userRole') || 'user');
    }
});

usernameInput.addEventListener('change', function () {
    const value = this.value.trim();
    if (value && !/^[a-zA-Z0-9_]+$/.test(value)) {
        usernameError.textContent = 'Username can only contain letters, numbers, and underscores';
        usernameError.classList.add('show');
        this.value = '';
    }
});

bookSearch.addEventListener('input', renderBooksTable);

document.querySelectorAll('.form-input').forEach((input) => {
    input.addEventListener('focus', function () {
        this.classList.add('focused');
    });

    input.addEventListener('blur', function () {
        this.classList.remove('focused');
    });
});

document.getElementById('issueBookBtn').addEventListener('click', async function () {
    clearStatus();
    const bookId = bookSelect.value;
    const memberId = memberSelect.value;
    if (!bookId || !memberId) {
        setStatus(issueMessage, 'Please select a member and a book.', true);
        return;
    }

    try {
        await apiRequest('/borrow', {
            method: 'POST',
            body: JSON.stringify({ book_id: Number(bookId), member_id: Number(memberId) })
        });
        setStatus(issueMessage, 'Book issued successfully.');
        await loadDashboardData();
    } catch (error) {
        setStatus(issueMessage, error.message, true);
    }
});

document.getElementById('returnBookBtn').addEventListener('click', async function () {
    clearStatus();
    const recordId = borrowRecordSelect.value;
    if (!recordId) {
        setStatus(returnMessage, 'There is no active borrow record to return.', true);
        return;
    }

    try {
        await apiRequest(`/return/${recordId}`, { method: 'POST' });
        setStatus(returnMessage, 'Book returned successfully.');
        await loadDashboardData();
    } catch (error) {
        setStatus(returnMessage, error.message, true);
    }
});

document.getElementById('addMemberBtn').addEventListener('click', async function () {
    clearStatus();
    const name = memberNameInput.value.trim();
    const username = memberUsernameInput.value.trim();
    const email = memberEmailInput.value.trim();
    const password = memberPasswordInput.value.trim();
    const phone = memberPhoneInput.value.trim();

    if (!name || !username || !email || !password) {
        setStatus(memberMessage, 'Please enter a name, username, email, and password.', true);
        return;
    }

    try {
        await apiRequest('/members', {
            method: 'POST',
            body: JSON.stringify({ name, username, email, password, phone, role: 'user' })
        });
        setStatus(memberMessage, 'Member added successfully.');
        memberNameInput.value = '';
        memberUsernameInput.value = '';
        memberEmailInput.value = '';
        memberPasswordInput.value = '';
        memberPhoneInput.value = '';
        await loadDashboardData();
    } catch (error) {
        setStatus(memberMessage, error.message, true);
    }
});

document.getElementById('addBookBtn').addEventListener('click', async function () {
    clearStatus();
    const title = bookTitleInput.value.trim();
    const author = bookAuthorInput.value.trim();
    const isbn = bookIsbnInput.value.trim();
    const quantity = Number(bookQuantityInput.value);

    if (!title || !author || !isbn) {
        setStatus(addBookMessage, 'Please fill in title, author, and ISBN.', true);
        return;
    }

    if (quantity < 1) {
        setStatus(addBookMessage, 'Quantity must be at least 1.', true);
        return;
    }

    try {
        await apiRequest('/books', {
            method: 'POST',
            body: JSON.stringify({ title, author, isbn, quantity })
        });
        setStatus(addBookMessage, 'Book saved successfully.');
        bookTitleInput.value = '';
        bookAuthorInput.value = '';
        bookIsbnInput.value = '';
        bookQuantityInput.value = '1';
        await loadDashboardData();
    } catch (error) {
        setStatus(addBookMessage, error.message, true);
    }
});

window.addEventListener('DOMContentLoaded', async function () {
    const rememberedUsername = localStorage.getItem('rememberedUsername');
    const rememberMeValue = localStorage.getItem('rememberMe');

    if (rememberedUsername && rememberMeValue === 'true') {
        usernameInput.value = rememberedUsername;
        rememberMeCheckbox.checked = true;
        passwordInput.focus();
    }

    const loggedInUser = sessionStorage.getItem('loggedInUser');
    if (loggedInUser) {
        navigateToDashboard(loggedInUser);
    }

    await loadDashboardData();
});
