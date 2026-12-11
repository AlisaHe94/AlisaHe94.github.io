Carbon.controllers['beforeAfterBlock'] = {
  setup(e) {
    slideComparison(e.target);
  }
}

function slideComparison(e) {  
  let comparisonEl = e.closest('.comparison');

  let wrapperEl = comparisonEl.querySelector('.comparison-wrapper');
  let dividerEl = comparisonEl.querySelector('.comparison-divider');
  let dividerBG = comparisonEl.querySelector('.comparison-divider-bg');
  let handleEl  = comparisonEl.querySelector('.comparison-handle');
  let sliderEl  = comparisonEl.querySelector('.comparison-slider');

  wrapperEl.onpointerdown = () => {
    sliderEl.classList.add('is-grabbed');
  }

  wrapperEl.onpointerup = () => {
    sliderEl.classList.remove('is-grabbed');
  }
  
  let value = sliderEl.value;

  handleEl.style.left = `${value}%`;
  dividerEl.style.width = `${value}%`;

  dividerBG.style.width = `${wrapperEl.offsetWidth}px`;
}