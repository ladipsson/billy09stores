/* ============================================
   BILLY 09 SPICES & TEA — JAVASCRIPT
============================================ */

document.addEventListener('DOMContentLoaded', () => {

  /* ==========================================
     NAVBAR — SCROLL EFFECT & MOBILE TOGGLE
  ========================================== */
  const navbar = document.getElementById('navbar');
  const hamburger = document.getElementById('hamburger');
  const navLinks = document.getElementById('navLinks');

  window.addEventListener('scroll', () => {
    if (window.scrollY > 50) {
      navbar.classList.add('scrolled');
    } else {
      navbar.classList.remove('scrolled');
    }
  });

  hamburger.addEventListener('click', () => {
    navLinks.classList.toggle('open');
    const spans = hamburger.querySelectorAll('span');
    if (navLinks.classList.contains('open')) {
      spans[0].style.transform = 'rotate(45deg) translate(5px, 5px)';
      spans[1].style.opacity = '0';
      spans[2].style.transform = 'rotate(-45deg) translate(5px, -5px)';
    } else {
      spans.forEach(s => { s.style.transform = ''; s.style.opacity = ''; });
    }
  });

  // Close mobile nav on link click
  navLinks.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', () => {
      navLinks.classList.remove('open');
      hamburger.querySelectorAll('span').forEach(s => { s.style.transform = ''; s.style.opacity = ''; });
    });
  });

  /* ==========================================
     SMOOTH SCROLL
  ========================================== */
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
      const href = this.getAttribute('href');
      if (href === '#') return;
      const target = document.querySelector(href);
      if (target) {
        e.preventDefault();
        const offset = 80;
        const top = target.getBoundingClientRect().top + window.scrollY - offset;
        window.scrollTo({ top, behavior: 'smooth' });
      }
    });
  });

  /* ==========================================
     CART SYSTEM
  ========================================== */
  let cart = JSON.parse(localStorage.getItem('billy09Cart') || '[]');

  const cartBtn = document.getElementById('cartBtn');
  const cartClose = document.getElementById('cartClose');
  const cartOverlay = document.getElementById('cartOverlay');
  const cartSidebar = document.getElementById('cartSidebar');
  const cartCountEl = document.getElementById('cartCount');
  const cartItemsEl = document.getElementById('cartItems');
  const cartFooterEl = document.getElementById('cartFooter');
  const cartTotalEl = document.getElementById('cartTotal');
  const shopNowBtn = document.getElementById('shopNowBtn');

  function openCart() {
    cartSidebar.classList.add('open');
    cartOverlay.classList.add('open');
    document.body.style.overflow = 'hidden';
  }

  function closeCart() {
    cartSidebar.classList.remove('open');
    cartOverlay.classList.remove('open');
    document.body.style.overflow = '';
  }

  cartBtn.addEventListener('click', openCart);
  cartClose.addEventListener('click', closeCart);
  cartOverlay.addEventListener('click', closeCart);

  if (shopNowBtn) {
    shopNowBtn.addEventListener('click', () => {
      closeCart();
      document.querySelector('#products')?.scrollIntoView({ behavior: 'smooth' });
    });
  }

  function saveCart() {
    localStorage.setItem('billy09Cart', JSON.stringify(cart));
  }

  function formatPrice(num) {
    return '₦' + Number(num).toLocaleString('en-NG');
  }

  function updateCartUI() {
    const totalItems = cart.reduce((sum, item) => sum + item.qty, 0);
    cartCountEl.textContent = totalItems;

    if (cart.length === 0) {
      cartItemsEl.innerHTML = `
        <div class="cart-empty">
          <span>🛒</span>
          <p>Your cart is empty</p>
          <button class="btn btn-primary" onclick="document.getElementById('cartSidebar').classList.remove('open'); document.getElementById('cartOverlay').classList.remove('open'); document.body.style.overflow=''; document.querySelector('#products').scrollIntoView({behavior:'smooth'});">Shop Now</button>
        </div>`;
      cartFooterEl.style.display = 'none';
      return;
    }

    cartFooterEl.style.display = 'block';

    let html = '';
    let total = 0;

    cart.forEach((item, index) => {
      const itemTotal = item.price * item.qty;
      total += itemTotal;
      html += `
        <div class="cart-item">
          <div class="cart-item-info">
            <div class="cart-item-name">${item.name}</div>
            <div class="cart-item-price">${formatPrice(item.price)} each</div>
          </div>
          <div class="cart-item-controls">
            <button class="qty-btn" data-action="decrease" data-index="${index}">−</button>
            <span class="qty-display">${item.qty}</span>
            <button class="qty-btn" data-action="increase" data-index="${index}">+</button>
          </div>
          <button class="cart-item-remove" data-index="${index}" title="Remove">✕</button>
        </div>`;
    });

    cartItemsEl.innerHTML = html;
    cartTotalEl.textContent = formatPrice(total);

    // Quantity buttons
    cartItemsEl.querySelectorAll('.qty-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const idx = parseInt(btn.dataset.index);
        const action = btn.dataset.action;
        if (action === 'increase') {
          cart[idx].qty += 1;
        } else {
          cart[idx].qty -= 1;
          if (cart[idx].qty <= 0) cart.splice(idx, 1);
        }
        saveCart();
        updateCartUI();
      });
    });

    // Remove buttons
    cartItemsEl.querySelectorAll('.cart-item-remove').forEach(btn => {
      btn.addEventListener('click', () => {
        const idx = parseInt(btn.dataset.index);
        cart.splice(idx, 1);
        saveCart();
        updateCartUI();
        showToast('Item removed from cart');
      });
    });
  }

  // Add to cart buttons
  document.querySelectorAll('.add-cart-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const name = btn.dataset.name;
      const price = parseInt(btn.dataset.price);
      const existing = cart.find(i => i.name === name);
      if (existing) {
        existing.qty += 1;
      } else {
        cart.push({ name, price, qty: 1 });
      }
      saveCart();
      updateCartUI();
      showToast(`🛒 ${name} added to cart!`);

      // Button animation
      btn.textContent = '✓ Added!';
      btn.style.background = 'var(--green-dark)';
      setTimeout(() => {
        btn.textContent = 'Add to Cart';
        btn.style.background = '';
      }, 1500);
    });
  });

  // Checkout button
  document.getElementById('checkoutBtn').addEventListener('click', () => {
    showToast('🔒 Redirecting to Paystack checkout...');
    setTimeout(() => {
      alert('Paystack integration would be connected here.\n\nIntegrate your Paystack public key to enable live payments.');
    }, 1000);
  });

  // Init cart
  updateCartUI();

  /* ==========================================
     TOAST NOTIFICATION
  ========================================== */
  const toastEl = document.getElementById('toast');
  let toastTimer;

  function showToast(message) {
    clearTimeout(toastTimer);
    toastEl.textContent = message;
    toastEl.classList.add('show');
    toastTimer = setTimeout(() => {
      toastEl.classList.remove('show');
    }, 2800);
  }

  /* ==========================================
     PRODUCT CATEGORY FILTER
  ========================================== */
  const filterBtns = document.querySelectorAll('.filter-btn');
  const productCards = document.querySelectorAll('.product-card');

  filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      filterBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');

      const filter = btn.dataset.filter;
      productCards.forEach(card => {
        if (filter === 'all' || card.dataset.category === filter) {
          card.classList.remove('hidden');
          card.style.animation = 'fadeIn 0.4s ease forwards';
        } else {
          card.classList.add('hidden');
        }
      });
    });
  });

  /* ==========================================
     INTERSECTION OBSERVER — FADE IN
  ========================================== */
  const fadeEls = document.querySelectorAll('.product-card, .testimonial-card, .about-grid, .contact-grid, .wholesale-grid');
  fadeEls.forEach(el => el.classList.add('fade-in'));

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.1, rootMargin: '0px 0px -40px 0px' });

  fadeEls.forEach(el => observer.observe(el));

  /* ==========================================
     WHOLESALE FORM SUBMIT
  ========================================== */
  document.getElementById('wholesaleSubmit').addEventListener('click', () => {
    const name = document.getElementById('wName').value.trim();
    const email = document.getElementById('wEmail').value.trim();
    const phone = document.getElementById('wPhone').value.trim();
    const product = document.getElementById('wProduct').value;

    if (!name || !email || !phone || !product) {
      showToast('⚠️ Please fill in all required fields.');
      return;
    }

    if (!isValidEmail(email)) {
      showToast('⚠️ Please enter a valid email address.');
      return;
    }

    // Simulate submission
    document.getElementById('wholesaleSubmit').textContent = 'Sending...';
    document.getElementById('wholesaleSubmit').disabled = true;

    setTimeout(() => {
      showToast('✅ Wholesale enquiry sent! We\'ll be in touch shortly.');
      document.getElementById('wName').value = '';
      document.getElementById('wEmail').value = '';
      document.getElementById('wPhone').value = '';
      document.getElementById('wProduct').value = '';
      document.getElementById('wMessage').value = '';
      document.getElementById('wholesaleSubmit').textContent = 'Send Enquiry';
      document.getElementById('wholesaleSubmit').disabled = false;
    }, 1500);
  });

  /* ==========================================
     CONTACT FORM SUBMIT
  ========================================== */
  document.getElementById('contactSubmit').addEventListener('click', () => {
    const name = document.getElementById('cName').value.trim();
    const email = document.getElementById('cEmail').value.trim();
    const message = document.getElementById('cMessage').value.trim();

    if (!name || !email || !message) {
      showToast('⚠️ Please fill in all fields.');
      return;
    }

    if (!isValidEmail(email)) {
      showToast('⚠️ Please enter a valid email address.');
      return;
    }

    document.getElementById('contactSubmit').textContent = 'Sending...';
    document.getElementById('contactSubmit').disabled = true;

    setTimeout(() => {
      showToast('✅ Message sent! We\'ll respond within 24 hours.');
      document.getElementById('cName').value = '';
      document.getElementById('cEmail').value = '';
      document.getElementById('cMessage').value = '';
      document.getElementById('contactSubmit').textContent = 'Send Message';
      document.getElementById('contactSubmit').disabled = false;
    }, 1500);
  });

  function isValidEmail(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  }

  /* ==========================================
     ANNOUNCEMENT BAR — SCROLL MARQUEE EFFECT
  ========================================== */
  // Subtle fade-in on page load
  document.querySelector('.announcement-bar').style.opacity = '0';
  setTimeout(() => {
    document.querySelector('.announcement-bar').style.transition = 'opacity 0.6s ease';
    document.querySelector('.announcement-bar').style.opacity = '1';
  }, 300);

});
