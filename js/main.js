/* ============================================
   ASU PUNTO SANT BOI — Main JavaScript
   Restaurante Peruano | Sant Boi de Llobregat
   ============================================ */

document.addEventListener('DOMContentLoaded', () => {

  // ── Initialize Lucide Icons ──
  if (typeof lucide !== 'undefined') {
    lucide.createIcons();
  }

  // ── Initialize AOS ──
  if (typeof AOS !== 'undefined') {
    AOS.init({
      duration: 700,
      easing: 'ease-out-cubic',
      once: true,
      offset: 80,
    });
  }

  // ============================================
  //  NAVBAR — Scroll effect & Mobile toggle
  // ============================================
  const navbar = document.getElementById('navbar');
  const navToggle = document.getElementById('navToggle');
  const navMenu = document.getElementById('navMenu');

  // Scroll effect
  function handleNavScroll() {
    if (window.scrollY > 60) {
      navbar.classList.add('scrolled');
    } else {
      navbar.classList.remove('scrolled');
    }
  }
  window.addEventListener('scroll', handleNavScroll, { passive: true });
  handleNavScroll();

  // Mobile toggle
  navToggle.addEventListener('click', () => {
    navToggle.classList.toggle('active');
    navMenu.classList.toggle('active');
    document.body.style.overflow = navMenu.classList.contains('active') ? 'hidden' : '';
  });

  // Close mobile menu on link click
  navMenu.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', () => {
      navToggle.classList.remove('active');
      navMenu.classList.remove('active');
      document.body.style.overflow = '';
    });
  });

  // Close mobile menu on outside click
  document.addEventListener('click', (e) => {
    if (navMenu.classList.contains('active') &&
        !navMenu.contains(e.target) &&
        !navToggle.contains(e.target)) {
      navToggle.classList.remove('active');
      navMenu.classList.remove('active');
      document.body.style.overflow = '';
    }
  });

  // ============================================
  //  ACTIVE NAV LINK on scroll
  // ============================================
  const sections = document.querySelectorAll('section[id]');
  function highlightNavLink() {
    const scrollY = window.scrollY + 120;
    sections.forEach(section => {
      const top = section.offsetTop;
      const height = section.offsetHeight;
      const id = section.getAttribute('id');
      const link = navMenu.querySelector(`a[href="#${id}"]`);
      if (link) {
        if (scrollY >= top && scrollY < top + height) {
          link.classList.add('nav-active');
        } else {
          link.classList.remove('nav-active');
        }
      }
    });
  }
  window.addEventListener('scroll', highlightNavLink, { passive: true });

  // ============================================
  //  MENU TABS
  // ============================================
  const menuTabs = document.querySelectorAll('.menu-tab');
  const menuPanels = document.querySelectorAll('.menu-panel');

  menuTabs.forEach(tab => {
    tab.addEventListener('click', () => {
      const target = tab.dataset.tab;

      // Remove active from all
      menuTabs.forEach(t => t.classList.remove('active'));
      menuPanels.forEach(p => p.classList.remove('active'));

      // Activate clicked
      tab.classList.add('active');
      const panel = document.getElementById(`tab-${target}`);
      if (panel) panel.classList.add('active');
    });
  });

  // ============================================
  //  REVIEWS CAROUSEL
  // ============================================
  const track = document.getElementById('resenasTrack');
  const dotsContainer = document.getElementById('resenasDots');
  const prevBtn = document.getElementById('resenaPrev');
  const nextBtn = document.getElementById('resenaNext');

  if (track && dotsContainer) {
    const cards = track.querySelectorAll('.resena-card');
    let currentIndex = 0;
    let cardsPerView = getCardsPerView();

    function getCardsPerView() {
      if (window.innerWidth <= 768) return 1;
      if (window.innerWidth <= 1024) return 2;
      return 3;
    }

    function getTotalPages() {
      return Math.max(1, cards.length - cardsPerView + 1);
    }

    function createDots() {
      dotsContainer.innerHTML = '';
      const pages = getTotalPages();
      for (let i = 0; i < pages; i++) {
        const dot = document.createElement('span');
        dot.classList.add('dot');
        if (i === 0) dot.classList.add('active');
        dot.addEventListener('click', () => goToSlide(i));
        dotsContainer.appendChild(dot);
      }
    }

    function updateCarousel() {
      const gap = 24;
      const cardWidth = cards[0].offsetWidth + gap;
      track.style.transform = `translateX(-${currentIndex * cardWidth}px)`;

      // Update dots
      dotsContainer.querySelectorAll('.dot').forEach((dot, i) => {
        dot.classList.toggle('active', i === currentIndex);
      });
    }

    function goToSlide(index) {
      const maxIndex = getTotalPages() - 1;
      currentIndex = Math.max(0, Math.min(index, maxIndex));
      updateCarousel();
    }

    function nextSlide() {
      const maxIndex = getTotalPages() - 1;
      currentIndex = currentIndex >= maxIndex ? 0 : currentIndex + 1;
      updateCarousel();
    }

    function prevSlide() {
      const maxIndex = getTotalPages() - 1;
      currentIndex = currentIndex <= 0 ? maxIndex : currentIndex - 1;
      updateCarousel();
    }

    prevBtn.addEventListener('click', prevSlide);
    nextBtn.addEventListener('click', nextSlide);

    // Auto-play
    let autoPlay = setInterval(nextSlide, 5000);
    track.addEventListener('mouseenter', () => clearInterval(autoPlay));
    track.addEventListener('mouseleave', () => {
      autoPlay = setInterval(nextSlide, 5000);
    });

    // Responsive
    function handleResize() {
      cardsPerView = getCardsPerView();
      currentIndex = 0;
      createDots();
      updateCarousel();
    }

    createDots();
    window.addEventListener('resize', handleResize);

    // Touch/swipe support
    let startX = 0;
    let isDragging = false;

    track.addEventListener('touchstart', (e) => {
      startX = e.touches[0].clientX;
      isDragging = true;
    }, { passive: true });

    track.addEventListener('touchend', (e) => {
      if (!isDragging) return;
      const endX = e.changedTouches[0].clientX;
      const diff = startX - endX;
      if (Math.abs(diff) > 50) {
        diff > 0 ? nextSlide() : prevSlide();
      }
      isDragging = false;
    }, { passive: true });
  }

  // ============================================
  //  RESERVATION FORM
  // ============================================
  const reservaForm = document.getElementById('reservaForm');
  const modalOverlay = document.getElementById('modalOverlay');
  const modalClose = document.getElementById('modalClose');
  const modalBtn = document.getElementById('modalBtn');

  if (reservaForm) {
    // Set minimum date to today
    const fechaInput = document.getElementById('fecha');
    if (fechaInput) {
      const today = new Date().toISOString().split('T')[0];
      fechaInput.min = today;
      fechaInput.value = today;
    }

    reservaForm.addEventListener('submit', (e) => {
      e.preventDefault();

      // Gather form data
      const formData = new FormData(reservaForm);
      const data = Object.fromEntries(formData.entries());

      // Build WhatsApp message
      const message = `¡Hola! Quiero reservar una mesa en Asu Punto Sant Boi:%0A` +
        `📌 Nombre: ${data.nombre}%0A` +
        `📞 Teléfono: ${data.telefono}%0A` +
        `📅 Fecha: ${data.fecha}%0A` +
        `🕐 Hora: ${data.hora}%0A` +
        `👥 Comensales: ${data.comensales}%0A` +
        (data.mensaje ? `📝 Mensaje: ${data.mensaje}` : '');

      // Open WhatsApp with the reservation info
      window.open(`https://wa.me/34631766551?text=${message}`, '_blank');

      // Show confirmation modal
      if (modalOverlay) {
        modalOverlay.classList.add('active');
        document.body.style.overflow = 'hidden';
      }

      // Reset form
      reservaForm.reset();
      if (fechaInput) {
        const today = new Date().toISOString().split('T')[0];
        fechaInput.value = today;
      }
    });
  }

  // Modal close handlers
  function closeModal() {
    if (modalOverlay) {
      modalOverlay.classList.remove('active');
      document.body.style.overflow = '';
    }
  }
  if (modalClose) modalClose.addEventListener('click', closeModal);
  if (modalBtn) modalBtn.addEventListener('click', closeModal);
  if (modalOverlay) {
    modalOverlay.addEventListener('click', (e) => {
      if (e.target === modalOverlay) closeModal();
    });
  }

  // ============================================
  //  SMOOTH SCROLL (fallback)
  // ============================================
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
      const targetId = this.getAttribute('href');
      if (targetId === '#') return;
      const target = document.querySelector(targetId);
      if (target) {
        e.preventDefault();
        const offset = 80;
        const top = target.getBoundingClientRect().top + window.pageYOffset - offset;
        window.scrollTo({ top, behavior: 'smooth' });
      }
    });
  });

  // ============================================
  //  PARALLAX SUBTLE on Hero
  // ============================================
  const hero = document.querySelector('.hero');
  if (hero) {
    window.addEventListener('scroll', () => {
      const scrolled = window.scrollY;
      if (scrolled < window.innerHeight) {
        hero.style.backgroundPositionY = `${scrolled * 0.3}px`;
      }
    }, { passive: true });
  }

  // ============================================
  //  NUMBER COUNTER ANIMATION
  // ============================================
  function animateCounters() {
    const counters = document.querySelectorAll('[data-count]');
    counters.forEach(counter => {
      if (counter.dataset.animated) return;
      const rect = counter.getBoundingClientRect();
      if (rect.top < window.innerHeight && rect.bottom > 0) {
        counter.dataset.animated = 'true';
        const target = parseInt(counter.dataset.count);
        let current = 0;
        const increment = target / 60;
        const timer = setInterval(() => {
          current += increment;
          if (current >= target) {
            counter.textContent = target;
            clearInterval(timer);
          } else {
            counter.textContent = Math.floor(current);
          }
        }, 16);
      }
    });
  }
  window.addEventListener('scroll', animateCounters, { passive: true });

  // ============================================
  //  GALLERY HOVER EFFECT
  // ============================================
  document.querySelectorAll('.galeria-item').forEach(item => {
    item.addEventListener('mouseenter', () => {
      item.style.zIndex = '2';
    });
    item.addEventListener('mouseleave', () => {
      item.style.zIndex = '';
    });
  });

});
