
    const PLACEHOLDER_CODE_TOKENS = new Set([
      'AUTO', 'NONE', 'NO_CODE', 'N/A', 'DEAL', 'ACTIVATE', 'CLICK', 'SPECIAL DEAL',
      'ACTIVATE DEAL', 'НЕ НУЖЕН', 'NOT REQUIRE', 'LASTDEAL', 'NO CODE', 'NOT REQUIRED'
    ]);
    function isValidPromoCode(code) {
      if (!code) return false;
      const trimmed = code.trim().toUpperCase();
      if (trimmed.length === 0) return false;
      if (PLACEHOLDER_CODE_TOKENS.has(trimmed)) return false;
      if (trimmed.includes('ACTIVATE') || trimmed.includes('DEAL') || trimmed.includes('REQUIRE')) return false;
      return true;
    }
const categoriesRegistry = [{"slug":"privacy-security","name":"Privacy, VPN & Cybersecurity","categoryName":"Privacy & Security","icon":"🛡️"},{"slug":"gaming-software","name":"Gaming, Media & Software","categoryName":"Gaming & Software","icon":"🎮"},{"slug":"home-appliances","name":"Home, Garden & Appliances","categoryName":"Home & Living","icon":"🏡"},{"slug":"fashion-apparel","name":"Fashion, Apparel & Shoes","categoryName":"Fashion","icon":"👕"},{"slug":"travel-vacations","name":"Travel, Flights & Booking","categoryName":"Travel & Vacations","icon":"✈️"},{"slug":"electronics-gadgets","name":"Electronics, Tech & Gadgets","categoryName":"Electronics","icon":"💻"},{"slug":"automotive-parts","name":"Automotive, Parts & Accessories","categoryName":"Automotive","icon":"🚗"},{"slug":"food-delivery","name":"Food, Groceries & Delivery","categoryName":"Food & Groceries","icon":"☕"},{"slug":"office-business","name":"Office, SaaS & Business","categoryName":"Office & Business","icon":"📦"}];
const baseUrl = "";


    // State & Interactive Logic
    let currentCategory = 'ALL';
    let currentRegion = 'ALL';
    let currentLang = 'en';
    try {
      const storedReg = localStorage.getItem('promoradar_selected_region');
      if (storedReg) currentRegion = storedReg;
      const storedLang = localStorage.getItem('promoradar_lang');
      if (storedLang) currentLang = storedLang;
    } catch (e) {}
    let currentType = 'ALL';
    let currentStore = null;
    let searchQuery = '';
    let savedDeals = JSON.parse(localStorage.getItem('promoradar_saved_deals') || '[]');

    let cards = Array.from(document.querySelectorAll('.deal-grid-card'));
    let currentLoadedPage = 1;
    let totalPagesCount = 56;
    let totalCatalogDeals = 1161;
    let isLoadingChunk = false;
    let activeLoadRunId = 0;
    let revealAllAbortController = null;
    let revealAllRunId = 0;
    function cancelRevealAll() {
      revealAllRunId++;
      activeLoadRunId++;
      if (revealAllAbortController) {
        revealAllAbortController.abort();
        revealAllAbortController = null;
      }
      isLoadingChunk = false;
      const loadBtn = document.getElementById('loadMoreDealsBtn');
      if (loadBtn) {
        loadBtn.disabled = false;
        loadBtn.removeAttribute('aria-busy');
        loadBtn.style.pointerEvents = '';
      }
    }

    function beginLoadLock(btn, loadingText) {
      const runId = ++activeLoadRunId;
      isLoadingChunk = true;
      const labelSpan = btn?.querySelector('span:nth-child(1)');
      const originalText = labelSpan ? labelSpan.textContent : `Load Next ${PAGE_SIZE} Deals`;
      if (labelSpan && loadingText) labelSpan.textContent = loadingText;
      if (btn) {
        btn.disabled = true;
        btn.setAttribute('aria-busy', 'true');
        btn.style.pointerEvents = 'none';
      }
      return { runId, originalText, labelSpan };
    }

    function endLoadLock(runId, btn, restoreText) {
      if (activeLoadRunId !== runId) return;
      isLoadingChunk = false;
      if (btn) {
        btn.disabled = false;
        btn.removeAttribute('aria-busy');
        btn.style.pointerEvents = '';
        if (restoreText) {
          const labelSpan = btn.querySelector('span:nth-child(1)');
          if (labelSpan) labelSpan.textContent = restoreText;
        }
      }
    }

    async function fetchChunkJson(url, signal) {
      let res;
      try {
        res = await fetch(url, signal ? { signal } : undefined);
      } catch (err) {
        if (err && err.name === 'AbortError') throw err;
        console.error('[Pagination] Network/blocked fetch error:', { url, error: err?.message || String(err) });
        const blockedErr = new Error(err?.message || 'Network error');
        blockedErr.userMessage = 'Request blocked by browser extension or offline. Disable adblocker or retry.';
        throw blockedErr;
      }
      const contentType = res.headers.get('content-type') || '';
      if (!res.ok) {
        console.error('[Pagination] HTTP error:', { url, status: res.status, contentType });
        const httpErr = new Error(`HTTP ${res.status} for ${url}`);
        httpErr.userMessage = (res.status === 403 || res.status === 429 || res.status === 503)
          ? `Access temporarily blocked (${res.status}). Please retry.`
          : `Unable to load offers (HTTP ${res.status}).`;
        throw httpErr;
      }
      if (!contentType.includes('application/json')) {
        console.error('[Pagination] Non-JSON response:', { url, status: res.status, contentType });
        const challengeErr = new Error(`Unexpected content-type "${contentType}" for ${url}`);
        challengeErr.userMessage = 'Verification challenge or HTML returned. Please retry.';
        throw challengeErr;
      }
      return res.json();
    }

    function appendUniqueChunkHtml(html) {
      if (!gridContainer || !html) return 0;
      const existingIds = new Set(
        Array.from(gridContainer.querySelectorAll('.deal-grid-card'))
          .map(el => el.getAttribute('data-deal-id') || el.id)
          .filter(Boolean)
      );
      const temp = document.createElement('div');
      temp.innerHTML = html;
      let added = 0;
      Array.from(temp.children).forEach(child => {
        const id = child.getAttribute('data-deal-id') || child.id;
        if (!id || !existingIds.has(id)) {
          if (id) existingIds.add(id);
          gridContainer.appendChild(child);
          added++;
        }
      });
      return added;
    }

    function getVisibleCardsCount() {
      return cards.filter(c =>
        !c.classList.contains('hidden') &&
        c.dataset.contextHidden !== 'true' &&
        c.dataset.baseHidden !== 'true'
      ).length;
    }

    async function backfillGeoSlots(targetVisible, isCategory, runId) {
      if (searchQuery.trim()) return;
      let extraChunks = 0;
      const MAX_EXTRA_CHUNKS = 1;
      while (extraChunks < MAX_EXTRA_CHUNKS && getVisibleCardsCount() < targetVisible) {
        if (runId !== activeLoadRunId) break;
        if (isCategory) {
          const catSlug = DATA_CAT_TO_SLUG[currentCategory];
          if (!catSlug || currentCategoryPage >= currentCategoryTotalPages) break;
          const nextPage = currentCategoryPage + 1;
          const cacheKey = `${catSlug}-${nextPage}`;
          let chunkData = categoryChunksCache.get(cacheKey);
          if (!chunkData) {
            chunkData = await fetchChunkJson(`/api/category-chunks/${catSlug}/${nextPage}.json`);
            categoryChunksCache.set(cacheKey, chunkData);
          }
          if (!chunkData || !chunkData.html) break;
          appendUniqueChunkHtml(chunkData.html);
          currentCategoryPage = nextPage;
          reinitializeGridInteractions();
        } else {
          if (currentLoadedPage >= totalPagesCount) break;
          const nextPage = currentLoadedPage + 1;
          const data = await fetchChunkJson(`/api/deals-chunks/${nextPage}.json`);
          if (!data || !data.html) break;
          appendUniqueChunkHtml(data.html);
          currentLoadedPage = nextPage;
          if (gridContainer?.dataset) gridContainer.dataset.loadedPage = String(currentLoadedPage);
          reinitializeGridInteractions();
        }
        extraChunks++;
      }
    }

    // Cache initial SSR Page 1 HTML (0ms instant switch back to 'ALL')
    let initialPage1Html = '';
    const gridContainer = document.getElementById('dealsGridContainer');
    if (gridContainer) {
      initialPage1Html = gridContainer.innerHTML;
      if (gridContainer.dataset.totalPages) totalPagesCount = parseInt(gridContainer.dataset.totalPages, 10) || totalPagesCount;
      if (gridContainer.dataset.totalDeals) totalCatalogDeals = parseInt(gridContainer.dataset.totalDeals, 10) || totalCatalogDeals;
      if (gridContainer.dataset.loadedPage) currentLoadedPage = parseInt(gridContainer.dataset.loadedPage, 10) || 1;
    }

    // Category chunks cache: slug -> Array of chunk objects
    const categoryChunksCache = new Map();
    let currentCategoryPage = 1;
    let currentCategoryTotalPages = 1;
    let currentCategoryTotalDeals = 0;

    // Full catalog compact search index
    let fullCatalogDeals = null;
    let isFullCatalogLoading = false;
    let searchMatchingDeals = [];
    let searchCurrentPage = 1;

    // Category mapping to URL slug
    const DATA_CAT_TO_SLUG = {
      'BLACK_FRIDAY': 'black-friday',
      'Privacy & Security': 'privacy-security',
      'Gaming, Media & Software': 'gaming-software',
      'Web Hosting & Domains': 'web-hosting',
      'Travel & Tours': 'travel-tours',
      'Electronics & Gadgets': 'electronics-gadgets',
      'Home & Living': 'home-living',
      'Fashion & Apparel': 'fashion-apparel',
      'Beauty & Fragrances': 'beauty-fragrances',
      'Eyewear & Health': 'eyewear-health',
      'Auto, Dashcams & Mobility': 'auto-mobility',
      'Food, Beverage & Nutrition': 'food-beverage',
      'Insurance & Finance': 'insurance-finance',
      'Education & Learning': 'education-learning',
      'Kids & Toys': 'kids-toys',
      'Dating & Lifestyle': 'dating-lifestyle',
      'E-Commerce & Wholesale': 'ecommerce-wholesale'
    };
    const emptyState = document.getElementById('mainDealsEmptyState');
    const countBadge = document.getElementById('dealsGridCount');
    const storeBadge = document.getElementById('activeStoreFilterBadge');
    const storeText = document.getElementById('activeStoreFilterText');
    const savedBadge = document.getElementById('savedCountBadge');

    function updateSavedBadge() {
      if (savedBadge) savedBadge.textContent = savedDeals.length;
      document.querySelectorAll('.deal-save-btn').forEach(btn => {
        const id = btn.getAttribute('data-save-id');
        if (savedDeals.includes(id)) {
          btn.classList.add('text-rose-500', 'bg-rose-50', 'border-rose-200');
          btn.classList.remove('text-slate-400');
        } else {
          btn.classList.remove('text-rose-500', 'bg-rose-50', 'border-rose-200');
          btn.classList.add('text-slate-400');
        }
      });
    }

    function showToast(msg) {
      const toast = document.getElementById('globalToast');
      const text = document.getElementById('globalToastMessage');
      if (!toast || !text) return;
      text.textContent = msg;
      toast.classList.remove('hidden');
      toast.classList.add('flex');
      clearTimeout(window.__toastTimer);
      window.__toastTimer = setTimeout(() => {
        toast.classList.add('hidden');
        toast.classList.remove('flex');
      }, 2500);
    }

    const CORE_VERTICAL_MAP = {
      'Privacy & Security': ['Privacy & Security'],
      'Gaming, Media & Software': ['Gaming, Media & Software'],
      'Web Hosting & Domains': ['Web Hosting & Domains'],
      'Travel & Tours': ['Travel & Tours'],
      'Electronics & Gadgets': ['Electronics & Gadgets'],
      'Home & Living': ['Home & Living'],
      'Fashion & Apparel': ['Fashion & Apparel'],
      'Beauty & Fragrances': ['Beauty & Fragrances'],
      'Eyewear & Health': ['Eyewear & Health'],
      'Auto, Dashcams & Mobility': ['Auto, Dashcams & Mobility'],
      'Food, Beverage & Nutrition': ['Food, Beverage & Nutrition'],
      'Insurance & Finance': ['Insurance & Finance'],
      'Education & Learning': ['Education & Learning'],
      'Kids & Toys': ['Kids & Toys'],
      'Dating & Lifestyle': ['Dating & Lifestyle'],
      'E-Commerce & Wholesale': ['E-Commerce & Wholesale']
    };

    const PAGE_SIZE = Number(gridContainer?.dataset.pageSize) || 16;
    let visibleLimit = PAGE_SIZE;

    function escapeHtml(str) {
      if (!str) return '';
      return String(str)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
    }

    function getRegionCodes(value) {
      const regions = Array.isArray(value) ? value : String(value || '').split(',');
      return regions.map(region => String(region).trim().toUpperCase()).filter(Boolean);
    }

    function isRegionCompatible(regions) {
      if (regions.length === 0) return false;
      if (!currentRegion || currentRegion === 'ALL' || currentRegion === 'GLOBAL') return true;
      return regions.includes(currentRegion.toUpperCase()) || regions.includes('GLOBAL');
    }

    function filterDealsByContext(deals) {
      const regional = deals.filter(deal => isRegionCompatible(getRegionCodes(deal.reg)));
      const localized = regional.filter(deal => (deal.l || 'en').toLowerCase() === currentLang.toLowerCase());
      if (currentLang === 'en' || localized.length >= PAGE_SIZE) return localized;

      const englishFallback = regional.filter(deal =>
        (deal.l || 'en').toLowerCase() === 'en'
        && (getRegionCodes(deal.reg).includes('GLOBAL') || deal.langFallback === true)
      );
      return localized.concat(englishFallback.slice(0, PAGE_SIZE - localized.length));
    }

    function applyContextFilters() {
      const regional = cards.filter(card => isRegionCompatible(getRegionCodes(card.getAttribute('data-regions'))));
      const localized = regional.filter(card => (card.getAttribute('data-lang') || 'en').toLowerCase() === currentLang.toLowerCase());
      const contextMatches = currentLang === 'en' || localized.length >= PAGE_SIZE
        ? localized
        : localized.concat(regional.filter(card =>
          (card.getAttribute('data-lang') || 'en').toLowerCase() === 'en'
          && (getRegionCodes(card.getAttribute('data-regions')).includes('GLOBAL')
            || card.getAttribute('data-lang-fallback') === 'true')
        ).slice(0, PAGE_SIZE - localized.length));
      const visibleCards = new Set(contextMatches);

      cards.forEach(card => {
        if (card.dataset.baseHidden === undefined) {
          card.dataset.baseHidden = card.classList.contains('hidden') ? 'true' : 'false';
        }
        const contextHidden = !visibleCards.has(card);
        card.dataset.contextHidden = contextHidden ? 'true' : 'false';
        card.classList.toggle('hidden', contextHidden || card.dataset.baseHidden === 'true');
      });

      const contextActive = currentLang !== 'en'
        || (currentRegion !== 'ALL' && currentRegion !== 'GLOBAL')
        || cards.some(card => getRegionCodes(card.getAttribute('data-regions')).length === 0);
      const visibleCount = cards.filter(card => card.dataset.contextHidden !== 'true').length;
      const summary = document.getElementById('contextPaginationSummary');
      const defaultSummary = document.getElementById('paginationProgressText');
      const resetRegionBtn = document.getElementById('resetRegionToWorldwideBtn');
      const contextEmptyState = document.getElementById('contextFilteredEmptyState');
      const progressBar = document.getElementById('paginationProgressBar');

      summary?.classList.toggle('hidden', !contextActive);
      if (summary && contextActive) {
        summary.textContent = `${visibleCount} matching offers currently loaded`;
      }
      defaultSummary?.classList.toggle('hidden', contextActive);
      progressBar?.parentElement?.classList.toggle('hidden', contextActive);
      if (countBadge && contextActive) {
        countBadge.textContent = `${visibleCount} matching offers loaded`;
      }
      resetRegionBtn?.classList.toggle('hidden', currentRegion.toUpperCase() === 'ALL' || currentRegion.toUpperCase() === 'GLOBAL');
      contextEmptyState?.classList.toggle('hidden', !contextActive || visibleCount > 0);
      if (contextActive && visibleCount === 0) {
        emptyState?.classList.add('hidden');
      } else if (contextActive) {
        emptyState?.classList.add('hidden');
      }
    }

    function reinitializeGridInteractions() {
      // Re-query deal cards in DOM
      cards = Array.from(document.querySelectorAll('.deal-grid-card'));
      applyContextFilters();

      // Trigger i18n translation hook on new cards
      if (typeof window.__applyPromoRadarTranslations === 'function') {
        window.__applyPromoRadarTranslations();
      }

      // Update saved buttons state
      updateSavedBadge();

      // Trigger smooth images on newly added cards
      if (typeof window.initSmoothImages === 'function') {
        window.initSmoothImages();
      } else {
        document.querySelectorAll('#dealsGridContainer img').forEach(img => {
          if (img.complete && img.naturalWidth > 0) {
            img.classList.remove('smooth-image-loading');
            img.classList.add('smooth-image-loaded');
            img.style.opacity = '1';
          } else {
            img.addEventListener('load', () => {
              img.classList.remove('smooth-image-loading');
              img.classList.add('smooth-image-loaded');
              img.style.opacity = '1';
            }, { once: true });
          }
        });
      }
    }

    // Render Compact Deal to full Variant 3 card HTML
    function renderCompactDealCard(deal, idx) {
      const isCode = isValidPromoCode(deal.code);
      const targetSlug = deal.slug || deal.s.toLowerCase().replace(/[^a-z0-9]/g, '-');
      const cleanName = deal.b || deal.s;
      const cleanBadge = deal.bdg || (isCode ? 'PROMO' : 'DEAL');
      const storeLetter = (cleanName || 'D').charAt(0).toUpperCase();
      const regions = getRegionCodes(deal.reg).join(',');
      const dealLang = (deal.l || 'en').toLowerCase();

      const revealPayload = {
        id: deal.id,
        title: deal.t,
        desc: deal.desc,
        code: deal.code || '',
        storeName: cleanName,
        storeSlug: targetSlug,
        domain: deal.d || '',
        badge: cleanBadge,
        affiliateUrl: deal.u || `/go/${targetSlug}`,
        expiryDate: deal.e || '',
        isEvergreen: deal.ev === true
      };
      const escapedRevealJson = escapeHtml(JSON.stringify(revealPayload));

      const actionButton = isCode ? `
        <button
          type="button"
          class="w-full h-10 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs sm:text-[13px] rounded-xl px-3 flex items-center justify-between gap-1.5 shadow-sm hover:shadow transition cursor-pointer"
          data-reveal-deal="${escapedRevealJson}"
        >
          <span>Copy Code</span>
          <span class="bg-black/25 px-1.5 py-0.5 rounded font-mono text-[11px] text-amber-300 font-bold tracking-wider">
            ···${deal.code.slice(-3)}
          </span>
        </button>
      ` : `
        <button
          type="button"
          class="w-full h-10 bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-xs sm:text-[13px] rounded-xl px-3 flex items-center justify-center gap-1.5 shadow-sm hover:shadow transition cursor-pointer"
          data-reveal-deal="${escapedRevealJson}"
        >
          <span>Activate Deal</span>
          <svg class="w-4 h-4 ml-1" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M7 17L17 7M17 7H7M17 7V17"/></svg>
        </button>
      `;

      return `
        <article
          data-deal-card
          data-deal-slug="${targetSlug}"
          class="deal-grid-card rounded-2xl p-4 flex flex-col justify-between gap-3 h-full card-hover relative overflow-hidden animate-card-entrance"
          data-store="${escapeHtml(cleanName)}"
          data-category="${escapeHtml(deal.sc || deal.c || '')}"
          data-type="${isCode ? 'code' : 'deal'}"
          data-regions="${escapeHtml(regions)}"
          data-lang="${escapeHtml(dealLang)}"
          data-deal-id="${deal.id}"
          data-search="${escapeHtml(`${cleanName} ${deal.t} ${deal.code || ''} ${deal.sc || deal.c || ''}`.toLowerCase())}"
        >
          <div>
            <div class="flex items-start gap-2.5 mb-2.5">
              <a href="/stores/${targetSlug}/" class="shrink-0 hover:opacity-90 transition" title="${escapeHtml(cleanName)}">
                <div class="w-11 h-11 rounded-xl bg-slate-900 border border-slate-700/60 p-1 flex items-center justify-center font-extrabold text-sm text-white shadow-xs">
                  ${storeLetter}
                </div>
              </a>

              <div class="flex-1 min-w-0">
                <div class="flex items-center justify-between gap-1.5 min-w-0">
                  <div class="flex items-center gap-1 min-w-0">
                    <a href="/stores/${targetSlug}/" class="text-[15px] font-bold text-slate-900 dark:text-white hover:text-indigo-600 dark:hover:text-indigo-400 transition truncate max-w-[150px]">
                      ${escapeHtml(cleanName)}
                    </a>
                  </div>

                  <button
                    type="button"
                    class="deal-save-btn w-7 h-7 rounded-xl border border-slate-200 dark:border-slate-700/80 flex items-center justify-center text-slate-400 hover:text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition cursor-pointer shrink-0 text-xs"
                    data-save-id="${deal.id}"
                    title="Save Voucher"
                    aria-label="Save Voucher"
                  >
                    ♥
                  </button>
                </div>

                <div class="flex items-center gap-1.5 text-[11px] text-slate-500 dark:text-slate-400 truncate mt-0.5">
                  <span class="truncate">${escapeHtml(deal.c || '')}</span>
                  <span>•</span>
                  <span class="font-medium shrink-0 text-emerald-600 dark:text-emerald-400">Partner offer</span>
                </div>
              </div>
            </div>

            <div class="my-2.5 flex items-center">
              <div class="card-rip-ticket theme-amber">
                <div class="card-ticket-notch card-ticket-notch-start"></div>
                <div class="card-ticket-notch card-ticket-notch-end"></div>
                <span class="text-base sm:text-lg font-black tracking-tight leading-none">${escapeHtml(cleanBadge)}</span>
                <span class="card-ticket-divider" aria-hidden="true"></span>
                <span class="text-[10px] font-mono font-bold uppercase tracking-wider opacity-90 whitespace-nowrap">${isCode ? 'VOUCHER' : 'OFFER'}</span>
              </div>
            </div>

            <h3 class="font-bold text-[14px] leading-snug line-clamp-2 mt-2 min-h-[2.5rem] text-slate-900 dark:text-white">
              <a href="/stores/${targetSlug}/" class="hover:text-indigo-600 dark:hover:text-indigo-400 transition">
                ${escapeHtml(deal.t)}
              </a>
            </h3>
            <p class="text-xs text-slate-500 dark:text-slate-400 leading-relaxed mt-1 line-clamp-3 sm:min-h-[3.75rem] font-medium">
              ${escapeHtml(deal.desc)}
            </p>
          </div>

          <div class="pt-1 mt-auto">
            <a href="/go/${targetSlug}" class="sr-only webmcp-go-link" tabindex="-1" aria-hidden="true">Activate ${escapeHtml(cleanName)} Deal</a>
            ${actionButton}
          </div>
        </article>
      `.trim();
    }

    async function loadFullCatalogDeals() {
      if (fullCatalogDeals) return fullCatalogDeals;
      if (isFullCatalogLoading) return [];
      isFullCatalogLoading = true;
      try {
        const res = await fetch('/api/deals-chunks/all-cards-compact.json');
        if (res.ok) {
          fullCatalogDeals = await res.json();
        }
      } catch (e) {
        console.warn('Failed to load compact catalog:', e);
      } finally {
        isFullCatalogLoading = false;
      }
      return fullCatalogDeals || [];
    }

    // Switch to Category Chunk View
    async function switchCategoryChunkView(catName) {
      if (!gridContainer) return;
      const catSlug = DATA_CAT_TO_SLUG[catName];

      if (!catSlug || catName === 'ALL') {
        // Restore initial Mode 1 (ALL catalog)
        gridContainer.innerHTML = initialPage1Html;
        currentLoadedPage = 1;
        currentCategory = 'ALL';
        reinitializeGridInteractions();
        updatePaginationUI(cards.length, totalCatalogDeals, false);
        return;
      }

      currentCategory = catName;
      currentCategoryPage = 1;

      // Show temporary skeleton/loading indicator if not cached
      if (!categoryChunksCache.has(catSlug + '-1')) {
        gridContainer.style.opacity = '0.6';
      }

      try {
        let chunkData;
        if (categoryChunksCache.has(catSlug + '-1')) {
          chunkData = categoryChunksCache.get(catSlug + '-1');
        } else {
          const res = await fetch(`/api/category-chunks/${catSlug}/1.json`);
          if (!res.ok) throw new Error('HTTP ' + res.status);
          chunkData = await res.json();
          categoryChunksCache.set(catSlug + '-1', chunkData);
        }

        gridContainer.innerHTML = chunkData.html || '';
        gridContainer.style.opacity = '1';
        currentCategoryTotalPages = chunkData.totalPages || 1;
        currentCategoryTotalDeals = chunkData.totalCategoryDeals || 0;

        reinitializeGridInteractions();
        if (getVisibleCardsCount() < PAGE_SIZE && currentCategoryPage < currentCategoryTotalPages) {
          const backfillRunId = activeLoadRunId;
          try {
            await backfillGeoSlots(PAGE_SIZE, true, backfillRunId);
          } catch (bfErr) {
            console.warn('[Pagination] Category backfill skipped:', bfErr?.message || bfErr);
          }
        }
        updatePaginationUI(cards.length, currentCategoryTotalDeals, true);
        showToast(`Showing ${chunkData.totalCategoryDeals} deals in ${chunkData.categoryName || catName}`);
      } catch (err) {
        console.error('Error loading category chunk:', err);
        gridContainer.style.opacity = '1';
        showToast('Unable to load category deals. Please try again.');
      }
    }

    // Load next page of Category
    async function loadNextCategoryChunk() {
      if (isLoadingChunk || !gridContainer) return;
      const catSlug = DATA_CAT_TO_SLUG[currentCategory];
      if (!catSlug || currentCategoryPage >= currentCategoryTotalPages) {
        showToast('All deals in this category have been loaded!');
        return;
      }

      const btn = document.getElementById('loadMoreDealsBtn');
      const { runId, originalText } = beginLoadLock(btn, 'Loading category deals...');
      const beforeVisible = getVisibleCardsCount();

      try {
        const nextPage = currentCategoryPage + 1;
        const cacheKey = `${catSlug}-${nextPage}`;
        let chunkData;

        if (categoryChunksCache.has(cacheKey)) {
          chunkData = categoryChunksCache.get(cacheKey);
        } else {
          const chunkUrl = `/api/category-chunks/${catSlug}/${nextPage}.json`;
          chunkData = await fetchChunkJson(chunkUrl);
          categoryChunksCache.set(cacheKey, chunkData);
        }

        if (chunkData && chunkData.html) {
          try {
            appendUniqueChunkHtml(chunkData.html);
            currentCategoryPage = nextPage;
            reinitializeGridInteractions();
            if (getVisibleCardsCount() < beforeVisible + PAGE_SIZE && currentCategoryPage < currentCategoryTotalPages) {
              try {
                await backfillGeoSlots(beforeVisible + PAGE_SIZE, true, runId);
              } catch (bfErr) {
                console.warn('[Pagination] Category backfill skipped:', bfErr?.message || bfErr);
              }
            }
            updatePaginationUI(cards.length, currentCategoryTotalDeals, true);
            showToast(`Loaded more deals in ${chunkData.categoryName || currentCategory}!`);
          } catch (renderErr) {
            console.error('Error rendering category chunk:', renderErr);
            endLoadLock(runId, btn, originalText);
            showToast('Unable to render additional category deals.');
            return;
          }
        }
      } catch (err) {
        console.error('Error loading next category chunk:', err);
        endLoadLock(runId, btn, originalText);
        showToast(err?.userMessage || 'Unable to load more category deals.');
        return;
      } finally {
        endLoadLock(runId, btn);
      }
    }

    // Execute Full-Catalog Search across compact dataset
    async function executeFullCatalogSearch(query) {
      if (!gridContainer) return;
      const q = query.toLowerCase().trim();
      const allDeals = await loadFullCatalogDeals();

      const matched = filterDealsByContext(allDeals).filter(d => {
        const titleMatch = (d.t || '').toLowerCase().includes(q);
        const storeMatch = (d.b || d.s || '').toLowerCase().includes(q);
        const codeMatch = (d.code || '').toLowerCase().includes(q);
        const descMatch = (d.desc || '').toLowerCase().includes(q);
        const catMatch = (d.sc || d.c || '').toLowerCase().includes(q);
        return titleMatch || storeMatch || codeMatch || descMatch || catMatch;
      });

      searchMatchingDeals = matched;
      searchCurrentPage = 1;

      if (matched.length === 0) {
        gridContainer.innerHTML = '';
        emptyState?.classList.remove('hidden');
        updatePaginationUI(0, 0, true);
        return;
      }

      emptyState?.classList.add('hidden');
      const firstBatch = matched.slice(0, PAGE_SIZE);
      gridContainer.innerHTML = firstBatch.map((d, i) => renderCompactDealCard(d, i)).join('\n');

      reinitializeGridInteractions();
      updatePaginationUI(firstBatch.length, matched.length, true);
    }

    function loadNextSearchBatch() {
      if (!gridContainer || searchMatchingDeals.length === 0) return;
      const startIdx = searchCurrentPage * PAGE_SIZE;
      const nextBatch = searchMatchingDeals.slice(startIdx, startIdx + PAGE_SIZE);

      if (nextBatch.length > 0) {
        gridContainer.insertAdjacentHTML('beforeend', nextBatch.map((d, i) => renderCompactDealCard(d, startIdx + i)).join('\n'));
        searchCurrentPage++;
        reinitializeGridInteractions();
        updatePaginationUI(cards.length, searchMatchingDeals.length, true);
        showToast(`Loaded ${nextBatch.length} more matching offers!`);
      } else {
        showToast('All matching offers have been loaded!');
      }
    }

    function updatePaginationUI(actuallyShown, totalCount, isFiltered) {
      const loadMoreContainer = document.getElementById('loadMoreContainer');
      if (loadMoreContainer) {
        if (actuallyShown >= totalCount || totalCount === 0) {
          loadMoreContainer.classList.add('hidden');
        } else {
          loadMoreContainer.classList.remove('hidden');
        }
      }

      applyContextFilters();
      const visibleShown = getVisibleCardsCount();

      const showingCountEl = document.getElementById('paginationShowingCount');
      if (showingCountEl) showingCountEl.textContent = String(visibleShown);

      const totalCountEl = document.getElementById('paginationTotalCount');
      if (totalCountEl) {
        totalCountEl.textContent = String(totalCount);
        if (visibleShown < cards.length) {
          totalCountEl.title = 'Total catalog offers (regional filters may hide unavailable offers)';
        } else {
          totalCountEl.removeAttribute('title');
        }
      }

      const progressBar = document.getElementById('paginationProgressBar');
      if (progressBar && totalCount > 0) {
        const pct = Math.min(100, Math.round((visibleShown / totalCount) * 100));
        progressBar.style.width = `${pct}%`;
      }

      const leftSpan = document.querySelector('#loadMoreDealsBtn span:nth-child(2)');
      const labelSpan = document.querySelector('#loadMoreDealsBtn span:nth-child(1)');
      const remaining = Math.max(0, totalCount - actuallyShown);
      const nextBatch = Math.min(PAGE_SIZE, remaining);
      if (labelSpan) labelSpan.textContent = `Load Next ${nextBatch} Deals`;
      if (leftSpan) leftSpan.textContent = `+${nextBatch}`;

      if (countBadge) countBadge.textContent = `${totalCount} partner offers`;

      if (totalCount === 0) {
        emptyState?.classList.remove('hidden');
      } else {
        emptyState?.classList.add('hidden');
      }
    }

    // Unified Filter Router
    function filterDeals() {
      cancelRevealAll();
      const q = searchQuery.toLowerCase().trim();
      const isFiltered = currentCategory !== 'ALL' || (currentRegion !== 'ALL' && currentRegion !== 'GLOBAL') || currentType !== 'ALL' || !!currentStore || !!q;

      const liveResetBtn = document.getElementById('liveResetFiltersBtn');
      if (liveResetBtn) {
        if (isFiltered) {
          liveResetBtn.classList.remove('hidden');
          liveResetBtn.classList.add('inline-flex');
        } else {
          liveResetBtn.classList.add('hidden');
          liveResetBtn.classList.remove('inline-flex');
        }
      }

      // If active search query, route to full catalog search engine
      if (q.length > 0) {
        executeFullCatalogSearch(q);
        return;
      }

      // If category filter is active (and no text search), route to category chunk view
      if (currentCategory !== 'ALL') {
        switchCategoryChunkView(currentCategory);
        return;
      }

      // Otherwise in Mode 1 (ALL catalog default view)
      if (gridContainer && gridContainer.innerHTML !== initialPage1Html && currentLoadedPage === 1) {
        gridContainer.innerHTML = initialPage1Html;
        reinitializeGridInteractions();
      }

      updatePaginationUI(cards.length, totalCatalogDeals, false);
    }

    // Async Chunk Loader for Full Catalog Pagination (Mode 1)
    async function loadNextCatalogChunk() {
      if (isLoadingChunk) return;
      if (currentLoadedPage >= totalPagesCount) {
        showToast('All partner offers are currently loaded!');
        return;
      }

      const btn = document.getElementById('loadMoreDealsBtn');
      const { runId, originalText } = beginLoadLock(btn, 'Loading partner offers...');
      const beforeVisible = getVisibleCardsCount();

      try {
        const nextPage = currentLoadedPage + 1;
        const chunkUrl = `/api/deals-chunks/${nextPage}.json`;
        const data = await fetchChunkJson(chunkUrl);

        if (data && data.html && gridContainer) {
          try {
            appendUniqueChunkHtml(data.html);
            currentLoadedPage = nextPage;
            if (gridContainer.dataset) gridContainer.dataset.loadedPage = String(currentLoadedPage);

            reinitializeGridInteractions();
            if (getVisibleCardsCount() < beforeVisible + PAGE_SIZE && currentLoadedPage < totalPagesCount) {
              try {
                await backfillGeoSlots(beforeVisible + PAGE_SIZE, false, runId);
              } catch (bfErr) {
                console.warn('[Pagination] Catalog backfill skipped:', bfErr?.message || bfErr);
              }
            }
            updatePaginationUI(cards.length, totalCatalogDeals, false);
            showToast(`Loaded ${data.itemsCount || PAGE_SIZE} more partner offers (${Math.min(currentLoadedPage * PAGE_SIZE, totalCatalogDeals)} of ${totalCatalogDeals})`);
          } catch (renderErr) {
            console.error('Error rendering deals chunk:', renderErr);
            endLoadLock(runId, btn, originalText);
            showToast('Unable to render additional deals.');
            return;
          }

          if (currentLoadedPage < totalPagesCount) {
            const prefetchUrl = `/api/deals-chunks/${currentLoadedPage + 1}.json`;
            if ('requestIdleCallback' in window) {
              window.requestIdleCallback(() => fetch(prefetchUrl).catch(() => {}));
            } else {
              setTimeout(() => fetch(prefetchUrl).catch(() => {}), 1500);
            }
          }
        }
      } catch (err) {
        console.error('Error loading deals chunk:', err);
        endLoadLock(runId, btn, originalText);
        showToast(err?.userMessage || 'Unable to load more deals. Please check your connection.');
        return;
      } finally {
        endLoadLock(runId, btn);
      }
    }

    // Unified "Load More" Action handling all 3 modes
    document.getElementById('loadMoreDealsBtn')?.addEventListener('click', () => {
      const q = searchQuery.toLowerCase().trim();
      if (q.length > 0) {
        loadNextSearchBatch();
      } else if (currentCategory !== 'ALL') {
        loadNextCategoryChunk();
      } else {
        loadNextCatalogChunk();
      }
    });

    // Reveal All Action
    document.getElementById('revealAllDealsBtn')?.addEventListener('click', async () => {
      if (isLoadingChunk) return;
      const btn = document.getElementById('revealAllDealsBtn');
      const startCategory = currentCategory;
      const startSearch = searchQuery;
      const myRunId = ++revealAllRunId;
      const ctrl = new AbortController();
      revealAllAbortController = ctrl;
      isLoadingChunk = true;
      if (btn) {
        btn.disabled = true;
        btn.style.pointerEvents = 'none';
        btn.textContent = 'Loading all...';
      }

      try {
        if (currentCategory === 'ALL' && !searchQuery) {
          while (currentLoadedPage < totalPagesCount) {
            if (ctrl.signal.aborted || currentCategory !== startCategory || searchQuery !== startSearch) break;
            try {
              const nextPage = currentLoadedPage + 1;
              const res = await fetch(`/api/deals-chunks/${nextPage}.json`, { signal: ctrl.signal });
              if (!res.ok) break;
              const data = await res.json();
              if (data && data.html && gridContainer) {
                if (ctrl.signal.aborted || currentCategory !== startCategory || searchQuery !== startSearch) break;
                gridContainer.insertAdjacentHTML('beforeend', data.html);
                currentLoadedPage = nextPage;
                reinitializeGridInteractions();
                updatePaginationUI(cards.length, totalCatalogDeals, false);
              } else {
                break;
              }
            } catch (e) {
              break;
            }
          }
        } else if (currentCategory !== 'ALL' && !searchQuery) {
          const catSlug = DATA_CAT_TO_SLUG[currentCategory];
          while (currentCategoryPage < currentCategoryTotalPages) {
            if (ctrl.signal.aborted || currentCategory !== startCategory || searchQuery !== startSearch) break;
            try {
              const nextPage = currentCategoryPage + 1;
              const res = await fetch(`/api/category-chunks/${catSlug}/${nextPage}.json`, { signal: ctrl.signal });
              if (!res.ok) break;
              const data = await res.json();
              if (data && data.html && gridContainer) {
                if (ctrl.signal.aborted || currentCategory !== startCategory || searchQuery !== startSearch) break;
                gridContainer.insertAdjacentHTML('beforeend', data.html);
                currentCategoryPage = nextPage;
                reinitializeGridInteractions();
                updatePaginationUI(cards.length, currentCategoryTotalDeals, true);
              } else {
                break;
              }
            } catch (e) {
              break;
            }
          }
        } else if (searchQuery && gridContainer && searchMatchingDeals.length > 0) {
          const startIdx = searchCurrentPage * PAGE_SIZE;
          const remaining = searchMatchingDeals.slice(startIdx);
          if (remaining.length > 0) {
            gridContainer.insertAdjacentHTML('beforeend', remaining.map((d, i) => renderCompactDealCard(d, startIdx + i)).join('\n'));
            searchCurrentPage = Math.ceil(searchMatchingDeals.length / PAGE_SIZE);
          }
        }

        if (!ctrl.signal.aborted && currentCategory === startCategory && searchQuery === startSearch) {
          reinitializeGridInteractions();
          const currentTotal = searchQuery
            ? searchMatchingDeals.length
            : (currentCategory === 'ALL' ? totalCatalogDeals : currentCategoryTotalDeals);
          updatePaginationUI(cards.length, currentTotal, currentCategory !== 'ALL' || Boolean(searchQuery));
          showToast(`All ${cards.length} partner deals revealed!`);
        }
      } finally {
        if (revealAllRunId === myRunId) {
          isLoadingChunk = false;
          revealAllAbortController = null;
        }
        if (btn) {
          btn.disabled = false;
          btn.style.pointerEvents = '';
          btn.innerHTML = '<span>Reveal All</span><span class="text-[10px] text-slate-600 dark:text-slate-300 font-mono">⌘</span>';
        }
      }
    });


    // Back to top of deals
    document.getElementById('paginationBackToTopBtn')?.addEventListener('click', () => {
      document.getElementById('filterConsoleWrapper')?.scrollIntoView({ behavior: 'smooth' });
    });

    // Category Buttons
    document.querySelectorAll('.main-cat-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        currentCategory = btn.getAttribute('data-cat') || 'ALL';
        if (currentCategory === 'ALL') {
          currentLoadedPage = 1;
        }
        document.querySelectorAll('.main-cat-btn').forEach(b => {
          const isActive = b.getAttribute('data-cat') === currentCategory;
          b.classList.toggle('is-active', isActive);
          b.classList.toggle('font-bold', isActive);
          b.classList.toggle('font-semibold', !isActive);
        });
        btn.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' });
        filterDeals();
      });
    });

    // Category Pill Bar Horizontal Navigation (Desktop Chevrons, Wheel-to-Horizontal, Theme-Safe Mask)
    (function initCategoryBarNavigation() {
      const track = document.getElementById('catFilterRow');
      const leftBtn = document.getElementById('catScrollLeftBtn');
      const rightBtn = document.getElementById('catScrollRightBtn');
      if (!track) return;

      const updateCatNavState = () => {
        const canScrollLeft = track.scrollLeft > 2;
        const canScrollRight = track.scrollLeft + track.clientWidth < track.scrollWidth - 2;

        if (leftBtn) {
          leftBtn.classList.toggle('opacity-0', !canScrollLeft);
          leftBtn.classList.toggle('pointer-events-none', !canScrollLeft);
        }
        if (rightBtn) {
          rightBtn.classList.toggle('opacity-0', !canScrollRight);
          rightBtn.classList.toggle('pointer-events-none', !canScrollRight);
        }

        let mask = 'none';
        if (canScrollLeft && canScrollRight) {
          mask = 'linear-gradient(to right, transparent 0%, black 28px, black calc(100% - 28px), transparent 100%)';
        } else if (canScrollRight) {
          mask = 'linear-gradient(to right, black 0%, black calc(100% - 28px), transparent 100%)';
        } else if (canScrollLeft) {
          mask = 'linear-gradient(to right, transparent 0%, black 28px, black 100%)';
        }
        track.style.webkitMaskImage = mask;
        track.style.maskImage = mask;
      };

      leftBtn?.addEventListener('click', () => {
        track.scrollBy({ left: -260, behavior: 'smooth' });
      });
      rightBtn?.addEventListener('click', () => {
        track.scrollBy({ left: 260, behavior: 'smooth' });
      });

      track.addEventListener('scroll', updateCatNavState, { passive: true });
      window.addEventListener('resize', updateCatNavState, { passive: true });
      track.addEventListener('wheel', (e) => {
        if (Math.abs(e.deltaY) > Math.abs(e.deltaX) && track.scrollWidth > track.clientWidth) {
          e.preventDefault();
          track.scrollLeft += e.deltaY;
        }
      }, { passive: false });

      requestAnimationFrame(updateCatNavState);
    })();

    const regionHtmlMap = {
      'ALL': '<svg class="w-4 h-4 text-slate-500 mr-1 inline" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><line x1="2" x2="22" y1="12" y2="12"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/></svg> <span>Worldwide</span>',
      'GLOBAL': '<svg class="w-4 h-4 text-slate-500 mr-1 inline" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><line x1="2" x2="22" y1="12" y2="12"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/></svg> <span>Worldwide</span>',
      'US': '<img src="/flags/us.svg" class="w-4 h-3 rounded-xs object-cover shrink-0 shadow-2xs mr-1" alt="US" /> <span>United States</span>',
      'EU': '<img src="/flags/eu.svg" class="w-4 h-3 rounded-xs object-cover shrink-0 shadow-2xs mr-1" alt="EU" /> <span>Europe</span>',
      'GCC': '<img src="/flags/ae.svg" class="w-4 h-3 rounded-xs object-cover shrink-0 shadow-2xs mr-1" alt="GCC" /> <span>UAE &amp; GCC</span>',
      'UA': '<img src="/flags/ua.svg" class="w-4 h-3 rounded-xs object-cover shrink-0 shadow-2xs mr-1" alt="UA" /> <span>Ukraine</span>',
      'GB': '<img src="/flags/gb.svg" class="w-4 h-3 rounded-xs object-cover shrink-0 shadow-2xs mr-1" alt="GB" /> <span>United Kingdom</span>',
      'IN': '<img src="/flags/in.svg" class="w-4 h-3 rounded-xs object-cover shrink-0 shadow-2xs mr-1" alt="IN" /> <span>India</span>',
      'MX': '<img src="/flags/mx.svg" class="w-4 h-3 rounded-xs object-cover shrink-0 shadow-2xs mr-1" alt="MX" /> <span>Mexico</span>',
      'BR': '<img src="/flags/br.svg" class="w-4 h-3 rounded-xs object-cover shrink-0 shadow-2xs mr-1" alt="BR" /> <span>Brazil</span>',
      'CZ': '<img src="/flags/cz.svg" class="w-4 h-3 rounded-xs object-cover shrink-0 shadow-2xs mr-1" alt="CZ" /> <span>Czechia</span>',
      'PL': '<img src="/flags/pl.svg" class="w-4 h-3 rounded-xs object-cover shrink-0 shadow-2xs mr-1" alt="PL" /> <span>Poland</span>'
    };

    function applySelectedRegion(reg, skipDispatch = false) {
      currentRegion = reg || 'GLOBAL';
      const heroRegionText = document.getElementById('heroSelectedRegionText');
      if (heroRegionText && regionHtmlMap[currentRegion]) {
        heroRegionText.innerHTML = regionHtmlMap[currentRegion];
      }

      // Sync Hero dropdown checkmarks
      document.querySelectorAll('.hero-region-option').forEach(o => {
        const isSel = o.getAttribute('data-hero-region') === currentRegion;
        let check = o.querySelector('.hero-region-check');
        if (isSel) {
          if (!check) o.insertAdjacentHTML('beforeend', '<span class="hero-region-check text-emerald-500 font-bold">✓</span>');
        } else {
          if (check) check.remove();
        }
      });

      // Sync secondary region filter pills if present
      document.querySelectorAll('.region-filter-btn').forEach(b => {
        const isAct = b.getAttribute('data-region') === currentRegion;
        b.classList.toggle('is-active', isAct);
        b.classList.toggle('font-bold', isAct);
        b.classList.toggle('font-semibold', !isAct);
      });

      try { localStorage.setItem('promoradar_selected_region', currentRegion); } catch (e) {}

      if (!skipDispatch) {
        window.dispatchEvent(new CustomEvent('promoradar_region_changed', { detail: { region: currentRegion } }));
      }

      filterDeals();
    }

    document.getElementById('resetRegionToWorldwideBtn')?.addEventListener('click', () => applySelectedRegion('GLOBAL'));
    document.getElementById('contextResetRegionBtn')?.addEventListener('click', () => applySelectedRegion('GLOBAL'));

    // Region & Geo Buttons
    document.querySelectorAll('.region-filter-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        if (btn.tagName === 'A') e.preventDefault();
        const reg = btn.getAttribute('data-region') || 'GLOBAL';
        applySelectedRegion(reg);
      });
    });

    // Listen to header region changes
    window.addEventListener('promoradar_region_changed', (e) => {
      const reg = e.detail?.region || 'GLOBAL';
      if (reg !== currentRegion) {
        applySelectedRegion(reg, true);
      }
    });

    // Listen to language changes
    window.addEventListener('promoradar_lang_changed', (e) => {
      const lang = e.detail?.lang || 'en';
      if (lang !== currentLang) {
        currentLang = lang;
        filterDeals();
      }
    });

    // Offer Type Buttons
    document.querySelectorAll('.type-filter-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        currentType = btn.getAttribute('data-type') || 'ALL';
        document.querySelectorAll('.type-filter-btn').forEach(b => {
          const isActive = b.getAttribute('data-type') === currentType;
          b.classList.toggle('is-active', isActive);
          b.classList.toggle('font-bold', isActive);
          b.classList.toggle('font-semibold', !isActive);
        });
        filterDeals();
      });
    });

    // Store Strip Filter Buttons
    document.querySelectorAll('.store-strip-pill').forEach(btn => {
      btn.addEventListener('click', (e) => {
        if (btn.tagName === 'A') {
          e.preventDefault();
        }
        const sName = btn.getAttribute('data-filter-store');
        currentStore = currentStore === sName ? null : sName;
        document.querySelectorAll('.store-strip-pill').forEach(b => {
          if (b.getAttribute('data-filter-store') === currentStore) {
            b.classList.add('bg-indigo-50', 'border-indigo-500', 'ring-2', 'ring-indigo-500/20');
          } else {
            b.classList.remove('bg-indigo-50', 'border-indigo-500', 'ring-2', 'ring-indigo-500/20');
          }
        });
        filterDeals();
      });
    });

    document.getElementById('clearStoreFilterBtn')?.addEventListener('click', () => {
      currentStore = null;
      document.querySelectorAll('.store-strip-pill').forEach(b => {
        b.classList.remove('bg-indigo-50', 'border-indigo-500', 'ring-2', 'ring-indigo-500/20');
      });
      filterDeals();
    });

    // Live Reset Filters in Sticky Bar
    document.getElementById('liveResetFiltersBtn')?.addEventListener('click', () => {
      currentCategory = 'ALL';
      currentRegion = 'ALL';
      currentType = 'ALL';
      currentStore = null;
      searchQuery = '';
      if (document.getElementById('mainHeroSearchInput')) document.getElementById('mainHeroSearchInput').value = '';
      updateHeroClearBtn('');
      document.querySelectorAll('.main-cat-btn').forEach(b => b.classList.toggle('is-active', b.getAttribute('data-cat') === 'ALL'));
      document.querySelectorAll('.region-filter-btn').forEach(b => b.classList.toggle('is-active', b.getAttribute('data-region') === 'ALL'));
      document.querySelectorAll('.type-filter-btn').forEach(b => b.classList.toggle('is-active', b.getAttribute('data-type') === 'ALL'));
      filterDeals();
    });

    document.getElementById('resetMainFiltersBtn')?.addEventListener('click', () => {
      currentCategory = 'ALL';
      currentType = 'ALL';
      currentStore = null;
      searchQuery = '';
      if (document.getElementById('mainHeroSearchInput')) document.getElementById('mainHeroSearchInput').value = '';
      updateHeroClearBtn('');
      if (document.getElementById('gridStoreFilterInput')) document.getElementById('gridStoreFilterInput').value = '';
      document.getElementById('gridFilterClearBtn')?.classList.add('hidden');
      filterDeals();
    });

    // Grid Instant Filter Input Handler
    const gridFilterInput = document.getElementById('gridStoreFilterInput');
    const gridFilterClearBtn = document.getElementById('gridFilterClearBtn');

    gridFilterInput?.addEventListener('input', (e) => {
      const val = e.target.value.trim();
      searchQuery = val;
      if (val.length > 0) {
        gridFilterClearBtn?.classList.remove('hidden');
      } else {
        gridFilterClearBtn?.classList.add('hidden');
      }
      filterDeals();
    });

    gridFilterClearBtn?.addEventListener('click', () => {
      if (gridFilterInput) gridFilterInput.value = '';
      gridFilterClearBtn.classList.add('hidden');
      searchQuery = '';
      filterDeals();
      gridFilterInput?.focus();
    });

    // Asynchronous Search Index Loader (0kb initial blocking payload)
    let storesRegistry = [];
    let dealsRegistry = [];
    let storeDomainsRegistry = {};
    let searchIndexLoaded = false;
    let searchIndexLoading = false;

    async function loadSearchIndex() {
      if (searchIndexLoaded || searchIndexLoading) return;
      searchIndexLoading = true;
      try {
        const res = await fetch(`/data/search-index.json`);
        if (res.ok) {
          const data = await res.json();
          storesRegistry = data.stores || [];
          dealsRegistry = data.deals || [];
          storeDomainsRegistry = data.domains || {};
          searchIndexLoaded = true;
        }
      } catch (e) {
        console.warn('Search index load failed', e);
      } finally {
        searchIndexLoading = false;
      }
    }

    // Live Hero Spotlight Search Auto-suggest Engine
    const heroSpotlight = document.getElementById('heroSearchSpotlight');
    const heroSpotlightStoresList = document.getElementById('heroSpotlightStoresList');
    const heroSpotlightCategoriesList = document.getElementById('heroSpotlightCategoriesList');
    const heroSpotlightDealsList = document.getElementById('heroSpotlightDealsList');
    const heroSpotlightStoresSection = document.getElementById('heroSpotlightStoresSection');
    const heroSpotlightCategoriesSection = document.getElementById('heroSpotlightCategoriesSection');
    const heroSpotlightDealsSection = document.getElementById('heroSpotlightDealsSection');
    const heroSpotlightEmpty = document.getElementById('heroSpotlightEmpty');
    const heroSpotlightStatus = document.getElementById('heroSpotlightStatus');

    function renderHeroSpotlight(query) {
      if (!query || query.trim().length < 2) {
        heroSpotlight?.classList.add('hidden');
        return;
      }

      const rawQ = query.trim();
      const q = rawQ.toLowerCase();
      if (heroSpotlightStatus) heroSpotlightStatus.textContent = `Results for "${rawQ}"`;

      // Helper function for smart domain resolution
      function resolveDomain(s) {
        if (s.domain) return s.domain;
        const mapped = storeDomainsRegistry && (storeDomainsRegistry[s.slug] || storeDomainsRegistry[s.name]);
        if (mapped && !mapped.includes('terms') && !mapped.includes('program')) return mapped;
        return '';
      }

      // 1. Match Stores with relevance scoring (Prefix > Word match > Contains)
      function scoreStore(s) {
        const name = (s.name || '').toLowerCase();
        const slug = (s.slug || '').toLowerCase();
        if (name.includes('get 1%') || name.includes('1929b') || name.includes('tested fr')) return -1;
        if (name === q || slug === q) return 100;
        if (name.startsWith(q)) return 80;
        const words = name.split(/[\s\-]+/);
        if (words.some(w => w.startsWith(q))) return 65;
        if (slug.startsWith(q)) return 55;
        if (name.includes(q)) return 35;
        if (slug.includes(q)) return 25;
        return 0;
      }

      const matchedStores = (storesRegistry || [])
        .map(s => ({ ...s, score: scoreStore(s) }))
        .filter(s => s.score > 0)
        .sort((a, b) => b.score - a.score)
        .slice(0, 5);

      // 2. Match Categories (Strict prefix or word prefix)
      function scoreCategory(c) {
        const name = (c.name || '').toLowerCase();
        const slug = (c.slug || '').toLowerCase();
        if (name === q || slug === q) return 100;
        if (name.startsWith(q)) return 80;
        const words = name.split(/[\s,&\-]+/).filter(Boolean);
        if (words.some(w => w.startsWith(q))) return 60;
        if (slug.startsWith(q)) return 50;
        if (name.includes(q)) return 20;
        return 0;
      }

      const matchedCategories = (categoriesRegistry || [])
        .map(c => ({ ...c, score: scoreCategory(c) }))
        .filter(c => c.score >= 50)
        .sort((a, b) => b.score - a.score)
        .slice(0, 3);

      // 3. Match Deals / Promo Codes (Code prefix > Store match > Title match)
      function scoreDeal(d) {
        const title = (d.title || '').toLowerCase();
        const sName = (d.storeName || '').toLowerCase();
        const code = (d.code || '').toLowerCase();
        if (title.includes('1929b') || sName.includes('get 1%')) return -1;
        if (code && code === q) return 100;
        if (code && code.startsWith(q)) return 85;
        if (sName.startsWith(q)) return 75;
        const sWords = sName.split(/[\s\-]+/);
        if (sWords.some(w => w.startsWith(q))) return 65;
        if (title.startsWith(q)) return 55;
        const tWords = title.split(/[\s\-]+/);
        if (tWords.some(w => w.startsWith(q))) return 45;
        if (sName.includes(q)) return 30;
        if (title.includes(q)) return 20;
        return 0;
      }

      const matchedDeals = (dealsRegistry || [])
        .map(d => ({ ...d, score: scoreDeal(d) }))
        .filter(d => d.score >= 30)
        .sort((a, b) => b.score - a.score)
        .slice(0, 4);

      const totalMatches = matchedStores.length + matchedCategories.length + matchedDeals.length;

      const storesCountEl = document.getElementById('heroSpotlightStoresCount');
      const catsCountEl = document.getElementById('heroSpotlightCategoriesCount');
      const dealsCountEl = document.getElementById('heroSpotlightDealsCount');

      if (totalMatches === 0) {
        heroSpotlightStoresSection?.classList.add('hidden');
        heroSpotlightCategoriesSection?.classList.add('hidden');
        heroSpotlightDealsSection?.classList.add('hidden');
        heroSpotlightEmpty?.classList.remove('hidden');
        heroSpotlight?.classList.remove('hidden');
        return;
      }

      heroSpotlightEmpty?.classList.add('hidden');

      // Render Stores
      if (matchedStores.length > 0) {
        heroSpotlightStoresSection?.classList.remove('hidden');
        if (storesCountEl) storesCountEl.textContent = `${matchedStores.length} match${matchedStores.length > 1 ? 'es' : ''}`;
        if (heroSpotlightStoresList) {
          heroSpotlightStoresList.innerHTML = matchedStores.map(s => {
            const domain = resolveDomain(s);
            const count = (dealsRegistry || []).filter(d => d.storeSlug === s.slug).length;
            const initials = s.name ? s.name.split(/[\s\-]+/).map(w => w[0]).join('').slice(0, 2).toUpperCase() : 'PR';

            const logoHtml = domain ? `
              <div class="w-8 h-8 rounded-lg bg-white dark:bg-slate-800 p-0.5 border border-slate-200/80 dark:border-slate-700/80 flex items-center justify-center shrink-0 overflow-hidden shadow-2xs">
                <img
                  src="https://www.google.com/s2/favicons?domain=${domain}&sz=128"
                  alt="${s.name}"
                  class="w-full h-full object-contain"
                  loading="lazy"
                  data-fallback-duck="https://icons.duckduckgo.com/ip3/${domain}.ico"
                  onerror="if (this.getAttribute('data-fallback-duck') && this.src !== this.getAttribute('data-fallback-duck')) { this.src = this.getAttribute('data-fallback-duck'); } else { this.style.display = 'none'; if (this.nextElementSibling) this.nextElementSibling.style.display = 'flex'; }"
                />
                <span class="hidden w-full h-full items-center justify-center rounded bg-gradient-to-br from-indigo-600 to-indigo-800 text-white font-extrabold text-[10px]">${initials}</span>
              </div>
            ` : `
              <div class="w-8 h-8 rounded-lg bg-gradient-to-br from-indigo-600 to-rose-600 text-white font-extrabold text-[10px] flex items-center justify-center shrink-0 shadow-2xs">
                ${initials}
              </div>
            `;

            return `
              <a href="/stores/${s.slug}/" class="flex items-center justify-between p-2 rounded-xl hover:bg-slate-100/90 dark:hover:bg-slate-800/80 transition group">
                <div class="flex items-center gap-2.5 min-w-0 pr-2">
                  ${logoHtml}
                  <div class="truncate">
                    <div class="text-xs font-bold text-slate-900 dark:text-slate-100 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition truncate">${s.name}</div>
                    <div class="text-[10px] text-slate-500 dark:text-slate-400 font-medium truncate flex items-center gap-1.5">
                      <span class="text-emerald-600 dark:text-emerald-400 font-bold">${count > 0 ? count + ' partner offer' + (count > 1 ? 's' : '') : 'Active store'}</span>
                      <span>·</span>
                      <span class="truncate">${s.category || 'Specialty'}</span>
                    </div>
                  </div>
                </div>
                <span class="text-[10px] font-bold text-slate-500 dark:text-slate-400 group-hover:text-indigo-600 dark:group-hover:text-indigo-300 group-hover:bg-indigo-50 dark:group-hover:bg-indigo-950/80 border border-transparent group-hover:border-indigo-100 dark:group-hover:border-indigo-800/50 px-2 py-0.5 rounded-lg transition shrink-0 flex items-center gap-1">
                  <span>Store</span>
                  <span class="text-[11px]">→</span>
                </span>
              </a>
            `;
          }).join('');
        }
      } else {
        heroSpotlightStoresSection?.classList.add('hidden');
      }

      // Render Categories
      if (matchedCategories.length > 0) {
        heroSpotlightCategoriesSection?.classList.remove('hidden');
        if (catsCountEl) catsCountEl.textContent = `${matchedCategories.length}`;
        if (heroSpotlightCategoriesList) {
          heroSpotlightCategoriesList.innerHTML = matchedCategories.map(c => {
            return `
              <a href="/categories/${c.slug}/" class="flex items-center justify-between p-2 rounded-xl hover:bg-slate-100/90 dark:hover:bg-slate-800/80 transition group">
                <div class="flex items-center gap-2.5">
                  <div class="w-7 h-7 rounded-lg bg-indigo-50 dark:bg-indigo-950/60 border border-indigo-100 dark:border-indigo-800/50 flex items-center justify-center text-sm shrink-0">
                    ${c.icon}
                  </div>
                  <span class="text-xs font-bold text-slate-900 dark:text-slate-100 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition">${c.name}</span>
                </div>
                <span class="text-[10px] font-bold text-slate-500 dark:text-slate-400 group-hover:text-indigo-600 dark:group-hover:text-indigo-300 group-hover:bg-indigo-50 dark:group-hover:bg-indigo-950/80 border border-transparent group-hover:border-indigo-100 dark:group-hover:border-indigo-800/50 px-2 py-0.5 rounded-lg transition shrink-0 flex items-center gap-1">
                  <span>Browse</span>
                  <span class="text-[11px]">→</span>
                </span>
              </a>
            `;
          }).join('');
        }
      } else {
        heroSpotlightCategoriesSection?.classList.add('hidden');
      }

      // Render Deals
      if (matchedDeals.length > 0) {
        heroSpotlightDealsSection?.classList.remove('hidden');
        if (dealsCountEl) dealsCountEl.textContent = `${matchedDeals.length}`;
        if (heroSpotlightDealsList) {
          heroSpotlightDealsList.innerHTML = matchedDeals.map(d => {
            const domain = (storeDomainsRegistry && (storeDomainsRegistry[d.storeSlug] || storeDomainsRegistry[d.storeName])) || '';
            const dealJson = JSON.stringify({
              id: d.id,
              title: d.title,
              desc: d.desc,
              code: d.code,
              storeName: d.storeName,
              storeSlug: d.storeSlug,
              domain: domain,
              badge: d.badge,
              affiliateUrl: d.affiliateUrl,
              expiryDate: d.expiryDate,
              isEvergreen: d.isEvergreen
            }).replace(/"/g, '&quot;');

            return `
              <button
                type="button"
                data-reveal-deal="${dealJson}"
                class="w-full text-left flex items-center justify-between p-2 rounded-xl hover:bg-slate-100/90 dark:hover:bg-slate-800/80 transition cursor-pointer group"
              >
                <div class="min-w-0 pr-2">
                  <div class="flex items-center gap-1.5">
                    <span class="text-xs font-bold text-slate-900 dark:text-slate-100 truncate">${d.storeName}</span>
                    <span class="text-[9px] font-black px-1.5 py-0.5 rounded bg-rose-50 text-rose-700 dark:bg-rose-500/20 dark:text-rose-300 border border-rose-200/60 dark:border-rose-500/30 whitespace-nowrap">${d.badge}</span>
                  </div>
                  <p class="text-[11px] text-slate-500 dark:text-slate-400 truncate mt-0.5 font-medium">${d.title}</p>
                </div>
                <span class="font-mono text-xs font-bold text-indigo-700 dark:text-indigo-300 bg-indigo-50 dark:bg-indigo-950/80 px-2.5 py-1 rounded-lg border border-indigo-200/80 dark:border-indigo-800/70 shrink-0 group-hover:bg-indigo-600 group-hover:text-white dark:group-hover:bg-indigo-500 transition shadow-2xs">
                  ${d.code ? '••• ' + d.code.slice(-3) : 'Redeem ↗'}
                </span>
              </button>
            `;
          }).join('');
        }
      } else {
        heroSpotlightDealsSection?.classList.add('hidden');
      }

      heroSpotlight?.classList.remove('hidden');
    }

    // Search Inputs
    const heroInput = document.getElementById('mainHeroSearchInput');
    const headerInput = document.getElementById('headerQuickSearch');
    const heroClearBtn = document.getElementById('heroSearchClearBtn');

    function updateHeroClearBtn(val) {
      if (heroClearBtn) {
        if (val && val.length > 0) {
          heroClearBtn.classList.remove('hidden');
          heroClearBtn.classList.add('flex');
        } else {
          heroClearBtn.classList.add('hidden');
          heroClearBtn.classList.remove('flex');
        }
      }
    }

    heroInput?.addEventListener('input', async (e) => {
      searchQuery = e.target.value;
      if (headerInput) headerInput.value = searchQuery;
      updateHeroClearBtn(searchQuery);
      filterDeals();
      if (!searchIndexLoaded) await loadSearchIndex();
      renderHeroSpotlight(searchQuery);
    });

    heroInput?.addEventListener('focus', () => {
      loadSearchIndex();
    });

    const heroForm = document.getElementById('heroSearchForm');
    heroForm?.addEventListener('submit', (e) => {
      e.preventDefault();
      searchQuery = heroInput ? heroInput.value : '';
      filterDeals();
      return false;
    });

    headerInput?.addEventListener('focus', () => {
      loadSearchIndex();
    });

    heroClearBtn?.addEventListener('click', () => {
      if (heroInput) {
        heroInput.value = '';
        heroInput.focus();
      }
      if (headerInput) headerInput.value = '';
      searchQuery = '';
      updateHeroClearBtn('');
      filterDeals();
      heroSpotlight?.classList.add('hidden');
    });

    heroInput?.addEventListener('focus', () => {
      if (heroInput.value.trim().length >= 2) {
        renderHeroSpotlight(heroInput.value);
      }
    });

    headerInput?.addEventListener('input', (e) => {
      searchQuery = e.target.value;
      if (heroInput) heroInput.value = searchQuery;
      filterDeals();
      renderHeroSpotlight(searchQuery);
    });

    headerInput?.addEventListener('focus', () => {
      if (headerInput.value.trim().length >= 2) {
        renderHeroSpotlight(headerInput.value);
      }
    });

    // Dismiss spotlight on click outside
    document.addEventListener('click', (e) => {
      const heroWrapper = document.getElementById('heroSearchWrapper');
      if (heroWrapper && !heroWrapper.contains(e.target)) {
        heroSpotlight?.classList.add('hidden');
      }
    });

    // Escape and Enter key listeners for hero input
    heroInput?.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        heroSpotlight?.classList.add('hidden');
      } else if (e.key === 'Enter') {
        heroSpotlight?.classList.add('hidden');
        document.getElementById('mainDealsGrid')?.scrollIntoView({ behavior: 'smooth' });
      }
    });

    document.getElementById('mainHeroSearchBtn')?.addEventListener('click', () => {
      heroSpotlight?.classList.add('hidden');
      document.getElementById('mainDealsGrid')?.scrollIntoView({ behavior: 'smooth' });
    });

    document.getElementById('heroSpotlightViewAllBtn')?.addEventListener('click', () => {
      heroSpotlight?.classList.add('hidden');
      document.getElementById('mainDealsGrid')?.scrollIntoView({ behavior: 'smooth' });
    });

    // Quick Search Chips
    document.querySelectorAll('.trending-chip').forEach(chip => {
      chip.addEventListener('click', () => {
        searchQuery = chip.getAttribute('data-chip') || '';
        if (heroInput) heroInput.value = searchQuery;
        if (headerInput) headerInput.value = searchQuery;
        updateHeroClearBtn(searchQuery);
        filterDeals();
        document.getElementById('mainDealsGrid')?.scrollIntoView({ behavior: 'smooth' });
      });
    });



    // Hero Region Selector Dropdown
    const heroRegionBtn = document.getElementById('heroRegionDropdownBtn');
    const heroRegionMenu = document.getElementById('heroRegionMenu');
    const heroRegionText = document.getElementById('heroSelectedRegionText');

    heroRegionBtn?.addEventListener('click', (e) => {
      e.stopPropagation();
      const isClosed = heroRegionMenu?.classList.contains('hidden');
      if (isClosed) {
        document.getElementById('heroSearchSpotlight')?.classList.add('hidden');
        heroRegionMenu?.classList.remove('hidden');
        heroRegionBtn.setAttribute('aria-expanded', 'true');
      } else {
        heroRegionMenu?.classList.add('hidden');
        heroRegionBtn.setAttribute('aria-expanded', 'false');
      }
    });

    document.addEventListener('click', (e) => {
      if (!heroRegionBtn?.contains(e.target) && !heroRegionMenu?.contains(e.target)) {
        heroRegionMenu?.classList.add('hidden');
      }
    });

    document.querySelectorAll('.hero-region-option').forEach(opt => {
      opt.addEventListener('click', () => {
        const reg = opt.getAttribute('data-hero-region') || 'GLOBAL';
        applySelectedRegion(reg);
        heroRegionMenu?.classList.add('hidden');
        document.getElementById('mainDealsGrid')?.scrollIntoView({ behavior: 'smooth' });
      });
    });

    // Deals Sort Select with Banner Rhythm Preservation
    const sortSelect = document.getElementById("dealsSortSelect");
    sortSelect?.addEventListener("change", function() {
      const mode = sortSelect.value;
      const grid = document.getElementById("dealsGridContainer");
      if (!grid) return;
      const dealCards = Array.from(grid.querySelectorAll(".deal-grid-card"));
      const bannerCards = Array.from(grid.querySelectorAll(".in-grid-partner-banner"));

      dealCards.sort(function(a, b) {
        if (mode === "discount") {
          const badgeA = a.querySelector(".badge-standard-discount, .badge-cash-rebate, .badge-bonus-deal")?.textContent || "";
          const badgeB = b.querySelector(".badge-standard-discount, .badge-cash-rebate, .badge-bonus-deal")?.textContent || "";
          const matchA = badgeA.match(/\d+/);
          const matchB = badgeB.match(/\d+/);
          const discA = matchA ? parseInt(matchA[0], 10) : 0;
          const discB = matchB ? parseInt(matchB[0], 10) : 0;
          return discB - discA;
        } else if (mode === "verified") {
          const isTopA = a.classList.contains("ring-1") ? 1 : 0;
          const isTopB = b.classList.contains("ring-1") ? 1 : 0;
          return isTopB - isTopA;
        } else {
          return 0;
        }
      });

      grid.innerHTML = "";
      dealCards.forEach(function(card, idx) {
        grid.appendChild(card);
        if ((idx + 1) % 7 === 0) {
          const bIdx = Math.floor((idx + 1) / 7) - 1;
          if (bannerCards[bIdx]) {
            grid.appendChild(bannerCards[bIdx]);
          }
        }
      });
      filterDeals();
    });

    

// Instant Deal Alert Subscribe Form
    const dealAlertForm = document.getElementById('dealAlertSubscribeForm');
    const dealAlertInput = document.getElementById('dealAlertInput');
    const dealAlertSuccess = document.getElementById('dealAlertSuccessMessage');
    const dealAlertBtn = document.getElementById('dealAlertSubmitBtn');

    dealAlertForm?.addEventListener('submit', (e) => {
      e.preventDefault();
      const val = (dealAlertInput?.value || '').trim();
      if (!val) return;

      let subscribers = [];
      try {
        subscribers = JSON.parse(localStorage.getItem('promoradar_deal_alerts') || '[]');
      } catch (err) {}
      if (!subscribers.includes(val)) {
        subscribers.push(val);
        localStorage.setItem('promoradar_deal_alerts', JSON.stringify(subscribers));
      }

      if (dealAlertSuccess) dealAlertSuccess.classList.remove('hidden');
      if (dealAlertBtn) {
        dealAlertBtn.disabled = true;
        dealAlertBtn.innerHTML = '<span>Subscribed ✓</span>';
        dealAlertBtn.classList.replace('from-emerald-500', 'from-emerald-700');
      }
      if (dealAlertInput) dealAlertInput.disabled = true;
      showToast('Subscribed to 70%+ price drop alerts! 🔔');
    });

    // Save Deals (Favorites)
    document.querySelectorAll('.deal-save-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const id = btn.getAttribute('data-save-id');
        if (!id) return;
        if (savedDeals.includes(id)) {
          savedDeals = savedDeals.filter(x => x !== id);
          showToast('Coupon removed from favorites');
        } else {
          savedDeals.push(id);
          showToast('Coupon added to favorites ♥');
        }
        localStorage.setItem('promoradar_saved_deals', JSON.stringify(savedDeals));
        updateSavedBadge();
        window.dispatchEvent(new CustomEvent('promoradar_saved_updated', { detail: savedDeals }));
      });
    });

    // Listen for saved deals updates from Header drawer
    window.addEventListener('promoradar_saved_updated', (e) => {
      savedDeals = JSON.parse(localStorage.getItem('promoradar_saved_deals') || '[]');
      updateSavedBadge();
    });

    updateSavedBadge();

    // Store Filter Links on Cards ("+X more deals →")
    document.querySelectorAll('.deal-more-store-link').forEach(btn => {
      btn.addEventListener('click', () => {
        const sName = btn.getAttribute('data-filter-store');
        if (!sName) return;
        currentStore = sName;
        document.querySelectorAll('.store-strip-pill').forEach(b => {
          if (b.getAttribute('data-filter-store') === currentStore) {
            b.classList.add('bg-indigo-50', 'border-indigo-500', 'ring-2', 'ring-indigo-500/20');
          } else {
            b.classList.remove('bg-indigo-50', 'border-indigo-500', 'ring-2', 'ring-indigo-500/20');
          }
        });
        filterDeals();
        document.getElementById('mainDealsGrid')?.scrollIntoView({ behavior: 'smooth' });
      });
    });

    // FAQ Accordion Collapsible Logic
    document.querySelectorAll('.faq-toggle-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const item = btn.closest('.faq-item');
        const content = item?.querySelector('.faq-content');
        const chevron = btn.querySelector('.faq-chevron');
        const isClosed = content?.classList.contains('hidden');

        // Optional: close other open items for accordion behavior
        document.querySelectorAll('.faq-item').forEach(other => {
          if (other !== item) {
            other.querySelector('.faq-content')?.classList.add('hidden');
            const otherChev = other.querySelector('.faq-chevron');
            if (otherChev) otherChev.style.transform = 'rotate(0deg)';
          }
        });

        if (isClosed) {
          content?.classList.remove('hidden');
          if (chevron) chevron.style.transform = 'rotate(180deg)';
        } else {
          content?.classList.add('hidden');
          if (chevron) chevron.style.transform = 'rotate(0deg)';
        }
      });
    });

    // Check URL parameters for direct category navigation (e.g. ?cat=Privacy%20%26%20Security)
    const urlParams = new URLSearchParams(window.location.search);
    const catParam = urlParams.get('cat');
    if (catParam) {
      currentCategory = catParam;
      document.querySelectorAll('.main-cat-btn').forEach(b => {
        const isActive = b.getAttribute('data-cat') === currentCategory;
        b.classList.toggle('is-active', isActive);
        b.classList.toggle('font-bold', isActive);
        b.classList.toggle('font-semibold', !isActive);
        if (isActive) {
          b.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' });
        }
      });
      filterDeals();
    }

    // Apply stored region and language filters before the first interactive view.
    applySelectedRegion(currentRegion, true);

    // Micro-animation choreography for Hero Section & Deal of the Day Card
    (function initHeroEntranceAnimation() {
      const heroContainer = document.getElementById('heroLeftContainer');
      const dealCard = document.getElementById('heroDealCard');

      const triggerHeroReveal = () => {
        heroContainer?.classList.add('is-revealed');
        dealCard?.classList.add('is-revealed');
      };

      const preloader = document.getElementById('promoradar-preloader');
      if (preloader && preloader.dataset.hidden !== 'true') {
        window.addEventListener('promoradar_preloader_done', () => {
          // Micro delay buffer to start cascading after radar logo settles
          setTimeout(() => {
            requestAnimationFrame(triggerHeroReveal);
          }, 80);
        }, { once: true });
      } else {
        setTimeout(() => {
          requestAnimationFrame(triggerHeroReveal);
        }, 120);
      }
    })();

    // Brand Directory Ticker Interactive Carousel (Wheel with Physics & Continuous Lens Zoom)
    (function initBrandInfiniteWheel() {
      const track = document.getElementById('heroStoreTicker');
      const prevBtn = document.getElementById('brandTickerPrevBtn');
      const nextBtn = document.getElementById('brandTickerNextBtn');

      if (!track) return;

      const GEO_BRAND_POOLS = {
      "UA": [
            {
                  "name": "Nike",
                  "slug": "nike",
                  "domain": "nike.com"
            },
            {
                  "name": "Adidas",
                  "slug": "adidas",
                  "domain": "adidas.com"
            },
            {
                  "name": "Puma",
                  "slug": "puma",
                  "domain": "puma.com"
            },
            {
                  "name": "Under Armour",
                  "slug": "under-armour",
                  "domain": "underarmour.com"
            },
            {
                  "name": "New Balance",
                  "slug": "new-balance",
                  "domain": "newbalance.com"
            },
            {
                  "name": "Decathlon",
                  "slug": "decathlon",
                  "domain": "decathlon.com"
            },
            {
                  "name": "Reebok",
                  "slug": "reebok",
                  "domain": "reebok.com"
            },
            {
                  "name": "Touch",
                  "slug": "touch",
                  "domain": "touch.com.ua"
            },
            {
                  "name": "Polis.ua",
                  "slug": "polis-ua",
                  "domain": "polis.ua"
            },
            {
                  "name": "ALLPOWERS",
                  "slug": "allpowers",
                  "domain": "allpowersukraine.com"
            },
            {
                  "name": "Kodland",
                  "slug": "kodland",
                  "domain": "kodland.com"
            },
            {
                  "name": "Airalo eSIM",
                  "slug": "airalo",
                  "domain": "airalo.com"
            },
            {
                  "name": "ExpressVPN",
                  "slug": "expressvpn",
                  "domain": "expressvpn.com"
            },
            {
                  "name": "Turbosto",
                  "slug": "turbosto",
                  "domain": "turbosto.com.ua"
            },
            {
                  "name": "Hostinger",
                  "slug": "hostinger",
                  "domain": "hostinger.com"
            },
            {
                  "name": "PureVPN",
                  "slug": "purevpn",
                  "domain": "purevpn.com"
            }
      ],
      "GCC": [
            {
                  "name": "Nike",
                  "slug": "nike",
                  "domain": "nike.com"
            },
            {
                  "name": "Adidas",
                  "slug": "adidas",
                  "domain": "adidas.com"
            },
            {
                  "name": "Puma",
                  "slug": "puma",
                  "domain": "puma.com"
            },
            {
                  "name": "Under Armour",
                  "slug": "under-armour",
                  "domain": "underarmour.com"
            },
            {
                  "name": "New Balance",
                  "slug": "new-balance",
                  "domain": "newbalance.com"
            },
            {
                  "name": "Decathlon",
                  "slug": "decathlon",
                  "domain": "decathlon.com"
            },
            {
                  "name": "Reebok",
                  "slug": "reebok",
                  "domain": "reebok.com"
            },
            {
                  "name": "VogaCloset",
                  "slug": "vogacloset",
                  "domain": "vogacloset.com"
            },
            {
                  "name": "The Deal Outlet",
                  "slug": "the-deal-outlet",
                  "domain": "thedealoutlet.com"
            },
            {
                  "name": "Rayna Tours",
                  "slug": "rayna-tours",
                  "domain": "raynatours.com"
            },
            {
                  "name": "V Perfumes",
                  "slug": "vperfumes",
                  "domain": "vperfumes.com"
            },
            {
                  "name": "Nazih",
                  "slug": "nazih-cosmetics",
                  "domain": "nazih.sa"
            },
            {
                  "name": "Jashanmal",
                  "slug": "jashanmal",
                  "domain": "jashanmal.com"
            },
            {
                  "name": "Dabdoob",
                  "slug": "dabdoob",
                  "domain": "dabdoob.com"
            },
            {
                  "name": "ChicMe",
                  "slug": "chicme",
                  "domain": "chicme.com"
            },
            {
                  "name": "Alibaba",
                  "slug": "alibaba",
                  "domain": "alibaba.com"
            },
            {
                  "name": "ExpressVPN",
                  "slug": "expressvpn",
                  "domain": "expressvpn.com"
            },
            {
                  "name": "Airalo eSIM",
                  "slug": "airalo",
                  "domain": "airalo.com"
            }
      ],
      "US": [
            {
                  "name": "Nike",
                  "slug": "nike",
                  "domain": "nike.com"
            },
            {
                  "name": "Adidas",
                  "slug": "adidas",
                  "domain": "adidas.com"
            },
            {
                  "name": "Puma",
                  "slug": "puma",
                  "domain": "puma.com"
            },
            {
                  "name": "Under Armour",
                  "slug": "under-armour",
                  "domain": "underarmour.com"
            },
            {
                  "name": "New Balance",
                  "slug": "new-balance",
                  "domain": "newbalance.com"
            },
            {
                  "name": "Decathlon",
                  "slug": "decathlon",
                  "domain": "decathlon.com"
            },
            {
                  "name": "Reebok",
                  "slug": "reebok",
                  "domain": "reebok.com"
            },
            {
                  "name": "ExpressVPN",
                  "slug": "expressvpn",
                  "domain": "expressvpn.com"
            },
            {
                  "name": "Spokeo",
                  "slug": "spokeo-reverse-scan",
                  "domain": "spokeo.com"
            },
            {
                  "name": "Keeper Security",
                  "slug": "keeper-security",
                  "domain": "keepersecurity.com"
            },
            {
                  "name": "Qustodio",
                  "slug": "qustodio",
                  "domain": "qustodio.com"
            },
            {
                  "name": "BannerBuzz",
                  "slug": "bannerbuzz",
                  "domain": "bannerbuzz.com"
            },
            {
                  "name": "DirectDeals",
                  "slug": "directdeals-software",
                  "domain": "directdeals.com"
            },
            {
                  "name": "ChicMe",
                  "slug": "chicme",
                  "domain": "chicme.com"
            },
            {
                  "name": "GlassesLit",
                  "slug": "glasseslit",
                  "domain": "glasseslit.com"
            },
            {
                  "name": "Airalo eSIM",
                  "slug": "airalo",
                  "domain": "airalo.com"
            },
            {
                  "name": "Hostinger",
                  "slug": "hostinger",
                  "domain": "hostinger.com"
            }
      ],
      "EU": [
            {
                  "name": "Nike",
                  "slug": "nike",
                  "domain": "nike.com"
            },
            {
                  "name": "Adidas",
                  "slug": "adidas",
                  "domain": "adidas.com"
            },
            {
                  "name": "Puma",
                  "slug": "puma",
                  "domain": "puma.com"
            },
            {
                  "name": "Under Armour",
                  "slug": "under-armour",
                  "domain": "underarmour.com"
            },
            {
                  "name": "New Balance",
                  "slug": "new-balance",
                  "domain": "newbalance.com"
            },
            {
                  "name": "Decathlon",
                  "slug": "decathlon",
                  "domain": "decathlon.com"
            },
            {
                  "name": "Reebok",
                  "slug": "reebok",
                  "domain": "reebok.com"
            },
            {
                  "name": "Abelssoft",
                  "slug": "abelssoft",
                  "domain": "abelssoft.de"
            },
            {
                  "name": "PureVPN",
                  "slug": "purevpn",
                  "domain": "purevpn.com"
            },
            {
                  "name": "ExpressVPN",
                  "slug": "expressvpn",
                  "domain": "expressvpn.com"
            },
            {
                  "name": "Airalo eSIM",
                  "slug": "airalo",
                  "domain": "airalo.com"
            },
            {
                  "name": "Hostinger",
                  "slug": "hostinger",
                  "domain": "hostinger.com"
            },
            {
                  "name": "Zonky",
                  "slug": "zonky-cz",
                  "domain": "zonky.cz"
            },
            {
                  "name": "MEGOGO",
                  "slug": "megogo",
                  "domain": "megogo.net"
            },
            {
                  "name": "Alibaba",
                  "slug": "alibaba",
                  "domain": "alibaba.com"
            },
            {
                  "name": "Qustodio",
                  "slug": "qustodio",
                  "domain": "qustodio.com"
            }
      ],
      "IN": [
            {
                  "name": "Nike",
                  "slug": "nike",
                  "domain": "nike.com"
            },
            {
                  "name": "Adidas",
                  "slug": "adidas",
                  "domain": "adidas.com"
            },
            {
                  "name": "Puma",
                  "slug": "puma",
                  "domain": "puma.com"
            },
            {
                  "name": "Under Armour",
                  "slug": "under-armour",
                  "domain": "underarmour.com"
            },
            {
                  "name": "New Balance",
                  "slug": "new-balance",
                  "domain": "newbalance.com"
            },
            {
                  "name": "Decathlon",
                  "slug": "decathlon",
                  "domain": "decathlon.com"
            },
            {
                  "name": "Reebok",
                  "slug": "reebok",
                  "domain": "reebok.com"
            },
            {
                  "name": "Lenovo",
                  "slug": "lenovo-india-in",
                  "domain": "lenovo.com"
            },
            {
                  "name": "Acer",
                  "slug": "acer-in",
                  "domain": "acer.com"
            },
            {
                  "name": "Bliss Club",
                  "slug": "bliss-club-in",
                  "domain": "blissclub.com"
            },
            {
                  "name": "Nveda",
                  "slug": "nveda-in",
                  "domain": "nveda.in"
            },
            {
                  "name": "Salty",
                  "slug": "salty-in",
                  "domain": "salty.co.in"
            },
            {
                  "name": "R for Rabbit",
                  "slug": "r-for-rabbit-in",
                  "domain": "rforrabbit.com"
            },
            {
                  "name": "Airalo eSIM",
                  "slug": "airalo",
                  "domain": "airalo.com"
            }
      ],
      "MX": [
            {
                  "name": "Nike",
                  "slug": "nike",
                  "domain": "nike.com"
            },
            {
                  "name": "Adidas",
                  "slug": "adidas",
                  "domain": "adidas.com"
            },
            {
                  "name": "Puma",
                  "slug": "puma",
                  "domain": "puma.com"
            },
            {
                  "name": "Under Armour",
                  "slug": "under-armour",
                  "domain": "underarmour.com"
            },
            {
                  "name": "New Balance",
                  "slug": "new-balance",
                  "domain": "newbalance.com"
            },
            {
                  "name": "Decathlon",
                  "slug": "decathlon",
                  "domain": "decathlon.com"
            },
            {
                  "name": "Reebok",
                  "slug": "reebok",
                  "domain": "reebok.com"
            },
            {
                  "name": "Levis",
                  "slug": "levis",
                  "domain": "levi.com.mx"
            },
            {
                  "name": "SharkNinja",
                  "slug": "sharkninja-mx",
                  "domain": "sharkninja.com"
            },
            {
                  "name": "Wild Fork",
                  "slug": "wild-fork",
                  "domain": "wildfork.mx"
            },
            {
                  "name": "Solcredito",
                  "slug": "sol-cr-dito-mx",
                  "domain": "solcredito.mx"
            },
            {
                  "name": "American Eagle",
                  "slug": "american-eagle-mx",
                  "domain": "ae.com"
            },
            {
                  "name": "Cheapvuelos",
                  "slug": "cheapvuelos",
                  "domain": "cheapvuelos.com"
            }
      ],
      "BR": [
            {
                  "name": "Nike",
                  "slug": "nike",
                  "domain": "nike.com"
            },
            {
                  "name": "Adidas",
                  "slug": "adidas",
                  "domain": "adidas.com"
            },
            {
                  "name": "Puma",
                  "slug": "puma",
                  "domain": "puma.com"
            },
            {
                  "name": "Under Armour",
                  "slug": "under-armour",
                  "domain": "underarmour.com"
            },
            {
                  "name": "New Balance",
                  "slug": "new-balance",
                  "domain": "newbalance.com"
            },
            {
                  "name": "Decathlon",
                  "slug": "decathlon",
                  "domain": "decathlon.com"
            },
            {
                  "name": "Reebok",
                  "slug": "reebok",
                  "domain": "reebok.com"
            },
            {
                  "name": "Shopee",
                  "slug": "shopee-br",
                  "domain": "shopee.com.br"
            },
            {
                  "name": "Bold Snacks",
                  "slug": "bold-snacks-br",
                  "domain": "boldsnacks.com.br"
            },
            {
                  "name": "Phooto",
                  "slug": "phooto-br",
                  "domain": "phooto.com.br"
            },
            {
                  "name": "Guldi",
                  "slug": "guldi-br",
                  "domain": "guldi.com.br"
            },
            {
                  "name": "Saude Abril",
                  "slug": "saude-abril-br-grupo-abril",
                  "domain": "abril.com.br"
            }
      ],
      "PL": [
            {
                  "name": "Nike",
                  "slug": "nike",
                  "domain": "nike.com"
            },
            {
                  "name": "Adidas",
                  "slug": "adidas",
                  "domain": "adidas.com"
            },
            {
                  "name": "Puma",
                  "slug": "puma",
                  "domain": "puma.com"
            },
            {
                  "name": "Under Armour",
                  "slug": "under-armour",
                  "domain": "underarmour.com"
            },
            {
                  "name": "New Balance",
                  "slug": "new-balance",
                  "domain": "newbalance.com"
            },
            {
                  "name": "Decathlon",
                  "slug": "decathlon",
                  "domain": "decathlon.com"
            },
            {
                  "name": "Reebok",
                  "slug": "reebok",
                  "domain": "reebok.com"
            },
            {
                  "name": "MEGOGO PL",
                  "slug": "megogo",
                  "domain": "megogo.net"
            },
            {
                  "name": "Konesso",
                  "slug": "konesso-pl",
                  "domain": "konesso.pl"
            },
            {
                  "name": "Katalog Marzen",
                  "slug": "katalog-marze-pl",
                  "domain": "katalogmarzen.pl"
            },
            {
                  "name": "ExpressVPN",
                  "slug": "expressvpn",
                  "domain": "expressvpn.com"
            },
            {
                  "name": "Hostinger",
                  "slug": "hostinger",
                  "domain": "hostinger.com"
            }
      ],
      "CZ": [
            {
                  "name": "Nike",
                  "slug": "nike",
                  "domain": "nike.com"
            },
            {
                  "name": "Adidas",
                  "slug": "adidas",
                  "domain": "adidas.com"
            },
            {
                  "name": "Puma",
                  "slug": "puma",
                  "domain": "puma.com"
            },
            {
                  "name": "Under Armour",
                  "slug": "under-armour",
                  "domain": "underarmour.com"
            },
            {
                  "name": "New Balance",
                  "slug": "new-balance",
                  "domain": "newbalance.com"
            },
            {
                  "name": "Decathlon",
                  "slug": "decathlon",
                  "domain": "decathlon.com"
            },
            {
                  "name": "Reebok",
                  "slug": "reebok",
                  "domain": "reebok.com"
            },
            {
                  "name": "Zonky",
                  "slug": "zonky-cz",
                  "domain": "zonky.cz"
            },
            {
                  "name": "Kenwood",
                  "slug": "kenwood-cz",
                  "domain": "kenwoodworld.com"
            },
            {
                  "name": "Cool Credit",
                  "slug": "coolcredit-cz",
                  "domain": "coolcredit.cz"
            },
            {
                  "name": "ExpressVPN",
                  "slug": "expressvpn",
                  "domain": "expressvpn.com"
            },
            {
                  "name": "Hostinger",
                  "slug": "hostinger",
                  "domain": "hostinger.com"
            }
      ],
      "GLOBAL": [
            {
                  "name": "Nike",
                  "slug": "nike",
                  "domain": "nike.com"
            },
            {
                  "name": "Adidas",
                  "slug": "adidas",
                  "domain": "adidas.com"
            },
            {
                  "name": "Puma",
                  "slug": "puma",
                  "domain": "puma.com"
            },
            {
                  "name": "Under Armour",
                  "slug": "under-armour",
                  "domain": "underarmour.com"
            },
            {
                  "name": "New Balance",
                  "slug": "new-balance",
                  "domain": "newbalance.com"
            },
            {
                  "name": "Decathlon",
                  "slug": "decathlon",
                  "domain": "decathlon.com"
            },
            {
                  "name": "Reebok",
                  "slug": "reebok",
                  "domain": "reebok.com"
            },
            {
                  "name": "AliExpress",
                  "slug": "alibaba",
                  "domain": "aliexpress.com"
            },
            {
                  "name": "ExpressVPN",
                  "slug": "expressvpn",
                  "domain": "expressvpn.com"
            },
            {
                  "name": "Hostinger",
                  "slug": "hostinger",
                  "domain": "hostinger.com"
            },
            {
                  "name": "Airalo eSIM",
                  "slug": "airalo",
                  "domain": "airalo.com"
            },
            {
                  "name": "PureVPN",
                  "slug": "purevpn",
                  "domain": "purevpn.com"
            },
            {
                  "name": "Abelssoft",
                  "slug": "abelssoft",
                  "domain": "abelssoft.de"
            },
            {
                  "name": "ChicMe",
                  "slug": "chicme",
                  "domain": "chicme.com"
            },
            {
                  "name": "GlassesLit",
                  "slug": "glasseslit",
                  "domain": "glasseslit.com"
            },
            {
                  "name": "ALLPOWERS",
                  "slug": "allpowers",
                  "domain": "allpowersukraine.com"
            },
            {
                  "name": "Rayna Tours",
                  "slug": "rayna-tours",
                  "domain": "raynatours.com"
            },
            {
                  "name": "VogaCloset",
                  "slug": "vogacloset",
                  "domain": "vogacloset.com"
            },
            {
                  "name": "Keeper Security",
                  "slug": "keeper-security",
                  "domain": "keepersecurity.com"
            },
            {
                  "name": "Qustodio",
                  "slug": "qustodio",
                  "domain": "qustodio.com"
            }
      ]
};

      const resolvedBase = '';

      // Determine current user region
      function detectUserRegion() {
        try {
          const stored = localStorage.getItem('promoradar_selected_region');
          if (stored && stored !== 'ALL' && stored !== 'GLOBAL' && GEO_BRAND_POOLS[stored]) {
            return stored;
          }
          const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || '';
          if (tz.includes('Kyiv') || tz.includes('Kiev') || tz.includes('Simferopol') || tz.includes('Uzhgorod') || tz.includes('Zaporozhye')) return 'UA';
          if (tz.includes('Dubai') || tz.includes('Riyadh') || tz.includes('Qatar') || tz.includes('Muscat') || tz.includes('Kuwait') || tz.includes('Bahrain')) return 'GCC';
          if (tz.includes('New_York') || tz.includes('Chicago') || tz.includes('Los_Angeles') || tz.includes('Denver') || tz.includes('Phoenix')) return 'US';
          if (tz.includes('Calcutta') || tz.includes('Kolkata')) return 'IN';
          if (tz.includes('Mexico') || tz.includes('Cancun') || tz.includes('Monterrey')) return 'MX';
          if (tz.includes('Sao_Paulo') || tz.includes('Fortaleza') || tz.includes('Bahia')) return 'BR';
          if (tz.includes('Warsaw')) return 'PL';
          if (tz.includes('Prague')) return 'CZ';
          if (tz.includes('London') || tz.includes('Berlin') || tz.includes('Paris') || tz.includes('Madrid') || tz.includes('Rome') || tz.includes('Amsterdam')) return 'EU';
        } catch (e) {}
        return 'GLOBAL';
      }

      let currentRegion = detectUserRegion();
      let activeBrandList = GEO_BRAND_POOLS[currentRegion] || GEO_BRAND_POOLS['GLOBAL'];
      let items = [];

      // Render items in a 3x buffer for seamless infinite loop
      function renderBrandItems() {
        track.innerHTML = '';
        for (let setIndex = 0; setIndex < 3; setIndex++) {
          activeBrandList.forEach(brand => {
            const googleFav = brand.domain ? `https://www.google.com/s2/favicons?domain=${brand.domain}&sz=64` : '';
            const localLogo = `/logos/${brand.slug}.png`;

            const slot = document.createElement('div');
            slot.className = 'brand-ticker-slot';

            const a = document.createElement('a');
            a.href = `${resolvedBase}/stores/${brand.slug}/`;
            a.setAttribute('data-filter-store', brand.name);
            a.className = 'brand-ticker-item shrink-0 text-xs sm:text-sm font-semibold bg-transparent border-0 text-slate-700 dark:text-slate-300 hover:text-indigo-600 dark:hover:text-indigo-400 transition cursor-pointer inline-flex items-center gap-2';
            a.style.transformOrigin = 'center center';
            a.style.willChange = 'transform';

            const img = document.createElement('img');
            img.src = localLogo;
            img.alt = '';
            img.className = 'w-8 h-8 sm:w-9 sm:h-9 object-contain shrink-0 bg-transparent transition-transform duration-200 brand-logo-dresscode';
            img.loading = 'lazy';
            if (googleFav) img.setAttribute('data-fallback-google', googleFav);
            img.onerror = function() {
              const fb = this.getAttribute('data-fallback-google');
              if (fb && this.src !== fb) {
                this.src = fb;
              } else {
                this.style.display = 'none';
              }
            };

            const span = document.createElement('span');
            span.className = 'brand-name-text whitespace-nowrap font-medium';
            span.textContent = brand.name;

            a.appendChild(img);
            a.appendChild(span);
            slot.appendChild(a);
            track.appendChild(slot);
          });
        }
        items = Array.from(track.querySelectorAll('.brand-ticker-item'));
        initScrollPosition();
      }

      // Base auto-spin speed (pixels per frame, right-to-left: positive scrollLeft)
      const BASE_SPEED = 0.85;
      let currentVelocity = BASE_SPEED;
      let targetVelocity = BASE_SPEED;
      let isPaused = false;
      let isDragging = false;
      let startX = 0;
      let lastX = 0;
      let dragVelocity = 0;
      let lastDragTime = 0;
      let hasDragged = false;
      let rafId = null;

      function initScrollPosition() {
        const singleSetWidth = track.scrollWidth / 3;
        if (singleSetWidth > 0) {
          track.scrollLeft = singleSetWidth;
        }
      }

      function triggerEntranceNudge() {
        currentVelocity = 2.0; // Soft smooth right-to-left entrance drift
        targetVelocity = BASE_SPEED;
      }

      function handleInfiniteWrap() {
        const singleSetWidth = track.scrollWidth / 3;
        if (singleSetWidth <= 0) return;

        // Circular seamless infinite wrap in both directions
        if (track.scrollLeft >= singleSetWidth * 2) {
          track.scrollLeft -= singleSetWidth;
        } else if (track.scrollLeft <= 10) {
          track.scrollLeft += singleSetWidth;
        }
      }

      function updateCenterLensZoom() {
        // No-op: styles set statically on render
      }

      let isTickerVisible = true;

      function physicsTick() {
        if (!isTickerVisible) {
          rafId = null;
          return;
        }

        if (!isDragging) {
          if (Math.abs(currentVelocity - targetVelocity) > 0.02) {
            currentVelocity += (targetVelocity - currentVelocity) * 0.045;
          } else {
            currentVelocity = targetVelocity;
          }

          if (!isPaused || Math.abs(currentVelocity) > 0.1) {
            track.scrollLeft += currentVelocity;
            handleInfiniteWrap();
          }
        }

        rafId = requestAnimationFrame(physicsTick);
      }

      function startTickerLoop() {
        if (!rafId && isTickerVisible) {
          rafId = requestAnimationFrame(physicsTick);
        }
      }

      // Initial Render & Start Loop with IntersectionObserver
      const initTicker = () => {
        renderBrandItems();
        if ('IntersectionObserver' in window && track) {
          const tickerObserver = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
              isTickerVisible = entry.isIntersecting;
              if (isTickerVisible) {
                startTickerLoop();
              } else if (rafId) {
                cancelAnimationFrame(rafId);
                rafId = null;
              }
            });
          }, { threshold: 0.05 });
          tickerObserver.observe(track);
        } else {
          startTickerLoop();
        }
      };

      if ('requestIdleCallback' in window) {
        requestIdleCallback(initTicker, { timeout: 2000 });
      } else {
        setTimeout(initTicker, 500);
      }

      const preloader = document.getElementById('promoradar-preloader');
      if (preloader && preloader.dataset.hidden !== 'true') {
        window.addEventListener('promoradar_preloader_done', () => {
          setTimeout(triggerEntranceNudge, 250);
        }, { once: true });
      } else {
        setTimeout(triggerEntranceNudge, 350);
      }

      // Listen to region changes from Header to dynamically reload tailored regional brands
      window.addEventListener('promoradar_region_changed', (e) => {
        const reg = e.detail?.region || 'GLOBAL';
        const newBrands = GEO_BRAND_POOLS[reg] || GEO_BRAND_POOLS['GLOBAL'];
        if (newBrands && newBrands !== activeBrandList) {
          activeBrandList = newBrands;
          renderBrandItems();
          triggerEntranceNudge();
        }
      });

      // Controls & Drag
      prevBtn?.addEventListener('click', (e) => {
        e.preventDefault();
        targetVelocity = -12.0;
        setTimeout(() => { targetVelocity = BASE_SPEED; }, 650);
      });

      nextBtn?.addEventListener('click', (e) => {
        e.preventDefault();
        targetVelocity = 13.0;
        setTimeout(() => { targetVelocity = BASE_SPEED; }, 650);
      });

      track.addEventListener('mousedown', (e) => {
        isDragging = true;
        hasDragged = false;
        startX = e.pageX;
        lastX = e.pageX;
        lastDragTime = performance.now();
        dragVelocity = 0;
        targetVelocity = 0;
        currentVelocity = 0;
        track.style.cursor = 'grabbing';
      });

      window.addEventListener('mousemove', (e) => {
        if (!isDragging) return;
        const now = performance.now();
        const dt = Math.max(1, now - lastDragTime);
        const dx = e.pageX - lastX;

        if (Math.abs(e.pageX - startX) > 10) {
          hasDragged = true;
        }

        track.scrollLeft -= dx;
        handleInfiniteWrap();

        dragVelocity = (-dx / dt) * 16;
        lastX = e.pageX;
        lastDragTime = now;
      });

      window.addEventListener('mouseup', () => {
        if (!isDragging) return;
        isDragging = false;
        track.style.cursor = '';
        if (Math.abs(dragVelocity) > 0.4) {
          currentVelocity = Math.max(-20, Math.min(20, dragVelocity));
        }
        targetVelocity = BASE_SPEED;
      });

      track.addEventListener('wheel', (e) => {
        e.preventDefault();
        const wheelDelta = e.deltaX !== 0 ? e.deltaX : e.deltaY;
        currentVelocity += wheelDelta * 0.08;
        currentVelocity = Math.max(-18, Math.min(18, currentVelocity));
        targetVelocity = BASE_SPEED;
      }, { passive: false });

      track.addEventListener('mouseenter', () => {
        isPaused = true;
        targetVelocity = 0;
      });

      track.addEventListener('mouseleave', () => {
        isPaused = false;
        targetVelocity = BASE_SPEED;
      });

      track.addEventListener('click', (e) => {
        if (hasDragged) {
          e.preventDefault();
          e.stopPropagation();
        }
      }, true);

      window.addEventListener('resize', () => {
        handleInfiniteWrap();
        updateCenterLensZoom();
      });
    })();

    // Initial GEO-filter backfill if regional filtering hid slots on page 1
    (async function initGeoBackfill() {
      if (currentCategory === 'ALL' && !searchQuery.trim() && getVisibleCardsCount() < PAGE_SIZE && currentLoadedPage < totalPagesCount) {
        const initRunId = activeLoadRunId;
        try {
          await backfillGeoSlots(PAGE_SIZE, false, initRunId);
          updatePaginationUI(cards.length, totalCatalogDeals, false);
        } catch (e) {
          console.warn('[Pagination] Initial GEO backfill skipped:', e?.message || e);
        }
      }
    })();

  