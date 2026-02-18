/**
 * Homepage — ride safety badge + mobile menu + smooth scroll
 */

(function () {
  'use strict';

  // --- Ride Safety Badge ---
  const badgeDot = document.getElementById('ride-badge-dot');
  const badgeLabel = document.getElementById('ride-badge-label');

  function updateRideBadge(data) {
    const wb = calculateWetBulb(data.air_temperature, data.relative_humidity);
    const ride = getRideStatus(wb);

    // Update dot color
    badgeDot.className = 'ride-safety-badge-dot ' + ride.status;

    // Update label
    badgeLabel.textContent = ride.label;
  }

  function handleBadgeError() {
    badgeLabel.textContent = 'Weather N/A';
  }

  // Start auto-refresh for the badge
  WeatherAPI.startAutoRefresh(
    function onData(data) {
      updateRideBadge(data);
    },
    function onError() {
      if (!WeatherAPI.getCached()) {
        handleBadgeError();
      }
    }
  );

  // --- Mobile Menu Toggle ---
  const menuToggle = document.getElementById('mobile-menu-toggle');
  const siteNav = document.getElementById('site-nav');

  if (menuToggle && siteNav) {
    menuToggle.addEventListener('click', function () {
      menuToggle.classList.toggle('active');
      siteNav.classList.toggle('open');
    });

    // Close menu when a link is clicked
    siteNav.querySelectorAll('a').forEach(function (link) {
      link.addEventListener('click', function () {
        menuToggle.classList.remove('active');
        siteNav.classList.remove('open');
      });
    });
  }

  // --- Smooth scroll for anchor links ---
  document.querySelectorAll('a[href^="#"]').forEach(function (anchor) {
    anchor.addEventListener('click', function (e) {
      const target = document.querySelector(this.getAttribute('href'));
      if (target) {
        e.preventDefault();
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });
  });

  // --- Scroll-triggered fade-in animations ---
  var animatedEls = document.querySelectorAll('.fade-in, .fade-in-up');

  if ('IntersectionObserver' in window) {
    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.style.animationPlayState = 'running';
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.1 });

    animatedEls.forEach(function (el) {
      // Pause animation until visible
      el.style.animationPlayState = 'paused';
      observer.observe(el);
    });
  }
})();
