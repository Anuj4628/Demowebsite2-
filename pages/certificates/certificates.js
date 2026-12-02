/**
 * OM BOTTLES MFG COMPANY — CERTIFICATES PAGE INTERACTIONS
 * Features:
 *  - Multi-page certificate preview modal with Prev/Next navigation
 *  - GSTIN copy-to-clipboard button feedback
 */

export function initCertificatesPage() {
  const modal = document.getElementById('certLightboxModal');
  const modalImg = document.getElementById('certModalImg');
  const modalTitle = document.getElementById('certModalTitle');
  const closeBtn = document.getElementById('certModalClose');
  const prevBtn = document.getElementById('certModalPrev');
  const nextBtn = document.getElementById('certModalNext');
  const pageCards = Array.from(document.querySelectorAll('.om-cert-page-card'));

  let activeIndex = 0;

  function showPage(idx) {
    if (pageCards.length === 0 || !modalImg || !modalTitle) return;
    activeIndex = (idx + pageCards.length) % pageCards.length;
    const card = pageCards[activeIndex];
    const src = card.getAttribute('data-full-src') || '';
    const title = card.getAttribute('data-page-title') || `Certificate Page ${activeIndex + 1}`;
    modalImg.src = src;
    modalImg.alt = title;
    modalTitle.textContent = title;
  }

  function openModal(idx) {
    if (!modal) return;
    showPage(idx);
    modal.classList.add('is-open');
    modal.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
  }

  function closeModal() {
    if (!modal) return;
    modal.classList.remove('is-open');
    modal.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  }

  pageCards.forEach((card, idx) => {
    card.addEventListener('click', () => openModal(idx));
  });

  if (closeBtn) closeBtn.addEventListener('click', closeModal);
  if (prevBtn) prevBtn.addEventListener('click', () => showPage(activeIndex - 1));
  if (nextBtn) nextBtn.addEventListener('click', () => showPage(activeIndex + 1));

  if (modal) {
    modal.addEventListener('click', (e) => {
      if (e.target === modal) closeModal();
    });
  }

  document.addEventListener('keydown', (e) => {
    if (!modal || !modal.classList.contains('is-open')) return;
    if (e.key === 'Escape') closeModal();
    if (e.key === 'ArrowLeft') showPage(activeIndex - 1);
    if (e.key === 'ArrowRight') showPage(activeIndex + 1);
  });

  // Copy GSTIN button
  const copyBtn = document.getElementById('copyGstinBtn');
  if (copyBtn) {
    copyBtn.addEventListener('click', async () => {
      const value = copyBtn.getAttribute('data-copy') || '';
      if (!value) return;
      try {
        await navigator.clipboard.writeText(value);
        const orig = copyBtn.textContent;
        copyBtn.textContent = 'Copied!';
        setTimeout(() => {
          copyBtn.textContent = orig;
        }, 1600);
      } catch {
        // Fallback ignored if clipboard blocked
      }
    });
  }
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initCertificatesPage);
} else {
  initCertificatesPage();
}
