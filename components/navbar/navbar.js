/**
 * OM BOTTLES MFG COMPANY — Interactive Navbar Component
 * Features:
 *  - Centralized product categories & certificates dropdown data
 *  - Dynamic synchronization of desktop dropdowns & mobile submenus
 *  - Smooth hover with 180ms anti-flicker grace period across all dropdowns
 *  - Responsive sticky header with scroll state
 *  - Mobile drawer with accordions & touch accessibility
 *  - Route & active category detection
 */

export const NAVBAR_PRODUCT_CATEGORIES = [
  { name: 'All Aluminium Bottles', slug: 'products', path: 'index.html' },
  { name: 'Pharma Bottles', slug: 'pharma-bottles', path: 'pharma-bottles/index.html' },
  { name: 'Chemical Bottles', slug: 'chemical-bottles', path: 'chemical-bottles/index.html' },
  { name: 'Colorful Aluminium Bottles', slug: 'attar-bottles', path: 'attar-bottles/index.html' },
  { name: 'Conical Aluminium Bottles', slug: 'conical-bottles', path: 'conical-bottles/index.html' },
  { name: 'Vitamin Liquid – Animal Healthcare', slug: 'veterinary-bottles', path: 'veterinary-bottles/index.html' },
  { name: 'Perfume Bottles', slug: 'perfume-bottles', path: 'perfume-bottles/index.html' },
  { name: 'Water Bottles', slug: 'water-bottles', path: 'water-bottles/index.html' },
  { name: 'Aluminium Dome Lights', slug: 'dome-lights', path: 'dome-lights/index.html' }
];

export const NAVBAR_CERTIFICATES = [
  { name: 'GST Registration Certificate', hash: '#gst-certificate', isPdf: false },
  { name: 'View Official PDF', path: 'certificates/om-bottles-gst-registration-certificate.pdf', isPdf: true }
];

export function initNavbar() {
  const header = document.querySelector('.om-header');
  if (!header) return;

  const hamburger = document.querySelector('.om-hamburger');
  const drawer = document.querySelector('.om-mobile-drawer');
  const backdrop = document.querySelector('.om-mobile-backdrop');
  const closeBtn = document.querySelector('.om-mobile-close-btn');
  const dropdownItems = Array.from(document.querySelectorAll('.om-nav-item-dropdown'));
  const accordionItems = Array.from(document.querySelectorAll('.om-mobile-nav-item.has-accordion'));

  const currentPath = window.location.pathname.toLowerCase();

  // =========================================================================
  // 1. Centralized Products & Certificates Dropdown Synchronization
  // =========================================================================
  function syncProductsDropdowns() {
    const productsItem = document.querySelector('.om-nav-item-dropdown[data-page="products"]');
    const productsTrigger = productsItem ? productsItem.querySelector('.om-dropdown-trigger') : null;
    const dropdownMenu = productsItem ? productsItem.querySelector('.om-dropdown-menu') : null;
    const mobileSubmenu = document.querySelector('.om-mobile-nav-item[data-page="products"] .om-mobile-submenu');

    let baseProductsDir = 'pages/products/';
    if (productsTrigger) {
      const href = productsTrigger.getAttribute('href') || '';
      baseProductsDir = href.replace(/index\.html$/, '');
    }

    if (dropdownMenu) {
      dropdownMenu.innerHTML = NAVBAR_PRODUCT_CATEGORIES.map(cat => {
        const catUrl = `${baseProductsDir}${cat.path}`;
        const isProductsRoot = cat.slug === 'products';
        const isActive = isProductsRoot
          ? (currentPath.endsWith('/products') || currentPath.endsWith('/products/') || currentPath.endsWith('/products/index.html'))
          : (!currentPath.endsWith('/products/index.html') && currentPath.includes(`/${cat.slug}`));
        return `
          <div class="om-dropdown-item" role="none">
            <a href="${catUrl}" class="om-dropdown-link ${isActive ? 'is-active' : ''}" role="menuitem">
              <span>${cat.name}</span>
              <svg class="om-dropdown-arrow" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                <polyline points="9 18 15 12 9 6"></polyline>
              </svg>
            </a>
          </div>
        `;
      }).join('');
    }

    if (mobileSubmenu) {
      mobileSubmenu.innerHTML = NAVBAR_PRODUCT_CATEGORIES.map(cat => {
        const catUrl = `${baseProductsDir}${cat.path}`;
        const isProductsRoot = cat.slug === 'products';
        const isActive = isProductsRoot
          ? (currentPath.endsWith('/products') || currentPath.endsWith('/products/') || currentPath.endsWith('/products/index.html'))
          : (!currentPath.endsWith('/products/index.html') && currentPath.includes(`/${cat.slug}`));
        return `
          <a href="${catUrl}" class="om-mobile-sublink ${isActive ? 'is-active' : ''}">
            ${cat.name}
          </a>
        `;
      }).join('');
    }
  }

  function syncCertificatesDropdowns() {
    const certItem = document.querySelector('.om-nav-item-dropdown[data-page="certificates"]');
    const certTrigger = certItem ? certItem.querySelector('.om-dropdown-trigger') : null;
    const certMenu = certItem ? certItem.querySelector('.om-dropdown-menu') : null;
    const mobileCertSubmenu = document.querySelector('.om-mobile-nav-item[data-page="certificates"] .om-mobile-submenu');

    let certPageHref = 'pages/certificates/index.html';
    if (certTrigger) {
      certPageHref = certTrigger.getAttribute('href') || certPageHref;
    } else {
      const fallbackLink = document.querySelector('.om-nav-item[data-page="certificates"] a');
      if (fallbackLink) {
        certPageHref = fallbackLink.getAttribute('href') || certPageHref;
      }
    }

    // Derive reliable site root prefix from the navbar logo link
    const logoLink = document.querySelector('.om-logo-link');
    const logoHref = logoLink ? logoLink.getAttribute('href') || 'index.html' : 'index.html';
    const rootPrefix = logoHref.replace(/index\.html$/, '');

    const isCertActive = currentPath.includes('/certificates');

    const renderLinkHref = (item) => {
      if (item.isPdf) {
        return `${rootPrefix}${item.path}`;
      }
      return `${certPageHref}${item.hash || ''}`;
    };

    if (certMenu) {
      certMenu.innerHTML = NAVBAR_CERTIFICATES.map((item, idx) => {
        const href = renderLinkHref(item);
        const activeClass = !item.isPdf && isCertActive && idx === 0 ? 'is-active' : '';
        const targetAttrs = item.isPdf ? ' target="_blank" rel="noopener noreferrer"' : '';
        return `
          <div class="om-dropdown-item" role="none">
            <a href="${href}" class="om-dropdown-link ${activeClass}" role="menuitem"${targetAttrs}>
              <span>${item.name}</span>
              <svg class="om-dropdown-arrow" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                <polyline points="9 18 15 12 9 6"></polyline>
              </svg>
            </a>
          </div>
        `;
      }).join('');
    }

    if (mobileCertSubmenu) {
      mobileCertSubmenu.innerHTML = NAVBAR_CERTIFICATES.map((item, idx) => {
        const href = renderLinkHref(item);
        const activeClass = !item.isPdf && isCertActive && idx === 0 ? 'is-active' : '';
        const targetAttrs = item.isPdf ? ' target="_blank" rel="noopener noreferrer"' : '';
        return `
          <a href="${href}" class="om-mobile-sublink ${activeClass}"${targetAttrs}>
            ${item.name}
          </a>
        `;
      }).join('');
    }
  }

  syncProductsDropdowns();
  syncCertificatesDropdowns();

  // =========================================================================
  // 2. Smooth Hover with Anti-Flicker Grace Period (All Desktop Dropdowns)
  // =========================================================================
  dropdownItems.forEach((dropdownItem) => {
    const dropdownTrigger = dropdownItem.querySelector('.om-dropdown-trigger');
    let closeTimer = null;

    function openDropdown() {
      if (closeTimer) {
        clearTimeout(closeTimer);
        closeTimer = null;
      }
      // Close sibling dropdowns immediately
      dropdownItems.forEach((other) => {
        if (other !== dropdownItem) {
          other.classList.remove('is-open');
          const otherTrig = other.querySelector('.om-dropdown-trigger');
          if (otherTrig) otherTrig.setAttribute('aria-expanded', 'false');
        }
      });

      dropdownItem.classList.add('is-open');
      if (dropdownTrigger) {
        dropdownTrigger.setAttribute('aria-expanded', 'true');
      }
    }

    function scheduleClose() {
      if (closeTimer) {
        clearTimeout(closeTimer);
      }
      closeTimer = setTimeout(() => {
        dropdownItem.classList.remove('is-open');
        if (dropdownTrigger) {
          dropdownTrigger.setAttribute('aria-expanded', 'false');
        }
        closeTimer = null;
      }, 180);
    }

    dropdownItem.addEventListener('mouseenter', openDropdown);
    dropdownItem.addEventListener('mouseleave', scheduleClose);

    dropdownItem.addEventListener('focusin', openDropdown);
    dropdownItem.addEventListener('focusout', (e) => {
      if (!dropdownItem.contains(e.relatedTarget)) {
        scheduleClose();
      }
    });
  });

  // =========================================================================
  // 3. Sticky Header Scroll Effect
  // =========================================================================
  let ticking = false;
  function updateScrollState() {
    if (window.scrollY > 20) {
      header.classList.add('is-scrolled');
    } else {
      header.classList.remove('is-scrolled');
    }
    ticking = false;
  }

  window.addEventListener('scroll', function () {
    if (!ticking) {
      window.requestAnimationFrame(updateScrollState);
      ticking = true;
    }
  }, { passive: true });

  updateScrollState();

  // =========================================================================
  // 4. Mobile Drawer Open / Close
  // =========================================================================
  function openMobileMenu() {
    if (!drawer || !backdrop || !hamburger) return;
    hamburger.classList.add('is-active');
    hamburger.setAttribute('aria-expanded', 'true');
    drawer.classList.add('is-active');
    backdrop.classList.add('is-active');
    document.body.style.overflow = 'hidden';
    document.documentElement.style.overflow = 'hidden';
  }

  function closeMobileMenu() {
    if (!drawer || !backdrop || !hamburger) return;
    hamburger.classList.remove('is-active');
    hamburger.setAttribute('aria-expanded', 'false');
    drawer.classList.remove('is-active');
    backdrop.classList.remove('is-active');
    document.body.style.overflow = '';
    document.documentElement.style.overflow = '';
  }

  if (hamburger) {
    hamburger.addEventListener('click', function (e) {
      e.stopPropagation();
      const isOpen = drawer && drawer.classList.contains('is-active');
      if (isOpen) {
        closeMobileMenu();
      } else {
        openMobileMenu();
      }
    });
  }

  if (closeBtn) {
    closeBtn.addEventListener('click', function (e) {
      e.stopPropagation();
      closeMobileMenu();
    });
  }

  if (backdrop) {
    backdrop.addEventListener('click', function () {
      closeMobileMenu();
    });
  }

  document.addEventListener('click', function (e) {
    const link = e.target.closest('.om-mobile-nav-link, .om-mobile-sublink, .om-mobile-btn-quote');
    if (link) {
      closeMobileMenu();
    }
  });

  // =========================================================================
  // 5. Mobile Accordions Toggle (Products & Certificates)
  // =========================================================================
  accordionItems.forEach((accordionItem) => {
    const accordionBtn = accordionItem.querySelector('.om-mobile-accordion-btn');
    if (!accordionBtn) return;

    accordionBtn.addEventListener('click', function (e) {
      e.preventDefault();
      e.stopPropagation();
      const isExpanded = accordionItem.classList.toggle('is-expanded');
      accordionBtn.setAttribute('aria-expanded', isExpanded ? 'true' : 'false');
    });

    const pageType = accordionItem.dataset.page;
    if ((pageType === 'products' && currentPath.includes('/products')) ||
        (pageType === 'certificates' && currentPath.includes('/certificates'))) {
      accordionItem.classList.add('is-expanded');
      accordionBtn.setAttribute('aria-expanded', 'true');
    }
  });

  // =========================================================================
  // 6. Escape Key Handler
  // =========================================================================
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') {
      if (drawer && drawer.classList.contains('is-active')) {
        closeMobileMenu();
      }
      dropdownItems.forEach((item) => {
        item.classList.remove('is-open');
        const trig = item.querySelector('.om-dropdown-trigger');
        if (trig) trig.setAttribute('aria-expanded', 'false');
      });
    }
  });

  // =========================================================================
  // 7. Active Navigation State Detection
  // =========================================================================
  const navItems = document.querySelectorAll('.om-nav-item');
  const mobileItems = document.querySelectorAll('.om-mobile-nav-item');

  function setActiveItem(pageId) {
    navItems.forEach(item => {
      if (item.dataset.page === pageId) {
        item.classList.add('is-active');
      } else {
        item.classList.remove('is-active');
      }
    });

    mobileItems.forEach(item => {
      if (item.dataset.page === pageId) {
        item.classList.add('is-active');
      } else {
        item.classList.remove('is-active');
      }
    });
  }

  if (currentPath.includes('/about')) {
    setActiveItem('about');
  } else if (currentPath.includes('/products')) {
    setActiveItem('products');
  } else if (currentPath.includes('/certificates')) {
    setActiveItem('certificates');
  } else if (currentPath.includes('/contact')) {
    setActiveItem('contact');
  } else if (currentPath.includes('/get-quote')) {
    setActiveItem('get-quote');
  } else {
    setActiveItem('home');
  }
}

// Initialize on DOM ready
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initNavbar);
} else {
  initNavbar();
}

// Expose globally for manual re-init if needed
if (typeof window !== 'undefined') {
  window.OMNavbar = {
    init: initNavbar,
    categories: NAVBAR_PRODUCT_CATEGORIES,
    certificates: NAVBAR_CERTIFICATES
  };
}
