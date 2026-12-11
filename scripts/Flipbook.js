"use strict";

class Flipbook {
  constructor(element) {
    this.element = element; // .flipbook

    this.minAspect = 0; // the the tallest aspect ratio
    this.maxHeight = this.element.clientHeight;
    
    for (var slideEl of element.querySelectorAll('.swiper-slide')) {
      let aspect = parseFloat(slideEl.dataset['aspect']);

      if (this.minAspect == 0 || aspect < this.minAspect) {
        this.minAspect = aspect;
      }

      this.setupSlide(slideEl);
    }

    let options = {
      direction      : 'horizontal',
      loop           : false,
      spaceBetween   : this.gap,
      slidesPerView  : 1,
      effect         : 'slide',
      grabCursor     : true,
      resizeObserver : true,
      preventClicks  : false,
      threshold      : 2
    };

    let nextEl = this.element.querySelector('.swiper-button-next');
    let prevEl = this.element.querySelector('.swiper-button-prev');

    this.hasDots = this.element.matches('.has-dots');

    if (nextEl && prevEl) {
      options.navigation = {
        nextEl: nextEl,
        prevEl: prevEl
      };
    }

    if (this.element.querySelector('.swiper-pagination')) {
      options.pagination = {
        el: '.swiper-pagination',
        type: 'bullets',
        clickable: true
      };

      options.navigation = { }
    }

    this.controller = new Swiper(this.element.querySelector('.swiper-container'), options);

    this.lastTouch = new Date();

    this.controller.on('sliderMove', () => {  
      this.lastTouch = new Date();
    });

    this.controller.on('slideChangeTransitionStart', this.onSlideChange.bind(this));

    let observeEl = this.element.closest('.block') || this.element;

    observeEl.addEventListener('pointerup', this.onPress.bind(this), { capture: false });
    observeEl.addEventListener('mousemove', this.onPointerMove.bind(this), { capture: false });
    observeEl.addEventListener('mouseleave', this.onMouseLeave.bind(this), { capture: false });

    this.element.controller = this;
    
    var observer = new ResizeObserver(this.onResize.bind(this));

    observer.observe(this.element);

    requestAnimationFrame(this.onResize.bind(this));
  }

  get gap() {
    return parseInt(this.element.style.getPropertyValue('--gap-x'));
  }

  setupSlide(slideEl) {
    if (slideEl.querySelector('carbon-player')) {
      return;
    }

    var imgEl = slideEl.querySelector('img,video');

    if (imgEl) {
      imgEl.style.maxWidth = imgEl.getAttribute('width') + 'px';
      imgEl.style.maxHeight = imgEl.getAttribute('height')  + 'px';
    }
  }

  checkSlide(slideEl) {
    let aspect = parseFloat(slideEl.dataset['aspect']);

    let playerEl = slideEl.querySelector('carbon-player');
    
    let mediaAreaHeight = slideEl.clientHeight;

    if (slideEl.classList.contains('captioned')) {
      let captionWrapperEl = slideEl.querySelector('.caption-wrapper');

      let captionHeight = _.outerHeight(captionWrapperEl);

      captionWrapperEl.dataset['height'] = captionHeight.toString();

      mediaAreaHeight -= captionHeight;
    }

    let box = { width: slideEl.clientWidth, height: mediaAreaHeight };

    if (playerEl) {
      let fit = _.fit({ width: 3840 * aspect, height: 3840 }, box);

      playerEl.style.width = fit.width + 'px';
      playerEl.style.height = fit.height + 'px';
      playerEl.style.aspectRatio = _.aspectCss({ width: fit.width, height: fit.height });
      playerEl.style.position = 'relative';

      return;
    }
    else {

      let imgEl = slideEl.querySelector('img,video');

      
      if (imgEl) {
        // let fit = _.fit({ width: parseInt(imgEl.getAttribute('width')), height: parseInt(imgEl.getAttribute('height')) }, box);

        let mediaWrapperEl = slideEl.querySelector('.media-wrapper');

        let size = { 
          width  : parseInt(imgEl.getAttribute('width')), 
          height : parseInt(imgEl.getAttribute('height')) 
        };

        let maxHeight = Math.min(size.height, mediaAreaHeight);

        if (mediaWrapperEl) {
          mediaWrapperEl.style.maxHeight = maxHeight + 'px';
          mediaWrapperEl.style.aspectRatio = _.aspectCss(size);
        }
      }
    } 
  }

  onResize() {
    let maxCaptionHeight = 0;

    let parentEl = this.element.closest('.blocks');
    
    let parentWidth = parentEl 
      ? parentEl.clientWidth 
      : app.gridWidth;
    
    let isFluid = !!this.element.closest('.fluid');

    // TODO: Port fluid fix to backend
    let isInset = parentWidth < app.gridWidth + 300 || isFluid;
    
    this.element.classList.toggle('inset-flippers', isInset);

    let maxBlockHeight = isFluid ? browser.height : 800;

    if (this.hasDots) {
      maxBlockHeight -= 40;
    }
    
    if (!this.controller?.slides) return;

    for (var i = 0; i < this.controller.slides.length; i++) {
      let slideEl = this.controller.slides[i];
      
      this.checkSlide(slideEl);

      let captionWrapperEl = slideEl.querySelector('.caption-wrapper');

      if (captionWrapperEl && captionWrapperEl.clientHeight > maxCaptionHeight) {
        maxCaptionHeight = _.outerHeight(captionWrapperEl); 
      }      
    }

    let maxHeight = Math.min(this.width / this.minAspect, maxBlockHeight);

    maxHeight += maxCaptionHeight;
    
    this.element.style.height = maxHeight + 'px'
  }

  onSlideChange() {
    try {
      Carbon.MediaPlayerFactory.pauseAll();
    }
    catch (err) {}
  }

  onPress(e) {
    let timeSinceTouch = new Date() - this.lastTouch;

    if (timeSinceTouch < 100 || this.ignoreElement(e.target)) {
      return;
    }

    let b = this.bounds;

    let distanceFromRight = Math.abs(b.right - e.clientX);
    let distanceFromLeft = Math.abs(b.left - e.clientX);

    if (distanceFromRight < distanceFromLeft) {
      this.next();
    }
    else {
      this.prev();
    }
  }

  onPointerMove(e) {    
    if (this.ignoreElement(e.target)) {
      this.element.style.cursor = null;

      if (this.hasArrows) {
        this.prevButtonEl.style.transform = null;
        this.nextButtonEl.style.transform = null;
      }
    }

    let b = this.bounds;

    let distanceFromRight = Math.abs(b.right - e.clientX);
    let distanceFromLeft = Math.abs(b.left - e.clientX);

    this.element.style.cursor = 'grab';

    if (this.hasArrows) {
      this.prevButtonEl.style.transform = null;
      this.nextButtonEl.style.transform = null;
   
      if (distanceFromRight < distanceFromLeft) {
        this.nextButtonEl.style.transform = 'scale(1.2)';
      }
      else {
        this.prevButtonEl.style.transform = 'scale(1.2)';
      }
    }
  }

  onMouseLeave() {
    if (!this.hasArrows) return;

    this.element.style.cursor = null;
    this.prevButtonEl.style.transform = null;
    this.nextButtonEl.style.transform = null;
  }

  ignoreElement(el) {
    if (!el) return true;

    return el.matches('.swiper-button') 
        || el.getAttribute('on-click') 
        || el.closest('carbon-controls, .swiper-pagination, [on-click]')
  }

  get prevButtonEl() {
    return this.element.querySelector('.swiper-button-prev');
  }

  get nextButtonEl() {
    return this.element.querySelector('.swiper-button-next');
  }

  prev() { 
    this.controller.slidePrev(); 
  }

  next() { 
    this.controller.slideNext();
  }

  get bounds() { 
    return this.element.getBoundingClientRect();
   }
  
  get width() { 
    return this.bounds.width; 
  }

  get hasArrows() {
    return this.prevButtonEl && this.nextButtonEl;
  }

  dispose() {    
    console.log('[Flipbook] disposed');

    this.controller.destroy();
    this.controller = null;
    this.element.controller = null;
    this.element.null;
  }
}

Carbon.controllers['flipbook'] = {
    setup(e) { new Flipbook(e.target); },
    unload(e) { 
      let controller = e.target.controller;

      controller && controller.dispose();
    }
};

_.outerHeight = function(el) {
  var height = el.offsetHeight;
  var style = getComputedStyle(el);
  height += parseInt(style.marginTop) + parseInt(style.marginBottom);
  return height;
}

_.gcd = function(x, y) {
  x = Math.abs(x);
  y = Math.abs(y);
  while (y) {
    var t = y;
    y = x % y;
    x = t;
  }
  return x;
}

_.aspectCss = function(size) {
  let gcd = _.gcd(size.width, size.height);
  
  return (size.width / gcd) + '/' + (size.height / gcd);
}

_.fit = function(element, box) {
  if (element.height <= box.height && element.width <= box.width) {
    return { width: element.width, height: element.height };
  }

  let mutiplier = (box.width / element.width);

  if (element.height * mutiplier <= box.height) {
    return {
      width  : box.width,
      height : Math.round(element.height * mutiplier)
    }
  }
  else {
    mutiplier = (box.height / element.height);

    return {
      width: Math.round(element.width * mutiplier),
      height:  box.height
    }
  }
}

document.addEventListener('keydown', e => {
  let firstVisibleFlipbookEl = document.querySelector('.block.visible .flipbook');
  
  if (!firstVisibleFlipbookEl) return;
  
  let flipbook = firstVisibleFlipbookEl.controller;

  if (!flipbook) return;

  switch (e.keyCode) {
    case 39: flipbook.next(); break; // right
    case 37: flipbook.prev(); break; // left
  }
});