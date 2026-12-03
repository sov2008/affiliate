// Spotlight Tab Switching Logic
  document.querySelectorAll('.spotlight-tab-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const target = btn.getAttribute('data-spotlight-tab');

      // Update button visual states
      document.querySelectorAll('.spotlight-tab-btn').forEach(b => {
        const isActive = b === btn;
        b.setAttribute('aria-selected', isActive ? 'true' : 'false');
        b.classList.toggle('is-active', isActive);
        b.classList.toggle('text-slate-600', !isActive);
        b.classList.toggle('dark:text-slate-300', !isActive);
      });

      // Show target panel
      const panels = {
        'products': document.getElementById('tabContentProducts'),
        'expiring': document.getElementById('tabContentExpiring'),
        'software': document.getElementById('tabContentSoftware')
      };

      Object.entries(panels).forEach(([key, panel]) => {
        if (!panel) return;
        if (key === target) {
          panel.classList.remove('hidden');
        } else {
          panel.classList.add('hidden');
        }
      });
    });
  });

  // Dynamic Product Carousel & Geo-matching
  (function initProductRotation() {
    let currentPage = 0;
    const pageSize = 4;
    let visiblePool = [];

    const allProductCards = Array.from(document.querySelectorAll('.spotlight-product-card'));
    const prevBtn = document.getElementById('spotlightProductPrevBtn');
    const nextBtn = document.getElementById('spotlightProductNextBtn');
    const indicator = document.getElementById('spotlightProductPageIndicator');
    const matchCount = document.getElementById('spotlightProductMatchCount');
    const emptyState = document.getElementById('spotlightNoProducts');

    function getSelection() {
      let reg = 'GLOBAL';
      let lang = 'en';
      try {
        reg = localStorage.getItem('promoradar_selected_region') || 'GLOBAL';
        lang = localStorage.getItem('promoradar_lang') || 'en';
      } catch (e) {}

      return { reg: reg.toUpperCase(), lang: lang.toLowerCase() };
    }

    function matchesRegion(card, reg) {
      const regions = (card.getAttribute('data-regions') || '')
        .split(',')
        .map(region => region.trim().toUpperCase())
        .filter(Boolean);

      if (regions.length === 0) return false;
      if (!reg || reg === 'ALL' || reg === 'GLOBAL') return true;
      return regions.includes(reg) || regions.includes('GLOBAL');
    }

    function matchingCards(cards, reg, lang) {
      const regional = cards.filter(card => matchesRegion(card, reg));
      const localized = regional.filter(card => (card.getAttribute('data-lang') || 'en').toLowerCase() === lang);
      if (lang === 'en' || localized.length >= pageSize) return localized;

      const englishFallback = regional.filter(card =>
        (card.getAttribute('data-lang') || 'en').toLowerCase() === 'en'
        && (card.getAttribute('data-regions') || '').split(',').map(value => value.trim().toUpperCase()).includes('GLOBAL')
      );
      return localized.concat(englishFallback.slice(0, pageSize - localized.length));
    }

    function calculatePool() {
      const { reg, lang } = getSelection();
      visiblePool = matchingCards(allProductCards, reg, lang);
      currentPage = 0;
      renderPage();
    }

    function renderPage() {
      const totalPages = Math.ceil(visiblePool.length / pageSize);
      if (currentPage >= totalPages) currentPage = 0;
      if (currentPage < 0) currentPage = totalPages - 1;

      const start = currentPage * pageSize;
      const end = start + pageSize;
      const currentCardsSet = new Set(visiblePool.slice(start, end));

      allProductCards.forEach(card => {
        if (currentCardsSet.has(card)) {
          card.classList.remove('hidden');
        } else {
          card.classList.add('hidden');
        }
      });

      if (indicator) {
        indicator.textContent = totalPages ? `${currentPage + 1} / ${totalPages}` : '0 / 0';
      }
      if (matchCount) matchCount.textContent = `${visiblePool.length} available`;
      emptyState?.classList.toggle('hidden', visiblePool.length > 0);
      if (prevBtn) prevBtn.disabled = totalPages <= 1;
      if (nextBtn) nextBtn.disabled = totalPages <= 1;
    }

    if (prevBtn) {
      prevBtn.addEventListener('click', () => {
        currentPage--;
        renderPage();
      });
    }

    if (nextBtn) {
      nextBtn.addEventListener('click', () => {
        currentPage++;
        renderPage();
      });
    }

    // Auto rotate products smoothly every 7 seconds when active tab is visible
    setInterval(() => {
      const productsPanel = document.getElementById('tabContentProducts');
      if (visiblePool.length > pageSize && productsPanel && !productsPanel.classList.contains('hidden') && !document.hidden) {
        currentPage++;
        renderPage();
      }
    }, 7000);

    calculatePool();
    window.addEventListener('promoradar_region_changed', calculatePool);
    window.addEventListener('promoradar_lang_changed', calculatePool);
  })();

  // Dynamic Geo & Language filtering for Expiring Soon cards
  function syncSpotlightFilters() {
    let reg = 'GLOBAL';
    let lang = 'en';
    try {
      reg = localStorage.getItem('promoradar_selected_region') || 'GLOBAL';
      lang = localStorage.getItem('promoradar_lang') || 'en';
    } catch (e) {}

    const allCards = Array.from(document.querySelectorAll('.spotlight-expiring-card'));
    const regional = allCards.filter(card => {
      const regions = (card.getAttribute('data-regions') || '')
        .split(',')
        .map(value => value.trim().toUpperCase())
        .filter(Boolean);
      if (regions.length === 0) return false;
      if (reg && reg !== 'ALL' && reg !== 'GLOBAL' && !regions.includes(reg.toUpperCase()) && !regions.includes('GLOBAL')) return false;
      return true;
    });
    const localized = regional.filter(card => (card.getAttribute('data-lang') || 'en').toLowerCase() === lang.toLowerCase());
    const matchingRegional = localized.slice(0, 4);

    if (lang.toLowerCase() !== 'en' && matchingRegional.length < 4) {
      const fallback = regional.filter(card =>
        (card.getAttribute('data-lang') || 'en').toLowerCase() === 'en'
        && (card.getAttribute('data-regions') || '').split(',').map(value => value.trim().toUpperCase()).includes('GLOBAL')
      );
      matchingRegional.push(...fallback.slice(0, 4 - matchingRegional.length));
    }

    allCards.forEach(card => {
      if (matchingRegional.includes(card)) {
        card.classList.remove('hidden');
      } else {
        card.classList.add('hidden');
      }
    });
    const countEl = document.getElementById('spotlightExpiringMatchCount');
    if (countEl) countEl.textContent = `${matchingRegional.length} available`;
    document.getElementById('spotlightNoExpiringDeals')?.classList.toggle('hidden', matchingRegional.length > 0);
  }

  document.querySelectorAll('.spotlight-reset-worldwide').forEach(button => {
    button.addEventListener('click', () => {
      try {
        localStorage.setItem('promoradar_selected_region', 'GLOBAL');
      } catch (e) {}
      window.dispatchEvent(new CustomEvent('promoradar_region_changed', { detail: { region: 'GLOBAL' } }));
    });
  });

  syncSpotlightFilters();
  window.addEventListener('promoradar_region_changed', syncSpotlightFilters);
  window.addEventListener('promoradar_lang_changed', syncSpotlightFilters);