/**
 * auth.js — Client-side authentication helpers
 * Handles JWT storage and user session state.
 */

/** Save JWT token to localStorage */
function saveToken(token) {
  localStorage.setItem('token', token);
}

/** Remove JWT token (logout) */
function removeToken() {
  localStorage.removeItem('token');
  localStorage.removeItem('user');
}

/** Check if user is logged in */
function isLoggedIn() {
  return !!localStorage.getItem('token');
}

/** Get saved user data */
function getUser() {
  const user = localStorage.getItem('user');
  return user ? JSON.parse(user) : null;
}

/** Save user object to localStorage */
function saveUser(user) {
  localStorage.setItem('user', JSON.stringify(user));
}

/** Check if user is admin */
function isAdmin() {
  const user = getUser();
  return user && user.role === 'admin';
}

/** Redirect to login if not authenticated */
function requireAuth() {
  if (!isLoggedIn()) {
    const returnTo = `${window.location.pathname}${window.location.search}`;
    window.location.href = `${getAppPrefix()}/pages/login.html?returnTo=${encodeURIComponent(returnTo)}`;
    return false;
  }
  return true;
}

function getAppPrefix() {
  return window.location.pathname.includes('/frontend/') ? '/frontend' : '';
}

function getSafeReturnTo() {
  const returnTo = new URLSearchParams(window.location.search).get('returnTo');
  return returnTo && returnTo.startsWith('/') && !returnTo.startsWith('//')
    ? returnTo
    : null;
}

document.addEventListener('DOMContentLoaded', () => {
  const loginForm = document.getElementById('login-form');
  if (loginForm) {
    loginForm.addEventListener('submit', async event => {
      event.preventDefault();
      const button = document.getElementById('login-submit');
      const error = document.getElementById('login-error');
      button.disabled = true;
      button.textContent = 'Signing in...';
      try {
        const form = new FormData(loginForm);
        const data = await authAPI.login({
          email: form.get('email'),
          password: form.get('password'),
        });
        saveToken(data.token);
        saveUser(data.user);
        window.location.href = getSafeReturnTo() || `${getAppPrefix()}/index.html`;
      } catch (err) {
        error.hidden = false;
        error.textContent = err.message;
        button.disabled = false;
        button.textContent = 'Sign In';
      }
    });
  }

  const registerForm = document.getElementById('register-form');
  if (registerForm) {
    registerForm.addEventListener('submit', async event => {
      event.preventDefault();
      const button = document.getElementById('register-submit');
      const error = document.getElementById('register-error');
      button.disabled = true;
      button.textContent = 'Creating account...';
      try {
        const form = new FormData(registerForm);
        const data = await authAPI.register({
          name: form.get('name'),
          email: form.get('email'),
          password: form.get('password'),
        });
        saveToken(data.token);
        saveUser(data.user);
        window.location.href = getSafeReturnTo() || `${getAppPrefix()}/pages/dashboard.html`;
      } catch (err) {
        error.hidden = false;
        error.textContent = err.message;
        button.disabled = false;
        button.textContent = 'Sign Up';
      }
    });
  }
});

/** Redirect to home if already authenticated */
function redirectIfLoggedIn() {
  if (isLoggedIn()) {
    window.location.href = `${getAppPrefix()}/index.html`;
  }
}
