/*=-=-==-= navbar-scroll  =-=-=-=====-*/

$(document).ready(function(){
  var matchedCopy = document.querySelector('.match-reference-copy .project-copy');
  if (matchedCopy) {
    // Measure the original Daf Nimkovsky copy: its flex spacing depends on wrapping.
    var referenceLines = [
      'Daf Nimkovsky is a womenswear',
      'brand that nurtures a romantic',
      'approach to the self. Clothes are',
      'carefully considered—an anatomy',
      'of the soul expressed through cloth—',
      'with distinctions to accentuate the',
      'wearer. Concepts of nostalgia',
      'and a subtle sensuality',
      'are threaded throughout.'
    ];
    var referenceSection = document.createElement('div');
    var referenceCopy = document.createElement('p');
    referenceSection.setAttribute('aria-hidden', 'true');
    referenceSection.style.cssText = 'position:fixed;left:0;top:0;visibility:hidden;pointer-events:none;height:calc(100vh - 12mm);container-type:size;';
    referenceCopy.style.cssText = 'display:flex;flex-direction:column;justify-content:space-between;width:100%;height:100%;margin:0;font-size:calc(clamp(11px, min(5.3cqw, 8.5cqh), 75px) + 8px);font-weight:400;line-height:1.1;';
    referenceCopy.style.fontFamily = window.getComputedStyle(matchedCopy).fontFamily;
    referenceLines.forEach(function(line) {
      var span = document.createElement('span');
      span.textContent = line;
      referenceCopy.appendChild(span);
      referenceCopy.appendChild(document.createTextNode(' '));
    });
    referenceSection.appendChild(referenceCopy);
    document.body.appendChild(referenceSection);

    function updateCopySpacing() {
      referenceSection.style.width = matchedCopy.parentElement.getBoundingClientRect().width + 'px';
      var mobile = window.innerWidth < 768;
      referenceSection.style.height = mobile ? 'auto' : 'calc(100vh - 12mm)';
      referenceSection.style.containerType = mobile ? 'inline-size' : 'size';
      referenceCopy.style.display = mobile ? 'block' : 'flex';
      referenceCopy.style.height = mobile ? 'auto' : '100%';
      referenceCopy.style.fontSize = mobile ? 'clamp(22px, 6vw, 32px)' : 'calc(clamp(11px, min(5.3cqw, 8.5cqh), 75px) + 8px)';
      referenceCopy.style.lineHeight = mobile ? '1.2' : '1.1';

      if (!mobile) {
        var first = referenceCopy.children[0].getBoundingClientRect();
        var second = referenceCopy.children[1].getBoundingClientRect();
        matchedCopy.style.setProperty('--reference-copy-gap', Math.max(0, second.top - first.bottom) + 'px');
      }

      var left = referenceSection.getBoundingClientRect().left;
      var width = 0;
      Array.prototype.forEach.call(referenceCopy.children, function(span) {
        var range = document.createRange();
        range.selectNodeContents(span);
        Array.prototype.forEach.call(range.getClientRects(), function(rect) {
          width = Math.max(width, rect.right - left);
        });
      });
      matchedCopy.style.setProperty('--reference-copy-width', width + 'px');
    }

    window.addEventListener('resize', updateCopySpacing);
    if (document.fonts) document.fonts.ready.then(updateCopySpacing);
    updateCopySpacing();
  }

  var lastScrollTop = window.pageYOffset || document.documentElement.scrollTop || 0;
  var scrollTolerance = 4;
  var minScrollForAutoHide = 20;

  function updateNavbarVisibility() {
    var $topBlock = $('.homepage-top-block');
    var scrollTop = $(window).scrollTop();
    var shouldShowNavbar = true;

    if (!$topBlock.length) {
      shouldShowNavbar = true;
    } else {
      var topBlockHeight = $topBlock.outerHeight() || 0;
      shouldShowNavbar = scrollTop > topBlockHeight;
    }

    if (shouldShowNavbar) {
      $('.navbar-solid-state').removeClass('hidden').css({"background-color":"transparent","color":"#ffffff"});
      $('.a-transparent').css({"background-color":"transparent","color": "transparent"});
    } else {
      $('.navbar-solid-state').addClass('hidden').removeClass('nav-scroll-hidden').css({"background-color":"transparent"});
      $('.a-transparent').css({"background-color":"transparent","color": "transparent"});
      lastScrollTop = scrollTop;
      return;
    }

    if (scrollTop <= minScrollForAutoHide) {
      $('.navbar-solid-state').removeClass('nav-scroll-hidden');
      lastScrollTop = scrollTop;
      return;
    }

    if (scrollTop > lastScrollTop + scrollTolerance) {
      $('.navbar-solid-state').addClass('nav-scroll-hidden');
    } else if (scrollTop < lastScrollTop - scrollTolerance) {
      $('.navbar-solid-state').removeClass('nav-scroll-hidden');
    }

    lastScrollTop = Math.max(scrollTop, 0);
  }

  $(window).on('scroll resize', updateNavbarVisibility);
  updateNavbarVisibility();

  // Animate the banner text block as the section scrolls.
  var $bannerSections = $('.banner-section');

  if ($bannerSections.length) {
    $('body').addClass('js-letter-animate');
    var lineReturnStaggerMs = 300;
    var letterReturnStaggerMs = 70;

    function splitLetters($el) {
      var text = $el.text().trim();
      if (!text) return;
      var fragment = document.createDocumentFragment();
      text.split(/(\s+)/).forEach(function(part) {
        var word = /\s/.test(part) ? fragment : document.createElement('span');
        if (word !== fragment) word.className = 'letter-word';
        part.split('').forEach(function(letter) {
          var span = document.createElement('span');
          span.className = 'letter-character';
          span.textContent = letter;
          word.appendChild(span);
        });
        if (word !== fragment) fragment.appendChild(word);
      });
      $el.empty().append(fragment);
    }

    $bannerSections.each(function() {
      $(this).find('.letter-animate').each(function() {
        splitLetters($(this));
      });
    });

    function clamp(value, min, max) {
      return Math.max(min, Math.min(max, value));
    }

    function showNavbar() {
      $('.navbar-solid-state').removeClass('hidden').css({"background-color":"transparent","color":"#ffffff"});
      $('.a-transparent').css({"background-color":"transparent","color": "transparent"});
    }

    function updateBannerFooterPosition() {
      $bannerSections.each(function() {
        var $section = $(this);
        var $footer = $section.find('.banner-footer');
        var $fontSource = $section.find('.banner-inline p').first();
        var fontSize = parseFloat($fontSource.css('font-size')) || 18;
        var bannerRect = $section[0].getBoundingClientRect();
        var viewportHeight = window.innerHeight || document.documentElement.clientHeight;
        var bannerHeight = bannerRect.height;
        var footerHeight = $footer.outerHeight();
        var available = Math.max(bannerHeight - footerHeight - 40, 0);
        var progress = clamp((viewportHeight - Math.max(bannerRect.top, 0)) / viewportHeight, 0, 1);
        var startY = -available + 20 + fontSize;
        var endY = 0;
        var translateY = progress <= 0 ? startY : startY + (endY - startY) * progress;

        $footer.css('transform', 'translateY(' + translateY + 'px)');
      });
    }

    function setSectionTextVisible($section, visible) {
      $section.find('.letter-animate').each(function() {
        $(this).find('.letter-character').each(function() {
          if (visible) {
            $(this).addClass('visible');
          } else {
            $(this).removeClass('visible');
          }
        });
      });
    }

    function animateSectionTextIn($section) {
      $section.find('.letter-animate').each(function(lineIndex) {
        $(this).find('.letter-character').each(function(index) {
          var $span = $(this);
          setTimeout(function() {
            $span.addClass('visible');
          }, (lineIndex * lineReturnStaggerMs) + (index * letterReturnStaggerMs));
        });
      });
    }

    function triggerSectionTextCycle($section) {
      if ($section.data('cycleTriggered')) {
        return;
      }
      $section.data('cycleTriggered', true);
      showNavbar();
      setSectionTextVisible($section, false);
      setTimeout(function() {
        animateSectionTextIn($section);
      }, 200);
    }

    function updateBannerLetterReveal() {
      var viewportHeight = window.innerHeight || document.documentElement.clientHeight;

      $bannerSections.each(function() {
        var $section = $(this);
        var sectionRect = this.getBoundingClientRect();
        var visibleTop = Math.max(sectionRect.top, 0);
        var visibleBottom = Math.min(sectionRect.bottom, viewportHeight);
        var visibleHeight = Math.max(0, visibleBottom - visibleTop);
        var revealThreshold = sectionRect.height / 3;

        if (visibleHeight >= revealThreshold) {
          triggerSectionTextCycle($section);
        }
      });
    }

    var bannerUpdateScheduled = false;
    function scheduleBannerUpdate() {
      if (bannerUpdateScheduled) return;
      bannerUpdateScheduled = true;
      window.requestAnimationFrame(function() {
        bannerUpdateScheduled = false;
        updateBannerFooterPosition();
        updateBannerLetterReveal();
      });
    }

    $(window).on('scroll resize', scheduleBannerUpdate);

    updateBannerFooterPosition();
    $bannerSections.each(function() {
      $(this).data('cycleTriggered', false);
      setSectionTextVisible($(this), false);
    });
    updateBannerLetterReveal();

    // Fallback: if no letters became visible, reveal all banner text after initial paint.
    window.setTimeout(function() {
      if (!$bannerSections.find('.letter-animate .letter-character.visible').length) {
        $bannerSections.each(function() {
          animateSectionTextIn($(this));
        });
      }
    }, 900);
  }
});

/*=-=-=-===-==-=  Navbar pop-up =-=-=-=-=-=-=-=*/

$(document).ready(function(){

   var $window = $(window),
        $body = $('body'),
        $header = $('#header'),
        $banner = $('#banner');

    /* // Disable animations/transitions until the page has loaded.
      $body.addClass('is-loading');

      $window.on('load', function() {
        window.setTimeout(function() {
          $body.removeClass('is-loading');
        }, 100);
      });*/


    // Menu handling removed — site now uses header links. If a legacy #menu exists,
    // guard any menu behavior to avoid errors.
      var $menu = $('#menu');
      if ($menu.length) {
        $menu._locked = false;

        $menu._lock = function() {
          if ($menu._locked) return false;
          $menu._locked = true;
          window.setTimeout(function() { $menu._locked = false; }, 350);
          return true;
        };

        $menu._show = function() { if ($menu._lock()) $body.addClass('is-menu-visible'); };
        $menu._hide = function() { if ($menu._lock()) $body.removeClass('is-menu-visible'); };
        $menu._toggle = function() { if ($menu._lock()) $body.toggleClass('is-menu-visible'); };

        $menu
          .appendTo($body)
          .on('click', function(event) { event.stopPropagation(); $menu._hide(); })
          .find('.inner')
            .on('click', '.close', function(event) { event.preventDefault(); event.stopPropagation(); event.stopImmediatePropagation(); $menu._hide(); })
            .on('click', function(event) { event.stopPropagation(); })
            .on('click', 'a', function(event) { var href = $(this).attr('href'); event.preventDefault(); event.stopPropagation(); $menu._hide(); window.setTimeout(function() { window.location.href = href; }, 350); });

        $body
          .on('click', 'a[href="#menu"]', function(event) { event.stopPropagation(); event.preventDefault(); $menu._toggle(); })
          .on('keydown', function(event) { if (event.keyCode == 27) $menu._hide(); });
      }
});


/*preloader*/

jQuery(document).ready(function($) {  
  $('.body-content').css('display', 'block');

  $(window).load(function(){
    var $body = $('body');
    if ($('#preloader').length) {
      $('#preloader').fadeOut('slow', function(){
        $(this).remove();
      });
      $('.body-content').fadeIn(2500);
    } else {
      $('.body-content').css('display', 'block');
    }
  });
});

// Smooth scrolling for in-page links
$(function(){
  // Smooth scroll for same-page hashes
  $('a[href^="#"]').on('click', function(e){
    var target = this.hash;
    if (target && $(target).length) {
      e.preventDefault();
      $('html, body').animate({ scrollTop: $(target).offset().top }, 600);
    }
  });
});