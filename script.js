const preloader = document.getElementById('preloader');
const pageProgressBar = document.getElementById('pageProgressBar');
const navToggle = document.getElementById('navToggle');
const navMenu = document.getElementById('navMenu');
const siteHeader = document.querySelector('.site-header');
const cursorGlow = document.querySelector('.cursor-glow');
const heroVideo = document.getElementById('heroVideo');

const revealItems = document.querySelectorAll('.reveal');

const trailerModal = document.getElementById('trailerModal');
const trailerVideo = document.getElementById('trailerVideo');
const openTrailerButtons = document.querySelectorAll('#openTrailer, [data-trailer-open="true"]');
const closeTrailer = document.getElementById('closeTrailer');
const trailerBackdrop = document.getElementById('trailerBackdrop');

const chapterTabsRoot = document.querySelector('.chapter-tabs');
const chapterTabs = chapterTabsRoot?.querySelectorAll('.chapter-tab') ?? [];
const chapterPanels = document.querySelectorAll('.chapter-panel');

const framesCarousel = document.getElementById('framesCarousel');
const framesPrev = document.getElementById('framesPrev');
const framesNext = document.getElementById('framesNext');

const lightbox = document.getElementById('lightbox');
const lightboxImage = document.getElementById('lightboxImage');
const lightboxClose = document.getElementById('lightboxClose');
const frameImages = document.querySelectorAll('.frame-card img');

const navSections = navMenu
  ? [...navMenu.querySelectorAll('a[href^="#"]')]
      .filter((a) => a.getAttribute('href') !== '#top')
      .map((a) => {
        const id = a.getAttribute('href').slice(1);
        const el = id ? document.getElementById(id) : null;
        return id && el ? { id, el } : null;
      })
      .filter(Boolean)
  : [];

let navSectionTops = [];
let lastNavActiveId;

function refreshNavSectionGeometry() {
  if (!navSections.length) return;
  const y = window.scrollY;
  navSectionTops = navSections.map(({ id, el }) => ({
    id,
    top: el.getBoundingClientRect().top + y
  }));
}

function setActiveNavLink(activeId) {
  if (!navMenu) return;
  if (activeId === lastNavActiveId) return;
  lastNavActiveId = activeId;

  navMenu.querySelectorAll('a[href^="#"]').forEach((link) => {
    const id = link.getAttribute('href').slice(1);
    const isActive = id === activeId;
    link.classList.toggle('active', isActive);
    if (isActive) {
      link.setAttribute('aria-current', 'location');
    } else {
      link.removeAttribute('aria-current');
    }
  });
}

function updateNavActiveFromScroll() {
  if (!navSections.length) return;
  const headerH = siteHeader?.offsetHeight ?? 84;
  const line = window.scrollY + headerH + 24;

  let currentId = '';
  for (const { id, top } of navSectionTops) {
    if (line >= top) currentId = id;
  }

  if (currentId === lastNavActiveId) return;
  setActiveNavLink(currentId);
}

const revealObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
      }
    });
  },
  { threshold: 0.14 }
);

revealItems.forEach((item) => revealObserver.observe(item));

if (navToggle && navMenu) {
  navToggle.addEventListener('click', () => {
    navMenu.classList.toggle('open');
  });

  navMenu.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', () => {
      navMenu.classList.remove('open');
      const href = link.getAttribute('href');
      if (href && href.startsWith('#') && href !== '#top') {
        setActiveNavLink(href.slice(1));
      }
    });
  });
}

let scrollRaf = 0;
function onScroll() {
  const scrollY = window.scrollY;
  const documentHeight = document.documentElement.scrollHeight - window.innerHeight;
  const progress = documentHeight > 0 ? (scrollY / documentHeight) * 100 : 0;

  if (pageProgressBar) {
    pageProgressBar.style.width = `${progress}%`;
  }

  if (siteHeader) {
    siteHeader.classList.toggle('scrolled', scrollY > 20);
  }

  if (heroVideo && window.innerWidth > 768) {
    heroVideo.style.transform = `scale(1.05) translateY(${scrollY * 0.08}px)`;
  }

  updateNavActiveFromScroll();
}

window.addEventListener(
  'scroll',
  () => {
    if (scrollRaf) return;
    scrollRaf = requestAnimationFrame(() => {
      scrollRaf = 0;
      onScroll();
    });
  },
  { passive: true }
);

let resizeRaf = 0;
window.addEventListener(
  'resize',
  () => {
    if (resizeRaf) return;
    resizeRaf = requestAnimationFrame(() => {
      resizeRaf = 0;
      refreshNavSectionGeometry();
      updateNavActiveFromScroll();
    });
  },
  { passive: true }
);

refreshNavSectionGeometry();
onScroll();

window.addEventListener('load', () => {
  refreshNavSectionGeometry();
  updateNavActiveFromScroll();
  setTimeout(() => {
    if (preloader) {
      preloader.classList.add('hidden');
    }
  }, 2200);
});

let cursorMoveRaf = 0;
let cursorX = 0;
let cursorY = 0;

document.addEventListener('mousemove', (event) => {
  if (!cursorGlow || window.innerWidth <= 768) return;
  cursorX = event.clientX;
  cursorY = event.clientY;
  if (cursorMoveRaf) return;
  cursorMoveRaf = requestAnimationFrame(() => {
    cursorMoveRaf = 0;
    cursorGlow.style.left = `${cursorX}px`;
    cursorGlow.style.top = `${cursorY}px`;
  });
});

function openTrailerModal() {
  if (!trailerModal) return;
  trailerModal.classList.add('open');
  trailerModal.setAttribute('aria-hidden', 'false');
  document.body.classList.add('modal-open');

  if (trailerVideo) {
    trailerVideo.currentTime = 0;
    trailerVideo.play().catch(() => {});
  }
}

function closeTrailerModal() {
  if (!trailerModal) return;
  trailerModal.classList.remove('open');
  trailerModal.setAttribute('aria-hidden', 'true');
  document.body.classList.remove('modal-open');

  if (trailerVideo) {
    trailerVideo.pause();
  }
}

openTrailerButtons.forEach((button) => {
  button.addEventListener('click', openTrailerModal);
});

if (closeTrailer) {
  closeTrailer.addEventListener('click', closeTrailerModal);
}

if (trailerBackdrop) {
  trailerBackdrop.addEventListener('click', closeTrailerModal);
}

if (chapterTabsRoot) {
  chapterTabsRoot.addEventListener('click', (event) => {
    const tab = event.target.closest('.chapter-tab');
    if (!tab || !chapterTabsRoot.contains(tab)) return;

    const targetId = tab.dataset.tab;
    if (!targetId) return;

    chapterTabs.forEach((item) => item.classList.remove('active'));
    chapterPanels.forEach((panel) => panel.classList.remove('active'));

    tab.classList.add('active');

    const activePanel = document.getElementById(targetId);
    if (activePanel) {
      activePanel.classList.add('active');
    }
  });
}

function getCarouselStep() {
  if (!framesCarousel) return 300;
  return Math.min(framesCarousel.clientWidth * 0.85, 900);
}

if (framesPrev && framesCarousel) {
  framesPrev.addEventListener('click', () => {
    framesCarousel.scrollBy({
      left: -getCarouselStep(),
      behavior: 'smooth'
    });
  });
}

if (framesNext && framesCarousel) {
  framesNext.addEventListener('click', () => {
    framesCarousel.scrollBy({
      left: getCarouselStep(),
      behavior: 'smooth'
    });
  });
}

frameImages.forEach((image) => {
  image.addEventListener('click', () => {
    if (!lightbox || !lightboxImage) return;
    lightboxImage.src = image.src;
    lightboxImage.alt = image.alt;
    lightbox.classList.add('open');
    document.body.classList.add('modal-open');
  });
});

function closeLightboxModal() {
  if (!lightbox) return;
  lightbox.classList.remove('open');

  if (!trailerModal || !trailerModal.classList.contains('open')) {
    document.body.classList.remove('modal-open');
  }
}

function scrollToPageTop() {
  closeTrailerModal();
  closeLightboxModal();
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

document.querySelectorAll('a[href="#top"]').forEach((link) => {
  link.addEventListener('click', (event) => {
    event.preventDefault();
    scrollToPageTop();
  });
});

if (lightboxClose) {
  lightboxClose.addEventListener('click', closeLightboxModal);
}

if (lightbox) {
  lightbox.addEventListener('click', (event) => {
    if (event.target === lightbox) {
      closeLightboxModal();
    }
  });
}

document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape') {
    closeTrailerModal();
    closeLightboxModal();
  }
});
