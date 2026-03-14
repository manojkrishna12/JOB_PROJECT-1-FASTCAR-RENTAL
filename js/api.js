// API Configuration
const API_URL = 'http://localhost:5000/api';

// Helper function to show messages
function showMessage(elementId, message, type = 'success') {
  const messageEl = document.getElementById(elementId);
  if (messageEl) {
    messageEl.textContent = message;
    messageEl.className = type === 'error' ? 'error' : 'success';
    messageEl.style.display = 'block';
  }
}

// ==================== SIGNUP FORM ====================
const signupForm = document.getElementById('signupForm');
if (signupForm) {
  signupForm.addEventListener('submit', async (e) => {
    e.preventDefault();

    const fullName = document.getElementById('signupName').value;
    const email = document.getElementById('signupEmail').value;
    const phone = document.getElementById('signupPhone').value;
    const password = document.getElementById('signupPassword').value;

    try {
      const response = await fetch(`${API_URL}/users/signup`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ fullName, email, phone, password })
      });

      const data = await response.json();

      if (response.ok) {
        showMessage('signupMessage', 'Account created successfully! You can now sign in.', 'success');
        signupForm.reset();
        setTimeout(() => {
          document.getElementById('toSignIn').click();
        }, 1500);
      } else {
        showMessage('signupMessage', data.error || 'Signup failed', 'error');
      }
    } catch (error) {
      showMessage('signupMessage', 'Error: ' + error.message, 'error');
    }
  });
}

// ==================== SIGNIN FORM ====================
const signinForm = document.getElementById('signinForm');
if (signinForm) {
  signinForm.addEventListener('submit', async (e) => {
    e.preventDefault();

    const email = document.getElementById('signinEmail').value;
    const password = document.getElementById('signinPassword').value;

    // If this is the dedicated admin-login page, require exact match to the known admin credentials
    const isAdminLoginPage = window.location.pathname.includes('admin-login.html') || window.location.href.includes('admin-login.html');
    const ADMIN_EMAIL_CONST = 'agmanojkrishna@gmail.com';
    const ADMIN_PASS_CONST = '1269';
    if (isAdminLoginPage) {
      if (email !== ADMIN_EMAIL_CONST || password !== ADMIN_PASS_CONST) {
        showMessage('signinMessage', 'Invalid admin credentials', 'error');
        return;
      }
    }
    try {
      const response = await fetch(`${API_URL}/users/signin`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      });

      const data = await response.json();

      if (response.ok) {
        // Store user info in localStorage (include admin flag)
        localStorage.setItem('user', JSON.stringify({
          userId: data.userId,
          fullName: data.fullName,
          email: data.email,
          isAdmin: !!data.isAdmin
        }));
        showMessage('signinMessage', 'Signed in successfully!', 'success');
        signinForm.reset();
        setTimeout(() => {
          // Redirect admin users to admin dashboard
          if (data.isAdmin) {
            window.location.href = 'admin.html';
          } else {
            window.location.href = 'index.html';
          }
        }, 800);
      } else {
        showMessage('signinMessage', data.error || 'Sign in failed', 'error');
      }
    } catch (error) {
      showMessage('signinMessage', 'Error: ' + error.message, 'error');
    }
  });
}

// ==================== CONTACT FORM ====================
const contactForm = document.getElementById('contactForm');
if (contactForm) {
  contactForm.addEventListener('submit', async (e) => {
    e.preventDefault();

    const name = document.getElementById('contactName').value;
    const email = document.getElementById('contactEmail').value;
    const subject = document.getElementById('contactSubject').value;
    const message = document.getElementById('contactText').value;

    try {
      const response = await fetch(`${API_URL}/contact`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, subject, message })
      });

      const data = await response.json();

      if (response.ok) {
        showMessage('contactMessage', 'Message sent successfully! We will reply soon.', 'success');
        contactForm.reset();
      } else {
        showMessage('contactMessage', data.error || 'Failed to send message', 'error');
      }
    } catch (error) {
      showMessage('contactMessage', 'Error: ' + error.message, 'error');
    }
  });
}

// ==================== USER PROFILE ====================
function loadUserProfile() {
  const user = JSON.parse(localStorage.getItem('user'));
  const authBtn = document.getElementById('authBtn');
  const userBtn = document.getElementById('userBtn');
  const userName = document.getElementById('userName');
  const logoutBtn = document.getElementById('logoutBtn');
  const adminLink = document.getElementById('adminLink');
  const adminLoginBtn = document.getElementById('adminLoginBtn');

  if (user) {
    // User is logged in - show user info, hide signup link
    if (authBtn) authBtn.classList.add('hidden');
    if (userBtn) userBtn.classList.remove('hidden');
    if (userName) userName.textContent = user.fullName || user.email;
    // If user is admin, show admin panel link and hide admin login
    if (user.isAdmin) {
      if (adminLink) adminLink.classList.remove('hidden');
      if (adminLoginBtn) adminLoginBtn.classList.add('hidden');
    } else {
      if (adminLink) adminLink.classList.add('hidden');
      if (adminLoginBtn) adminLoginBtn.classList.remove('hidden');
    }
  } else {
    // User is not logged in - show signup link, hide user info
    if (authBtn) authBtn.classList.remove('hidden');
    if (userBtn) userBtn.classList.add('hidden');
    if (adminLink) adminLink.classList.add('hidden');
    if (adminLoginBtn) adminLoginBtn.classList.remove('hidden');
  }

  // Add logout functionality
  if (logoutBtn) {
    logoutBtn.addEventListener('click', (e) => {
      e.preventDefault();
      logout();
    });
  }
}

function logout() {
  localStorage.removeItem('user');
  showMessage('signupMessage', 'You have been logged out successfully!', 'success');
  setTimeout(() => {
    window.location.href = 'index.html';
  }, 1500);
}

// Load profile on page load
document.addEventListener('DOMContentLoaded', loadUserProfile);
