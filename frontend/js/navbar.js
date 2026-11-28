/**
 * navbar.js — Dynamically builds and manages the navbar
 * Shows different links based on auth state.
 */

document.addEventListener('DOMContentLoaded', () => {
  setupPwaInstallPrompt();
  const navbar = document.getElementById('navbar');
  if (!navbar) return;

  const inAdminPage = window.location.pathname.includes('/pages/admin/');
  const inContentPage = window.location.pathname.includes('/pages/');
  const frontendAssetPath = window.location.pathname.includes('/frontend/')
    ? '/frontend/assets/'
    : '/assets/';
  const logoPath = inAdminPage
    ? '../../assets/logo.jpeg'
    : (inContentPage ? '../assets/logo.jpeg' : 'assets/logo.jpeg');
  const styleHref = inAdminPage
    ? '../../css/openpromoter.css'
    : (inContentPage ? '../css/openpromoter.css' : 'css/openpromoter.css');
  if (!document.querySelector('link[href$="openpromoter.css"]')) {
    const style = document.createElement('link');
    style.rel = 'stylesheet';
    style.href = styleHref;
    document.head.appendChild(style);
  }

  const loggedIn = isLoggedIn();
  const user = getUser();

  const base = inAdminPage ? '../../pages/' : (inContentPage ? '../pages/' : 'pages/');
  const home = inAdminPage ? '../../index.html' : (inContentPage ? '../index.html' : 'index.html');

  navbar.innerHTML = `
    <a href="${home}" class="navbar__brand" aria-label="Affinexa home">
      <img src="${logoPath}" alt="Affinexa" />
    </a>
    <div class="navbar__links" id="nav-links">
      <a href="${home}#features">Features</a>
      <a href="${base}subscriptions.html">Marketplace</a>
      <a href="${home}#pricing">Pricing</a>
      ${loggedIn ? `<a href="${base}dashboard.html">Dashboard</a>` : ''}
      ${loggedIn && isAdmin() ? `<a href="${base}admin/admin-dashboard.html">Admin</a>` : ''}
      ${loggedIn
        ? `<button type="button" class="mobile-auth mobile-signout" id="mobile-logout-btn">Sign out</button>`
        : `<a class="mobile-auth" href="${base}login.html">Sign in</a>
           <a class="mobile-auth mobile-signup" href="${base}register.html">Sign up</a>`
      }
    </div>
    <div class="navbar__actions">
      ${loggedIn
        ? `<button class="btn btn--outline btn--sm" id="logout-btn">Sign out</button>`
        : `<a href="${base}login.html" class="btn btn--outline btn--sm">Sign in</a>
           <a href="${base}register.html" class="btn btn--primary btn--sm">Sign up</a>`
      }
    </div>
    <button class="navbar__theme" id="theme-toggle" type="button" aria-label="Switch theme" title="Switch theme">
      <svg class="theme-icon theme-icon--sun" viewBox="0 0 20 20" aria-hidden="true"><circle cx="10" cy="10" r="3.2"/><path d="M10 1v2M10 17v2M1 10h2M17 10h2M3.6 3.6l1.4 1.4M15 15l1.4 1.4M16.4 3.6L15 5M5 15l-1.4 1.4"/></svg>
      <svg class="theme-icon theme-icon--moon" viewBox="0 0 20 20" aria-hidden="true"><path d="M16.8 12.2A7 7 0 117.8 3.2a5.5 5.5 0 009 9z"/></svg>
    </button>
    <button class="navbar__hamburger" id="hamburger" aria-label="Menu">
      <span></span><span></span><span></span>
    </button>
  `;

  const logo = navbar.querySelector('.navbar__brand img');
  logo?.addEventListener('error', () => {
    if (logo.dataset.fallbackTried) {
      logo.hidden = true;
      console.error(`Unable to load Affinexa logo from ${logo.src}`);
      return;
    }
    logo.dataset.fallbackTried = 'true';
    logo.src = `${frontendAssetPath}logo.jpeg`;
  });

  // Hamburger toggle
  const hamburger = document.getElementById('hamburger');
  const navLinks = document.getElementById('nav-links');
  const themeToggle = document.getElementById('theme-toggle');
  const savedTheme = localStorage.getItem('affilipro-theme');
  const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
  const initialTheme = savedTheme || (prefersDark ? 'dark' : 'light');

  const applyTheme = theme => {
    document.documentElement.dataset.theme = theme;
    document.documentElement.classList.toggle('theme-dark', theme === 'dark');
    themeToggle?.setAttribute('aria-label', theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme');
  };

  applyTheme(initialTheme);
  themeToggle?.addEventListener('click', () => {
    const nextTheme = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
    localStorage.setItem('affilipro-theme', nextTheme);
    applyTheme(nextTheme);
  });
  hamburger?.setAttribute('aria-expanded', 'false');
  hamburger?.setAttribute('aria-controls', 'nav-links');
  hamburger?.addEventListener('click', () => {
    const isOpen = navLinks?.classList.toggle('open') || false;
    hamburger.setAttribute('aria-expanded', String(isOpen));
  });

  navLinks?.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', () => {
      navLinks.classList.remove('open');
      hamburger?.setAttribute('aria-expanded', 'false');
    });
  });

  document.addEventListener('keydown', event => {
    if (event.key === 'Escape') {
      navLinks?.classList.remove('open');
      hamburger?.setAttribute('aria-expanded', 'false');
    }
  });

  window.addEventListener('resize', () => {
    if (window.innerWidth > 900) {
      navLinks?.classList.remove('open');
      hamburger?.setAttribute('aria-expanded', 'false');
    }
  });

  // Logout
  document.getElementById('logout-btn')?.addEventListener('click', async () => {
    removeToken();
    window.location.href = home;
  });

  document.getElementById('mobile-logout-btn')?.addEventListener('click', () => {
    removeToken();
    window.location.href = home;
  });
});

function setupPwaInstallPrompt() {
  const appPrefix = window.location.pathname.includes('/frontend/') ? '/frontend' : '';
  if ('serviceWorker' in navigator && window.location.protocol !== 'file:') {
    navigator.serviceWorker.register(`${appPrefix}/service-worker.js`)
      .catch(error => console.error('Affinexa service worker registration failed:', error));
  }

  const isIos = /iphone|ipad|ipod/i.test(navigator.userAgent);
  const isAndroid = /android/i.test(navigator.userAgent);
  const isMobile = window.matchMedia('(max-width: 760px)').matches || isIos || isAndroid;
  const isInstalled = window.matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
  let deferredPrompt = null;
  let installBanner = null;

  function showInstallInstructions() {
    const dialog = document.createElement('dialog');
    dialog.className = 'pwa-install-help';
    dialog.setAttribute('aria-labelledby', 'pwa-install-help-title');

    const content = document.createElement('div');
    content.className = 'pwa-install-help__content';

    const title = document.createElement('h2');
    title.id = 'pwa-install-help-title';
    title.textContent = 'Install Affinexa';

    const instructions = document.createElement('p');
    instructions.textContent = isIos
      ? 'In Safari, tap Share, then choose Add to Home Screen.'
      : isAndroid
        ? 'Open your browser menu and choose Install app or Add to Home screen. If you do not see the option, open Affinexa in Chrome over HTTPS.'
        : 'Open your browser menu and choose Install app or Add to Home screen.';

    const closeButton = document.createElement('button');
    closeButton.type = 'button';
    closeButton.className = 'pwa-install-prompt__install';
    closeButton.textContent = 'Got it';
    closeButton.addEventListener('click', () => {
      if (typeof dialog.close === 'function') dialog.close();
      else dialog.remove();
    });

    content.append(title, instructions, closeButton);
    dialog.appendChild(content);
    dialog.addEventListener('close', () => dialog.remove(), { once: true });
    document.body.appendChild(dialog);

    if (typeof dialog.showModal === 'function') dialog.showModal();
    else dialog.setAttribute('open', '');
  }

  function showInstallBanner() {
    if (!isMobile || isInstalled || installBanner || sessionStorage.getItem('affinexa-install-dismissed') === 'true') return;

    installBanner = document.createElement('aside');
    installBanner.className = 'pwa-install-prompt';
    installBanner.setAttribute('role', 'status');
    installBanner.setAttribute('aria-live', 'polite');

    const message = document.createElement('div');
    message.innerHTML = '<strong>Install Affinexa</strong><p>Get quick access to Affinexa from your device.</p>';

    const actions = document.createElement('div');
    actions.className = 'pwa-install-prompt__actions';

    const installButton = document.createElement('button');
    installButton.className = 'pwa-install-prompt__install';
    installButton.type = 'button';
    installButton.textContent = 'Install';
    installButton.addEventListener('click', async () => {
      if (!deferredPrompt) {
        showInstallInstructions();
        return;
      }

      const installEvent = deferredPrompt;
      installButton.disabled = true;
      try {
        await installEvent.prompt();
        await installEvent.userChoice;
      } catch (error) {
        console.error('Affinexa install prompt failed:', error);
        showInstallInstructions();
      } finally {
        installBanner?.remove();
        installBanner = null;
        deferredPrompt = null;
      }
    });

    const dismissButton = document.createElement('button');
    dismissButton.className = 'pwa-install-prompt__dismiss';
    dismissButton.type = 'button';
    dismissButton.textContent = 'Not now';
    dismissButton.addEventListener('click', () => {
      sessionStorage.setItem('affinexa-install-dismissed', 'true');
      installBanner?.remove();
      installBanner = null;
      deferredPrompt = null;
    });

    actions.append(installButton, dismissButton);
    installBanner.append(message, actions);
    document.body.appendChild(installBanner);
  }

  showInstallBanner();

  window.addEventListener('beforeinstallprompt', event => {
    event.preventDefault();
    deferredPrompt = event;
    showInstallBanner();
  });

  window.addEventListener('appinstalled', () => {
    installBanner?.remove();
    installBanner = null;
    deferredPrompt = null;
  });
}
