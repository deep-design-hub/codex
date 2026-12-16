(function () {
      'use strict';

      // ---------- THEME (dark / light) ----------
      const root = document.documentElement;
      const themeToggle = document.getElementById('themeToggle');
      const moon = themeToggle ? themeToggle.querySelector('.icon-moon') : null;
      const sun = themeToggle ? themeToggle.querySelector('.icon-sun') : null;

      function applyTheme(theme) {
        root.setAttribute('data-theme', theme);
        const dark = theme === 'dark';
        if (moon) moon.style.display = dark ? 'none' : 'block';
        if (sun) sun.style.display = dark ? 'block' : 'none';
        if (themeToggle) {
          themeToggle.setAttribute('aria-label', dark ? 'Switch to light mode' : 'Switch to dark mode');
          themeToggle.setAttribute('title', dark ? 'Switch to light mode' : 'Switch to dark mode');
        }
      }

      const savedTheme = localStorage.getItem('codex-theme');
      if (savedTheme === 'dark' || savedTheme === 'light') {
        applyTheme(savedTheme);
      } else {
        // default to light (matches logo emphasis) but respect system preference
        const prefersDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
        applyTheme(prefersDark ? 'dark' : 'light');
      }

      if (themeToggle) {
        themeToggle.addEventListener('click', function () {
          const next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
          applyTheme(next);
          localStorage.setItem('codex-theme', next);
        });
      }

      // ---------- HEADER SCROLL ----------
      const header = document.getElementById('site-header');
      function onScroll() {
        if (!header) return;
        header.classList.toggle('scrolled', window.scrollY > 10);
      }
      window.addEventListener('scroll', onScroll, { passive: true });
      onScroll();

      // ---------- HERO SLIDER ----------
      const slides = Array.from(document.querySelectorAll('.slide'));
      const dots = Array.from(document.querySelectorAll('.hero-dot'));
      const prevBtn = document.getElementById('heroPrev');
      const nextBtn = document.getElementById('heroNext');
      const counter = document.getElementById('heroCurrent');
      let current = 0;
      let timer = null;
      const delay = 5500;

      function goTo(index) {
        current = (index + slides.length) % slides.length;
        slides.forEach((s, i) => s.classList.toggle('active', i === current));
        dots.forEach((d, i) => {
          d.classList.toggle('active', i === current);
          d.setAttribute('aria-current', i === current ? 'true' : 'false');
        });
        if (counter) counter.textContent = String(current + 1).padStart(2, '0');
      }

      function next() { goTo(current + 1); }
      function prev() { goTo(current - 1); }

      function start() {
        stop();
        timer = setInterval(next, delay);
      }
      function stop() {
        if (timer) { clearInterval(timer); timer = null; }
      }
      function restart() { start(); }

      if (nextBtn) nextBtn.addEventListener('click', function () { next(); restart(); });
      if (prevBtn) prevBtn.addEventListener('click', function () { prev(); restart(); });
      dots.forEach((dot) => {
        dot.addEventListener('click', function () {
          goTo(Number(dot.getAttribute('data-slide') || 0));
          restart();
        });
      });

      // pause on hover
      const hero = document.getElementById('heroSlider');
      if (hero) {
        hero.addEventListener('mouseenter', stop);
        hero.addEventListener('mouseleave', start);
      }

      // keyboard navigation
      document.addEventListener('keydown', function (e) {
        if (e.target && (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA' || e.target.isContentEditable)) return;
        if (e.key === 'ArrowRight') { next(); restart(); }
        if (e.key === 'ArrowLeft') { prev(); restart(); }
        if (e.key === '/' && document.getElementById('searchInput')) {
          e.preventDefault();
          document.getElementById('searchInput').focus();
        }
      });

      // touch swipe
      let touchStartX = 0;
      if (hero) {
        hero.addEventListener('touchstart', function (e) { touchStartX = e.changedTouches[0].clientX; }, { passive: true });
        hero.addEventListener('touchend', function (e) {
          const dx = e.changedTouches[0].clientX - touchStartX;
          if (Math.abs(dx) > 40) { dx < 0 ? next() : prev(); restart(); }
        }, { passive: true });
      }

      goTo(0);
      start();

      // ---------- MOBILE MENU ----------
      const menuToggle = document.getElementById('menuToggle');
      const menuClose = document.getElementById('menuClose');
      const drawer = document.getElementById('mobileDrawer');
      const overlay = document.getElementById('drawerOverlay');

      const mobileSearchPanel = document.getElementById('mobileSearchPanel');
      const mobileCategoriesPanel = document.getElementById('mobileCategoriesPanel');
      function closeMobileSubpanels(){
        if (mobileSearchPanel) { mobileSearchPanel.classList.remove('open'); mobileSearchPanel.setAttribute('aria-hidden','true'); }
        if (mobileCategoriesPanel) { mobileCategoriesPanel.classList.remove('open'); mobileCategoriesPanel.setAttribute('aria-hidden','true'); }
        const sub = document.getElementById('mobileSubCategoriesPanel');
        if (sub) { sub.classList.remove('open'); sub.setAttribute('aria-hidden','true'); }
      }
      function openMenu() {
        if (drawer) drawer.classList.add('open');
        if (overlay) overlay.classList.add('open');
        if (menuToggle) menuToggle.setAttribute('aria-expanded', 'true');
        document.body.style.overflow = 'hidden';
      }
      function closeMenu() {
        if (drawer) drawer.classList.remove('open');
        closeMobileSubpanels();
        if (overlay) overlay.classList.remove('open');
        if (menuToggle) menuToggle.setAttribute('aria-expanded', 'false');
        document.body.style.overflow = '';
      }
      if (menuToggle) menuToggle.addEventListener('click', openMenu);
      if (menuClose) menuClose.addEventListener('click', closeMenu);
      if (overlay) overlay.addEventListener('click', closeMenu);
      if (drawer) {
        drawer.querySelectorAll('a').forEach(function (a) { a.addEventListener('click', closeMenu); });
      }

      // mobile subpanels: search/categories
      const mobileOpenSearch = document.getElementById('mobileOpenSearch');
      const mobileOpenCategories = document.getElementById('mobileOpenCategories');
      const mobileSearchBack = document.getElementById('mobileSearchBack');
      const mobileCategoriesBack = document.getElementById('mobileCategoriesBack');
      const mobileSubCategoriesPanel = document.getElementById('mobileSubCategoriesPanel');
      const mobileSubCategoriesBack = document.getElementById('mobileSubCategoriesBack');
      const mobileSubCategoriesTitle = document.getElementById('mobileSubCategoriesTitle');
      const mobileSubCategoriesList = document.getElementById('mobileSubCategoriesList');
      const mobileCategoryData = {
        women: { title: 'Women', items: [
          {label:'Dresses', href:'shop.html?category=dresses'},
          {label:'Tops & Blouses', href:'shop.html?category=tops'},
          {label:'Trousers & Pants', href:'shop.html?category=bottoms'},
          {label:'Coats & Jackets', href:'shop.html?category=outerwear'},
          {label:'Knitwear', href:'shop.html?category=knitwear'},
          {label:'Skirts', href:'shop.html?category=bottoms'}
        ]},
        men: { title: 'Men', items: [
          {label:'Shirts', href:'shop.html?category=tops'},
          {label:'T-Shirts & Essentials', href:'shop.html?category=tops'},
          {label:'Jackets & Overshirts', href:'shop.html?category=outerwear'},
          {label:'Denim', href:'shop.html?category=outerwear'},
          {label:'Trousers', href:'shop.html?category=bottoms'},
          {label:'Footwear', href:'shop.html?category=shoes'}
        ]},
        accessories: { title: 'Accessories', items: [
          {label:'Watches', href:'shop.html?category=accessories'},
          {label:'Bags & Leather', href:'shop.html?category=accessories'},
          {label:'Sunglasses', href:'shop.html?category=accessories'},
          {label:'Belts', href:'shop.html?category=accessories'},
          {label:'Jewelry', href:'shop.html?category=accessories'},
          {label:'Scarves', href:'shop.html?category=accessories'}
        ]},
        collections: { title: 'Collections', items: [
          {label:'New Arrivals', href:'shop.html#new-arrivals'},
          {label:'Best Sellers', href:'shop.html#best-sellers'},
          {label:'The B&W Edit', href:'shop.html'},
          {label:'Sale', href:'shop.html?sale=1'},
          {label:'Shop All', href:'shop.html'}
        ]}
      };
      function closeMobileSubpanelsAll(){
        closeMobileSubpanels();
        if (mobileSubCategoriesPanel) { mobileSubCategoriesPanel.classList.remove('open'); mobileSubCategoriesPanel.setAttribute('aria-hidden','true'); }
      }
      function openMobileSubpanel(panel){
        if(!panel) return;
        openMenu();
        closeMobileSubpanelsAll();
        panel.classList.add('open');
        panel.setAttribute('aria-hidden','false');
      }
      if (mobileOpenSearch) mobileOpenSearch.addEventListener('click', function(){ openMobileSubpanel(mobileSearchPanel); const inp=document.getElementById('mobileSearchInput'); if(inp) setTimeout(()=>inp.focus(), 200); });
      if (mobileOpenCategories) mobileOpenCategories.addEventListener('click', function(){ openMobileSubpanel(mobileCategoriesPanel); });
      if (mobileSearchBack) mobileSearchBack.addEventListener('click', function(){ if(mobileSearchPanel){ mobileSearchPanel.classList.remove('open'); mobileSearchPanel.setAttribute('aria-hidden','true'); } });
      if (mobileCategoriesBack) mobileCategoriesBack.addEventListener('click', function(){ if(mobileCategoriesPanel){ mobileCategoriesPanel.classList.remove('open'); mobileCategoriesPanel.setAttribute('aria-hidden','true'); } });
      if (mobileSubCategoriesBack) mobileSubCategoriesBack.addEventListener('click', function(){ if(mobileSubCategoriesPanel){ mobileSubCategoriesPanel.classList.remove('open'); mobileSubCategoriesPanel.setAttribute('aria-hidden','true'); } openMobileSubpanel(mobileCategoriesPanel); });
      document.querySelectorAll('[data-mobile-cat]').forEach(function(btn){
        btn.addEventListener('click', function(){
          const key = btn.getAttribute('data-mobile-cat');
          const data = mobileCategoryData[key];
          if(!data || !mobileSubCategoriesPanel) return;
          if (mobileSubCategoriesTitle) mobileSubCategoriesTitle.textContent = data.title;
          if (mobileSubCategoriesList) {
            mobileSubCategoriesList.innerHTML = data.items.map(function(item){
              return '<a class="mobile-cat-item mobile-cat-link" href="'+item.href+'"><span>'+item.label+'</span><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" style="width:16px;height:16px"><path d="m9 6 6 6-6 6"/></svg></a>';
            }).join('');
          }
          mobileSubCategoriesPanel.classList.add('open');
          mobileSubCategoriesPanel.setAttribute('aria-hidden','false');
        });
      });

      // mobile quick actions (icons remain icons)
      const mobileThemeToggle = document.getElementById('mobileThemeToggle');
      const mobileWishlistBtn = document.getElementById('mobileWishlistBtn');
      const mobileCartBtn = document.getElementById('mobileCartBtn');
      if (mobileThemeToggle) mobileThemeToggle.addEventListener('click', function(){ const t=document.getElementById('themeToggle'); if(t) t.click(); });
      if (mobileWishlistBtn) mobileWishlistBtn.addEventListener('click', function(){ closeMenu(); const t=document.getElementById('wishlistToggle'); if(t) t.click(); });
      if (mobileCartBtn) mobileCartBtn.addEventListener('click', function(){ closeMenu(); const t=document.getElementById('cartToggle'); if(t) t.click(); });

      // ---------- COUNTDOWN ----------
      function getSaleEnd() {
        const now = new Date();
        // set to 5 days from now, end of day
        const end = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 5, 23, 59, 59);
        return end;
      }
      const saleEnd = getSaleEnd();
      function pad(n) { return String(Math.max(0, n)).padStart(2, '0'); }
      function tickCountdown() {
        const now = new Date();
        let diff = Math.max(0, saleEnd - now);
        const days = Math.floor(diff / (1000 * 60 * 60 * 24));
        diff %= (1000 * 60 * 60 * 24);
        const hours = Math.floor(diff / (1000 * 60 * 60));
        diff %= (1000 * 60 * 60);
        const mins = Math.floor(diff / (1000 * 60));
        const secs = Math.floor((diff % (1000 * 60)) / 1000);
        const d = document.getElementById('cdDays');
        const h = document.getElementById('cdHours');
        const m = document.getElementById('cdMins');
        const s = document.getElementById('cdSecs');
        if (d) d.textContent = pad(days);
        if (h) h.textContent = pad(hours);
        if (m) m.textContent = pad(mins);
        if (s) s.textContent = pad(secs);
      }
      tickCountdown();
      setInterval(tickCountdown, 1000);

      // ---------- TABS FILTER (New Arrivals) ----------
      const tabs = Array.from(document.querySelectorAll('.tab-btn[data-filter]'));
      const cards = Array.from(document.querySelectorAll('#arrivalsGrid .product-card[data-category]'));
      tabs.forEach(function (tab) {
        tab.addEventListener('click', function () {
          const filter = tab.getAttribute('data-filter');
          tabs.forEach(function (t) { t.classList.toggle('active', t === tab); });
          cards.forEach(function (card) {
            const cat = card.getAttribute('data-category');
            const show = filter === 'all' || cat === filter;
            card.style.display = show ? '' : 'none';
          });
        });
      });

      // ---------- CART / WISHLIST DEMO ----------
      let cart = 3;
      let wish = 2;
      const cartEl = document.getElementById('cartCount');
      const wishEl = document.getElementById('wishCount');

      function bump(el) {
        if (!el) return;
        el.style.transform = 'scale(1.35)';
        setTimeout(function () { el.style.transform = ''; }, 180);
      }

      document.querySelectorAll('.quick-add').forEach(function (btn) {
        btn.addEventListener('click', function (e) {
          e.preventDefault();
          cart += 1;
          if (cartEl) cartEl.textContent = String(cart);
          bump(cartEl);
          const original = btn.textContent;
          btn.textContent = 'Added!';
          btn.style.background = '#111';
          btn.style.color = '#fff';
          setTimeout(function () {
            btn.textContent = original;
            btn.style.background = '';
            btn.style.color = '';
          }, 1200);
        });
      });

      document.querySelectorAll('.wish-btn').forEach(function (btn) {
        btn.addEventListener('click', function (e) {
          e.preventDefault();
          const active = btn.getAttribute('data-active') === 'true';
          if (active) {
            btn.setAttribute('data-active', 'false');
            btn.style.background = '';
            btn.style.color = '';
            wish = Math.max(0, wish - 1);
          } else {
            btn.setAttribute('data-active', 'true');
            btn.style.background = '#111';
            btn.style.color = '#fff';
            wish += 1;
          }
          if (wishEl) wishEl.textContent = String(wish);
          bump(wishEl);
        });
      });

      // ---------- CATEGORIES MEGA MENU ----------
      const catBtn = document.getElementById('categoriesBtn');
      const megaMenu = document.getElementById('megaMenu');
      function openMega() {
        if (!megaMenu || !catBtn) return;
        megaMenu.classList.add('open');
        megaMenu.setAttribute('aria-hidden', 'false');
        catBtn.setAttribute('aria-expanded', 'true');
        document.body.classList.add('mega-open');
      }
      function closeMega() {
        if (!megaMenu || !catBtn) return;
        megaMenu.classList.remove('open');
        megaMenu.setAttribute('aria-hidden', 'true');
        catBtn.setAttribute('aria-expanded', 'false');
        document.body.classList.remove('mega-open');
      }
      document.querySelectorAll('.js-open-categories').forEach(function (link) {
        link.addEventListener('click', function (e) {
          e.preventDefault();
          window.scrollTo({ top: 0, behavior: 'smooth' });
          setTimeout(openMega, 200);
        });
      });

      if (catBtn && megaMenu) {
        catBtn.addEventListener('click', function (e) {
          e.preventDefault();
          megaMenu.classList.contains('open') ? closeMega() : openMega();
        });
        megaMenu.querySelectorAll('a[data-search]').forEach(function (a) {
          a.addEventListener('click', function (e) {
            const q = a.getAttribute('data-search') || '';
            const input = document.getElementById('searchInput');
            if (input && q) { input.value = q; }
            closeMega();
            // run after navigation scroll
            setTimeout(function () { if (typeof selectMatches === 'function') selectMatches(q); }, 250);
          });
        });
        megaMenu.querySelectorAll('a:not([data-search])').forEach(function (a) {
          a.addEventListener('click', function () { closeMega(); });
        });
        document.addEventListener('click', function (e) {
          if (!megaMenu.classList.contains('open')) return;
          if (megaMenu.contains(e.target) || catBtn.contains(e.target)) return;
          closeMega();
        });
        document.addEventListener('keydown', function (e) {
          if (e.key === 'Escape') closeMega();
        });
      }

      // ---------- SEARCH (proper: live results + Enter) ----------
      const searchInput = document.getElementById('searchInput');
      const searchResults = document.getElementById('searchResults');

      function getProducts() {
        return Array.from(document.querySelectorAll('.product-card')).map(function (card) {
          const nameEl = card.querySelector('.product-name');
          const brandEl = card.querySelector('.product-brand');
          const priceEl = card.querySelector('.price-current');
          const imgEl = card.querySelector('.img-primary');
          const name = nameEl ? nameEl.textContent.trim() : '';
          const brand = brandEl ? brandEl.textContent.trim() : '';
          const price = priceEl ? priceEl.textContent.trim() : '';
          const img = imgEl ? imgEl.getAttribute('src') : '';
          const cat = (card.getAttribute('data-category') || '') + ' ' + name + ' ' + brand;
          return { name: name, brand: brand, price: price, img: img, hay: cat.toLowerCase(), card: card, nameEl: nameEl };
        }).filter(function (p) { return p.name; });
      }

      function clearHighlights() {
        document.querySelectorAll('.product-name').forEach(function (n) {
          n.style.outline = '';
          n.style.outlineOffset = '';
        });
      }

      function renderResults(matches, q) {
        if (!searchResults) return;
        if (!q) { searchResults.classList.remove('open'); searchResults.innerHTML = ''; return; }
        if (!matches.length) {
          searchResults.innerHTML = '<div class="search-empty">No results for "<strong>' + q.replace(/</g,'&lt;') + '</strong>". Try "coat", "tee", "dress", or "watch".</div>';
          searchResults.classList.add('open');
          return;
        }
        const top = matches.slice(0, 6);
        let html = '<div class="search-results-head"><span>Products</span><button type="button" class="search-view-all" id="searchViewAll">View all results</button></div>';
        top.forEach(function (p, i) {
          html += '<a class="search-result-item" href="#shop" data-result-index="' + i + '">' +
            '<img src="' + p.img + '" alt="">' +
            '<div><span class="search-result-name">' + p.name.replace(/</g,'&lt;') + '</span><span class="search-result-meta">' + p.brand.replace(/</g,'&lt;') + '</span></div>' +
            '<span class="search-result-price">' + p.price + '</span>' +
          '</a>';
        });
        searchResults.innerHTML = html;
        searchResults.classList.add('open');
        searchResults.querySelectorAll('.search-result-item').forEach(function (el) {
          el.addEventListener('click', function (e) {
            e.preventDefault();
            const idx = Number(el.getAttribute('data-result-index'));
            const p = top[idx];
            if (p) {
              clearHighlights();
              if (p.nameEl) { p.nameEl.style.outline = '2px solid #B89B72'; p.nameEl.style.outlineOffset = '4px'; }
              p.card.scrollIntoView({ behavior: 'smooth', block: 'center' });
              searchResults.classList.remove('open');
            }
          });
        });
        const viewAll = searchResults.querySelector('#searchViewAll');
        if (viewAll) {
          viewAll.addEventListener('click', function () {
            selectMatches(q);
          });
        }
      }

      function findMatches(q) {
        const query = q.trim().toLowerCase();
        if (!query) return [];
        return getProducts().filter(function (p) { return p.hay.indexOf(query) !== -1; });
      }

      function selectMatches(q) {
        const matches = findMatches(q);
        clearHighlights();
        matches.forEach(function (p) {
          if (p.nameEl) { p.nameEl.style.outline = '2px solid #B89B72'; p.nameEl.style.outlineOffset = '4px'; }
        });
        if (matches.length) {
          matches[0].card.scrollIntoView({ behavior: 'smooth', block: 'center' });
          if (searchResults) searchResults.classList.remove('open');
        } else {
          renderResults([], q.trim());
        }
        return matches;
      }

      if (searchInput) {
        searchInput.addEventListener('input', function () {
          const q = searchInput.value.trim();
          if (!q) { clearHighlights(); renderResults([], ''); return; }
          renderResults(findMatches(q), q);
        });
        searchInput.addEventListener('keydown', function (e) {
          if (e.key === 'Enter') {
            e.preventDefault();
            const q = searchInput.value.trim();
            if (!q) return;
            selectMatches(q);
          }
          if (e.key === 'Escape') {
            if (searchResults) searchResults.classList.remove('open');
            searchInput.blur();
          }
        });
        searchInput.addEventListener('focus', function () {
          const q = searchInput.value.trim();
          if (q) renderResults(findMatches(q), q);
        });
        document.addEventListener('click', function (e) {
          const wrap = document.getElementById('searchWrap');
          if (wrap && !wrap.contains(e.target) && searchResults) searchResults.classList.remove('open');
        });
      }

      // ---------- COLOR DOTS (swap product image) ----------
      document.querySelectorAll('.product-card').forEach(function (card) {
        const dots = card.querySelectorAll('.color-dot[data-img]');
        const img = card.querySelector('.img-primary');
        if (!dots.length || !img) return;
        dots.forEach(function (dot) {
          dot.addEventListener('click', function (e) {
            e.preventDefault();
            e.stopPropagation();
            dots.forEach(function (d) { d.classList.remove('active'); });
            dot.classList.add('active');
            const src = dot.getAttribute('data-img');
            if (src) {
              img.style.opacity = '0.35';
              const next = new Image();
              next.onload = function () { img.src = src; img.style.opacity = ''; };
              next.onerror = function () { img.src = src; img.style.opacity = ''; };
              next.src = src;
            }
          });
        });
      });

      // ---------- COMPARE (legacy bar bridge -> localStorage system) ----------
      const compareBar = document.getElementById('compareBar');
      const compareClear = document.getElementById('compareClear');
      const compareView = document.getElementById('compareView');
      function updateCompareBar() {
        const items = JSON.parse(localStorage.getItem('codex-compare') || '[]');
        const n = items.length;
        document.querySelectorAll('#compareCount, #compareBarCount').forEach(el => { el.textContent = String(n); });
        if (compareBar) compareBar.classList.toggle('show', n > 0);
      }
      if (compareClear) {
        compareClear.addEventListener('click', function () {
          localStorage.setItem('codex-compare', '[]');
          document.querySelectorAll('.compare-btn.active').forEach(function (b) { b.classList.remove('active'); });
          updateCompareBar();
        });
      }
      if (compareView) {
        compareView.addEventListener('click', function () {
          window.location.href = 'compare.html';
        });
      }
      updateCompareBar();
  // ---------- NEWSLETTER ----------
      const form = document.getElementById('newsletterForm');
      const note = document.getElementById('newsletterNote');
      if (form) {
        form.addEventListener('submit', function (e) {
          e.preventDefault();
          const input = document.getElementById('emailInput');
          const email = input ? input.value.trim() : '';
          if (!email) return;
          if (note) note.innerHTML = '<span style="color:#6a9a6a;font-weight:600;">Thanks!</span> You\'re on the list â€” check <strong>' + email.replace(/</g,'&lt;') + '</strong> for your 10% code.';
          if (input) input.value = '';
        });
      }
    })();
  /* ---------- SIDE DRAWERS (CART / WISHLIST) ---------- */
  const drawerOverlay = document.getElementById('drawerOverlay');
  const cartDrawer = document.getElementById('cartDrawer');
  const wishlistDrawer = document.getElementById('wishlistDrawer');
  const cartToggle = document.getElementById('cartToggle');
  const wishlistToggle = document.getElementById('wishlistToggle');
  const cartClose = document.getElementById('cartDrawerClose');
  const wishlistClose = document.getElementById('wishlistDrawerClose');
  const filterDrawer = document.getElementById('filterDrawer');
  const filterClose = document.getElementById('filterDrawerClose');
  const filterToggle = document.getElementById('filterToggle');

  const drawerState = { items: { cart: [
    { id:'classic-cotton-tee', name:'Classic Cotton Tee', brand:'Codex Essentials', price:35, qty:1, meta:'Off white / M', img:'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?q=80&w=400&auto=format&fit=crop' },
    { id:'relaxed-denim-jacket', name:'Relaxed Denim Jacket', brand:'Codex Denim', price:129, qty:1, meta:'Light wash / L', img:'https://images.unsplash.com/photo-1591047139829-d91aecb6caea?q=80&w=400&auto=format&fit=crop' },
    { id:'minimal-steel-watch', name:'Minimal Steel Watch', brand:'Codex Accessories', price:160, qty:1, meta:'Silver / One Size', img:'https://images.unsplash.com/photo-1523275335684-37898b6baf30?q=80&w=400&auto=format&fit=crop' }
  ], wishlist: [
    { id:'oversized-wool-coat', name:'The Oversized Wool Coat', brand:'Codex Atelier', price:220, meta:'Camel / M', img:'https://images.unsplash.com/photo-1544022613-e87ca75a784a?q=80&w=400&auto=format&fit=crop' },
    { id:'tailored-wide-trousers', name:'Tailored Wide Trousers', brand:'Codex Studio', price:89, meta:'Black / S', img:'https://images.unsplash.com/photo-1624378439575-d8705ad7ae80?q=80&w=400&auto=format&fit=crop' }
  ], compare: JSON.parse(localStorage.getItem('codex-compare') || '[]') } };

  function saveCompare(){ localStorage.setItem('codex-compare', JSON.stringify(drawerState.items.compare)); syncCompareCount(); }
  function syncCompareCount(){
    const n = String(drawerState.items.compare.length);
    document.querySelectorAll('#compareCount, #compareBarCount').forEach(el => { el.textContent = n; });
  }
  syncCompareCount();

  function closeAllDrawers() {
    [cartDrawer, wishlistDrawer, filterDrawer].forEach(d => { if(!d) return; d.classList.remove('open'); d.setAttribute('aria-hidden','true'); });
    [cartToggle, wishlistToggle, filterToggle].forEach(b => { if(b) b.setAttribute('aria-expanded','false'); });
    if (drawerOverlay) { drawerOverlay.classList.remove('open'); drawerOverlay.setAttribute('aria-hidden','true'); }
    document.body.style.overflow = '';
  }
  function openDrawer(drawer, trigger) {
    if (!drawer) return;
    const wasOpen = drawer.classList.contains('open');
    closeAllDrawers();
    if (wasOpen) return;
    drawer.classList.add('open');
    drawer.setAttribute('aria-hidden','false');
    if (drawerOverlay) { drawerOverlay.classList.add('open'); drawerOverlay.setAttribute('aria-hidden','false'); }
    if (trigger) trigger.setAttribute('aria-expanded','true');
    document.body.style.overflow = 'hidden';
  }

  function renderCartDrawer() {
    const body = document.getElementById('cartDrawerBody');
    const totalEl = document.getElementById('cartDrawerTotal');
    if (!body) return;
    if (!drawerState.items.cart.length) { body.innerHTML = '<div class="drawer-empty">Your bag is empty.</div>'; if(totalEl) totalEl.textContent='$0.00'; return; }
    let total = 0;
    body.innerHTML = drawerState.items.cart.map((item, idx) => {
      total += item.price * (item.qty||1);
      return `<div class="drawer-item">
        <a href="product.html?id=${item.id}"><img src="${item.img}" alt="${item.name}"></a>
        <div style="flex:1;min-width:0;">
          <h4><a href="product.html?id=${item.id}">${item.name}</a></h4>
          <p>${item.brand} · ${item.meta || ''}</p>
          <div class="price">$${(item.price * (item.qty||1)).toFixed(2)}</div>
          <div class="drawer-item-actions">
            <button class="drawer-action" data-cart-remove="${idx}">Remove</button>
            <a class="drawer-action" href="product.html?id=${item.id}">View</a>
          </div>
        </div>
      </div>`;
    }).join('');
    if(totalEl) totalEl.textContent = '$' + total.toFixed(2);
    body.querySelectorAll('[data-cart-remove]').forEach(btn => btn.addEventListener('click', () => {
      const i = Number(btn.getAttribute('data-cart-remove'));
      drawerState.items.cart.splice(i,1);
      syncCartCount();
      renderCartDrawer();
    }));
  }
  function renderWishlistDrawer() {
    const body = document.getElementById('wishlistDrawerBody');
    if (!body) return;
    if (!drawerState.items.wishlist.length) { body.innerHTML = '<div class="drawer-empty">No saved items yet.</div>'; return; }
    body.innerHTML = drawerState.items.wishlist.map((item, idx) => `
      <div class="drawer-item">
        <a href="product.html?id=${item.id}"><img src="${item.img}" alt="${item.name}"></a>
        <div style="flex:1;min-width:0;">
          <h4><a href="product.html?id=${item.id}">${item.name}</a></h4>
          <p>${item.brand} · ${item.meta || ''}</p>
          <div class="price">$${Number(item.price).toFixed(2)}</div>
          <div class="drawer-item-actions">
            <button class="drawer-action" data-wish-add-cart="${idx}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M6 8V6a6 6 0 1 1 12 0v2"/><path d="M3 8h18l-1 13H4L3 8z"/></svg>Add to cart</button>
            <button class="drawer-action" data-wish-compare="${idx}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M16 3h5v5"/><path d="M4 20 21 3"/><path d="M21 16v5h-5"/><path d="M15 15 21 21"/><path d="M4 4l5 5"/></svg>Compare</button>
            <button class="drawer-action" data-wish-remove="${idx}">Remove</button>
          </div>
        </div>
      </div>`).join('');
    body.querySelectorAll('[data-wish-remove]').forEach(btn => btn.addEventListener('click', () => {
      drawerState.items.wishlist.splice(Number(btn.getAttribute('data-wish-remove')),1);
      syncWishCount(); renderWishlistDrawer();
    }));
    body.querySelectorAll('[data-wish-add-cart]').forEach(btn => btn.addEventListener('click', () => {
      const item = drawerState.items.wishlist[Number(btn.getAttribute('data-wish-add-cart'))];
      if(!item) return;
      drawerState.items.cart.push({ ...item, qty:1 });
      syncCartCount(); renderCartDrawer(); openDrawer(cartDrawer, cartToggle);
    }));
    body.querySelectorAll('[data-wish-compare]').forEach(btn => btn.addEventListener('click', () => {
      const item = drawerState.items.wishlist[Number(btn.getAttribute('data-wish-compare'))];
      if(!item) return;
      if(!drawerState.items.compare.find(x=>x.id===item.id)) drawerState.items.compare.push({ id:item.id, name:item.name, brand:item.brand, price:item.price, img:item.img, category:(window.CODEX_PRODUCTS||[]).find(p=>p.id===item.id)?.category || '', badge:(window.CODEX_PRODUCTS||[]).find(p=>p.id===item.id)?.badge || '' });
      saveCompare();
      btn.textContent = 'Added';
      setTimeout(()=>renderWishlistDrawer(), 500);
    }));
  }
  function syncCartCount(){ const el=document.getElementById('cartCount'); if(el) el.textContent = String(drawerState.items.cart.reduce((s,i)=>s+(i.qty||1),0)); }
  function syncWishCount(){ const el=document.getElementById('wishCount'); if(el) el.textContent = String(drawerState.items.wishlist.length); }
  syncCartCount(); syncWishCount(); renderCartDrawer(); renderWishlistDrawer();

  if (cartToggle) cartToggle.addEventListener('click', (e)=>{ e.preventDefault(); renderCartDrawer(); openDrawer(cartDrawer, cartToggle); });
  if (wishlistToggle) wishlistToggle.addEventListener('click', (e)=>{ e.preventDefault(); renderWishlistDrawer(); openDrawer(wishlistDrawer, wishlistToggle); });
  if (cartClose) cartClose.addEventListener('click', closeAllDrawers);
  if (wishlistClose) wishlistClose.addEventListener('click', closeAllDrawers);
  if (filterToggle) filterToggle.addEventListener('click', (e)=>{ e.preventDefault(); openDrawer(filterDrawer, filterToggle); });
  if (filterClose) filterClose.addEventListener('click', closeAllDrawers);
  if (drawerOverlay) drawerOverlay.addEventListener('click', closeAllDrawers);
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeAllDrawers(); });

  // Hook existing quick-add / wishlist buttons to drawers
  document.querySelectorAll('.quick-add').forEach(btn => {
    btn.addEventListener('click', () => {
      const name = btn.getAttribute('data-product') || 'Product';
      const card = btn.closest('.product-card');
      const id = card?.getAttribute('data-id') || (window.CODEX_PRODUCTS||[]).find(p=>p.name===name)?.id || name.toLowerCase().replace(/[^a-z0-9]+/g,'-');
      const prod = (window.CODEX_PRODUCTS||[]).find(p=>p.id===id || p.name===name);
      drawerState.items.cart.push({ id: prod?.id||id, name: prod?.name||name, brand: prod?.brand||'CODEX', price: prod?.price||0, qty:1, meta: prod?.colors?.[0]?.name || '', img: prod?.images?.[0] || card?.querySelector('img')?.src || '' });
      syncCartCount(); renderCartDrawer(); openDrawer(cartDrawer, cartToggle);
    }, { capture: true });
  });
  // wishlist buttons on cards
  document.querySelectorAll('.wish-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.preventDefault(); e.stopImmediatePropagation();
      const card = btn.closest('.product-card');
      const name = card?.querySelector('.product-name')?.textContent?.trim() || 'Product';
      const prod = (window.CODEX_PRODUCTS||[]).find(p=>p.name===name || p.id===card?.getAttribute('data-id'));
      const exists = drawerState.items.wishlist.find(x=>x.id === (prod?.id||name));
      if (exists) { drawerState.items.wishlist = drawerState.items.wishlist.filter(x=>x.id !== exists.id); btn.classList.remove('active'); }
      else { drawerState.items.wishlist.push({ id: prod?.id||name, name: prod?.name||name, brand: prod?.brand||'CODEX', price: prod?.price||0, meta: prod?.colors?.[0]?.name || '', img: prod?.images?.[0] || card?.querySelector('img')?.src || '' }); btn.classList.add('active'); }
      syncWishCount(); renderWishlistDrawer(); openDrawer(wishlistDrawer, wishlistToggle);
    }, { capture: true });
  });
  // compare buttons on cards -> add to compare (no redirect)
  document.querySelectorAll('.compare-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.preventDefault(); e.stopImmediatePropagation();
      const card = btn.closest('.product-card');
      const name = btn.dataset.name || card?.querySelector('.product-name')?.textContent?.trim();
      const prod = (window.CODEX_PRODUCTS||[]).find(p=>p.name===name || p.id===card?.getAttribute('data-id'));
      if(!prod) return;
      const exists = drawerState.items.compare.find(x=>x.id===prod.id);
      if(exists) {
        drawerState.items.compare = drawerState.items.compare.filter(x=>x.id!==prod.id);
        btn.classList.remove('active');
      } else {
        drawerState.items.compare.push({ id:prod.id, name:prod.name, brand:prod.brand, price:prod.price, img:prod.images[0], category:prod.category, badge:prod.badge||'', rating:prod.rating, sizes:(prod.sizes||[]).join(', '), color:(prod.colors||[]).map(c=>c.name).join(', ') });
        btn.classList.add('active');
      }
      saveCompare();
      syncCompareCount();
    }, { capture: true });
  });

  // search submit -> search page
  const searchInput = document.getElementById('searchInput');
  if (searchInput && searchInput.form) {
    searchInput.form.addEventListener('submit', (e) => {
      const q = (searchInput.value || '').trim();
      if (!q) return;
      // let existing Enter behavior work if dropdown has active? we'll redirect to search page
      e.preventDefault();
      window.location.href = 'search.html?q=' + encodeURIComponent(q);
    });
  }
  // Global handlers for dynamically rendered product cards
  window.__codexDrawerState = drawerState;
  document.addEventListener('codex:add-to-cart', (e)=>{
    const prod=e.detail; if(!prod) return;
    drawerState.items.cart.push({ id: prod.id||prod.name, name: prod.name, brand: prod.brand||'CODEX', price: prod.price||0, qty:1, meta: prod.colors?.[0]?.name || '', img: prod.images?.[0] || '' });
    syncCartCount(); renderCartDrawer(); openDrawer(cartDrawer, cartToggle);
  });
  document.addEventListener('codex:toggle-wish', (e)=>{
    const {prod, btn}=e.detail||{}; if(!prod) return;
    const exists = drawerState.items.wishlist.find(x=>x.id === prod.id);
    if (exists) { drawerState.items.wishlist = drawerState.items.wishlist.filter(x=>x.id !== exists.id); btn?.classList.remove('active'); }
    else { drawerState.items.wishlist.push({ id: prod.id, name: prod.name, brand: prod.brand||'CODEX', price: prod.price||0, meta: prod.colors?.[0]?.name || '', img: prod.images?.[0] || '' }); btn?.classList.add('active'); }
    syncWishCount(); renderWishlistDrawer(); openDrawer(wishlistDrawer, wishlistToggle);
  });
  document.addEventListener('codex:add-compare', (e)=>{
    const prod=e.detail; if(!prod) return;
    const exists = drawerState.items.compare.find(x=>x.id===prod.id);
    if(exists) {
      drawerState.items.compare = drawerState.items.compare.filter(x=>x.id!==prod.id);
    } else {
      drawerState.items.compare.push({ id:prod.id, name:prod.name, brand:prod.brand, price:prod.price, img:prod.images?.[0], category:prod.category, badge:prod.badge||'', rating:prod.rating, sizes:(prod.sizes||[]).join(', '), color:(prod.colors||[]).map(c=>c.name).join(', ') });
    }
    saveCompare();
    syncCompareCount();
  });
  /* ---------- PAGE LOADER ---------- */
  (function(){
    const loader = document.getElementById('pageLoader');
    if(!loader) return;
    const hide = () => {
      loader.classList.add('hidden');
      setTimeout(()=>{ loader.remove(); }, 700);
    };
    const minTime = 700;
    const start = performance.now();
    window.addEventListener('load', () => {
      const elapsed = performance.now() - start;
      setTimeout(hide, Math.max(0, minTime - elapsed));
    });
    // fallback
    setTimeout(hide, 2500);
  })();
