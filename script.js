/* ============================================================================
   BIZCOM LEGAL — interaction layer (vanilla, no deps)
   Mirrors what a React build would do in useEffect hooks.
   ========================================================================== */
(function () {
  'use strict';
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* --- year stamp ------------------------------------------------------- */
  document.querySelectorAll('[data-year]').forEach(function (el) {
    el.textContent = new Date().getFullYear();
  });

  /* --- sticky nav shadow ------------------------------------------------ */
  var nav = document.querySelector('.nav');
  if (nav) {
    var onScroll = function () { nav.classList.toggle('is-stuck', window.scrollY > 8); };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
  }

  /* --- mobile drawer ---------------------------------------------------- */
  var burger = document.querySelector('.nav__burger');
  if (burger && nav) {
    burger.addEventListener('click', function () {
      var open = nav.classList.toggle('is-open');
      burger.setAttribute('aria-expanded', open ? 'true' : 'false');
      document.body.style.overflow = open ? 'hidden' : '';
    });
    nav.querySelectorAll('.nav__drawer a').forEach(function (a) {
      a.addEventListener('click', function () {
        nav.classList.remove('is-open');
        burger.setAttribute('aria-expanded', 'false');
        document.body.style.overflow = '';
      });
    });
  }

  /* --- scroll reveal ---------------------------------------------------- */
  var revealEls = document.querySelectorAll('.reveal');
  if (reduce || !('IntersectionObserver' in window)) {
    revealEls.forEach(function (el) { el.classList.add('is-in'); });
  } else {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.12 });
    revealEls.forEach(function (el) { io.observe(el); });
  }

  /* --- scrollspy (services sub-nav + legal TOC) ------------------------- */
  function scrollspy(navSel, sectionSel) {
    var links = document.querySelectorAll(navSel + ' a');
    var sections = document.querySelectorAll(sectionSel);
    if (!links.length || !sections.length || !('IntersectionObserver' in window)) return;
    var map = {};
    links.forEach(function (l) {
      var id = (l.getAttribute('href') || '').split('#')[1];
      if (id) map[id] = l;
    });
    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) {
          links.forEach(function (l) { l.classList.remove('is-active'); });
          if (map[e.target.id]) map[e.target.id].classList.add('is-active');
        }
      });
    }, { rootMargin: '-30% 0px -60% 0px' });
    sections.forEach(function (s) { spy.observe(s); });
  }
  scrollspy('.svc-subnav', '.cluster');
  scrollspy('.legal__toc', '.legal__body section');

  /* --- enquiry form validation ------------------------------------------ */
  document.querySelectorAll('form[data-enquiry]').forEach(function (form) {
    var emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    function setErr(field, msg) {
      var wrap = field.closest('.field');
      if (!wrap) return false;
      wrap.classList.add('is-error');
      var e = wrap.querySelector('.field__err');
      if (e && msg) e.textContent = msg;
      return false;
    }
    function clearErr(field) {
      var wrap = field.closest('.field');
      if (wrap) wrap.classList.remove('is-error');
    }

    form.querySelectorAll('input,select,textarea').forEach(function (f) {
      var wrap = f.closest('.field');
      var updateClasses = function() {
        if (wrap) wrap.classList.toggle('has-value', !!f.value.trim());
      };
      // Check on initialization
      updateClasses();

      f.addEventListener('input', function () {
        clearErr(f);
        updateClasses();
      });
      f.addEventListener('change', function () {
        clearErr(f);
        updateClasses();
      });
      f.addEventListener('focus', function () {
        if (wrap) wrap.classList.add('is-focused');
      });
      f.addEventListener('blur', function () {
        if (wrap) wrap.classList.remove('is-focused');
        updateClasses();
      });
    });

    form.addEventListener('submit', function (ev) {
      ev.preventDefault();
      var ok = true, firstBad = null;

      form.querySelectorAll('[required]').forEach(function (f) {
        var val = (f.value || '').trim();
        var bad = !val;
        if (!bad && f.type === 'email' && !emailRe.test(val)) bad = true;
        if (!bad && f.name === 'phone' && val.replace(/[^\d]/g, '').length < 8) bad = true;
        if (bad) {
          ok = false;
          setErr(f, f.type === 'email' ? 'Enter a valid email address.'
                  : f.name === 'phone' ? 'Enter a contactable phone number.'
                  : 'This field is required.');
          if (!firstBad) firstBad = f;
        }
      });

      if (!ok) { if (firstBad) firstBad.focus(); return; }

      var success = form.querySelector('.form-success');
      if (success) {
        success.classList.add('is-on');
        success.setAttribute('tabindex', '-1');
        success.focus({ preventScroll: false });
      }
      form.reset();
      form.querySelectorAll('.field').forEach(function(el) {
        el.classList.remove('has-value', 'is-focused', 'is-error');
      });
    });
  });

  /* --- cinematic load sequence ------------------------------------------- */
  window.addEventListener('load', function() {
    requestAnimationFrame(function() {
      document.body.classList.add('is-ready');
    });
  });

  /* --- hero mouse parallax & nameplate tilt (desktop) -------------------- */
  if (!reduce && window.innerWidth > 1080) {
    var heroSection = document.querySelector('.vhero');
    if (heroSection) {
      var heroMedia = heroSection.querySelector('.vhero__media');
      var nameplate = heroSection.querySelector('.vhero__cap');
      
      heroSection.addEventListener('mousemove', function(e) {
        var rect = heroSection.getBoundingClientRect();
        var x = ((e.clientX - rect.left) / rect.width - 0.5) * 2;  // -1 to 1
        var y = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
        
        if (heroMedia) {
          heroMedia.style.setProperty('--mouse-x', x.toFixed(3));
          heroMedia.style.setProperty('--mouse-y', y.toFixed(3));
        }
        
        if (nameplate) {
          var nRect = nameplate.getBoundingClientRect();
          var nx = e.clientX - (nRect.left + nRect.width / 2);
          var ny = e.clientY - (nRect.top + nRect.height / 2);
          var rotateX = -(ny / rect.height) * 24;
          var rotateY = (nx / rect.width) * 24;
          nameplate.style.transform = 'rotateX(' + rotateX.toFixed(2) + 'deg) rotateY(' + rotateY.toFixed(2) + 'deg) translateZ(10px)';
        }
      });
      
      heroSection.addEventListener('mouseleave', function() {
        if (heroMedia) {
          heroMedia.style.setProperty('--mouse-x', '0');
          heroMedia.style.setProperty('--mouse-y', '0');
        }
        if (nameplate) {
          nameplate.style.transform = '';
        }
      });
    }
  }

  /* --- CTA background orb tracking (desktop) ----------------------------- */
  if (!reduce && window.innerWidth > 760) {
    var ctaBand = document.querySelector('.ctaband--photo');
    if (ctaBand) {
      ctaBand.addEventListener('mousemove', function(e) {
        var rect = ctaBand.getBoundingClientRect();
        var x = e.clientX - rect.left;
        var y = e.clientY - rect.top;
        ctaBand.style.setProperty('--mouse-x', x.toFixed(1) + 'px');
        ctaBand.style.setProperty('--mouse-y', y.toFixed(1) + 'px');
      });
    }
  }

  /* --- scroll parallax --------------------------------------------------- */
  if (!reduce) {
    var heroMediaEl = document.querySelector('.vhero__media');
    var ctaImg = document.querySelector('.ctaband--photo .ctaband__img');
    if (heroMediaEl || ctaImg) {
      var onParallax = function() {
        var sy = window.scrollY;
        if (heroMediaEl) heroMediaEl.style.setProperty('--hero-scroll', sy);
        if (ctaImg) {
          var ctaRect = ctaImg.closest('.ctaband--photo').getBoundingClientRect();
          var ctaOffset = ctaRect.top + sy - window.innerHeight;
          ctaImg.style.setProperty('--cta-scroll', Math.max(0, sy - ctaOffset));
        }
      };
      window.addEventListener('scroll', onParallax, { passive: true });
      onParallax();
    }
  }

  /* --- animated stat counters -------------------------------------------- */
  var statNums = document.querySelectorAll('.stat__num');
  if (statNums.length && 'IntersectionObserver' in window) {
    var countUp = function(el) {
      var text = el.textContent.trim();
      // Extract the numeric part — handle '15+', '5', 'VIC +4' patterns
      var match = text.match(/(\d+)/);
      if (!match) return;
      var target = parseInt(match[1], 10);
      var prefix = text.substring(0, text.indexOf(match[0]));
      var suffix = text.substring(text.indexOf(match[0]) + match[0].length);

      if (reduce) { el.classList.add('is-counted'); return; }

      var start = 0;
      var duration = 1800;
      var startTime = null;

      // Preserve inner HTML structure (em tags etc)
      var emMatch = el.innerHTML.match(/<em[^>]*>(.*?)<\/em>/g);

      function animate(ts) {
        if (!startTime) startTime = ts;
        var progress = Math.min((ts - startTime) / duration, 1);
        // Ease out cubic
        var eased = 1 - Math.pow(1 - progress, 3);
        var current = Math.round(start + (target - start) * eased);

        // Reconstruct with original HTML structure
        var numStr = current.toString();
        if (emMatch) {
          // Re-inject em tags in suffix position
          el.innerHTML = prefix + numStr + suffix;
        } else {
          el.textContent = prefix + numStr + suffix;
        }

        if (progress < 1) {
          requestAnimationFrame(animate);
        } else {
          // Restore original full HTML to get em tags back
          el.innerHTML = prefix + target + suffix;
          el.classList.add('is-counted');
        }
      }
      requestAnimationFrame(animate);
    };

    var statIO = new IntersectionObserver(function(entries) {
      entries.forEach(function(e) {
        if (e.isIntersecting) {
          countUp(e.target);
          statIO.unobserve(e.target);
        }
      });
    }, { threshold: 0.4 });
    statNums.forEach(function(el) { statIO.observe(el); });
  }

  /* --- timeline progress ------------------------------------------------- */
  var stepsEl = document.querySelector('.steps');
  if (stepsEl) {
    var stepItems = Array.prototype.slice.call(stepsEl.querySelectorAll('.step'));
    if (stepItems.length && 'IntersectionObserver' in window) {
      var updateTimeline = function() {
        var stepsRect = stepsEl.getBoundingClientRect();
        var viewCenter = window.innerHeight * 0.65;
        var progress = 0;

        stepItems.forEach(function(step, idx) {
          var stepRect = step.getBoundingClientRect();
          var stepCenter = stepRect.top + stepRect.height / 2;
          if (stepCenter < viewCenter) {
            step.classList.add('is-active');
            progress = ((idx + 1) / stepItems.length) * 100;
          } else {
            step.classList.remove('is-active');
          }
        });

        stepsEl.style.setProperty('--timeline-progress', progress);
      };

      window.addEventListener('scroll', updateTimeline, { passive: true });
      updateTimeline();
    }
  }

  /* --- magnetic card hover (desktop) ------------------------------------- */
  if (!reduce && window.innerWidth > 1080) {
    document.querySelectorAll('.pcard').forEach(function(card) {
      card.addEventListener('mousemove', function(e) {
        var rect = card.getBoundingClientRect();
        var x = ((e.clientX - rect.left) / rect.width - 0.5) * 6;
        var y = ((e.clientY - rect.top) / rect.height - 0.5) * 6;
        card.style.transform = 'translateY(-8px) scale(1.02) translate(' + x + 'px, ' + y + 'px)';
      });
      card.addEventListener('mouseleave', function() {
        card.style.transform = '';
      });
    });
  }

  /* --- form error shake enhancement -------------------------------------- */
  document.querySelectorAll('.field').forEach(function(field) {
    var observer = new MutationObserver(function(mutations) {
      mutations.forEach(function(m) {
        if (m.target.classList.contains('is-error')) {
          // Re-trigger shake by removing and re-adding
          m.target.style.animation = 'none';
          m.target.offsetHeight; // reflow
          m.target.style.animation = '';
        }
      });
    });
    observer.observe(field, { attributes: true, attributeFilter: ['class'] });
  });

  /* --- button ripple coordinates ----------------------------------------- */
  document.querySelectorAll('.btn').forEach(function(btn) {
    btn.addEventListener('mousedown', function(e) {
      var rect = btn.getBoundingClientRect();
      var x = ((e.clientX - rect.left) / rect.width * 100).toFixed(0) + '%';
      var y = ((e.clientY - rect.top) / rect.height * 100).toFixed(0) + '%';
      btn.style.setProperty('--ripple-x', x);
      btn.style.setProperty('--ripple-y', y);
    });
  });

  /* --- testimonial carousel ---------------------------------------------- */
  var root = document.querySelector('[data-carousel]');
  if (root) {
    var track  = root.querySelector('.tcar__track');
    var slides = Array.prototype.slice.call(root.querySelectorAll('.tcar__slide'));
    var dotsEl = root.querySelector('.tcar__dots');
    var n = slides.length, i = 0, timer = null;

    slides.forEach(function (s, idx) {
      var d = document.createElement('button');
      d.type = 'button';
      d.className = 'tcar__dot' + (idx === 0 ? ' is-on' : '');
      d.setAttribute('role', 'tab');
      d.setAttribute('aria-label', 'Testimonial ' + (idx + 1) + ' of ' + n);
      d.addEventListener('click', function () { go(idx, true); });
      dotsEl.appendChild(d);
    });
    var dots = Array.prototype.slice.call(dotsEl.children);

    var render = function () {
      track.style.transform = 'translateX(-' + (i * 100) + '%)';
      dots.forEach(function (d, idx) {
        d.classList.toggle('is-on', idx === i);
        d.setAttribute('aria-selected', idx === i ? 'true' : 'false');
      });
      slides.forEach(function (s, idx) {
        s.setAttribute('aria-hidden', idx === i ? 'false' : 'true');
      });
    };
    var go = function (to, user) { i = (to + n) % n; render(); if (user) start(); };
    var start = function () { if (reduce) return; clearInterval(timer); timer = setInterval(function () { go(i + 1); }, 6500); };
    var stop = function () { clearInterval(timer); };

    root.querySelector('[data-next]').addEventListener('click', function () { go(i + 1, true); });
    root.querySelector('[data-prev]').addEventListener('click', function () { go(i - 1, true); });
    root.addEventListener('mouseenter', stop);
    root.addEventListener('mouseleave', start);
    root.addEventListener('focusin', stop);
    root.addEventListener('focusout', start);

    render();
    start();
  }

})();
