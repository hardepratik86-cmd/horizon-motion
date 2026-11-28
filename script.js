'use strict';

const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
const menuButton = document.querySelector('.menu-toggle');
const navigation = document.querySelector('#navigation');

function closeMenu() {
  navigation.classList.remove('open');
  menuButton.setAttribute('aria-expanded', 'false');
}

menuButton.addEventListener('click', () => {
  const isOpen = navigation.classList.toggle('open');
  menuButton.setAttribute('aria-expanded', String(isOpen));
});
navigation.querySelectorAll('a').forEach(link => link.addEventListener('click', closeMenu));
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && navigation.classList.contains('open')) {
    closeMenu();
    menuButton.focus();
  }
});

// Content stays visible when JavaScript or IntersectionObserver is unavailable.
if ('IntersectionObserver' in window && !reducedMotion.matches) {
  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.08 });
  document.querySelectorAll('.reveal').forEach(element => {
    element.classList.add('ready');
    observer.observe(element);
  });
}

const principlePanel = document.querySelector('.principle-panel');
document.querySelectorAll('[data-motion]').forEach(button => {
  button.addEventListener('click', () => {
    const still = button.dataset.motion === 'still';
    principlePanel.classList.toggle('still', still);
    document.querySelector('#motion-label').textContent = still ? 'STILL VIEW' : 'GENTLE MOTION';
    document.querySelectorAll('[data-motion]').forEach(option => {
      const selected = option === button;
      option.classList.toggle('active', selected);
      option.setAttribute('aria-pressed', String(selected));
    });
  });
});

const trips = {
  road: {
    title: 'Take the scenic route.',
    description: 'Settle into the passenger seat and prepare for your road journey.',
    icon: '↗'
  },
  rail: {
    title: 'A window to somewhere.',
    description: 'Find your seat, settle in and make space for the journey ahead.',
    icon: '→'
  },
  water: {
    title: 'A different kind of blue.',
    description: 'Prepare for your boat trip and take a moment to notice the horizon.',
    icon: '≈'
  }
};
document.querySelectorAll('[data-trip]').forEach(button => {
  button.addEventListener('click', () => {
    const key = button.dataset.trip;
    const trip = trips[key];
    document.querySelector('#trip-title').textContent = trip.title;
    document.querySelector('#trip-description').textContent = trip.description;
    document.querySelector('#trip-icon').textContent = trip.icon;
    document.querySelector('.trip-status').textContent = `SAMPLE TRIP / ${key.toUpperCase()}`;
    document.querySelectorAll('[data-trip]').forEach(option => {
      const selected = option === button;
      option.classList.toggle('active', selected);
      option.setAttribute('aria-pressed', String(selected));
    });
  });
});

const photoDialog = document.querySelector('#photo-dialog');
const dialogImage = document.querySelector('#dialog-image');
const dialogCaption = document.querySelector('#dialog-caption');
let lastPhotoButton = null;
document.querySelectorAll('[data-image]').forEach(button => {
  button.addEventListener('click', () => {
    lastPhotoButton = button;
    dialogImage.src = button.dataset.image;
    dialogImage.alt = button.querySelector('img').alt;
    dialogCaption.textContent = button.dataset.caption;
    if (typeof photoDialog.showModal === 'function') {
      photoDialog.showModal();
      document.body.style.overflow = 'hidden';
    } else {
      window.open(button.dataset.image, '_blank', 'noopener,noreferrer');
    }
  });
});
document.querySelector('.dialog-close').addEventListener('click', () => photoDialog.close());
photoDialog.addEventListener('click', event => {
  if (event.target === photoDialog) {
    const bounds = photoDialog.getBoundingClientRect();
    const outside = event.clientX < bounds.left || event.clientX > bounds.right ||
      event.clientY < bounds.top || event.clientY > bounds.bottom;
    if (outside) photoDialog.close();
  }
});
photoDialog.addEventListener('close', () => {
  document.body.style.overflow = '';
  if (lastPhotoButton) lastPhotoButton.focus();
});

const animationButton = document.querySelector('#animation-toggle');
function setAnimationState(paused) {
  const effectivePause = paused || reducedMotion.matches;
  document.documentElement.classList.toggle('animations-paused', effectivePause);
  animationButton.setAttribute('aria-pressed', String(effectivePause));
  animationButton.disabled = reducedMotion.matches;
  animationButton.textContent = reducedMotion.matches
    ? 'Reduced motion enabled'
    : (effectivePause ? 'Resume animations' : 'Pause animations');
}
setAnimationState(reducedMotion.matches);
animationButton.addEventListener('click', () => {
  setAnimationState(!document.documentElement.classList.contains('animations-paused'));
});
reducedMotion.addEventListener('change', event => setAnimationState(event.matches));
