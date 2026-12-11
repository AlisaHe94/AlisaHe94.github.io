let webpSupport = undefined // so we won't have to create the image multiple times

function isWebpSupported () {
  if (webpSupport !== undefined) {
    return Promise.resolve(webpSupport)
  }

  return new Promise((resolve, _reject) => {
    const img = new Image()
    img.onload = () => {
      webpSupport = !!(img.height > 0 && img.width > 0);
      resolve(webpSupport)
    }
    img.onerror = () => {
      webpSupport = false
      resolve(webpSupport)
    }
    img.src = 'data:image/webp;base64,UklGRjoAAABXRUJQVlA4IC4AAACyAgCdASoCAAIALmk0mk0iIiIiIgBoSygABc6WWgAA/veff/0PP8bA//LwYAAA';
  })
}

isWebpSupported();

async function getHTML(url) {
  let accept = 'text/html';

  if (webpSupport) {
    accept += ',image/webp';
  }
  
  let response = await fetch(url, {
    method: 'GET',
    credentials: 'same-origin',
    headers: { 'Accept': accept }
  });
  
  return await response.text();
}


let UserSelect = {
  _prevent(e) { 
   e.preventDefault();
   e.stopPropagation();
  },
  
  block() {
    if (UserSelect.active) return;

    UserSelect.active = true;

    document.body.focus();
    
    document.addEventListener('selectstart', UserSelect._prevent, true);
  },
  
  unblock() {
    document.removeEventListener('selectstart', UserSelect._prevent, true);

    UserSelect.active = false;
  }    
};

function rectContains(rect, point) {
    return rect.x <= point.x && point.x <= rect.x + rect.width &&
           rect.y <= point.y && point.y <= rect.y + rect.height;
}

function isAncestor(target, containerEl) {
  var el = target;

  for ( ; el && el !== document; el = el.parentNode ) {
    if ( el === containerEl) {        
      return true;
    }
  }

  return false;
}

function delay(ms) {
  return new Promise(res => setTimeout(res, ms));
}

function clamp(val, min, max) {
  if (val < min) return min;
  if (val > max) return max;

  return val;
}

function setupFitty(el) { 
  let maxSize = el.dataset['maxFontSize'] ? parseFloat(el.dataset['maxFontSize']) : 500;
 
  let controller = fitty(el, { 
    maxSize: maxSize
  });
  
  controller.fontSize = el.style.fontSize;

  el.fitty = controller;

  el.style.visibility = 'visible';

  controller.fit();
}