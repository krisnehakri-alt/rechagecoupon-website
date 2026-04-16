/**
 * smartphoneCoupans — Premium Footer Module
 * Enterprise-grade ES6+ modular footer interactions
 * Features: Dark/Light mode, Scroll-to-Top, Intersection Observer,
 *           Toast notifications, Smooth scroll, Security-hardened
 */

'use strict';

/* ─────────────────────────────────────────
   1. THEME MANAGER (Dark / Light Mode)
───────────────────────────────────────── */
const ThemeManager = (() => {
  const STORAGE_KEY = 'smc_theme';
  const DARK  = 'dark';
  const LIGHT = 'light';

  let current = localStorage.getItem(STORAGE_KEY) || DARK;

  const apply = (theme) => {
    current = theme;
    if (theme === LIGHT) {
      document.body.classList.add('light-mode');
    } else {
      document.body.classList.remove('light-mode');
    }
    localStorage.setItem(STORAGE_KEY, theme);
    _updateToggleUI();
  };

  const toggle = () => apply(current === DARK ? LIGHT : DARK);

  const _updateToggleUI = () => {
    const toggles = document.querySelectorAll('[data-theme-toggle]');
    toggles.forEach(btn => {
      const icon = btn.querySelector('.theme-icon');
      const label = btn.querySelector('.theme-label');
      if (icon) icon.textContent = current === DARK ? '☀️' : '🌙';
      if (label) label.textContent = current === DARK ? 'Light Mode' : 'Dark Mode';
      btn.setAttribute('aria-label', current === DARK ? 'Switch to light mode' : 'Switch to dark mode');
      btn.setAttribute('aria-pressed', current === LIGHT ? 'true' : 'false');
    });
  };

  const init = () => {
    apply(current); // Apply on page load
    document.querySelectorAll('[data-theme-toggle]').forEach(btn => {
      btn.addEventListener('click', toggle);
    });
  };

  return { init, toggle, apply, getCurrent: () => current };
})();


/* ─────────────────────────────────────────
   2. SCROLL-TO-TOP MANAGER
───────────────────────────────────────── */
const ScrollTopManager = (() => {
  const SHOW_THRESHOLD = 400; // px from top to show button
  let btn = null;
  let ticking = false;

  const _onScroll = () => {
    if (!ticking) {
      requestAnimationFrame(() => {
        const scrollY = window.scrollY || window.pageYOffset;
        if (btn) {
          if (scrollY > SHOW_THRESHOLD) {
            btn.classList.add('visible');
          } else {
            btn.classList.remove('visible');
          }
        }
        ticking = false;
      });
      ticking = true;
    }
  };

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const init = () => {
    btn = document.getElementById('scrollTopBtn');
    if (!btn) return;

    btn.addEventListener('click', scrollToTop);
    btn.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        scrollToTop();
      }
    });

    window.addEventListener('scroll', _onScroll, { passive: true });
  };

  return { init };
})();


/* ─────────────────────────────────────────
   3. TOAST NOTIFICATION SYSTEM
───────────────────────────────────────── */
const Toast = (() => {
  let container = null;
  let hideTimer = null;

  const show = (message, type = 'success', duration = 3000) => {
    if (!container) {
      container = document.getElementById('footerToast');
    }
    if (!container) return;

    const icons = { success: '✅', info: 'ℹ️', error: '❌', warn: '⚠️' };
    const icon = container.querySelector('.toast-icon');
    const text = container.querySelector('.toast-text');

    if (icon) icon.textContent = icons[type] || '✅';
    // Sanitize: use textContent, never innerHTML for user-provided strings
    if (text) text.textContent = message;

    container.classList.add('show');

    clearTimeout(hideTimer);
    hideTimer = setTimeout(() => hide(), duration);
  };

  const hide = () => {
    if (container) container.classList.remove('show');
  };

  const init = () => {
    container = document.getElementById('footerToast');
    if (!container) return;

    const closeBtn = container.querySelector('.toast-close');
    if (closeBtn) closeBtn.addEventListener('click', hide);
  };

  return { init, show, hide };
})();


/* ─────────────────────────────────────────
   4. INTERSECTION OBSERVER — Scroll Animations
───────────────────────────────────────── */
const AnimationObserver = (() => {
  let observer = null;

  const config = {
    threshold: 0.12,
    rootMargin: '0px 0px -40px 0px'
  };

  const init = () => {
    if (!('IntersectionObserver' in window)) {
      // Graceful degradation: make all elements visible
      document.querySelectorAll('.footer-animate').forEach(el => {
        el.classList.add('in-view');
      });
      return;
    }

    observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('in-view');
          observer.unobserve(entry.target); // Only animate once
        }
      });
    }, config);

    document.querySelectorAll('.footer-animate').forEach(el => {
      observer.observe(el);
    });
  };

  return { init };
})();


/* ─────────────────────────────────────────
   5. SMOOTH SCROLL — In-page anchor links
───────────────────────────────────────── */
const SmoothScroll = (() => {
  const init = () => {
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
      anchor.addEventListener('click', (e) => {
        const targetId = anchor.getAttribute('href');
        if (targetId === '#') return;

        const target = document.querySelector(targetId);
        if (target) {
          e.preventDefault();
          target.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      });
    });
  };

  return { init };
})();


/* ─────────────────────────────────────────
   6. FOOTER LINK INTERACTIONS
   (Keyboard nav, focus ring, ARIA)
───────────────────────────────────────── */
const FooterAccessibility = (() => {
  const init = () => {
    // Add keyboard focus outline for all footer links
    const footer = document.querySelector('.premium-footer');
    if (!footer) return;

    footer.querySelectorAll('a, button').forEach(el => {
      el.addEventListener('focus', () => el.classList.add('kb-focused'));
      el.addEventListener('blur', () => el.classList.remove('kb-focused'));
    });

    // Set ARIA roles on footer nav lists
    footer.querySelectorAll('.footer-nav-list').forEach(list => {
      list.setAttribute('role', 'list');
    });
  };

  return { init };
})();


/* ─────────────────────────────────────────
   7. CONTACT US — Mailto handler with feedback
───────────────────────────────────────── */
const ContactHandler = (() => {
  const init = () => {
    const btn = document.getElementById('footerContactBtn');
    if (!btn) return;

    btn.addEventListener('click', (e) => {
      // If it's a link, let it navigate; just show toast feedback
      Toast.show('Opening your email client…', 'info', 2500);
    });
  };

  return { init };
})();


/* ─────────────────────────────────────────
   8. CURRENT YEAR — Auto-update copyright
───────────────────────────────────────── */
const updateCopyrightYear = () => {
  const el = document.getElementById('footerYear');
  if (el) el.textContent = new Date().getFullYear();
};


/* ─────────────────────────────────────────
   9. PWA SERVICE WORKER REGISTRATION
───────────────────────────────────────── */
const registerServiceWorker = () => {
  if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('/sw.js').catch(() => {
        // SW not available in dev — silently ignore
      });
    });
  }
};


/* ─────────────────────────────────────────
   10. BACKGROUND GRADIENT ANIMATION (Subtle)
   Shifts the footer orb colours gently on mouse move
───────────────────────────────────────── */
const FooterParallax = (() => {
  let footer = null;
  let orb1 = null;
  let orb2 = null;
  let rafId = null;
  let mouseX = 0, mouseY = 0;

  const _debounce = (fn, wait) => {
    let t;
    return (...args) => { clearTimeout(t); t = setTimeout(() => fn(...args), wait); };
  };

  const _move = () => {
    if (!orb1 || !orb2) return;
    const rect = footer.getBoundingClientRect();
    const relX = (mouseX - rect.left) / rect.width;
    const relY = (mouseY - rect.top) / rect.height;

    const moveX1 = (relX - 0.5) * 30;
    const moveY1 = (relY - 0.5) * 20;
    const moveX2 = (relX - 0.5) * -20;
    const moveY2 = (relY - 0.5) * -15;

    orb1.style.transform = `translate(${moveX1}px, ${moveY1}px)`;
    orb2.style.transform = `translate(${moveX2}px, ${moveY2}px)`;
    rafId = null;
  };

  const init = () => {
    footer = document.querySelector('.premium-footer');
    if (!footer) return;

    orb1 = footer.querySelector('.footer-orb-1');
    orb2 = footer.querySelector('.footer-orb-2');

    footer.addEventListener('mousemove', (e) => {
      mouseX = e.clientX;
      mouseY = e.clientY;
      if (!rafId) rafId = requestAnimationFrame(_move);
    }, { passive: true });
  };

  return { init };
})();


/* ─────────────────────────────────────────
   11. COPY EMAIL TO CLIPBOARD (footer action)
───────────────────────────────────────── */
const initCopyEmail = () => {
  const emailLinks = document.querySelectorAll('[data-copy-email]');
  emailLinks.forEach(link => {
    link.addEventListener('click', async (e) => {
      e.preventDefault();
      const email = link.getAttribute('data-copy-email') || link.textContent.trim();
      try {
        if (navigator.clipboard && window.isSecureContext) {
          await navigator.clipboard.writeText(email);
        } else {
          // Fallback
          const ta = document.createElement('textarea');
          ta.value = email;
          ta.style.cssText = 'position:absolute;opacity:0;';
          document.body.appendChild(ta);
          ta.select();
          document.execCommand('copy');
          document.body.removeChild(ta);
        }
        Toast.show('Email copied to clipboard!', 'success', 2500);
      } catch {
        Toast.show('Could not copy. Please copy manually.', 'warn', 3000);
      }
    });
  });
};


/* ─────────────────────────────────────────
   INIT — Bootstrap all modules on DOM ready
───────────────────────────────────────── */
const initFooter = () => {
  ThemeManager.init();
  ScrollTopManager.init();
  Toast.init();
  AnimationObserver.init();
  SmoothScroll.init();
  FooterAccessibility.init();
  ContactHandler.init();
  FooterParallax.init();
  updateCopyrightYear();
  initCopyEmail();
  // registerServiceWorker(); // Uncomment when sw.js is set up
};

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initFooter);
} else {
  initFooter();
}

// Expose Toast globally so other scripts can trigger notifications
window.SmcToast = Toast;
window.SmcTheme = ThemeManager;
