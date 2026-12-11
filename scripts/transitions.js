// ON LOAD
// ON UNLOAD
// IN VIEW
// OUT OF VIEW
// In

let PageTransitions = { 
  none: {
    async animateOut(pageEl) {  },

    async animateIn(pageEl) {
      let nav = Navigation.instance;

      nav.check();

      await delay(500);
    }
  },

  default: {
    async animateOut(pageEl) {    
      Navigation.instance.animateOut();
  
      let blocksEl = pageEl.querySelector('.blocks');
        
      blocksEl.style.transform = 'translateY(-60px)';
      blocksEl.style.opacity = 0;
    
      return await delay(400);
    },
  
    async animateIn(pageEl) {
      let blocksEl = pageEl.querySelector('.blocks');
  
      blocksEl.style.transition = 'none';
      blocksEl.style.transform  = '350ms cubic-bezier(0.4, 0.0, 0.2, 1), opacity 500ms ease-out';

      blocksEl.style.transform = 'translateY(0)';
  
      setTimeout(() => {
        blocksEl.style.transition = null;
        blocksEl.style.opacity = 1;
      }, 1);
  
      let nav = Navigation.instance;
  
      nav.animateIn();
      nav.check();

      return delay(400);
    }
  }
};