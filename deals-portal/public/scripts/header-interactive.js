// Single Icon Light / Dark Theme Toggle Controller
  (function initSingleThemeToggle() {
    const btn = document.getElementById('singleThemeToggleBtn');
    if (!btn) return;

    btn.addEventListener('click', () => {
      const isDark = document.documentElement.classList.toggle('dark');
      const newTheme = isDark ? 'dark' : 'light';
      try {
        localStorage.setItem('promoradar_theme', newTheme);
        localStorage.setItem('promoradar_theme_mode', newTheme);
      } catch (e) {}
    });
  })();

  // Header Region Dropdown with Lazy Rendering, Persistent Storage & Global Event Sync
  (function initHeaderRegionDropdown() {
    const btn = document.getElementById('headerRegionDropdownBtn');
    const menu = document.getElementById('headerRegionMenu');
    const label = document.getElementById('headerSelectedRegionText');
    const REGIONS = [
      { code: 'GLOBAL', badge: 'ALL', name: 'Worldwide', flag: '' },
      { code: 'US', badge: 'US', name: 'United States', flag: '/flags/us.svg' },
      { code: 'EU', badge: 'EU', name: 'Europe', flag: '/flags/eu.svg' },
      { code: 'GCC', badge: 'GCC', name: 'UAE & GCC', flag: '/flags/ae.svg' },
      { code: 'UA', badge: 'UA', name: 'Ukraine', flag: '/flags/ua.svg' },
      { code: 'GB', badge: 'GB', name: 'United Kingdom', flag: '/flags/gb.svg' },
      { code: 'IN', badge: 'IN', name: 'India', flag: '/flags/in.svg' },
      { code: 'MX', badge: 'MX', name: 'Mexico', flag: '/flags/mx.svg' },
      { code: 'BR', badge: 'BR', name: 'Brazil', flag: '/flags/br.svg' },
      { code: 'CZ', badge: 'CZ', name: 'Czechia', flag: '/flags/cz.svg' },
      { code: 'PL', badge: 'PL', name: 'Poland', flag: '/flags/pl.svg' }
    ];
    let rendered = false;
    let currentRegion = 'GLOBAL';
    try {
      currentRegion = localStorage.getItem('promoradar_selected_region') || 'GLOBAL';
    } catch (e) {}

    function findRegion(code) {
      return REGIONS.find(r => r.code === (code || 'GLOBAL')) || REGIONS[0];
    }

    function updateHeaderRegionUI(regionCode) {
      currentRegion = regionCode || 'GLOBAL';
      const r = findRegion(currentRegion);
      if (label) {
        if (r.flag) {
          label.innerHTML = `<img src="${r.flag}" width="16" height="12" class="w-4 h-3 rounded-xs object-cover shrink-0 shadow-2xs mr-1" alt="" /> <span>${r.name}</span>`;
        } else {
          label.innerHTML = `<svg class="w-4 h-4 text-slate-500 mr-1" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><line x1="2" x2="22" y1="12" y2="12"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/></svg> <span>${r.name}</span>`;
        }
      }
      if (menu && rendered) {
        menu.querySelectorAll('.region-check').forEach(c => c.remove());
        const item = menu.querySelector(`[data-region-code="${r.code}"]`);
        if (item && r.code !== 'GLOBAL') {
          item.insertAdjacentHTML('beforeend', '<span class="region-check text-emerald-500 font-bold">✓</span>');
        }
      }
    }

    function ensureRegionMenuRendered() {
      if (!menu || rendered) return;
      rendered = true;
      const globeSvg = '<svg class="w-4 h-4 text-slate-400 dark:text-slate-500 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><line x1="2" x2="22" y1="12" y2="12"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/></svg>';
      menu.innerHTML = '<div class="px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-wider text-slate-500 dark:text-slate-400">Target Region</div>' +
        REGIONS.map(r => {
          const icon = r.flag
            ? `<img src="${r.flag}" width="16" height="12" loading="lazy" decoding="async" class="w-4 h-3 rounded-xs object-cover shrink-0 shadow-2xs" alt="${r.code}" />`
            : globeSvg;
          const check = (r.code === currentRegion && r.code !== 'GLOBAL') ? '<span class="region-check text-emerald-500 font-bold">✓</span>' : '';
          return `<button type="button" role="menuitem" data-region-code="${r.code}" data-flag="${r.flag}" class="header-region-item w-full text-start px-2.5 py-2 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 font-semibold flex items-center justify-between cursor-pointer"><span class="inline-flex items-center gap-2">${icon}<span>${r.name}</span></span><span class="text-[10px] uppercase font-mono text-slate-400 dark:text-slate-500">${r.badge}</span>${check}</button>`;
        }).join('');

      menu.querySelectorAll('.header-region-item').forEach(item => {
        item.addEventListener('click', () => {
          const code = item.getAttribute('data-region-code') || 'GLOBAL';
          updateHeaderRegionUI(code);
          menu.classList.add('hidden');
          btn?.setAttribute('aria-expanded', 'false');
          try { localStorage.setItem('promoradar_selected_region', code); } catch (e) {}
          window.dispatchEvent(new CustomEvent('promoradar_region_changed', { detail: { region: code } }));
        });
      });
    }

    if (currentRegion && currentRegion !== 'GLOBAL') {
      updateHeaderRegionUI(currentRegion);
    }

    btn?.setAttribute('aria-expanded', 'false');
    btn?.addEventListener('click', (e) => {
      e.stopPropagation();
      ensureRegionMenuRendered();
      const willOpen = menu?.classList.contains('hidden');
      menu?.classList.toggle('hidden');
      btn.setAttribute('aria-expanded', willOpen ? 'true' : 'false');
    });

    document.addEventListener('click', () => {
      menu?.classList.add('hidden');
      btn?.setAttribute('aria-expanded', 'false');
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && menu && !menu.classList.contains('hidden')) {
        menu.classList.add('hidden');
        btn?.setAttribute('aria-expanded', 'false');
        btn?.focus();
      }
    });

    // Listen to region changes from Hero search bar or other components
    window.addEventListener('promoradar_region_changed', (e) => {
      if (e.detail?.region) {
        updateHeaderRegionUI(e.detail.region);
      }
    });
  })();

  // Saved Deals Count Sync
  (function initSavedCounter() {
    function updateBadge() {
      try {
        const saved = JSON.parse(localStorage.getItem('promoradar_saved_deals') || '[]');
        const badge = document.getElementById('savedCountBadge');
        if (badge) badge.textContent = String(saved.length || 0);
      } catch (e) {}
    }
    updateBadge();
    window.addEventListener('storage', updateBadge);
    window.addEventListener('promoradar_saved_updated', updateBadge);

    document.getElementById('headerSavedBtn')?.addEventListener('click', () => {
      window.dispatchEvent(new CustomEvent('promoradar_filter_saved'));
    });
  })();

  // Language Selector Dropdown (Lazy-rendered on first open)
  (function initHeaderLanguageDropdown() {
    const btn = document.getElementById('headerLangDropdownBtn');
    const menu = document.getElementById('headerLangMenu');
    const flagEl = document.getElementById('headerSelectedLangFlag');
    const textEl = document.getElementById('headerSelectedLangText');
    const LANGS = [
      { code: 'en', cc: 'us', name: 'English', native: 'English' },
      { code: 'ua', cc: 'ua', name: 'Ukrainian', native: 'Українська' },
      { code: 'ar', cc: 'ae', name: 'Arabic', native: 'العربية' },
      { code: 'es', cc: 'es', name: 'Spanish', native: 'Español' },
      { code: 'pt', cc: 'br', name: 'Portuguese', native: 'Português' },
      { code: 'de', cc: 'de', name: 'German', native: 'Deutsch' },
      { code: 'pl', cc: 'pl', name: 'Polish', native: 'Polski' },
      { code: 'cs', cc: 'cz', name: 'Czech', native: 'Čeština' }
    ];
    let rendered = false;
    let activeLang = (menu?.getAttribute('data-active-lang') || 'en').toLowerCase();

    function findLang(code) {
      return LANGS.find(l => l.code === code) || LANGS[0];
    }

    function ensureLangMenuRendered() {
      if (!menu || rendered) return;
      rendered = true;
      menu.innerHTML = '<div class="px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-wider text-slate-600 dark:text-slate-300">Available Languages</div>' +
        LANGS.map(loc => {
          const activeCls = loc.code === activeLang ? ' bg-indigo-50/70 dark:bg-slate-800/90 text-indigo-600 dark:text-indigo-400' : '';
          return `<button type="button" role="menuitem" data-lang-code="${loc.code}" class="header-lang-item w-full text-start px-2.5 py-2 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 font-semibold flex items-center justify-between cursor-pointer${activeCls}"><span class="flex items-center gap-2"><img src="/flags/${loc.cc}.svg" width="16" height="12" loading="lazy" decoding="async" class="w-4 h-3 rounded-xs object-cover shrink-0 shadow-2xs" alt="${loc.name}" /><span>${loc.native}</span></span><span class="text-[10px] uppercase font-mono text-slate-600 dark:text-slate-300">${loc.code}</span></button>`;
        }).join('');

      menu.querySelectorAll('.header-lang-item').forEach(item => {
        item.addEventListener('click', () => {
          const lang = item.getAttribute('data-lang-code') || 'en';
          const loc = findLang(lang);
          activeLang = loc.code;
          if (flagEl) flagEl.src = `/flags/${loc.cc}.svg`;
          if (textEl) textEl.textContent = loc.code.toUpperCase();
          menu.classList.add('hidden');
          btn?.setAttribute('aria-expanded', 'false');
          try {
            localStorage.setItem('promoradar_lang', loc.code);
            document.documentElement.lang = loc.code;
            document.documentElement.dir = loc.code === 'ar' ? 'rtl' : 'ltr';
          } catch (e) {}
          window.dispatchEvent(new CustomEvent('promoradar_lang_changed', { detail: { lang: loc.code } }));
        });
      });
    }

    btn?.setAttribute('aria-expanded', 'false');
    btn?.addEventListener('click', (e) => {
      e.stopPropagation();
      ensureLangMenuRendered();
      const willOpen = menu?.classList.contains('hidden');
      menu?.classList.toggle('hidden');
      btn.setAttribute('aria-expanded', willOpen ? 'true' : 'false');
    });

    document.addEventListener('click', () => {
      menu?.classList.add('hidden');
      btn?.setAttribute('aria-expanded', 'false');
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && menu && !menu.classList.contains('hidden')) {
        menu.classList.add('hidden');
        btn?.setAttribute('aria-expanded', 'false');
        btn?.focus();
      }
    });

    // Check stored language on load
    try {
      let stored = localStorage.getItem('promoradar_lang');
      if (stored === 'uk') {
        stored = 'ua';
        localStorage.setItem('promoradar_lang', 'ua');
      }
      if (stored && stored !== 'en') {
        const loc = findLang(stored);
        activeLang = loc.code;
        if (flagEl) flagEl.src = `/flags/${loc.cc}.svg`;
        if (textEl) textEl.textContent = loc.code.toUpperCase();
      }
    } catch (e) {}
  })();

  // Trigger Header Radar Sweep once Preloader finishes (Hardware-Accelerated CSS GPU Animation)
  (function initHeaderRadarTrigger() {
    function startHeaderRadar() {
      try {
        const radarBadge = document.getElementById('header-radar-badge');
        const sweepGroup = document.getElementById('header-radar-sweep-group');
        const blip1 = document.getElementById('header-radar-blip-1');
        const blip2 = document.getElementById('header-radar-blip-2');

        // 1. Silky emergence of squircle radar badge
        if (radarBadge) {
          radarBadge.classList.add('is-revealed');
        }

        // 2. Start graceful radar sweep
        if (sweepGroup) {
          sweepGroup.classList.add('is-active');
        }
        if (blip1) {
          blip1.classList.add('is-active');
        }
        if (blip2) {
          blip2.classList.add('is-active');
        }

        // 3. Staggered organic reveal of Brand Title and Subtitle
        const brandTitle = document.getElementById('header-brand-title');
        const brandSub = document.getElementById('header-brand-sub');
        const storeTag = document.getElementById('header-brand-store-tag');
        if (brandTitle) {
          brandTitle.classList.add('is-revealed');
        }
        if (brandSub) {
          brandSub.classList.add('is-revealed');
        }
        if (storeTag) {
          storeTag.classList.add('is-revealed');
        }

        // 4. Staggered graceful reveal of Nav items & Header actions
        const navMenu = document.getElementById('headerNavMenu');
        const actionsBlock = document.getElementById('headerActionsBlock');
        if (navMenu) {
          navMenu.classList.add('is-revealed');
        }
        if (actionsBlock) {
          actionsBlock.classList.add('is-revealed');
        }
      } catch (e) {
        console.warn('Radar animation trigger fallback:', e);
      }
    }

    // Trigger header animation on DOMContentLoaded or immediately if already loaded
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', () => {
        requestAnimationFrame(startHeaderRadar);
      }, { once: true });
    } else {
      requestAnimationFrame(startHeaderRadar);
    }

    // Also listen to preloader done event as a synchronized hook
    window.addEventListener('promoradar_preloader_done', () => {
      requestAnimationFrame(startHeaderRadar);
    }, { once: true });
  })();

  // Lazy Desktop Mega-Menu Loader (/nav-mega.json fetched on first hover/focus/click)
  (function initLazyDesktopMegaMenus() {
    const storesContainer = document.getElementById('storesMegaDropdown');
    const catsContainer = document.getElementById('categoriesMegaDropdown');
    const storesBtn = document.getElementById('headerStoresNavBtn');
    const catsBtn = document.getElementById('headerCategoriesNavBtn');
    if (!storesContainer && !catsContainer) return;

    const megaUrl = (storesContainer || catsContainer).getAttribute('data-mega-src') || '/nav-mega.json';
    const basePath = megaUrl.replace(/\/nav-mega\.json$/, '');
    let megaPromise = null;
    let megaRendered = false;

    function esc(str) {
      return String(str || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
    }

    function fetchMegaData() {
      if (!megaPromise) {
        megaPromise = fetch(megaUrl, { credentials: 'same-origin' })
          .then(r => { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); })
          .catch(err => { megaPromise = null; throw err; });
      }
      return megaPromise;
    }

    function renderStoresMega(data) {
      if (!storesContainer || !data || !Array.isArray(data.megaCategories)) return;
      const count = data.storesCount || 0;
      const cats = data.megaCategories;
      const leftHtml = cats.map((cat, idx) =>
        `<button type="button" data-mega-cat="${esc(cat.k)}" class="mega-cat-btn w-full text-start px-2.5 py-2 rounded-xl text-xs font-semibold transition-all duration-150 flex items-center justify-between gap-1.5 cursor-pointer ${idx === 0 ? 'bg-indigo-600/20 text-indigo-400 font-bold border border-indigo-500/30' : 'text-slate-300 hover:text-white hover:bg-white/5 border border-transparent'}"><span class="truncate">${esc(cat.n)}</span><span class="text-[10px] text-slate-500 font-mono shrink-0">${cat.t}</span></button>`
      ).join('');

      const panelsHtml = cats.map((cat, idx) => {
        const items = (cat.s || []).map(([slug, name]) =>
          `<a href="${esc(basePath)}/stores/${esc(slug)}/" class="flex items-center gap-2 p-1.5 rounded-lg hover:bg-white/10 text-slate-300 hover:text-white transition group/store truncate" title="${esc(name)}"><img src="${esc(basePath)}/logos/${esc(slug)}.png" alt="${esc(name)}" width="20" height="20" loading="lazy" decoding="async" onerror="this.style.display='none'" class="w-5 h-5 object-contain shrink-0" /><span class="text-xs font-medium truncate group-hover/store:text-white">${esc(name)}</span></a>`
        ).join('');
        const more = cat.t > 14
          ? `<a href="${esc(basePath)}/stores/" class="col-span-2 mt-1 py-1.5 text-center text-xs font-semibold text-indigo-400 hover:text-indigo-300 border-t border-white/10">View all ${cat.t} stores →</a>`
          : '';
        const empty = !items ? '<div class="col-span-2 py-4 text-center text-xs text-slate-500">Explore all partner stores in the directory.</div>' : '';
        return `<div id="mega-store-list-${esc(cat.k)}" class="mega-store-panel ${idx === 0 ? 'grid' : 'hidden'} grid-cols-2 gap-x-2 gap-y-1.5 max-h-[420px] overflow-y-auto pr-1">${items}${more}${empty}</div>`;
      }).join('');

      storesContainer.innerHTML =
        `<div class="w-[215px] bg-[#080B14] py-3 px-2 border-r border-white/10 shrink-0 space-y-0.5 overflow-y-auto max-h-[75vh]">${leftHtml}</div>` +
        `<div class="flex-1 p-3.5 flex flex-col justify-between bg-[#0E131F]"><div><div class="flex items-center justify-between pb-2 mb-2 border-b border-white/10"><span id="megaCurrentCatTitle" class="text-[11px] font-extrabold uppercase tracking-wider text-slate-300">Popular Stores</span><a href="${esc(basePath)}/stores/" class="text-[11px] text-indigo-400 hover:text-indigo-300 font-bold transition flex items-center gap-1">View All ${count} Stores &rarr;</a></div>${panelsHtml}</div><div class="pt-3 mt-3 border-t border-white/10 flex items-center justify-between text-[11px]"><span class="text-slate-300">All codes verified today</span><a href="${esc(basePath)}/stores/" class="text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-500 px-3 py-1 rounded-lg transition shadow-sm">View All ${count} Verified Stores &rarr;</a></div></div>`;
      bindStoresMegaEvents();
    }

    function renderCategoriesMega(data) {
      if (!catsContainer || !data || !Array.isArray(data.smartCategories)) return;
      const cats = data.smartCategories;
      const leftHtml = cats.map((cat, idx) =>
        `<button type="button" data-smart-cat="${esc(cat.key)}" class="smart-cat-btn w-full text-start px-2.5 py-2 rounded-xl text-xs font-semibold transition-all duration-150 flex items-center justify-between gap-1.5 cursor-pointer ${idx === 0 ? 'bg-indigo-600/20 text-indigo-400 font-bold border border-indigo-500/30' : 'text-slate-300 hover:text-white hover:bg-white/5 border border-transparent'}"><span class="truncate">${esc((cat.name || '').split('&')[0])}</span><span class="text-[9px] font-bold px-1.5 py-0.5 rounded-full bg-emerald-500/15 text-emerald-400 border border-emerald-500/25 shrink-0">${esc((cat.discountBadge || '').replace('Up to ', ''))}</span></button>`
      ).join('');

      const panelsHtml = cats.map((cat, idx) => {
        const storesHtml = (cat.featuredStores || []).map(storeName =>
          `<a href="${esc(basePath)}/stores/${esc(storeName.toLowerCase().replace(/[^a-z0-9]/g, '-'))}/" class="text-xs px-2.5 py-1 rounded-lg bg-white/5 hover:bg-indigo-600/20 text-slate-300 hover:text-white border border-white/10 hover:border-indigo-500/30 transition flex items-center gap-1.5 font-medium"><span class="w-1.5 h-1.5 rounded-full bg-emerald-400"></span><span>${esc(storeName)}</span></a>`
        ).join('');
        return `<div id="smart-cat-panel-${esc(cat.key)}" class="smart-cat-panel ${idx === 0 ? 'block' : 'hidden'} space-y-3.5"><div class="flex items-start justify-between gap-2 border-b border-white/10 pb-2.5"><div><div class="text-xs font-extrabold text-white leading-tight">${esc(cat.name)}</div><span class="text-[10px] text-emerald-400 font-semibold">${esc(cat.discountBadge)} verified savings</span></div><a href="${esc(basePath)}/categories/#${esc(cat.slug)}" class="text-[11px] font-bold text-indigo-400 hover:text-indigo-300 transition shrink-0">Explore &rarr;</a></div><p class="text-[11px] text-slate-300 leading-relaxed">${esc(cat.desc)}</p><div><div class="text-[10px] uppercase font-bold tracking-wider text-slate-500 mb-1.5">Top Partner Stores</div><div class="flex flex-wrap gap-1.5">${storesHtml}</div></div></div>`;
      }).join('');

      catsContainer.innerHTML =
        `<div class="w-[220px] bg-[#080B14] py-3 px-2 border-r border-white/10 shrink-0 space-y-0.5">${leftHtml}</div>` +
        `<div class="flex-1 p-4 flex flex-col justify-between bg-[#0E131F]"><div>${panelsHtml}</div><div class="pt-3 mt-3 border-t border-white/10 flex items-center justify-between text-[11px]"><span class="text-slate-300 flex items-center gap-1"><span class="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span><span>Active coupon feeds</span></span><a href="${esc(basePath)}/categories/" class="text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-500 px-3.5 py-1.5 rounded-lg transition shadow-md shadow-indigo-600/20 flex items-center gap-1"><span>All Categories</span><span>&rarr;</span></a></div></div>`;
      bindCategoriesMegaEvents();
    }

    function bindStoresMegaEvents() {
      const catButtons = document.querySelectorAll('.mega-cat-btn');
      const storePanels = document.querySelectorAll('.mega-store-panel');
      const titleEl = document.getElementById('megaCurrentCatTitle');

      catButtons.forEach(btn => {
        const switchCategory = () => {
          const catKey = btn.getAttribute('data-mega-cat');
          const catName = btn.querySelector('span')?.textContent || 'Stores';

          catButtons.forEach(b => {
            b.classList.remove('bg-indigo-600/20', 'text-indigo-400', 'font-bold', 'border-indigo-500/30');
            b.classList.add('text-slate-300', 'border-transparent');
          });
          btn.classList.add('bg-indigo-600/20', 'text-indigo-400', 'font-bold', 'border-indigo-500/30');
          btn.classList.remove('text-slate-300', 'border-transparent');

          if (titleEl) {
            titleEl.textContent = catName.toUpperCase() + (catKey === 'popular' ? ' STORES' : '');
          }

          storePanels.forEach(panel => {
            panel.classList.add('hidden');
            panel.classList.remove('grid');
          });
          const targetPanel = document.getElementById('mega-store-list-' + catKey);
          if (targetPanel) {
            targetPanel.classList.remove('hidden');
            targetPanel.classList.add('grid');
          }
        };

        btn.addEventListener('mouseenter', switchCategory);
        btn.addEventListener('click', switchCategory);
      });
    }

    function bindCategoriesMegaEvents() {
      const catButtons = document.querySelectorAll('.smart-cat-btn');
      const catPanels = document.querySelectorAll('.smart-cat-panel');

      catButtons.forEach(btn => {
        const switchCat = () => {
          const catKey = btn.getAttribute('data-smart-cat');

          catButtons.forEach(b => {
            b.classList.remove('bg-indigo-600/20', 'text-indigo-400', 'font-bold', 'border-indigo-500/30');
            b.classList.add('text-slate-300', 'border-transparent');
          });
          btn.classList.add('bg-indigo-600/20', 'text-indigo-400', 'font-bold', 'border-indigo-500/30');
          btn.classList.remove('text-slate-300', 'border-transparent');

          catPanels.forEach(panel => {
            panel.classList.add('hidden');
            panel.classList.remove('block');
          });
          const target = document.getElementById('smart-cat-panel-' + catKey);
          if (target) {
            target.classList.remove('hidden');
            target.classList.add('block');
          }
        };

        btn.addEventListener('mouseenter', switchCat);
        btn.addEventListener('click', switchCat);
      });
    }

    function triggerLoad() {
      if (megaRendered || window.innerWidth < 1024) return;
      megaRendered = true;
      fetchMegaData()
        .then(data => {
          renderStoresMega(data);
          renderCategoriesMega(data);
        })
        .catch(() => {
          megaRendered = false;
        });
    }

    [storesBtn?.parentElement, catsBtn?.parentElement].forEach(el => {
      if (!el) return;
      el.addEventListener('mouseenter', triggerLoad, { once: true });
      el.addEventListener('focusin', triggerLoad, { once: true });
      el.addEventListener('click', triggerLoad, { once: true });
    });
  })();

  // Mobile Navigation Drawer Toggle Controller
  (function initMobileNav() {
    const btn = document.getElementById('headerMobileMenuBtn');
    const drawer = document.getElementById('headerMobileNavDrawer');
    const openIcon = document.getElementById('headerMobileMenuOpenIcon');
    const closeIcon = document.getElementById('headerMobileMenuCloseIcon');

    if (!btn || !drawer) return;

    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const isOpen = !drawer.classList.contains('hidden');
      if (isOpen) {
        drawer.classList.add('hidden');
        openIcon?.classList.remove('hidden');
        closeIcon?.classList.add('hidden');
      } else {
        drawer.classList.remove('hidden');
        openIcon?.classList.add('hidden');
        closeIcon?.classList.remove('hidden');
      }
    });

    // Close when clicking outside
    document.addEventListener('click', (e) => {
      if (!drawer.contains(e.target) && !btn.contains(e.target)) {
        drawer.classList.add('hidden');
        openIcon?.classList.remove('hidden');
        closeIcon?.classList.add('hidden');
      }
    });
  })();