
$(function () {

  var $toggle = $('#menuToggle');
  var $menu = $('#menu');

  function closeMenu() {
    $menu.removeClass('is-open');
    $toggle.removeClass('is-open').attr('aria-expanded', 'false');
  }

  $toggle.on('click', function () {
    var open = $menu.toggleClass('is-open').hasClass('is-open');
    $toggle.toggleClass('is-open', open).attr('aria-expanded', open);
  });


  var headerH = function () { return $('.navbar').outerHeight(); };

  $('a[href^="#"]').on('click', function (e) {
    var id = $(this).attr('href');
    if (id.length < 2) return;
    var $target = $(id);
    if (!$target.length) return;
    e.preventDefault();
    $('html, body').animate({ scrollTop: $target.offset().top - (id === '#home' ? 0 : headerH() - 1) }, 700);
    closeMenu();
  });

  $('#toTop').off('click').on('click', function (e) {
    e.preventDefault();
    $('html, body').animate({ scrollTop: 0 }, 700);
  });

  var sections = $('main section[id]').toArray();
  function updateActiveLink() {
    var pos = $(window).scrollTop() + headerH() + 80;
    var current = 'home';
    sections.forEach(function (s) { if (s.offsetTop <= pos) current = s.id; });

    var map = { team: 'projects', faq: 'projects', reviews: 'projects' };
    current = map[current] || current;
    $('#menu a').removeClass('active').filter('[href="#' + current + '"]').addClass('active');
  }

  var $header = $('.site-header');
  var $toTop = $('#toTop');
  function onScroll() {
    var y = window.pageYOffset;
    $header.toggleClass('is-scrolled', y > 60);
    $toTop.toggleClass('is-visible', y > 300);
    updateActiveLink();
    parallax(y);
  }


  var $parallax = $('.parallax');
  var useFixed = window.matchMedia('(min-width: 861px)');
  function parallax(y) {
    $parallax.each(function () {
      var $el = $(this);
      if ($el.hasClass('contact') && useFixed.matches) return;  
      var speed = parseFloat($el.data('speed')) || 0.2;
      var offset = $el.offset().top - y;
      $el.css('background-position', 'center ' + (offset * speed) + 'px');
    });
  }
  $(window).on('scroll resize', onScroll);
  onScroll();

  var $slides = $('#heroSlider .slide');
  var current = 0;
  var timer;

  function showSlide(i) {
    current = (i + $slides.length) % $slides.length;
    $slides.removeClass('is-active').eq(current).addClass('is-active');
  }
  function startAuto() { stopAuto(); timer = setInterval(function () { showSlide(current + 1); }, 6000); }
  function stopAuto() { clearInterval(timer); }

  $('#nextSlide').on('click', function () { showSlide(current + 1); startAuto(); });
  $('#prevSlide').on('click', function () { showSlide(current - 1); startAuto(); });
  $(document).on('keydown', function (e) {
    if (e.key === 'ArrowRight') { showSlide(current + 1); startAuto(); }
    if (e.key === 'ArrowLeft') { showSlide(current - 1); startAuto(); }
  });
 
  var startX = null;
  $('#heroSlider').on('touchstart', function (e) { startX = e.originalEvent.touches[0].clientX; })
    .on('touchend', function (e) {
      if (startX === null) return;
      var dx = e.originalEvent.changedTouches[0].clientX - startX;
      if (Math.abs(dx) > 50) { showSlide(current + (dx < 0 ? 1 : -1)); startAuto(); }
      startX = null;
    });
  startAuto();

  $('#filters').on('click', 'button', function () {
    var cat = $(this).data('filter');
    $('#filters button').removeClass('is-active');
    $(this).addClass('is-active');
    $('#projectsGrid .project').each(function () {
      var show = cat === 'all' || $(this).data('cat') === cat;
      $(this).toggleClass('is-hidden', !show);
    });
  });


  $().fancybox({
    selector: '[data-fancybox="projects"]:not(.is-hidden)',
    loop: true,
    buttons: ['zoom', 'slideShow', 'fullScreen', 'close']
  });

  
  $('#teamCarousel').owlCarousel({
    loop: true,
    margin: 24,
    nav: false,
    dots: true,
    autoplay: true,
    autoplayTimeout: 4500,
    autoplayHoverPause: true,
    smartSpeed: 600,
    responsive: {
      0:    { items: 1 },
      600:  { items: 2 },
      900:  { items: 3 }
    }
  });


  $('#accordion .accordion__header button').on('click', function () {
    var $header = $(this).parent();
    var $panel = $header.next('.accordion__panel');
    var isOpen = $header.hasClass('is-open');

    $('#accordion .accordion__header').removeClass('is-open').find('button').attr('aria-expanded', 'false');
    $('#accordion .accordion__panel').slideUp(250);

    if (!isOpen) {
      $header.addClass('is-open').find('button').attr('aria-expanded', 'true');
      $panel.slideDown(250);
    }
  });

 
  var video = document.getElementById('siteVideo');
  var $box = $('#videoBox');
  $('#videoPlay').on('click', function () { video.play(); });
  video.addEventListener('play', function () { $box.addClass('is-playing'); });
  video.addEventListener('pause', function () { if (video.currentTime === 0 || video.ended) $box.removeClass('is-playing'); });
  video.addEventListener('ended', function () { $box.removeClass('is-playing'); });


  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('is-visible'); io.unobserve(en.target); }
      });
    }, { threshold: 0.15 });
    $('.reveal').each(function () { io.observe(this); });
  } else {
    $('.reveal').addClass('is-visible');
  }

  var $modal = $('#quoteModal');
  var lastFocus;

  function openModal() {
    lastFocus = document.activeElement;
    closeMenu();
    $modal.prop('hidden', false);
    $('body').css('overflow', 'hidden');
    setTimeout(function () { $('#mname').trigger('focus'); }, 50);
  }
  function closeModal() {
    $modal.prop('hidden', true);
    $('body').css('overflow', '');
    if (lastFocus) lastFocus.focus();
  }
  $('[data-open-modal]').on('click', openModal);
  $('[data-close-modal]').on('click', closeModal);
  $modal.on('click', function (e) { if (e.target === this) closeModal(); });
  $(document).on('keydown', function (e) { if (e.key === 'Escape' && !$modal.prop('hidden')) closeModal(); });


  var rules = {
    name: function (v) {
      if (!v.trim()) return 'Please enter your full name.';
      if (v.trim().length < 3) return 'The name must have at least 3 characters.';
      if (!/^[A-Za-zÁÉÍÓÚÜÑáéíóúüñ\s'.-]+$/.test(v.trim())) return 'The name can only contain letters.';
      return '';
    },
    email: function (v) {
      if (!v.trim()) return 'Please enter your email.';
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim())) return 'Enter a valid email (name@domain.com).';
      return '';
    },
    phone: function (v) {
      var digits = v.replace(/[\s()+-]/g, '');
      if (!digits) return 'Please enter your phone number.';
      if (!/^\d{8,15}$/.test(digits)) return 'Enter a valid phone number (8 to 15 digits).';
      return '';
    },
    select: function (v) {
      return v ? '' : 'Please select an option.';
    }
  };

  function validateField($input) {
    var msg = rules[$input.data('rule')]($input.val());
    $input.toggleClass('is-invalid', !!msg).toggleClass('is-valid', !msg);
    $input.siblings('.error').text(msg);
    return !msg;
  }

  $('.js-form').each(function () {
    var $form = $(this);
    var $fields = $form.find('[data-rule]');

    $fields.on('blur change', function () { validateField($(this)); });
    $fields.on('input', function () { if ($(this).hasClass('is-invalid')) validateField($(this)); });

    $form.on('submit', function (e) {
      e.preventDefault();
      var ok = true;
      $fields.each(function () { if (!validateField($(this))) ok = false; });
      var $ok = $form.find('.form__success');

      if (!ok) {
        $ok.prop('hidden', true);
        $form.find('.is-invalid').first().trigger('focus');
        return;
      }
  
      $ok.prop('hidden', false);
      $form[0].reset();
      $fields.removeClass('is-valid is-invalid');
      setTimeout(function () {
        $ok.prop('hidden', true);
        if ($form.attr('id') === 'modalForm') closeModal();
      }, 2500);
    });
  });

});
