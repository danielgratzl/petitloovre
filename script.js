// Petit Loovre — interactions

function initNav() {
  const nav = document.getElementById('nav');
  const hamburger = document.getElementById('hamburger');
  const mobileMenu = document.getElementById('mobile-menu');
  const mobileClose = document.getElementById('mobile-close');
  const mobileLinks = mobileMenu.querySelectorAll('.mobile-menu__link');

  window.addEventListener('scroll', () => {
    nav.classList.toggle('scrolled', window.scrollY > 40);
  }, { passive: true });

  function openMenu() {
    mobileMenu.classList.add('open');
    mobileMenu.setAttribute('aria-hidden', 'false');
    hamburger.setAttribute('aria-expanded', 'true');
    document.body.style.overflow = 'hidden';
    mobileClose.focus();
  }

  function closeMenu() {
    mobileMenu.classList.remove('open');
    mobileMenu.setAttribute('aria-hidden', 'true');
    hamburger.setAttribute('aria-expanded', 'false');
    document.body.style.overflow = '';
    hamburger.focus();
  }

  hamburger.addEventListener('click', openMenu);
  mobileClose.addEventListener('click', closeMenu);
  mobileLinks.forEach(link => link.addEventListener('click', closeMenu));

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && mobileMenu.classList.contains('open')) {
      closeMenu();
      hamburger.focus();
    }
  });
}

function initFadeIns() {
  const elements = document.querySelectorAll('.fade-in');
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          const siblings = [...entry.target.parentElement.querySelectorAll('.fade-in')];
          const idx = siblings.indexOf(entry.target);
          setTimeout(() => {
            entry.target.classList.add('visible');
          }, idx * 100);
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12 }
  );
  elements.forEach(el => observer.observe(el));
}

function initNewsletterModal() {
  const form = document.getElementById('newsletter-form');
  const modal = document.getElementById('newsletter-modal');
  const backdrop = document.getElementById('newsletter-modal-backdrop');
  const closeBtn = document.getElementById('newsletter-modal-close');
  const confirmBtn = document.getElementById('newsletter-modal-confirm');
  const emailInput = document.getElementById('newsletter-email');

  function openModal() {
    emailInput.value = '';
    modal.classList.add('open');
    modal.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
    confirmBtn.focus();
  }

  function closeModal() {
    modal.classList.remove('open');
    modal.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
    emailInput.focus();
  }

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    openModal();
  });

  closeBtn.addEventListener('click', closeModal);
  confirmBtn.addEventListener('click', closeModal);
  backdrop.addEventListener('click', closeModal);

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && modal.classList.contains('open')) {
      closeModal();
    }
  });
}

function initGalleryStatus() {
  const eyebrow = document.querySelector('.hero__eyebrow');
  if (!eyebrow) return;

  const now = new Date();
  const month = now.getMonth() + 1;
  const dow = now.getDay(); // 0=Sun 1=Mon 2=Tue 3=Wed
  const dateStr = now.toISOString().slice(0, 10);

  const retrograde = [
    ['2026-06-29', '2026-07-23'],
    ['2026-10-24', '2026-11-13'],
    ['2027-02-09', '2027-03-03'],
    ['2027-06-10', '2027-07-04'],
    ['2027-10-07', '2027-10-28']
  ];

  function isMercuryRetrograde() {
    return retrograde.some(([s, e]) => dateStr >= s && dateStr <= e);
  }

  // FNV-1a 32-bit: deterministic ~20% closure seeded by date
  function isAdminClosed() {
    let h = 2166136261;
    for (let i = 0; i < dateStr.length; i++) {
      h ^= dateStr.charCodeAt(i);
      h = Math.imul(h, 16777619) >>> 0;
    }
    return h % 5 === 0;
  }

  function setStatus(label, closed = false) {
    eyebrow.textContent = label;
    eyebrow.classList.toggle('hero__eyebrow--closed', closed);
  }

  if (month === 8)           return setStatus('Closed — August', true);
  if (dow === 2)             return setStatus('Closed — Tuesday', true);
  if (isMercuryRetrograde()) return setStatus('Closed — Mercury Retrograde', true);

  if (dow === 3) {
    setStatus('Currently Open');
    fetch('https://api.open-meteo.com/v1/forecast?latitude=48.8566&longitude=2.3522&daily=precipitation_sum&timezone=Europe%2FParis&forecast_days=1')
      .then(r => r.json())
      .then(data => {
        const rain = data?.daily?.precipitation_sum?.[0] ?? 0;
        if (rain > 1)          setStatus('Closed — Rainy Wednesday', true);
        else if (isAdminClosed()) setStatus('Closed — Administrative', true);
      })
      .catch(() => {
        if (isAdminClosed()) setStatus('Closed — Administrative', true);
      });
    return;
  }

  if (isAdminClosed()) return setStatus('Closed — Administrative', true);
  setStatus('Currently Open');
}

document.addEventListener('DOMContentLoaded', () => {
  initNav();
  initFadeIns();
  initNewsletterModal();
  initGalleryStatus();
});
