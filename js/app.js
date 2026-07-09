
(() => {
  // Local storage keys
  const productsKey = 'thrift_products_v1';
  const articlesKey = 'thrift_articles_v1';
  const cartKey = 'thrift_cart_v1';
  const trxKey = 'thrift_transactions_v1';

  // Seed default data if not present
  if (!localStorage.getItem(productsKey)) {
    localStorage.setItem(productsKey, JSON.stringify(window.SITE_DATA.products));
  }
  if (!localStorage.getItem(articlesKey)) {
    localStorage.setItem(articlesKey, JSON.stringify(window.SITE_DATA.articles));
  }

  // Load from local storage
  const data = {
    ...window.SITE_DATA,
    products: JSON.parse(localStorage.getItem(productsKey)),
    articles: JSON.parse(localStorage.getItem(articlesKey))
  };

  const formatRupiah = window.formatRupiah;

  const $ = (sel, parent = document) => parent.querySelector(sel);
  const $$ = (sel, parent = document) => Array.from(parent.querySelectorAll(sel));
  const body = document.body;
  const base = body.dataset.base || '.';

  const u = (path) => base === '.' ? path : `${base}/${path}`;

  const getCart = () => JSON.parse(localStorage.getItem(cartKey) || '[]');
  const setCart = (items) => localStorage.setItem(cartKey, JSON.stringify(items));
  const getTransactions = () => JSON.parse(localStorage.getItem(trxKey) || '[]');
  const setTransactions = (items) => localStorage.setItem(trxKey, JSON.stringify(items));

  function seedTransactions() {
    if (getTransactions().length) return;
    const seeded = [
      {
        id: 'TRX-2405-001',
        date: '24 Mei 2026',
        status: 'Berhasil',
        payment: 'Transfer Bank',
        total: 428000,
        items: [
          { name: 'Kemeja Linen Putih', qty: 1 },
          { name: 'Tas Bahu Kulit', qty: 1 }
        ]
      },
      {
        id: 'TRX-2305-002',
        date: '23 Mei 2026',
        status: 'Menunggu Verifikasi',
        payment: 'E-Wallet',
        total: 219000,
        items: [
          { name: 'Dress Satin Beige', qty: 1 }
        ]
      }
    ];
    setTransactions(seeded);
  }

  function renderHeaderFooter() {
    const header = document.getElementById('site-header');
    const footer = document.getElementById('site-footer');

    if (header) {
      header.innerHTML = `
        <header class="site-header">
          <div class="container">
            <div class="nav">
              <a href="${u('index.html')}" class="brand" aria-label="THRIFTLY">
                <span>THRIFTLY</span>
              </a>

              <nav class="nav__links" id="navLinks" aria-label="Navigasi utama">
                <a href="${u('index.html')}">Beranda</a>
                <a href="${u('pages/katalog.html')}">Produk</a>
                <a href="${u('pages/arsip-artikel.html')}">Artikel</a>
                <a href="${u('pages/keranjang.html')}">Keranjang</a>
                <a href="${u('pages/riwayat-transaksi.html')}">Riwayat Pesanan</a>
                <a href="${u('pages/admin.html')}" style="color: var(--accent-dark); font-weight: 600;">Login Admin</a>
              </nav>

              <div class="nav__actions">
                <a class="nav__icon-btn" href="${u('pages/keranjang.html')}" aria-label="Buka keranjang">
                  <svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor"><path d="M6 6h15l-1.5 9h-12z"/><path d="M6 6 5 3H2"/><circle cx="9" cy="20" r="1.5"/><circle cx="18" cy="20" r="1.5"/></svg>
                  <span class="cart-count" data-cart-count>0</span>
                </a>
                <button class="nav__icon-btn nav__toggle" id="navToggle" aria-label="Buka menu">
                  <svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor"><path d="M4 7h16M4 12h16M4 17h16"/></svg>
                </button>
              </div>
            </div>
          </div>
        </header>
      `;
    }

    if (footer) {
      footer.innerHTML = `
        <footer class="site-footer">
          <div class="container">
            <div class="surface footer-box">
              <div class="footer-grid">
                <div>
                  <div class="brand" style="margin-bottom:14px;">
                    <span>THRIFTLY</span>
                  </div>
                  <p>Website thrift fashion modern dengan tampilan minimalis, elegan, dan nyaman dipakai untuk kebutuhan project UI workshop.</p>
                </div>
                <div class="footer-links">
                  <h3>Jelajah</h3>
                  <a href="${u('index.html')}">Beranda</a>
                  <a href="${u('pages/katalog.html')}">Katalog Produk</a>
                  <a href="${u('pages/arsip-artikel.html')}">Arsip Artikel</a>
                </div>
                <div class="footer-links">
                  <h3>Bantuan</h3>
                  <a href="${u('pages/keranjang.html')}">Keranjang</a>
                  <a href="${u('pages/pembayaran.html')}">Pembayaran</a>
                  <a href="${u('pages/riwayat-transaksi.html')}">Riwayat Pesanan</a>
                  <a href="${u('pages/admin.html')}" style="color: var(--accent-dark); font-weight: 600;">Dashboard Admin</a>
                </div>
                <div class="footer-links">
                  <h3>Kontak</h3>
                  <a href="mailto:halo@thriftmode.id">halo@thriftmode.id</a>
                  <a href="#">Instagram</a>
                  <a href="#">WhatsApp</a>
                </div>
              </div>
              <div class="footer-bottom">
                <span>© 2026 THRIFTLY</span>
              </div>
            </div>
          </div>
        </footer>
      `;
    }

    const navToggle = document.getElementById('navToggle');
    const navLinks = document.getElementById('navLinks');
    if (navToggle && navLinks) {
      navToggle.addEventListener('click', () => navLinks.classList.toggle('is-open'));
      navLinks.addEventListener('click', (e) => {
        if (e.target.closest('a')) navLinks.classList.remove('is-open');
      });
    }

    const page = body.dataset.page;
    const map = {
      home: 'index.html',
      catalog: 'pages/katalog.html',
      'product-detail': 'pages/detail-produk.html',
      cart: 'pages/keranjang.html',
      checkout: 'pages/pembayaran.html',
      history: 'pages/riwayat-transaksi.html',
      'article-archive': 'pages/arsip-artikel.html',
      'article-detail': 'pages/detail-artikel.html',
      admin: 'pages/admin.html'
    };
    $$('#navLinks a').forEach(link => {
      const href = link.getAttribute('href');
      if (href === u(map[page] || 'index.html')) link.classList.add('is-active');
    });
  }

  function productCard(product) {
    return `
      <article class="card">
        <a href="${u(`pages/detail-produk.html?id=${product.id}`)}">
          <img class="card__image" src="${product.image}" alt="${product.name}">
        </a>
        <div class="card__body">
          <div class="card__top">
            <div>
              <span class="badge">${product.category}</span>
              <h3 class="card__title" style="margin-top:10px;">${product.name}</h3>
            </div>
            <span class="small">★ ${product.rating}</span>
          </div>
          <p class="small">${product.condition} • ${product.color}</p>
          <div class="card__meta">
            <strong class="price">${formatRupiah(product.price)}</strong>
            <span class="small">Stok terbatas</span>
          </div>
          <div class="card__actions">
            <a class="btn btn--secondary" href="${u(`pages/detail-produk.html?id=${product.id}`)}">Lihat Detail</a>
            <button class="btn btn--primary js-add-cart" data-product-id="${product.id}">Tambah ke Keranjang</button>
          </div>
        </div>
      </article>
    `;
  }

  function articleCard(article) {
    return `
      <article class="card">
        <a href="${u(`pages/detail-artikel.html?id=${article.id}`)}">
          <img class="card__image" src="${article.image}" alt="${article.title}">
        </a>
        <div class="card__body">
          <div class="card__top">
            <span class="badge">${article.category}</span>
            <span class="small">${article.date}</span>
          </div>
          <h3 class="card__title">${article.title}</h3>
          <p class="small" style="margin-top:10px;">${article.excerpt}</p>
          <div class="card__actions">
            <a class="btn btn--secondary" href="${u(`pages/detail-artikel.html?id=${article.id}`)}">Baca Selengkapnya</a>
          </div>
        </div>
      </article>
    `;
  }

  function initAddToCartButtons(root = document) {
    $$('.js-add-cart', root).forEach(btn => {
      btn.addEventListener('click', () => {
        const product = data.products.find(p => p.id === btn.dataset.productId);
        if (!product) return;
        addToCart(product.id, 1, product.sizes[0]);
        btn.textContent = 'Ditambahkan';
        setTimeout(() => btn.textContent = 'Tambah ke Keranjang', 1200);
      });
    });
  }

  function addToCart(productId, qty = 1, size = '') {
    const cart = getCart();
    const item = cart.find(x => x.productId === productId && x.size === size);
    if (item) item.qty += qty;
    else cart.push({ productId, qty, size });
    setCart(cart);
    renderSearchBarCounts();
  }

  function updateCart(productId, size, qty) {
    let cart = getCart();
    cart = cart.map(item => item.productId === productId && item.size === size ? { ...item, qty } : item)
      .filter(item => item.qty > 0);
    setCart(cart);
    renderSearchBarCounts();
  }

  function removeCart(productId, size) {
    const cart = getCart().filter(item => !(item.productId === productId && item.size === size));
    setCart(cart);
    renderSearchBarCounts();
  }

  function cartCount() {
    return getCart().reduce((sum, item) => sum + item.qty, 0);
  }

  function renderLanding() {
    const featured = $('#featuredProducts');
    const categories = $('#productCategories');
    const articles = $('#latestArticles');
    const testimonials = $('#testimonials');

    if (featured) {
      featured.innerHTML = data.products.slice(0, 4).map(productCard).join('');
      initAddToCartButtons(featured);
    }

    if (categories) {
      categories.innerHTML = data.categories.slice(1).map(cat => `
        <a class="card" href="${u(`pages/katalog.html?kategori=${encodeURIComponent(cat)}`)}" style="padding:22px;">
          <h3>${cat}</h3>
          <p class="small" style="margin-top:8px;">Lihat koleksi ${cat.toLowerCase()} pilihan terbaik.</p>
        </a>
      `).join('');
    }

    if (articles) {
      articles.innerHTML = data.articles.slice(0, 3).map(articleCard).join('');
    }

    if (testimonials) {
      testimonials.innerHTML = data.testimonials.map(item => `
        <article class="card testimonial">
          <p class="testimonial__text">“${item.text}”</p>
          <div class="testimonial__user">
            <img class="avatar" src="${item.avatar}" alt="${item.name}">
            <div>
              <strong>${item.name}</strong>
              <p class="small">Pelanggan THRIFTLY</p>
            </div>
          </div>
        </article>
      `).join('');
    }
  }

  function renderCatalog() {
    const grid = $('#catalogGrid');
    const search = $('#searchProduct');
    const filter = $('#filterCategory');

    if (!grid) return;

    const params = new URLSearchParams(location.search);
    const preCategory = params.get('kategori');
    if (preCategory && filter) filter.value = preCategory;

    function draw() {
      const q = (search?.value || '').toLowerCase().trim();
      const cat = filter?.value || 'Semua';

      const filtered = data.products.filter(product => {
        const matchesSearch = !q || [product.name, product.category, product.description, product.color].join(' ').toLowerCase().includes(q);
        const matchesCat = cat === 'Semua' || product.category === cat;
        return matchesSearch && matchesCat;
      });

      grid.innerHTML = filtered.length
        ? filtered.map(productCard).join('')
        : `<div class="empty-state surface" style="grid-column:1/-1;">Produk tidak ditemukan. Coba kata kunci atau kategori lain.</div>`;

      initAddToCartButtons(grid);
    }

    if (search) search.addEventListener('input', draw);
    if (filter) filter.addEventListener('change', draw);
    draw();
  }

  function renderDetailProduct() {
    const mount = $('#productDetail');
    if (!mount) return;
    const params = new URLSearchParams(location.search);
    const id = params.get('id') || data.products[0].id;
    const product = data.products.find(p => p.id === id) || data.products[0];

    document.title = `${product.name} • THRIFTLY`;

    const related = data.products.filter(p => p.category === product.category && p.id !== product.id).slice(0, 4);
    mount.innerHTML = `
      <section class="detail-layout">
        <div class="surface detail-gallery">
          <img src="${product.image}" alt="${product.name}">
        </div>

        <div class="surface detail-panel">
          <div class="detail-stack">
            <div>
              <span class="badge">${product.category}</span>
              <h1 style="font-size:clamp(2rem,4vw,3.3rem); margin-top:14px;">${product.name}</h1>
              <p style="margin-top:12px;">${product.description}</p>
            </div>

            <div class="info-list">
              <div class="info-item"><span>Harga</span><strong>${formatRupiah(product.price)}</strong></div>
              <div class="info-item"><span>Kondisi</span><strong>${product.condition}</strong></div>
              <div class="info-item"><span>Warna</span><strong>${product.color}</strong></div>
            </div>

            <div>
              <h3 style="margin-bottom:10px;">Pilih Ukuran</h3>
              <div class="size-picker" id="sizePicker">
                ${product.sizes.map((size, index) => `<button class="size-btn ${index === 0 ? 'is-active' : ''}" data-size="${size}">${size}</button>`).join('')}
              </div>
            </div>

            <div class="card__actions">
              <button class="btn btn--primary" id="addDetailCart">Tambah ke Keranjang</button>
              <a class="btn btn--secondary" href="${u('pages/katalog.html')}">Kembali ke Katalog</a>
            </div>
          </div>
        </div>
      </section>

      <section class="section section--tight">
        <div class="section__head">
          <div>
            <span class="kicker">Rekomendasi</span>
            <h2 style="margin-top:10px;">Produk Terkait</h2>
          </div>
        </div>
        <div class="product-grid" id="relatedProducts">
          ${related.length ? related.map(productCard).join('') : '<div class="empty-state surface" style="grid-column:1/-1;">Belum ada produk terkait.</div>'}
        </div>
      </section>
    `;

    initAddToCartButtons(mount);
    initAddToCartButtons($('#relatedProducts') || document);

    let activeSize = product.sizes[0];
    $$('#sizePicker .size-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        $$('#sizePicker .size-btn').forEach(b => b.classList.remove('is-active'));
        btn.classList.add('is-active');
        activeSize = btn.dataset.size;
      });
    });

    $('#addDetailCart').addEventListener('click', () => {
      addToCart(product.id, 1, activeSize);
      $('#addDetailCart').textContent = 'Ditambahkan ke Keranjang';
      setTimeout(() => $('#addDetailCart').textContent = 'Tambah ke Keranjang', 1200);
    });
  }

  function renderCart() {
    const list = $('#cartList');
    const summary = $('#cartSummary');
    if (!list || !summary) return;

    function draw() {
      const cart = getCart();
      if (!cart.length) {
        list.innerHTML = '<div class="empty-state surface">Keranjang masih kosong. Silakan pilih produk dari katalog.</div>';
        summary.innerHTML = `
          <h3>Ringkasan Belanja</h3>
          <p style="margin-top:8px;">Tidak ada item di keranjang.</p>
          <div class="summary__total">Total: ${formatRupiah(0)}</div>
          <a class="btn btn--primary" style="width:100%; margin-top:18px;" href="${u('pages/katalog.html')}">Lanjut Belanja</a>
        `;
        return;
      }

      const rows = cart.map(item => {
        const product = data.products.find(p => p.id === item.productId);
        if (!product) return '';
        return `
          <div class="cart-item">
            <img src="${product.image}" alt="${product.name}">
            <div>
              <div class="card__top">
                <div>
                  <h3>${product.name}</h3>
                  <p class="small">${product.category} • Ukuran ${item.size || '-'} • ${formatRupiah(product.price)}</p>
                </div>
              </div>
              <div style="display:flex; gap:12px; align-items:center; flex-wrap:wrap; margin-top:14px;">
                <div class="qty">
                  <button data-action="minus" data-id="${product.id}" data-size="${item.size}">−</button>
                  <strong>${item.qty}</strong>
                  <button data-action="plus" data-id="${product.id}" data-size="${item.size}">+</button>
                </div>
                <button class="btn btn--secondary" data-action="remove" data-id="${product.id}" data-size="${item.size}">Hapus</button>
              </div>
            </div>
            <strong>${formatRupiah(product.price * item.qty)}</strong>
          </div>
        `;
      }).join('');

      list.innerHTML = `<div class="surface">${rows}</div>`;

      const subtotal = cart.reduce((sum, item) => {
        const product = data.products.find(p => p.id === item.productId);
        return sum + ((product?.price || 0) * item.qty);
      }, 0);
      const ongkir = subtotal > 0 ? 25000 : 0;
      const total = subtotal + ongkir;

      summary.innerHTML = `
        <h3>Ringkasan Belanja</h3>
        <div class="summary__row"><span>Subtotal</span><strong>${formatRupiah(subtotal)}</strong></div>
        <div class="summary__row"><span>Ongkir</span><strong>${formatRupiah(ongkir)}</strong></div>
        <div class="summary__total">Total: ${formatRupiah(total)}</div>
        <a class="btn btn--primary" style="width:100%; margin-top:18px;" href="${u('pages/pembayaran.html')}">Checkout</a>
      `;
    }

    list.addEventListener('click', (e) => {
      const btn = e.target.closest('button[data-action]');
      if (!btn) return;
      const { action, id, size } = btn.dataset;
      const cart = getCart();
      const item = cart.find(x => x.productId === id && x.size === size);
      if (!item) return;

      if (action === 'plus') updateCart(id, size, item.qty + 1);
      if (action === 'minus') updateCart(id, size, item.qty - 1);
      if (action === 'remove') removeCart(id, size);
      draw();
    });

    draw();
  }

  function renderCheckout() {
    const summary = $('#checkoutSummary');
    const form = $('#checkoutForm');
    if (!summary || !form) return;

    const cart = getCart();
    const subtotal = cart.reduce((sum, item) => {
      const product = data.products.find(p => p.id === item.productId);
      return sum + ((product?.price || 0) * item.qty);
    }, 0);
    const ongkir = cart.length ? 25000 : 0;
    const total = subtotal + ongkir;

    summary.innerHTML = cart.length ? `
      ${cart.map(item => {
        const product = data.products.find(p => p.id === item.productId);
        if (!product) return '';
        return `
          <div class="summary__row">
            <span>${product.name} × ${item.qty}</span>
            <strong>${formatRupiah(product.price * item.qty)}</strong>
          </div>
        `;
      }).join('')}
      <div class="summary__row"><span>Ongkir</span><strong>${formatRupiah(ongkir)}</strong></div>
      <div class="summary__total">Total: ${formatRupiah(total)}</div>
    ` : `<div class="empty-state">Keranjang kosong. Tambahkan produk terlebih dahulu.</div>`;

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      if (!cart.length) {
        alert('Keranjang masih kosong.');
        return;
      }

      const fd = new FormData(form);
      const transaction = {
        id: `TRX-${Date.now().toString().slice(-8)}`,
        date: new Date().toLocaleDateString('id-ID', { day: '2-digit', month: 'long', year: 'numeric' }),
        status: 'Menunggu Pembayaran',
        payment: fd.get('metode_pembayaran'),
        total,
        items: cart.map(item => {
          const product = data.products.find(p => p.id === item.productId);
          return { name: product?.name || 'Produk', qty: item.qty, size: item.size };
        })
      };

      const history = getTransactions();
      history.unshift(transaction);
      setTransactions(history);
      setCart([]);
      alert('Pesanan berhasil dibuat. Silakan cek riwayat transaksi.');
      window.location.href = u('pages/riwayat-transaksi.html');
    });
  }

  function renderHistory() {
    const list = $('#historyList');
    if (!list) return;
    seedTransactions();
    const history = getTransactions();

    list.innerHTML = history.length ? history.map(order => `
      <article class="history-item">
        <div class="history-item__top">
          <div>
            <strong>${order.id}</strong>
            <p class="small">${order.date}</p>
          </div>
          <span class="badge ${order.status === 'Berhasil' ? 'badge--success' : 'badge--warning'}">${order.status}</span>
        </div>
        <p class="small">Metode pembayaran: ${order.payment}</p>
        <p class="small">Item: ${order.items.map(item => `${item.name} × ${item.qty}`).join(', ')}</p>
        <div class="summary__total">Total: ${formatRupiah(order.total)}</div>
      </article>
    `).join('') : '<div class="empty-state surface">Belum ada riwayat transaksi.</div>';
  }

  function renderArticleArchive() {
    const grid = $('#articleGrid');
    const search = $('#searchArticle');
    const filter = $('#filterArticleCategory');
    if (!grid) return;

    function draw() {
      const q = (search?.value || '').toLowerCase().trim();
      const cat = filter?.value || 'Semua';
      const filtered = data.articles.filter(article => {
        const matchesSearch = !q || [article.title, article.category, article.excerpt].join(' ').toLowerCase().includes(q);
        const matchesCat = cat === 'Semua' || article.category === cat;
        return matchesSearch && matchesCat;
      });

      grid.innerHTML = filtered.length
        ? filtered.map(articleCard).join('')
        : '<div class="empty-state surface" style="grid-column:1/-1;">Artikel tidak ditemukan.</div>';
    }

    if (search) search.addEventListener('input', draw);
    if (filter) filter.addEventListener('change', draw);
    draw();
  }

  function renderArticleDetail() {
    const mount = $('#articleDetail');
    if (!mount) return;
    const params = new URLSearchParams(location.search);
    const id = params.get('id') || data.articles[0].id;
    const article = data.articles.find(a => a.id === id) || data.articles[0];
    document.title = `${article.title} • THRIFTLY`;

    const related = data.articles.filter(a => a.id !== article.id && a.category === article.category).slice(0, 3);

    mount.innerHTML = `
      <section class="surface article-hero">
        <img src="${article.image}" alt="${article.title}">
        <div class="article-content">
          <span class="badge">${article.category}</span>
          <h1 style="font-size:clamp(2rem,4vw,3.2rem); margin-top:14px;">${article.title}</h1>
          <p class="small" style="margin-top:8px;">${article.date}</p>
          <div style="height:18px;"></div>
          ${article.content.map(paragraph => `<p>${paragraph}</p>`).join('')}
        </div>
      </section>

      <section class="section section--tight">
        <div class="section__head">
          <div>
            <span class="kicker">Artikel Lain</span>
            <h2 style="margin-top:10px;">Bacaan Terkait</h2>
          </div>
        </div>
        <div class="article-grid">
          ${(related.length ? related : data.articles.filter(a => a.id !== article.id).slice(0, 3)).map(articleCard).join('')}
        </div>
      </section>
    `;
  }

  function renderSearchBarCounts() {
    const cartBadge = document.querySelector('[data-cart-count]');
    if (cartBadge) cartBadge.textContent = cartCount();
  }

  document.addEventListener('DOMContentLoaded', () => {
    renderHeaderFooter();
    seedTransactions();
    renderLanding();
    renderCatalog();
    renderDetailProduct();
    renderCart();
    renderCheckout();
    renderHistory();
    renderArticleArchive();
    renderArticleDetail();
    renderSearchBarCounts();

    document.addEventListener('click', (e) => {
      const closeBtn = e.target.closest('.js-close-notice');
      if (closeBtn) closeBtn.closest('.notice')?.remove();
    });
  });
})();
