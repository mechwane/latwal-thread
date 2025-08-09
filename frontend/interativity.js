// ========== GLOBAL UTILITIES ========== //
function showMessage(elementId, text, type) {
  const messageEl = document.getElementById(elementId);
  if (!messageEl) return;
  
  messageEl.textContent = text;
  messageEl.className = `form-message ${type}`;
  setTimeout(() => messageEl.className = 'form-message', 5000);
}

function toggleLoading(button, isLoading) {
  if (!button) return;
  button.disabled = isLoading;
  button.innerHTML = isLoading 
    ? '<i class="fas fa-spinner fa-spin"></i> Processing...' 
    : button.dataset.originalText || 'Submit';
}

// ========== PRELOADER HANDLING ========== //
function handlePreloader() {
  const preloader = document.querySelector('.preloader');
  if (!preloader) return;

  // Fallback in case page doesn't fully load
  const fallbackTimeout = setTimeout(() => {
    preloader.style.display = 'none';
  }, 5000);

  window.addEventListener('load', () => {
    clearTimeout(fallbackTimeout);
    preloader.style.opacity = '0';
    preloader.style.visibility = 'hidden';
    setTimeout(() => {
      preloader.style.display = 'none';
    }, 500);
  });
}

// ========== FORM HANDLERS ========== //
function setupContactForm() {
  const form = document.getElementById('contactForm');
  if (!form) return;

  form.addEventListener('submit', async function(e) {
    e.preventDefault();
    
    const messageEl = document.getElementById('contactMessage');
    const submitBtn = form.querySelector('button[type="submit"]');
    toggleLoading(submitBtn, true);

    try {
      const formData = {
        name: form.name.value,
        email: form.email.value,
        phone: form.phone.value,
        service: form.service.value,
        message: form.message.value
      };
      
      const response = await fetch('/api/v1/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || 'Failed to send message');
      }

      const data = await response.json();
      showMessage('contactMessage', data.message || 'Message sent successfully!', 'success');
      form.reset();
    } catch (error) {
      showMessage('contactMessage', error.message, 'error');
    } finally {
      toggleLoading(submitBtn, false);
    }
  });
}



function setupBookingForm() {
  const form = document.getElementById('bookingForm');
  if (!form) return;

  // Store original button text
  const submitBtn = form.querySelector('button[type="submit"]');
  if (submitBtn) submitBtn.dataset.originalText = submitBtn.textContent;

  form.addEventListener('submit', async function(e) {
    e.preventDefault();
    toggleLoading(submitBtn, true);

    try {
      const formData = {
        name: form.querySelector('#booking-name').value,
        email: form.querySelector('#booking-email').value,
        phone: form.querySelector('#booking-phone').value,
        service: form.querySelector('#booking-service').value,
        date: form.querySelector('#booking-date').value,
        message: form.querySelector('#booking-message').value
      };

      const response = await fetch('http://localhost:5000/api/v1/bookings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });

      const responseData = await response.text();
      
      if (!response.ok) {
        // Try to parse as JSON, fallback to text if fails
        try {
          const error = JSON.parse(responseData);
          throw new Error(error.message || 'Booking failed');
        } catch {
          throw new Error(responseData || 'Booking failed');
        }
      }

      const data = JSON.parse(responseData);
      showMessage('bookingMessage', data.message || 'Booking submitted!', 'success');
      form.reset();
      
      // Close modal after success
      setTimeout(() => {
        document.getElementById('bookingModal').style.display = 'none';
        document.body.style.overflow = 'auto';
      }, 2000);
    } catch (error) {
      showMessage('bookingMessage', error.message, 'error');
    } finally {
      toggleLoading(submitBtn, false);
    }
  });
}

function setupNewsletterForm() {
  const form = document.getElementById('newsletterForm');
  if (!form) return;

  form.addEventListener('submit', async function(e) {
    e.preventDefault();
    const submitBtn = form.querySelector('button[type="submit"]');
    toggleLoading(submitBtn, true);

    try {
      const response = await fetch('/api/v1/newsletter', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: form.querySelector('input[type="email"]').value })
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || 'Subscription failed');
      }

      const data = await response.json();
      showMessage('newsletterMessage', data.message || 'Subscription successful!', 'success');
      form.reset();
    } catch (error) {
      showMessage('newsletterMessage', error.message, 'error');
    } finally {
      toggleLoading(submitBtn, false);
    }
  });
}

// ========== MODAL HANDLING ========== //
function setupModal() {
  const bookingModal = document.getElementById('bookingModal');
  if (!bookingModal) return;

  const bookingBtns = document.querySelectorAll('.nav-cta, .btn-primary[href="#contact"]');
  const closeModal = document.querySelector('.close-modal');

  bookingBtns.forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      bookingModal.style.display = 'block';
      document.body.style.overflow = 'hidden';
    });
  });

  closeModal?.addEventListener('click', () => {
    bookingModal.style.display = 'none';
    document.body.style.overflow = 'auto';
  });

  window.addEventListener('click', (e) => {
    if (e.target === bookingModal) {
      bookingModal.style.display = 'none';
      document.body.style.overflow = 'auto';
    }
  });
}

// ========== NAVIGATION ========== //
function setupNavigation() {
  const navToggle = document.querySelector('.nav-toggle');
  const navLinks = document.querySelector('.nav-links');
  
  if (navToggle && navLinks) {
    navToggle.addEventListener('click', function() {
      this.classList.toggle('active');
      navLinks.classList.toggle('active');
    });
    
    document.querySelectorAll('.nav-link').forEach(link => {
      link.addEventListener('click', function() {
        navToggle.classList.remove('active');
        navLinks.classList.remove('active');
      });
    });
  }

  // Sticky header
  const header = document.querySelector('.header');
  if (header) {
    window.addEventListener('scroll', function() {
      header.classList.toggle('scrolled', window.scrollY > 50);
    });
  }

  // Smooth scrolling
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function(e) {
      const targetId = this.getAttribute('href');
      if (targetId === '#') return;
      
      const targetElement = document.querySelector(targetId);
      if (targetElement) {
        e.preventDefault();
        window.scrollTo({
          top: targetElement.offsetTop - 80,
          behavior: 'smooth'
        });
      }
    });
  });
}

// ========== PORTFOLIO ========== //
function setupPortfolio() {
  const filterButtons = document.querySelectorAll('.filter-btn');
  const portfolioItems = document.querySelectorAll('.portfolio-item');
  
  if (filterButtons.length && portfolioItems.length) {
    filterButtons.forEach(button => {
      button.addEventListener('click', function() {
        filterButtons.forEach(btn => btn.classList.remove('active'));
        this.classList.add('active');
        
        const filterValue = this.getAttribute('data-filter');
        portfolioItems.forEach(item => {
          item.style.display = (filterValue === 'all' || item.getAttribute('data-category') === filterValue) 
            ? 'block' 
            : 'none';
        });
      });
    });
  }

  // Fancybox initialization
  if (typeof $.fancybox !== 'undefined') {
    $('[data-fancybox="gallery"]').fancybox({
      buttons: ["zoom", "share", "slideShow", "fullScreen", "download", "thumbs", "close"],
      animationEffect: "zoom-in-out",
      transitionEffect: "circular",
    });
  }
}

// ========== TESTIMONIALS SLIDER ========== //
function setupTestimonials() {
  if (typeof $ !== 'undefined' && $('.testimonials-slider').length) {
    $('.testimonials-slider').slick({
      dots: true,
      arrows: false,
      infinite: true,
      speed: 500,
      slidesToShow: 1,
      slidesToScroll: 1,
      autoplay: true,
      autoplaySpeed: 5000,
      responsive: [{
        breakpoint: 768,
        settings: { dots: true }
      }]
    });
  }
}

// ========== SCROLL TO TOP ========== //
function setupScrollToTop() {
  const scrollToTopBtn = document.getElementById('scrollToTop');
  if (scrollToTopBtn) {
    window.addEventListener('scroll', function() {
      scrollToTopBtn.classList.toggle('active', window.pageYOffset > 300);
    });

    scrollToTopBtn.addEventListener('click', function() {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }
}

// ========== ANIMATIONS ========== //
function setupAnimations() {
  function animateOnScroll() {
    document.querySelectorAll('.fade-in').forEach(element => {
      if (element.getBoundingClientRect().top < window.innerHeight / 1.2) {
        element.classList.add('animate__animated', 'animate__fadeInUp');
      }
    });
  }

  window.addEventListener('scroll', animateOnScroll);
  animateOnScroll(); // Initial check
}

// ========== INITIALIZATION ========== //
document.addEventListener('DOMContentLoaded', function() {
  handlePreloader();
  setupNavigation();
  setupContactForm();
  setupBookingForm();
  setupNewsletterForm();
  setupModal();
  setupPortfolio();
  setupTestimonials();
  setupScrollToTop();
  setupAnimations();
});

// Initialize jQuery-dependent features after jQuery loads
if (typeof $ !== 'undefined') {
  $(document).ready(function() {
    setupTestimonials();
    setupPortfolio();
  });
}

// Add this to interactivity.js
document.getElementById('bookingForm')?.addEventListener('submit', async function(e) {
  e.preventDefault();
  console.log("Form submission started"); // Debug 1
  
  const form = this;
  const submitBtn = form.querySelector('button[type="submit"]');
  const originalText = submitBtn.innerHTML;
  
  // Show loading
  submitBtn.disabled = true;
  submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Processing...';
  console.log("Loading state activated"); // Debug 2

  try {
    // 1. Prepare data
    const formData = {
      name: document.getElementById('booking-name').value,
      email: document.getElementById('booking-email').value,
      phone: document.getElementById('booking-phone').value,
      service: document.getElementById('booking-service').value,
      date: document.getElementById('booking-date').value,
      message: document.getElementById('booking-message').value || ''
    };
    console.log("Form data prepared:", formData); // Debug 3

    // 2. Make API call
    const apiUrl = 'http://localhost:5000/api/v1/bookings';
    console.log("Attempting to call:", apiUrl); // Debug 4
    
    const response = await fetch(apiUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(formData)
    });
    console.log("Response status:", response.status); // Debug 5

    // 3. Handle response
    const responseText = await response.text();
    console.log("Raw response:", responseText); // Debug 6
    
    let data;
    try {
      data = JSON.parse(responseText);
    } catch {
      throw new Error(`Server returned non-JSON: ${responseText.substring(0, 100)}...`);
    }

    if (!response.ok) {
      throw new Error(data.message || `HTTP error! status: ${response.status}`);
    }

    console.log("Success! Data:", data); // Debug 7
    showMessage('Booking submitted successfully!', 'success');
    
    // Reset after 2 seconds
    setTimeout(() => {
      form.reset();
      document.getElementById('bookingModal').style.display = 'none';
    }, 2000);

  } catch (error) {
    console.error("Booking failed:", error); // Debug 8
    showMessage(error.message, 'error');
  } finally {
    submitBtn.disabled = false;
    submitBtn.innerHTML = originalText;
  }
});

function showMessage(message, type) {
  const el = document.getElementById('bookingMessage');
  el.textContent = message;
  el.className = `form-message ${type}`;
  setTimeout(() => el.className = 'form-message', 5000);
}