// theme.js — runs on every page
// Handles: dark/light toggle, persisting preference, nav user state, scroll-to-top

(function () {
  /* ── Apply saved theme immediately (prevents flash) ── */
  const saved = localStorage.getItem('theme') || 'light';
  document.documentElement.setAttribute('data-theme', saved);

  document.addEventListener('DOMContentLoaded', function () {

    /* ── Theme toggle button ── */
    const btn = document.getElementById('themeToggle');
    if (btn) {
      btn.textContent = saved === 'dark' ? '☀️ Light' : '🌙 Dark';
      btn.addEventListener('click', () => {
        const current = document.documentElement.getAttribute('data-theme');
        const next = current === 'dark' ? 'light' : 'dark';
        document.documentElement.setAttribute('data-theme', next);
        localStorage.setItem('theme', next);
        btn.textContent = next === 'dark' ? '☀️ Light' : '🌙 Dark';
      });
    }

    /* ── Nav: show username or sign-in button ── */
    const user = JSON.parse(localStorage.getItem('user') || 'null');
    if (user) {
      document.getElementById('authBtn')?.classList.add('hidden');
      document.getElementById('userBtn')?.classList.remove('hidden');
      const nameEl = document.getElementById('userName');
      if (nameEl) nameEl.textContent = '👤 ' + user.fullName;
    }
    document.getElementById('logoutBtn')?.addEventListener('click', function (e) {
      e.preventDefault();
      localStorage.removeItem('user');
      window.location.reload();
    });

    /* ── Scroll-to-top button ── */
    const scrollBtn = document.getElementById('scrollTopBtn');
    if (scrollBtn) {
      window.addEventListener('scroll', () => {
        scrollBtn.classList.toggle('visible', window.scrollY > 300);
      });
      scrollBtn.addEventListener('click', () => {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      });
    }

    /* ── Scroll reveal ── */
    const reveals = document.querySelectorAll('.reveal');
    if (reveals.length) {
      const observer = new IntersectionObserver((entries) => {
        entries.forEach((entry, i) => {
          if (entry.isIntersecting) {
            setTimeout(() => entry.target.classList.add('visible'), i * 90);
            observer.unobserve(entry.target);
          }
        });
      }, { threshold: 0.1 });
      reveals.forEach(el => observer.observe(el));
    }

  });
})();