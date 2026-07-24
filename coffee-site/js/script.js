/* =========================================================
   EMBER & OAK COFFEE CO. — site interactivity
   ========================================================= */
document.addEventListener('DOMContentLoaded', () => {

  /* ---------- 1. Mobile nav toggle ---------- */
  const navToggle = document.querySelector('.nav-toggle');
  const navLinks = document.querySelector('.nav-links');
  if (navToggle && navLinks) {
    navToggle.addEventListener('click', () => {
      const isOpen = navLinks.classList.toggle('open');
      navToggle.classList.toggle('open', isOpen);
      navToggle.setAttribute('aria-expanded', String(isOpen));
      document.body.style.overflow = isOpen ? 'hidden' : '';
    });
    // close menu when a link is tapped
    navLinks.querySelectorAll('a').forEach(link => {
      link.addEventListener('click', () => {
        navLinks.classList.remove('open');
        navToggle.classList.remove('open');
        document.body.style.overflow = '';
      });
    });
  }

  /* ---------- 2. Active nav link (highlights current page) ---------- */
  const currentPage = (location.pathname.split('/').pop() || 'index.html');
  document.querySelectorAll('.nav-links a[data-page]').forEach(link => {
    if (link.dataset.page === currentPage) link.classList.add('active');
  });

  /* ---------- 3. Scroll-reveal animation ---------- */
  const revealEls = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && revealEls.length) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('in');
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.15, rootMargin: '0px 0px -40px 0px' });
    revealEls.forEach(el => io.observe(el));
  } else {
    revealEls.forEach(el => el.classList.add('in'));
  }

  /* ---------- 4. Roast dial fill (signature element) ----------
     Each .roast-dial carries data-roast="0..1" (0 = light, 1 = dark).
     The ring's dasharray is 132 (set in CSS); we animate dashoffset. */
  const CIRC = 132;
  document.querySelectorAll('.roast-dial').forEach(dial => {
    const fill = dial.querySelector('.dial-fill');
    const level = parseFloat(dial.dataset.roast || '0.5');
    if (!fill) return;
    fill.style.strokeDashoffset = CIRC; // start empty
    const io = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          requestAnimationFrame(() => {
            fill.style.strokeDashoffset = String(CIRC - (CIRC * level));
          });
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.4 });
    io.observe(dial);
  });

  /* ---------- 5. Menu filter tabs (menu.html) ---------- */
  const filterTabs = document.querySelectorAll('.filter-tab');
  const filterCards = document.querySelectorAll('[data-category]');
  if (filterTabs.length && filterCards.length) {
    filterTabs.forEach(tab => {
      tab.addEventListener('click', () => {
        filterTabs.forEach(t => t.classList.remove('active'));
        tab.classList.add('active');
        const target = tab.dataset.filter;
        filterCards.forEach(card => {
          const match = target === 'all' || card.dataset.category === target;
          card.style.display = match ? '' : 'none';
        });
      });
    });
  }

  /* ---------- 6. "Ask about this" buttons → send to contact page ----------
     Any button with data-product="Name" jumps to contact.html and
     pre-fills the message field via a URL query param. */
  document.querySelectorAll('[data-product]').forEach(btn => {
    btn.addEventListener('click', () => {
      const product = encodeURIComponent(btn.dataset.product);
      window.location.href = `contact.html?product=${product}`;
    });
  });

  /* ---------- 7. Contact page: prefill message from ?product= ---------- */
  const messageField = document.getElementById('message');
  if (messageField) {
    const params = new URLSearchParams(window.location.search);
    const product = params.get('product');
    if (product && !messageField.value) {
      messageField.value = `Hi! I'd like to ask about the ${product}. `;
    }
  }

  /* ---------- 8. Contact form: validation + AJAX submit to PHP mailer ---------- */
  const form = document.getElementById('contact-form');
  if (form) {
    const statusBox = document.getElementById('form-status');

    const showError = (field, msg) => {
      const wrap = field.closest('.field');
      wrap.classList.add('invalid');
      wrap.querySelector('.error-msg').textContent = msg;
    };
    const clearError = (field) => {
      const wrap = field.closest('.field');
      wrap.classList.remove('invalid');
    };

    const validate = () => {
      let ok = true;
      const name = form.querySelector('#name');
      const email = form.querySelector('#email');
      const message = form.querySelector('#message');

      [name, email, message].forEach(clearError);

      if (!name.value.trim()) { showError(name, 'Please tell us your name.'); ok = false; }

      const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailPattern.test(email.value.trim())) { showError(email, 'Enter a valid email address.'); ok = false; }

      if (message.value.trim().length < 10) { showError(message, 'Message should be at least 10 characters.'); ok = false; }

      return ok;
    };

    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      statusBox.className = 'form-status';
      statusBox.textContent = '';

      if (!validate()) return;

      const submitBtn = form.querySelector('button[type="submit"]');
      const originalLabel = submitBtn.textContent;
      submitBtn.disabled = true;
      submitBtn.textContent = 'Sending…';

      try {
        const formData = new FormData(form);
        const response = await fetch('php/contact-handler.php', {
          method: 'POST',
          body: formData
        });
        const result = await response.json().catch(() => ({ success: false }));

        if (response.ok && result.success) {
          statusBox.textContent = "Thanks — your message is on its way. We'll reply within a day or two.";
          statusBox.className = 'form-status ok';
          form.reset();
        } else {
          statusBox.textContent = result.message || 'Something went wrong sending your message. Please try again or email us directly.';
          statusBox.className = 'form-status err';
        }
      } catch (err) {
        statusBox.textContent = 'Could not reach the server. If this keeps happening, email us directly — details are on this page.';
        statusBox.className = 'form-status err';
      } finally {
        submitBtn.disabled = false;
        submitBtn.textContent = originalLabel;
      }
    });
  }

});
