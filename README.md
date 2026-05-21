# Library Management System - Login Page

A professional login page for the Library Management System built with HTML, CSS, and JavaScript.

## Features

✨ **Modern UI Design**
- Clean, professional interface with gradient background
- Smooth animations and transitions
- Responsive design (works on desktop and mobile devices)

🔐 **Security Features**
- Input validation for username and password
- Password visibility toggle
- Error message display
- Clear error messages on user input

💾 **User Experience**
- Remember me functionality (localStorage)
- Session management (sessionStorage)
- Clear error handling
- Real-time validation feedback
- Keyboard support (Enter key to submit)

## Files Included

1. **index.html** - Main HTML structure
2. **styles.css** - Complete styling and responsive design
3. **script.js** - Login functionality and validation
4. **README.md** - This file

## Demo Credentials

Use these credentials to test the login page:

| Username | Password |
|----------|----------|
| admin | admin123 |
| user | user123 |
| librarian | lib123 |

## How to Use

1. Open `index.html` in your web browser
2. Enter a username and password from the demo credentials above
3. Click the "Login" button
4. You'll see a welcome message upon successful login

### Features to Try

- **Password Toggle**: Click the eye icon to show/hide password
- **Remember Me**: Check the "Remember me" checkbox to save your username
- **Forgot Password**: Click "Forgot Password?" link (can be connected to password reset page)
- **Sign Up**: Click "Sign up here" link (can be connected to registration page)
- **Error Handling**: Try entering wrong credentials to see error messages

## Customization

### Change Demo Credentials
Edit the `validUsers` array in `script.js`:
```javascript
const validUsers = [
    { username: 'your_username', password: 'your_password' },
    // Add more users as needed
];
```

### Customize Colors
Update the gradient colors in `styles.css`:
```css
background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
```

### Change the Title
Edit the title in `index.html`:
```html
<h1 class="login-title">Your Custom Title</h1>
```

## Integration with Backend

To connect this to a real backend server:

1. Update the form submission in `script.js` to send data to your server:
```javascript
fetch('/api/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username, password })
})
```

2. Replace the sample validation with actual API response handling
3. Store authentication tokens instead of just session data
4. Redirect to actual dashboard after successful login

## Browser Compatibility

- Chrome (latest)
- Firefox (latest)
- Safari (latest)
- Edge (latest)
- Mobile browsers

## Notes

- This is a frontend demo with hardcoded credentials for testing
- For production use, connect to a backend authentication system
- Implement proper password hashing and security measures
- Use HTTPS for all login transactions
- Add CSRF protection when connecting to a backend

## Future Enhancements

- Password reset functionality
- Two-factor authentication
- Email verification
- Account lockout after failed attempts
- Password strength indicator
- Social login (Google, Facebook, etc.)
- Dark mode toggle
