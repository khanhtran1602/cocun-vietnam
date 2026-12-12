(function($) {

	"use strict";

	var shrinkNavbar = function() {
		var $nav = $('#ftco-navbar');
		if (!$nav.length) return;
		var shrunk = false;
		var ticking = false;
		var shrinkAt = 100;
		var expandAt = 40;

		var apply = function() {
			var y = window.pageYOffset || document.documentElement.scrollTop || 0;
			if (!shrunk && y > shrinkAt) {
				shrunk = true;
				$nav.addClass('is-shrunk');
			} else if (shrunk && y < expandAt) {
				shrunk = false;
				$nav.removeClass('is-shrunk');
			}
			ticking = false;
		};

		$(window).on('scroll', function() {
			if (!ticking) {
				ticking = true;
				window.requestAnimationFrame(apply);
			}
		});
		apply();
	};
	shrinkNavbar();

	$('.image-popup').magnificPopup({
		type: 'image',
		closeOnContentClick: true,
		closeBtnInside: false,
		fixedContentPos: true,
		mainClass: 'mfp-no-margins mfp-with-zoom',
		gallery: {
			enabled: true,
			navigateByImgClick: true,
			preload: [0, 1]
		},
		image: {
			verticalFit: true
		},
		zoom: {
			enabled: true,
			duration: 300 // keep in sync with the .mfp-with-zoom transition in CSS
		}
	});

	var contentWayPoint = function() {
		$('.ftco-animate').waypoint(function(direction) {
			if (direction === 'down' && !$(this.element).hasClass('ftco-animated')) {
				$(this.element).addClass('item-animate');
				setTimeout(function() {
					$('body .ftco-animate.item-animate').each(function(k) {
						var el = $(this);
						setTimeout(function() {
							var effect = el.data('animate-effect');
							if (effect === 'fadeIn') {
								el.addClass('fadeIn ftco-animated');
							} else if (effect === 'fadeInLeft') {
								el.addClass('fadeInLeft ftco-animated');
							} else if (effect === 'fadeInRight') {
								el.addClass('fadeInRight ftco-animated');
							} else {
								el.addClass('fadeInUp ftco-animated');
							}
							el.removeClass('item-animate');
						}, k * 50);
					});
				}, 100);
			}
		}, { offset: '95%' });
	};
	contentWayPoint();

})(jQuery);
