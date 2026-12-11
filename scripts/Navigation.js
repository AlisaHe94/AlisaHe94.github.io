class Navigation {
  constructor(element) {    
    this.element = element; // .navigation
    this.className = this.element.className;
  
    Navigation.instance = this;
    
    this.controller = this;

    this.surface = Surface.get(this.element);

    this.check();

    if (!this.isEmpty) {
      browser.navigationPresetOverride && this.swap(browser.navigationPresetOverride);
    }

    let scrollableEl = element.querySelector('.scrollable');

    if (scrollableEl) {
      this.scrollable = new Carbon.Scrollable(scrollableEl, { 
        force: true
      });

      this.scrollable.content.element.addEventListener('scroll', this.checkScrollEnd.bind(this), { passive: true });
    }
    
    if (this.isSidenav) {
      document.body.classList.add('no-overscroll');
    }

    this.resizeObserver = new ResizeObserver(this.check.bind(this));
    
    this.resizeObserver.observe(this.element);  
  }

  get headerEl() {
    return this.element.querySelector('header');
  }

  get navEl() {
    return this.element.querySelector('nav');
  }

  get isEmpty() {    
    return this.navEl && this.navEl.classList.contains('empty');
  }

  get hamburgerEl() {
    return this.element.querySelector('.hamburger');
  }

  get isSidenav() {
    return this.element.classList.contains('sidenav');
  }

  get isOverlay() {
    return this.element.classList.contains('overlay');
  }

  get isSticky() {
    return this.element.classList.contains('sticky');
  }

  get isOpen() {
    return document.body.classList.contains('hamburgering');
  }

  async animateOut(options) {
    if (this.isSidenav) return;

    options = options || { };

    let duration = options.duration || 350;

    this.headerEl.style.transition = `transform ${duration}ms cubic-bezier(0.4, 0.0, 0.2, 1), opacity ${duration}ms ease-out`;
    this.headerEl.style.transform = `translateY(-${this.height}px)`;
    this.headerEl.style.opacity = 0;
  }

  async animateIn(options) {
    if (this.isSidenav) return;

    if (this.animation) {
      this.animation.pause();
    }

    this.headerEl.style.transform = `translateY(0px)`;
    this.headerEl.style.opacity = 1;
  }

  checkScrollEnd() {
    if (!this.scrollable) return;

    let contentEl = this.scrollable.content.element;

    let atBottom = contentEl.scrollTop + contentEl.clientHeight >= contentEl.scrollHeight - 2;

    this.scrollable.element.classList.toggle('at-bottom', atBottom);
  }

  check() {    
    this.checkScrollEnd();

    let siteEl = this.element.closest('.site');

    if (!siteEl) return;

    let headerEl = this.element.querySelector('header');

    if (this.hamburgerEl && headerEl) {
      let headerHeight = headerEl.scrollHeight;
        
      if (headerHeight < 100) {
        this.hamburgerEl.style.paddingTop = '0';
        this.hamburgerEl.style.paddingBottom = '0';
        this.hamburgerEl.style.width = '25px';
        this.hamburgerEl.style.height = '25px';
        
        let diff = headerHeight - this.hamburgerEl.scrollHeight;

        this.hamburgerEl.style.top = (diff / 2) + 'px';
      }
    }

    let pageEl = siteEl.querySelector('.page');
    let blocksEl = pageEl.querySelector('.blocks');

    let footerEl = pageEl.querySelector('footer');
    let projectNavEl = pageEl.querySelector('.project-nav');

    let firstBlockEl = blocksEl && blocksEl.querySelector('.block');
    let firstBlockIsCover = firstBlockEl && firstBlockEl.classList.contains('cover');

    pageEl.classList.toggle('overlap', firstBlockIsCover);

    if (!this.isSidenav) {
      if (firstBlockIsCover) {
        siteEl.style.setProperty('--main-top', '0px');
        siteEl.style.setProperty('--nav-height', `${this.height}px`);
      }
      else {
        siteEl.style.setProperty('--main-top', this.height.toString() + 'px');
      }
    }

    if (projectNavEl) {
      document.body.style.setProperty('--project-nav-height', projectNavEl.offsetHeight + 'px');
    }

    if (footerEl) {
      document.body.style.setProperty('--footer-height', footerEl.offsetHeight + 'px');
    }

    this.checkContrast(getFirstVisibleBlock());
  }

  get isSticky() {
    let navEl = this.element.querySelector('nav');
    
    return navEl && navEl.classList.contains('sticky');
  }

  get hasBackground() {
    return this.element.classList.contains('has-background');
  }

  get h1El() {
    return this.element.querySelector('h1');
  }

  checkContrast(blockEl) {
    if (this.isSidenav || this.hasBackground) {
      return;
    }

    try {
      this._checkContrast(blockEl);
    }
    catch (err) {
      console.log('error checking contrast', err);
    }
  }

  _checkContrast(blockEl) {   
    if (!blockEl) return;

    let block = Block.get(blockEl);
   
    let bg = (block.top <= this.height / 2) 
      ? block.surface.compositedBg
      : contrastManager.background.isGradient ? null : contrastManager.background.color;

    if (!bg) {
      this.element.style.setProperty('--link-color', this.surface.defaultLinkColor.hex());


      return;
    }

    this.element.style.transition = 'color 100ms ease-out';

    this.element.style.setProperty('--link-color', adjustColor(bg, this.surface.defaultLinkColor).hex());
  }

  reset() {
    this.element.style.transition = null;
  }
  
  get height() {
    return this.headerEl.scrollHeight;
  }

  get overlayEl() {
    return this.element.querySelector('.overlay');
  }

  open() {
    document.body.classList.add('hamburgering');

    this.overlayEl.classList.add('open');
 
    this.headerEl.style.height = null;
      
    let overlaySurface = Surface.get(this.overlayEl);
    let smartLinkColor = overlaySurface.smartLinkColor.hex();
   
    this.hamburgerEl.style.setProperty('--link-color', smartLinkColor);
    this.overlayEl.style.setProperty('--link-color', smartLinkColor);
  }

  close() {
   this.overlayEl.classList.remove('open');

   this.hamburgerEl.style.setProperty('--link-color', null);

   document.body.classList.remove('hamburgering');

   this._checkContrast();
  }

  toggle() {
    this[this.isOpen ? 'close' : 'open']();
  }

  async swap(presetId) {
    let html = await getHTML('/components/Navigation?presetId=' + presetId);

    let newEl = Carbon.DOM.parse(html);

    this.element.className = newEl.className;
    this.element.innerHTML = newEl.innerHTML;

    this.check(this.containerEl);
  }
}

Carbon.controllers['nav'] = {
  setup(e) {
    app.navigation = new Navigation(e.target);
  },

  open(e) {
    app.navigation.open();
  },

  close(e) {
    app.navigation.close();
  },

  toggle(e) {
    app.navigation.toggle();    
  }
};

function getFirstVisibleBlock() {
  return document.querySelector('.block.visible') || document.querySelector('.block');
}