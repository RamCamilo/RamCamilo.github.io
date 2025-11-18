// Toggle mobile navigation (hamburger)
document.addEventListener('DOMContentLoaded', function() {
  const navToggle = document.querySelector('.nav-toggle');
  const navList = document.getElementById('primary-navigation');
  if (!navToggle || !navList) return;

  // Reusable function to toggle the navigation menu
  function toggleNavMenu(toggleButton, menu) {
    const expanded = toggleButton.getAttribute('aria-expanded') === 'true';
    toggleButton.setAttribute('aria-expanded', String(!expanded));
    menu.classList.toggle('show');
  }

  // Use the function for the click handler
  navToggle.addEventListener('click', function() {
    toggleNavMenu(navToggle, navList);
  });

  // Smooth scrolling for in-page links
  const internalLinks = document.querySelectorAll('a[href^="#"]');
  internalLinks.forEach(function(link) {
    link.addEventListener('click', function(e) {
      const hash = this.getAttribute('href');
      // only handle anchors that reference an ID on the page
      if (!hash || hash === '#' || hash === '#0') return;
      const target = document.querySelector(hash);
      if (target) {
        e.preventDefault();
        // account for sticky header height
        const header = document.querySelector('header');
        const headerOffset = header ? header.offsetHeight + 8 : 0;
        const elementPosition = target.getBoundingClientRect().top + window.pageYOffset;
        const offsetPosition = elementPosition - headerOffset;

        window.scrollTo({ top: offsetPosition, behavior: 'smooth' });

        // Close mobile menu if open (improves UX on small screens)
        if (navList.classList.contains('show')) {
          navList.classList.remove('show');
          navToggle.setAttribute('aria-expanded', 'false');
        }

        // Move focus to the target for accessibility
        target.setAttribute('tabindex', '-1');
        target.focus({ preventScroll: true });

        // Update the URL hash without causing an immediate jump
        history.pushState(null, '', hash);
      }
    });
  });

  // Close menu with Escape key
  document.addEventListener('keydown', function(e) {
    if (e.key === 'Escape' && navList.classList.contains('show')) {
      navList.classList.remove('show');
      navToggle.setAttribute('aria-expanded', 'false');
      navToggle.focus();
    }
  });

  // Optional: close menu when clicking outside
  document.addEventListener('click', function(e) {
    if (!navList.contains(e.target) && !navToggle.contains(e.target) && navList.classList.contains('show')) {
      navList.classList.remove('show');
      navToggle.setAttribute('aria-expanded', 'false');
    }
  });

  // Expose filter function globally so inline buttons can use it
  window.filterProjects = function(category) {
    const cards = document.querySelectorAll('.grid .card');
    const status = document.getElementById('project-filter-status');
    let shown = 0;

    cards.forEach(card => {
      const cats = (card.getAttribute('data-category') || '').split(',').map(s => s.trim().toLowerCase());
      if (category === 'all' || cats.includes(category)) {
        card.style.display = '';
        shown++;
      } else {
        card.style.display = 'none';
      }
    });

    // Update aria-pressed on filter buttons
    const buttons = document.querySelectorAll('.project-filters [data-filter]');
    buttons.forEach(btn => {
      btn.setAttribute('aria-pressed', btn.getAttribute('data-filter') === category ? 'true' : 'false');
    });

    if (status) {
      status.textContent = shown + ' project' + (shown === 1 ? '' : 's') + ' shown.';
    }
  };

  // Lightbox functionality for project images
  const lightbox = document.getElementById('lightbox');
  const lightboxImg = document.querySelector('.lightbox-img');
  const lightboxClose = document.querySelector('.lightbox-close');
  let lastFocused = null;

  function openLightbox(src, alt, triggerEl) {
    if (!lightbox || !lightboxImg) return;
    lastFocused = triggerEl || document.activeElement;
    lightboxImg.src = src;
    lightboxImg.alt = alt || '';
    lightbox.classList.add('show');
    lightbox.setAttribute('aria-hidden', 'false');
    lightboxClose.focus();
    document.body.style.overflow = 'hidden';
  }

  function closeLightbox() {
    if (!lightbox) return;
    lightbox.classList.remove('show');
    lightbox.setAttribute('aria-hidden', 'true');
    lightboxImg.src = '';
    document.body.style.overflow = '';
    if (lastFocused) lastFocused.focus();
  }

  // Attach click/keyboard handlers to project images
  const projectImgs = document.querySelectorAll('.project-img');
  projectImgs.forEach(img => {
    img.addEventListener('click', function() {
      openLightbox(img.getAttribute('data-full') || img.src, img.alt, img);
    });
    img.addEventListener('keydown', function(e) {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        openLightbox(img.getAttribute('data-full') || img.src, img.alt, img);
      }
    });
  });

  // Close handlers
  if (lightboxClose) lightboxClose.addEventListener('click', closeLightbox);
  if (lightbox) lightbox.addEventListener('click', function(e) {
    if (e.target === lightbox) closeLightbox();
  });
  document.addEventListener('keydown', function(e) {
    if (e.key === 'Escape' && lightbox && lightbox.classList.contains('show')) {
      closeLightbox();
    }
  });

  // Contact form validation
  const contactForm = document.querySelector('form[role="form"]');
  if (contactForm) {
    const nameInput = contactForm.querySelector('#name');
    const emailInput = contactForm.querySelector('#email');
    const messageInput = contactForm.querySelector('#message');
    const nameError = document.getElementById('name-error');
    const emailError = document.getElementById('email-error');
    const messageError = document.getElementById('message-error');

    function validateEmail(value) {
      // simple regex for common email formats
      return /^\S+@\S+\.\S+$/.test(value);
    }

    function validateField(input, errorEl, validatorFn, message) {
      const val = input.value.trim();
      let valid = true; 
      if (validatorFn) valid = validatorFn(val);
      if (!valid) {
        input.classList.add('invalid');
        if (errorEl) errorEl.textContent = message;
      } else {
        input.classList.remove('invalid');
        if (errorEl) errorEl.textContent = '';
      }
      return valid;
    }

    // real-time validation
    nameInput.addEventListener('input', function() {
      validateField(nameInput, nameError, v => v.length > 0, 'Please enter your name.');
    });
    emailInput.addEventListener('input', function() {
      validateField(emailInput, emailError, validateEmail, 'Please enter a valid email address.');
    });
    messageInput.addEventListener('input', function() {
      validateField(messageInput, messageError, v => v.length > 0, 'Please enter a message.');
    });

    // form submit validation
    contactForm.addEventListener('submit', function(e) {
      const okName = validateField(nameInput, nameError, v => v.length > 0, 'Please enter your name.');
      const okEmail = validateField(emailInput, emailError, validateEmail, 'Please enter a valid email address.');
      const okMessage = validateField(messageInput, messageError, v => v.length > 0, 'Please enter a message.');

      // Prevent the default form submission to handle inline confirmation
      e.preventDefault();
      if (!okName || !okEmail || !okMessage) {
        // focus first invalid field
        if (!okName) nameInput.focus();
        else if (!okEmail) emailInput.focus();
        else messageInput.focus();
        return;
      }

      // If all fields are valid, show success confirmation, clear the form and remove error states
      const successEl = document.getElementById('form-success');
      if (successEl) {
        successEl.hidden = false;
        successEl.textContent = 'Thank you — your message has been sent.';
        successEl.setAttribute('tabindex', '-1');
        successEl.focus();
      }

      // reset form fields and validation states
      contactForm.reset();
      [nameInput, emailInput, messageInput].forEach(el => el.classList.remove('invalid'));

      // hide the success message after 5 seconds
      setTimeout(() => {
        if (successEl) { successEl.hidden = true; successEl.removeAttribute('tabindex'); }
      }, 5000);
    });
  }

});