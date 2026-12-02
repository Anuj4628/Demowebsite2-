/**
 * OM BOTTLES MFG COMPANY — INDUSTRIES WE SERVE CAROUSEL
 * Dynamically fetches all products directly from the Our Products section
 * (#products-showcase) in exact order so both sections stay 100% synchronized.
 *
 * Features:
 * - Zero duplicate product data (reads live #products-showcase cards, fallback to CATEGORIES)
 * - Continuous smooth right-to-left RAF sliding with seamless infinite loop
 * - Interactive Previous / Next navigation arrows with smooth cubic easing
 * - Dynamic pagination dots synced to active product card
 * - Pause on hover and keyboard focus
 * - Touch / pointer swipe navigation on mobile & desktop
 */

import { CATEGORIES } from '../../data/products-data.js';

/**
 * Resolve product link to its dedicated product detail page.
 * Converts `#<slug>` anchor links (e.g. `pages/products/index.html#pharma-bottles`)
 * into `pages/products/<slug>/index.html` while keeping direct detail links intact.
 */
function resolveProductDetailUrl(rawHref) {
  if (!rawHref) return 'pages/products/index.html';
  const anchorMatch = rawHref.match(/pages\/products\/index\.html#([a-z0-9-]+)/i);
  if (anchorMatch && anchorMatch[1]) {
    return `pages/products/${anchorMatch[1]}/index.html`;
  }
  return rawHref;
}

/**
 * Collect product items directly from the Our Products showcase in the DOM.
 * Ensures exact names, images, descriptions, order, and automatic pickup of new products.
 */
function getProductsFromShowcase() {
  const showcaseCards = Array.from(
    document.querySelectorAll('#products-showcase .om-products-grid .om-product-card')
  );

  if (showcaseCards.length > 0) {
    return showcaseCards.map((card, index) => {
      const tagEl = card.querySelector('.om-product-tag');
      const titleEl = card.querySelector('.om-product-card-title');
      const descEl = card.querySelector('.om-product-card-desc');
      const linkEl = card.querySelector('.om-btn-product-view');
      const imgEl = card.querySelector('.om-product-card-img');
      const webpSource = card.querySelector('picture source[type="image/webp"]');

      const title = titleEl ? titleEl.textContent.trim() : `Product ${index + 1}`;
      const rawHref = card.matches('a[href]')
        ? card.getAttribute('href')
        : (linkEl ? linkEl.getAttribute('href') : 'pages/products/index.html');

      return {
        id: (card.id || `product-${index + 1}`).replace(/^card-/, ''),
        tag: tagEl ? tagEl.textContent.trim() : 'OM Bottles',
        title,
        desc: descEl ? descEl.textContent.trim() : '',
        imgSrc: imgEl ? imgEl.getAttribute('src') : '',
        webpSrc: webpSource ? webpSource.getAttribute('srcset') : '',
        alt: imgEl ? imgEl.getAttribute('alt') || title : title,
        href: resolveProductDetailUrl(rawHref),
      };
    });
  }

  // Fallback to central CATEGORIES catalogue if #products-showcase is absent
  return CATEGORIES.map((cat) => ({
    id: cat.id,
    tag: cat.headline,
    title: cat.name,
    desc: cat.shortDesc,
    imgSrc: cat.image,
    webpSrc: cat.webp,
    alt: cat.name,
    href: `pages/products/${cat.url}`,
  }));
}

/**
 * Create a single carousel card DOM element (entire card clickable to detail page).
 */
function createProductCarouselCard(product, isClone) {
  const card = document.createElement('a');
  card.href = product.href;
  card.className = 'om-industry-card';
  card.draggable = false;
  if (!isClone) {
    card.id = `industries-product-${product.id}`;
    card.setAttribute('aria-label', `Explore Products — ${product.title}`);
  } else {
    card.tabIndex = -1;
    card.setAttribute('aria-hidden', 'true');
  }

  const mediaWrap = document.createElement('div');
  mediaWrap.className = 'om-industry-media';

  const tagSpan = document.createElement('span');
  tagSpan.className = 'om-industry-tag';
  tagSpan.textContent = product.tag;
  mediaWrap.appendChild(tagSpan);

  const picture = document.createElement('picture');
  if (product.webpSrc) {
    const source = document.createElement('source');
    source.srcset = product.webpSrc;
    source.type = 'image/webp';
    picture.appendChild(source);
  }

  const img = document.createElement('img');
  img.src = product.imgSrc;
  img.alt = isClone ? '' : product.alt;
  img.className = 'om-industry-img';
  img.width = 340;
  img.height = 255;
  img.loading = 'eager';
  img.draggable = false;
  picture.appendChild(img);
  mediaWrap.appendChild(picture);
  card.appendChild(mediaWrap);

  const body = document.createElement('div');
  body.className = 'om-industry-body';

  const heading = document.createElement('h3');
  heading.className = 'om-industry-card-title';
  heading.textContent = product.title;
  body.appendChild(heading);

  const desc = document.createElement('p');
  desc.className = 'om-industry-card-desc';
  desc.textContent = product.desc;
  body.appendChild(desc);

  const actionRow = document.createElement('div');
  actionRow.className = 'om-industry-action';

  const actionText = document.createElement('span');
  actionText.textContent = 'Explore Products';
  actionRow.appendChild(actionText);

  const arrowWrap = document.createElement('span');
  arrowWrap.className = 'om-industry-action-arrow';
  arrowWrap.setAttribute('aria-hidden', 'true');
  arrowWrap.innerHTML = `
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2">
      <line x1="5" y1="12" x2="19" y2="12"></line>
      <polyline points="12 5 19 12 12 19"></polyline>
    </svg>
  `;
  actionRow.appendChild(arrowWrap);

  body.appendChild(actionRow);
  card.appendChild(body);

  return card;
}

export function initIndustriesSlider() {
  const carouselShell = document.querySelector('.om-industries-carousel-shell');
  const sliderWrap = document.getElementById('industriesSliderWrap') || document.querySelector('.om-industries-slider-wrap');
  const track = document.getElementById('industriesTrack');
  const prevBtn = document.getElementById('industriesPrevBtn');
  const nextBtn = document.getElementById('industriesNextBtn');
  const paginationWrap = document.getElementById('industriesPagination');

  if (!sliderWrap || !track) return;

  const products = getProductsFromShowcase();
  if (products.length === 0) return;

  // Build track dynamically from Our Products
  function buildTrackGroups() {
    track.innerHTML = '';

    const primaryGroup = document.createElement('div');
    primaryGroup.className = 'om-industries-group';
    products.forEach((prod) => {
      primaryGroup.appendChild(createProductCarouselCard(prod, false));
    });
    track.appendChild(primaryGroup);

    // Clone enough hidden groups so seamless loop never shows blank gaps on ultra-wide viewports
    const singleSetWidth = primaryGroup.getBoundingClientRect().width;
    const viewportWidth = sliderWrap.getBoundingClientRect().width || window.innerWidth;
    const extraCopies = singleSetWidth > 0
      ? Math.max(1, Math.ceil((viewportWidth + singleSetWidth) / singleSetWidth))
      : 1;

    for (let c = 0; c < extraCopies; c++) {
      const cloneGroup = document.createElement('div');
      cloneGroup.className = 'om-industries-group';
      cloneGroup.setAttribute('aria-hidden', 'true');
      products.forEach((prod) => {
        cloneGroup.appendChild(createProductCarouselCard(prod, true));
      });
      track.appendChild(cloneGroup);
    }

    return primaryGroup;
  }

  let primaryGroup = buildTrackGroups();

  // Build pagination dots synced to Our Products count
  const dots = [];
  if (paginationWrap) {
    paginationWrap.innerHTML = '';
    products.forEach((prod, idx) => {
      const dot = document.createElement('button');
      dot.type = 'button';
      dot.className = `om-industries-dot ${idx === 0 ? 'is-active' : ''}`;
      dot.setAttribute('role', 'tab');
      dot.setAttribute('aria-selected', idx === 0 ? 'true' : 'false');
      dot.setAttribute('aria-label', `Show ${prod.title}`);
      dot.addEventListener('click', () => {
        goToIndex(idx);
      });
      paginationWrap.appendChild(dot);
      dots.push(dot);
    });
  }

  // Metrics
  let singleSetWidth = 0;
  let cardStep = 368;

  function measureMetrics() {
    const rect = primaryGroup.getBoundingClientRect();
    singleSetWidth = rect.width;
    if (singleSetWidth > 0) {
      cardStep = singleSetWidth / products.length;
    }
  }

  measureMetrics();

  // Animation & interaction state
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const AUTO_SPEED_PX_PER_SEC = 54; // Smooth right-to-left reading pace

  let offset = 0;
  let lastFrameTime = null;
  let isHovered = false;
  let isFocused = false;
  let isDragging = false;
  let dragMoved = false;
  let activeDotIndex = 0;
  let stepAnim = null;

  function normalizeOffset(val) {
    if (singleSetWidth <= 0) return 0;
    return ((val % singleSetWidth) + singleSetWidth) % singleSetWidth;
  }

  function syncActiveDot(currentVisualOffset) {
    if (dots.length === 0 || cardStep <= 0) return;
    const idx = Math.round(currentVisualOffset / cardStep) % products.length;
    if (idx === activeDotIndex) return;
    activeDotIndex = idx;

    dots.forEach((dot, i) => {
      const active = i === activeDotIndex;
      dot.classList.toggle('is-active', active);
      dot.setAttribute('aria-selected', active ? 'true' : 'false');
    });
  }

  function render() {
    const visualOffset = normalizeOffset(offset);
    offset = visualOffset;
    track.style.transform = `translate3d(${-visualOffset}px, 0, 0)`;
    syncActiveDot(visualOffset);
  }

  function animateStep(deltaPx, durationMs = 460) {
    stepAnim = {
      startOffset: offset,
      delta: deltaPx,
      startTime: performance.now(),
      duration: durationMs,
    };
  }

  function stepByCard(direction) {
    measureMetrics();
    const targetRaw = Math.round(offset / cardStep + direction) * cardStep;
    const delta = targetRaw - offset;
    animateStep(delta, 460);
  }

  function goToIndex(index) {
    measureMetrics();
    const currentVisual = normalizeOffset(offset);
    const targetVisual = normalizeOffset(index * cardStep);
    let delta = targetVisual - currentVisual;

    // Choose shortest seamless path around the loop
    if (delta > singleSetWidth / 2) delta -= singleSetWidth;
    if (delta < -singleSetWidth / 2) delta += singleSetWidth;

    animateStep(delta, 520);
  }

  function easeOutCubic(t) {
    return 1 - Math.pow(1 - t, 3);
  }

  function tick(now) {
    if (lastFrameTime === null) {
      lastFrameTime = now;
    }
    const dtSec = Math.min((now - lastFrameTime) / 1000, 0.05);
    lastFrameTime = now;

    if (stepAnim) {
      const elapsed = now - stepAnim.startTime;
      const progress = Math.min(elapsed / stepAnim.duration, 1);
      const eased = easeOutCubic(progress);
      offset = stepAnim.startOffset + stepAnim.delta * eased;
      render();

      if (progress >= 1) {
        stepAnim = null;
      }
    } else if (!isHovered && !isFocused && !isDragging && !prefersReducedMotion.matches) {
      offset += AUTO_SPEED_PX_PER_SEC * dtSec;
      render();
    }

    requestAnimationFrame(tick);
  }

  requestAnimationFrame(tick);

  // Prev / Next arrow listeners
  if (prevBtn) {
    prevBtn.addEventListener('click', () => stepByCard(-1));
  }
  if (nextBtn) {
    nextBtn.addEventListener('click', () => stepByCard(1));
  }

  // Hover pause on the entire carousel shell (cards + arrows)
  const hoverTarget = carouselShell || sliderWrap;
  hoverTarget.addEventListener('mouseenter', () => {
    isHovered = true;
  });
  hoverTarget.addEventListener('mouseleave', () => {
    isHovered = false;
  });

  // Focus pause for keyboard navigation
  hoverTarget.addEventListener('focusin', () => {
    isFocused = true;
  });
  hoverTarget.addEventListener('focusout', (e) => {
    if (!hoverTarget.contains(e.relatedTarget)) {
      isFocused = false;
    }
  });

  // Touch & Swipe Navigation (Mobile & Tablet)
  let touchStartX = 0;
  let touchStartY = 0;
  let touchStartOffset = 0;
  let horizontalLock = null;
  let resumeTimeout = null;

  sliderWrap.addEventListener(
    'touchstart',
    (e) => {
      if (e.touches.length !== 1) return;
      clearTimeout(resumeTimeout);
      measureMetrics();
      stepAnim = null;
      isDragging = true;
      dragMoved = false;
      horizontalLock = null;
      touchStartX = e.touches[0].clientX;
      touchStartY = e.touches[0].clientY;
      touchStartOffset = offset;
    },
    { passive: true }
  );

  sliderWrap.addEventListener(
    'touchmove',
    (e) => {
      if (!isDragging || e.touches.length !== 1) return;
      const dx = e.touches[0].clientX - touchStartX;
      const dy = e.touches[0].clientY - touchStartY;

      if (horizontalLock === null) {
        if (Math.abs(dx) > 6 || Math.abs(dy) > 6) {
          horizontalLock = Math.abs(dx) >= Math.abs(dy);
        }
      }

      if (horizontalLock) {
        dragMoved = Math.abs(dx) > 8;
        offset = touchStartOffset - dx;
        render();
      }
    },
    { passive: true }
  );

  function endTouch(e) {
    if (!isDragging) return;
    isDragging = false;

    if (horizontalLock && e.changedTouches && e.changedTouches.length > 0) {
      const dx = e.changedTouches[0].clientX - touchStartX;
      if (Math.abs(dx) > 40) {
        // Gentle snap in swipe direction
        const step = dx < 0 ? 1 : -1;
        stepByCard(step);
      }
    }

    resumeTimeout = setTimeout(() => {
      isDragging = false;
    }, 350);
  }

  sliderWrap.addEventListener('touchend', endTouch, { passive: true });
  sliderWrap.addEventListener('touchcancel', endTouch, { passive: true });

  // Prevent accidental click navigation immediately after a horizontal drag/swipe
  sliderWrap.addEventListener(
    'click',
    (e) => {
      if (dragMoved) {
        e.preventDefault();
        dragMoved = false;
      }
    },
    true
  );

  // Re-measure seamlessly on font load / responsive resize
  let ro = null;
  if (typeof ResizeObserver !== 'undefined') {
    ro = new ResizeObserver(() => {
      measureMetrics();
    });
    ro.observe(primaryGroup);
  }

  let resizeTimer = null;
  window.addEventListener('resize', () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => {
      primaryGroup = buildTrackGroups();
      if (ro) {
        ro.disconnect();
        ro.observe(primaryGroup);
      }
      measureMetrics();
      render();
    }, 150);
  });
}

// Auto-initialize when DOM is ready
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initIndustriesSlider);
} else {
  initIndustriesSlider();
}
