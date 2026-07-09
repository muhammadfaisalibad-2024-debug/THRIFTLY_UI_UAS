/* ==========================================
   THRIFTLY ADMIN DASHBOARD JAVASCRIPT
   ========================================== */

(() => {
  // 1. Selector Helpers
  const $ = (sel, parent = document) => parent.querySelector(sel);
  const $$ = (sel, parent = document) => Array.from(parent.querySelectorAll(sel));

  // 2. Storage Keys
  const keys = {
    products: 'thrift_products_v1',
    articles: 'thrift_articles_v1',
    transactions: 'thrift_transactions_v1',
    users: 'thrift_users_v1'
  };

  // 3. Fallback/Initial Data Seeders
  function initLocalStorageData() {
    // 3a. Products
    if (!localStorage.getItem(keys.products)) {
      localStorage.setItem(keys.products, JSON.stringify(window.SITE_DATA.products));
    }
    // 3b. Articles
    if (!localStorage.getItem(keys.articles)) {
      localStorage.setItem(keys.articles, JSON.stringify(window.SITE_DATA.articles));
    }
    // 3c. Transactions Seed
    if (!localStorage.getItem(keys.transactions)) {
      const defaultTrxs = [
        {
          id: 'TRX-2405-001',
          date: '24 Mei 2026',
          status: 'Selesai',
          payment: 'Transfer Bank',
          total: 428000,
          items: [
            { name: 'Kemeja Linen Putih', qty: 1, size: 'M' },
            { name: 'Tas Bahu Kulit', qty: 1, size: 'One Size' }
          ]
        },
        {
          id: 'TRX-2305-002',
          date: '23 Mei 2026',
          status: 'Menunggu Verifikasi',
          payment: 'E-Wallet',
          total: 219000,
          items: [
            { name: 'Dress Satin Beige', qty: 1, size: 'S' }
          ]
        },
        {
          id: 'TRX-2606-003',
          date: '26 Jun 2026',
          status: 'Diproses',
          payment: 'E-Wallet',
          total: 199000,
          items: [
            { name: 'Jeans Straight Fit', qty: 1, size: '32' }
          ]
        },
        {
          id: 'TRX-0107-004',
          date: '01 Juli 2026',
          status: 'Menunggu Pembayaran',
          payment: 'Transfer Bank',
          total: 474000,
          items: [
            { name: 'Sneakers Putih Clean', qty: 1, size: '41' },
            { name: 'Celana Pleats Hitam', qty: 1, size: '30' }
          ]
        }
      ];
      localStorage.setItem(keys.transactions, JSON.stringify(defaultTrxs));
    }
    // 3d. Users Seed
    if (!localStorage.getItem(keys.users)) {
      const defaultUsers = [
        { id: 'usr-1', name: 'Super Administrator', email: 'admin@thriftly.com', username: 'admin', role: 'Super Admin', joined: '10 Jan 2026' },
        { id: 'usr-2', name: 'Faisal Ahmad', email: 'faisal@thriftly.com', username: 'faisal', role: 'Admin', joined: '15 Feb 2026' },
        { id: 'usr-3', name: 'Nadya Putri', email: 'nadya@gmail.com', username: 'nadya', role: 'Pelanggan', joined: '01 Mar 2026' },
        { id: 'usr-4', name: 'Rafi Sanjaya', email: 'rafi@gmail.com', username: 'rafi', role: 'Pelanggan', joined: '12 Apr 2026' },
        { id: 'usr-5', name: 'Alisa Maharani', email: 'alisa@gmail.com', username: 'alisa', role: 'Pelanggan', joined: '18 Mei 2026' }
      ];
      localStorage.setItem(keys.users, JSON.stringify(defaultUsers));
    }
  }

  // Getters & Setters
  const getProducts = () => JSON.parse(localStorage.getItem(keys.products) || '[]');
  const setProducts = (arr) => localStorage.setItem(keys.products, JSON.stringify(arr));
  const getArticles = () => JSON.parse(localStorage.getItem(keys.articles) || '[]');
  const setArticles = (arr) => localStorage.setItem(keys.articles, JSON.stringify(arr));
  const getTransactions = () => JSON.parse(localStorage.getItem(keys.transactions) || '[]');
  const setTransactions = (arr) => localStorage.setItem(keys.transactions, JSON.stringify(arr));
  const getUsers = () => JSON.parse(localStorage.getItem(keys.users) || '[]');
  const setUsers = (arr) => localStorage.setItem(keys.users, JSON.stringify(arr));

  // Format Helper
  const formatRupiah = window.formatRupiah || ((val) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      maximumFractionDigits: 0
    }).format(val);
  });

  // State Management
  let currentActiveTab = 'dashboard';
  let salesChartInstance = null;

  // ==========================================
  // 4. Authentication Flow
  // ==========================================
  function checkAuth() {
    const isLogged = sessionStorage.getItem('thrift_admin_logged') === 'true';
    if (isLogged) {
      $('#loginView').style.display = 'none';
      $('#adminView').style.display = 'flex';
      
      const adminUser = JSON.parse(sessionStorage.getItem('thrift_admin_user') || '{}');
      $('#adminName').textContent = adminUser.name || 'Administrator';
      $('#adminAvatar').textContent = (adminUser.name || 'A').charAt(0).toUpperCase();
      $('.profile-info .text-muted').textContent = adminUser.role || 'Admin';

      renderTab(currentActiveTab);
    } else {
      $('#loginView').style.display = 'flex';
      $('#adminView').style.display = 'none';
    }
  }

  function handleLogin(e) {
    e.preventDefault();
    const emailVal = $('#loginEmail').value.trim();
    const passVal = $('#loginPassword').value;

    const users = getUsers();
    // Validate credentials:
    // Support dummy fallback admin/admin OR matching admin accounts from database with password 'admin'
    let matchedUser = null;

    if (emailVal.toLowerCase() === 'admin' && passVal === 'admin') {
      matchedUser = users.find(u => u.username === 'admin') || users[0];
    } else {
      matchedUser = users.find(u => 
        (u.email.toLowerCase() === emailVal.toLowerCase() || u.username.toLowerCase() === emailVal.toLowerCase()) 
        && passVal === 'admin' && (u.role === 'Admin' || u.role === 'Super Admin')
      );
    }

    if (matchedUser) {
      sessionStorage.setItem('thrift_admin_logged', 'true');
      sessionStorage.setItem('thrift_admin_user', JSON.stringify(matchedUser));
      $('#loginAlert').style.display = 'none';
      $('#loginForm').reset();
      checkAuth();
    } else {
      $('#loginAlert').style.display = 'block';
      $('#loginAlert').textContent = 'Kredensial salah atau Anda tidak memiliki hak akses admin! (Gunakan dummy: admin/admin)';
    }
  }

  function handleLogout() {
    sessionStorage.removeItem('thrift_admin_logged');
    sessionStorage.removeItem('thrift_admin_user');
    currentActiveTab = 'dashboard';
    // Clear sidebar active state
    $$('.sidebar-nav .nav-item').forEach(btn => {
      btn.classList.remove('is-active');
      if (btn.dataset.tab === 'dashboard') btn.classList.add('is-active');
    });
    checkAuth();
  }

  // ==========================================
  // 5. SPA Router / Tabs Switcher
  // ==========================================
  function renderTab(tabName) {
    currentActiveTab = tabName;
    const contentArea = $('#adminContent');
    $('#currentPageTitle').textContent = tabName.charAt(0).toUpperCase() + tabName.slice(1);
    
    // Add fade in animation
    contentArea.innerHTML = '';
    contentArea.className = 'admin-content view-fade-in';
    // Reset layout height/overflow to standard
    contentArea.style.overflowY = 'auto';

    switch (tabName) {
      case 'dashboard':
        renderDashboard(contentArea);
        break;
      case 'products':
        renderProducts(contentArea);
        break;
      case 'articles':
        renderArticles(contentArea);
        break;
      case 'users':
        renderUsers(contentArea);
        break;
      case 'transactions':
        renderTransactions(contentArea);
        break;
    }
  }

  // ==========================================
  // 6. Subview: Dashboard Summary
  // ==========================================
  function renderDashboard(container) {
    const products = getProducts();
    const articles = getArticles();
    const transactions = getTransactions();
    const users = getUsers();

    // Stats calculations
    const revenue = transactions
      .filter(t => t.status === 'Berhasil' || t.status === 'Selesai')
      .reduce((sum, t) => sum + t.total, 0);

    const pendingTrxsCount = transactions.filter(t => t.status === 'Menunggu Pembayaran' || t.status === 'Menunggu Verifikasi').length;

    container.innerHTML = `
      <div class="view-header">
        <div class="view-header__title">
          <h2>Ringkasan Bisnis</h2>
          <p class="text-muted">Pantau data penjualan, performa konten, dan transaksi terbaru.</p>
        </div>
      </div>

      <!-- Stat Cards Grid -->
      <div class="stat-grid">
        <div class="stat-card surface">
          <div class="stat-card__details">
            <span>Total Pendapatan</span>
            <h3>${formatRupiah(revenue)}</h3>
          </div>
          <div class="stat-card__icon">
            <svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor"><line x1="12" y1="1" x2="12" y2="23"/><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/></svg>
          </div>
        </div>

        <div class="stat-card surface">
          <div class="stat-card__details">
            <span>Koleksi Produk</span>
            <h3>${products.length} Item</h3>
          </div>
          <div class="stat-card__icon">
            <svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor"><path d="M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z"/><line x1="7" y1="7" x2="7.01" y2="7"/></svg>
          </div>
        </div>

        <div class="stat-card surface">
          <div class="stat-card__details">
            <span>Artikel Aktif</span>
            <h3>${articles.length} Rilis</h3>
          </div>
          <div class="stat-card__icon">
            <svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/></svg>
          </div>
        </div>

        <div class="stat-card surface">
          <div class="stat-card__details">
            <span>Pesanan Tertunda</span>
            <h3>${pendingTrxsCount} Pending</h3>
          </div>
          <div class="stat-card__icon">
            <svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
          </div>
        </div>
      </div>

      <!-- Graph & Recent Activity Grid -->
      <div class="dashboard-grid">
        <div class="card-container surface">
          <div class="card-container__header">
            <h3>Grafik Penjualan Bulanan (2026)</h3>
            <span class="badge badge--gold">Bulan Berjalan</span>
          </div>
          <div class="chart-wrapper">
            <canvas id="salesChart"></canvas>
          </div>
        </div>

        <div class="card-container surface">
          <div class="card-container__header">
            <h3>Transaksi Terakhir</h3>
            <button class="btn btn--secondary btn-sm" id="dashboardViewAllTrxBtn">Lihat Semua</button>
          </div>
          <div class="recent-activity-list" id="dashboardRecentTrxList">
            <!-- Loaded via JS -->
          </div>
        </div>
      </div>
    `;

    // Initialize Chart
    setTimeout(() => {
      const chartCanvas = document.getElementById('salesChart');
      if (chartCanvas) {
        if (salesChartInstance) salesChartInstance.destroy();
        
        const ctx = chartCanvas.getContext('2d');
        salesChartInstance = new Chart(ctx, {
          type: 'line',
          data: {
            labels: ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul'],
            datasets: [{
              label: 'Penjualan Bulanan (Rp)',
              data: [1500000, 2400000, 2100000, 3200000, 3900000, 4800000, 5200000],
              borderColor: '#b59b7a',
              backgroundColor: 'rgba(181, 155, 122, 0.15)',
              borderWidth: 3,
              fill: true,
              tension: 0.35,
              pointBackgroundColor: '#8f7356',
              pointBorderColor: '#fff',
              pointHoverRadius: 7
            }]
          },
          options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
              legend: { display: false },
              tooltip: {
                callbacks: {
                  label: function(context) {
                    return 'Total: ' + formatRupiah(context.raw);
                  }
                }
              }
            },
            scales: {
              y: {
                beginAtZero: true,
                grid: { color: '#f3efe8' },
                ticks: {
                  callback: function(value) {
                    return 'Rp ' + (value / 1000000) + ' Jt';
                  }
                }
              },
              x: {
                grid: { display: false }
              }
            }
          }
        });
      }

      // Populate dashboard transactions
      const dashboardRecentTrxList = $('#dashboardRecentTrxList');
      if (dashboardRecentTrxList) {
        const sortedTrxs = [...transactions].slice(0, 4); // assume first ones are recent
        
        if (sortedTrxs.length === 0) {
          dashboardRecentTrxList.innerHTML = '<p class="text-muted" style="text-align:center; padding: 20px 0;">Belum ada data transaksi.</p>';
          return;
        }

        dashboardRecentTrxList.innerHTML = sortedTrxs.map(trx => {
          let badgeClass = 'status-badge--info';
          if (trx.status === 'Selesai' || trx.status === 'Berhasil') badgeClass = 'status-badge--success';
          if (trx.status === 'Menunggu Pembayaran' || trx.status === 'Menunggu Verifikasi') badgeClass = 'status-badge--warning';
          if (trx.status === 'Dibatalkan') badgeClass = 'status-badge--danger';

          return `
            <div class="activity-item">
              <div class="activity-item__desc">
                <strong>${trx.id}</strong>
                <span>${trx.items.length} item • ${trx.payment}</span>
              </div>
              <div class="activity-item__meta">
                <strong>${formatRupiah(trx.total)}</strong>
                <span class="status-badge ${badgeClass}" style="padding: 2px 8px; font-size:0.7rem;">${trx.status}</span>
              </div>
            </div>
          `;
        }).join('');
      }

      // Event Click "Lihat Semua"
      $('#dashboardViewAllTrxBtn').addEventListener('click', () => {
        const tabBtn = $(`.sidebar-nav .nav-item[data-tab="transactions"]`);
        if (tabBtn) {
          $$('.sidebar-nav .nav-item').forEach(b => b.classList.remove('is-active'));
          tabBtn.classList.add('is-active');
          renderTab('transactions');
        }
      });
    }, 50);
  }

  // ==========================================
  // 7. Subview: Kelola Produk
  // ==========================================
  function renderProducts(container) {
    container.innerHTML = `
      <div class="view-header">
        <div class="view-header__title">
          <h2>Daftar Katalog Produk</h2>
          <p class="text-muted">Tambahkan, ubah deskripsi, perbarui harga, atau hapus item dari katalog pembeli.</p>
        </div>
        <button class="btn btn--primary" id="addNewProductBtn">
          <svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
          Tambah Produk Baru
        </button>
      </div>

      <!-- Controls Block -->
      <div class="controls-bar surface" style="padding: 16px 20px; border-radius: var(--radius-sm);">
        <div class="search-wrapper">
          <svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
          <input type="text" class="input" id="searchProductInput" placeholder="Cari nama produk, warna..." />
        </div>
        <div class="filters-wrapper">
          <label class="small text-muted" for="filterProductCategorySelect">Kategori:</label>
          <select id="filterProductCategorySelect">
            <option value="Semua">Semua Kategori</option>
            <option value="Atasan">Atasan</option>
            <option value="Bawahan">Bawahan</option>
            <option value="Outerwear">Outerwear</option>
            <option value="Dress">Dress</option>
            <option value="Aksesori">Aksesori</option>
            <option value="Sepatu">Sepatu</option>
          </select>
        </div>
      </div>

      <!-- Products Table -->
      <div class="table-responsive">
        <table class="admin-table">
          <thead>
            <tr>
              <th>Produk</th>
              <th>Kategori</th>
              <th>Harga</th>
              <th>Kondisi</th>
              <th>Warna</th>
              <th>Ukuran</th>
              <th style="width: 100px; text-align: center;">Aksi</th>
            </tr>
          </thead>
          <tbody id="productsTableBody">
            <!-- Loaded via JS -->
          </tbody>
        </table>
      </div>
    `;

    const productsTableBody = $('#productsTableBody');
    const searchInput = $('#searchProductInput');
    const categorySelect = $('#filterProductCategorySelect');

    function populateTable() {
      const products = getProducts();
      const query = searchInput.value.toLowerCase().trim();
      const selectedCategory = categorySelect.value;

      const filtered = products.filter(p => {
        const matchesSearch = !query || [p.name, p.color, p.description].join(' ').toLowerCase().includes(query);
        const matchesCategory = selectedCategory === 'Semua' || p.category === selectedCategory;
        return matchesSearch && matchesCategory;
      });

      if (filtered.length === 0) {
        productsTableBody.innerHTML = `
          <tr>
            <td colspan="7" class="empty-state-cell">Produk tidak ditemukan.</td>
          </tr>
        `;
        return;
      }

      productsTableBody.innerHTML = filtered.map(p => `
        <tr>
          <td>
            <div class="table-item-cell">
              <img src="${p.image || 'https://images.unsplash.com/photo-1523381210434-271e8be1f52b?auto=format&fit=crop&w=1200&q=80'}" alt="${p.name}">
              <div class="table-item-cell__info">
                <strong>${p.name}</strong>
                <span>ID: ${p.id}</span>
              </div>
            </div>
          </td>
          <td><span class="badge badge--gold">${p.category}</span></td>
          <td><strong>${formatRupiah(p.price)}</strong></td>
          <td><span class="status-badge status-badge--info" style="font-size:0.75rem;">${p.condition}</span></td>
          <td>${p.color}</td>
          <td>${p.sizes.join(', ')}</td>
          <td>
            <div class="actions-cell" style="justify-content: center;">
              <button class="btn-icon btn-icon--edit" data-edit-product-id="${p.id}" title="Edit Produk">
                <svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 1 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>
              </button>
              <button class="btn-icon btn-icon--delete" data-delete-product-id="${p.id}" title="Hapus Produk">
                <svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>
              </button>
            </div>
          </td>
        </tr>
      `).join('');
    }

    // Attach search and filter listeners
    searchInput.addEventListener('input', populateTable);
    categorySelect.addEventListener('change', populateTable);
    populateTable();

    // Add Button modal triggers
    $('#addNewProductBtn').addEventListener('click', () => {
      showProductFormModal();
    });

    // Action listeners inside table
    productsTableBody.addEventListener('click', (e) => {
      const editBtn = e.target.closest('[data-edit-product-id]');
      const deleteBtn = e.target.closest('[data-delete-product-id]');

      if (editBtn) {
        const id = editBtn.dataset.editProductId;
        const products = getProducts();
        const product = products.find(p => p.id === id);
        if (product) showProductFormModal(product);
      }

      if (deleteBtn) {
        const id = deleteBtn.dataset.deleteProductId;
        if (confirm(`Apakah Anda yakin ingin menghapus produk dengan ID: ${id}?`)) {
          let products = getProducts();
          products = products.filter(p => p.id !== id);
          setProducts(products);
          populateTable();
        }
      }
    });
  }

  function showProductFormModal(product = null) {
    const isEdit = !!product;
    const modalTitle = isEdit ? 'Ubah Detail Produk' : 'Tambah Produk Baru';

    const contentHtml = `
      <div class="modal-header">
        <h3>${modalTitle}</h3>
        <button class="modal-close" id="modalCloseBtn">
          <svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
        </button>
      </div>

      <form id="productForm">
        <input type="hidden" id="formProductId" value="${isEdit ? product.id : ''}">
        
        <div class="form-group">
          <label for="formProductName">Nama Produk</label>
          <input type="text" id="formProductName" class="input" placeholder="contoh: Jaket Kancing Kulit" required value="${isEdit ? product.name : ''}">
        </div>

        <div class="form-grid-2">
          <div class="form-group">
            <label for="formProductCategory">Kategori</label>
            <select id="formProductCategory" required>
              <option value="Atasan" ${isEdit && product.category === 'Atasan' ? 'selected' : ''}>Atasan</option>
              <option value="Bawahan" ${isEdit && product.category === 'Bawahan' ? 'selected' : ''}>Bawahan</option>
              <option value="Outerwear" ${isEdit && product.category === 'Outerwear' ? 'selected' : ''}>Outerwear</option>
              <option value="Dress" ${isEdit && product.category === 'Dress' ? 'selected' : ''}>Dress</option>
              <option value="Aksesori" ${isEdit && product.category === 'Aksesori' ? 'selected' : ''}>Aksesori</option>
              <option value="Sepatu" ${isEdit && product.category === 'Sepatu' ? 'selected' : ''}>Sepatu</option>
            </select>
          </div>
          <div class="form-group">
            <label for="formProductPrice">Harga (IDR)</label>
            <input type="number" id="formProductPrice" class="input" placeholder="150000" required value="${isEdit ? product.price : ''}">
          </div>
        </div>

        <div class="form-grid-2">
          <div class="form-group">
            <label for="formProductCondition">Kondisi</label>
            <input type="text" id="formProductCondition" class="input" placeholder="contoh: Preloved Like New" required value="${isEdit ? product.condition : 'Preloved Excellent'}">
          </div>
          <div class="form-group">
            <label for="formProductColor">Warna</label>
            <input type="text" id="formProductColor" class="input" placeholder="contoh: Beige / Hitam" required value="${isEdit ? product.color : ''}">
          </div>
        </div>

        <div class="form-group">
          <label for="formProductSizes">Pilihan Ukuran (Pisahkan dengan koma)</label>
          <input type="text" id="formProductSizes" class="input" placeholder="S, M, L" required value="${isEdit ? product.sizes.join(', ') : 'S, M, L'}">
        </div>

        <div class="form-group">
          <label for="formProductImage">URL Gambar (Unsplash/Imgur)</label>
          <input type="url" id="formProductImage" class="input" placeholder="https://images.unsplash.com/..." required value="${isEdit ? product.image : 'https://images.unsplash.com/photo-1523381210434-271e8be1f52b?auto=format&fit=crop&w=1200&q=80'}">
        </div>

        <div class="form-group">
          <label for="formProductDesc">Deskripsi Produk</label>
          <textarea id="formProductDesc" class="input" rows="3" placeholder="Deskripsikan kondisi pakaian dan detail ukuran..." required>${isEdit ? product.description : ''}</textarea>
        </div>

        <div class="modal-footer">
          <button type="button" class="btn btn--secondary" id="formCancelBtn">Batalkan</button>
          <button type="submit" class="btn btn--primary">Simpan Produk</button>
        </div>
      </form>
    `;

    showModal(contentHtml);

    // Form submission
    $('#productForm').addEventListener('submit', (e) => {
      e.preventDefault();
      
      const id = $('#formProductId').value;
      const name = $('#formProductName').value.trim();
      const category = $('#formProductCategory').value;
      const price = parseInt($('#formProductPrice').value);
      const condition = $('#formProductCondition').value.trim();
      const color = $('#formProductColor').value.trim();
      const sizes = $('#formProductSizes').value.split(',').map(s => s.trim()).filter(s => s);
      const image = $('#formProductImage').value.trim();
      const description = $('#formProductDesc').value.trim();

      const products = getProducts();

      if (id) {
        // Edit Mode
        const index = products.findIndex(p => p.id === id);
        if (index !== -1) {
          products[index] = { ...products[index], name, category, price, condition, color, sizes, image, description };
        }
      } else {
        // Create Mode
        const newProduct = {
          id: 'p-' + Date.now(),
          name,
          category,
          price,
          condition,
          rating: 4.8, // Default rating
          image,
          description,
          sizes,
          color
        };
        products.unshift(newProduct);
      }

      setProducts(products);
      hideModal();
      renderTab('products'); // Refresh the tab
    });
  }

  // ==========================================
  // 8. Subview: Kelola Artikel
  // ==========================================
  function renderArticles(container) {
    container.innerHTML = `
      <div class="view-header">
        <div class="view-header__title">
          <h2>Daftar Rilis Artikel</h2>
          <p class="text-muted">Kelola bacaan tips fashion, panduan merawat baju, dan inspirasi styling pakaian preloved.</p>
        </div>
        <button class="btn btn--primary" id="addNewArticleBtn">
          <svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
          Tulis Artikel Baru
        </button>
      </div>

      <!-- Controls Block -->
      <div class="controls-bar surface" style="padding: 16px 20px; border-radius: var(--radius-sm);">
        <div class="search-wrapper">
          <svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
          <input type="text" class="input" id="searchArticleInput" placeholder="Cari judul artikel..." />
        </div>
      </div>

      <!-- Articles Table -->
      <div class="table-responsive">
        <table class="admin-table">
          <thead>
            <tr>
              <th>Artikel</th>
              <th>Kategori</th>
              <th>Tanggal Rilis</th>
              <th>Ringkasan (Excerpt)</th>
              <th style="width: 100px; text-align: center;">Aksi</th>
            </tr>
          </thead>
          <tbody id="articlesTableBody">
            <!-- Loaded via JS -->
          </tbody>
        </table>
      </div>
    `;

    const articlesTableBody = $('#articlesTableBody');
    const searchInput = $('#searchArticleInput');

    function populateTable() {
      const articles = getArticles();
      const query = searchInput.value.toLowerCase().trim();

      const filtered = articles.filter(a => {
        return !query || [a.title, a.excerpt].join(' ').toLowerCase().includes(query);
      });

      if (filtered.length === 0) {
        articlesTableBody.innerHTML = `
          <tr>
            <td colspan="5" class="empty-state-cell">Artikel tidak ditemukan.</td>
          </tr>
        `;
        return;
      }

      articlesTableBody.innerHTML = filtered.map(a => `
        <tr>
          <td>
            <div class="table-item-cell">
              <img src="${a.image || 'https://images.unsplash.com/photo-1483985988355-763728e1935b?auto=format&fit=crop&w=1400&q=80'}" alt="${a.title}">
              <div class="table-item-cell__info">
                <strong>${a.title}</strong>
                <span>ID: ${a.id}</span>
              </div>
            </div>
          </td>
          <td><span class="badge">${a.category}</span></td>
          <td>${a.date}</td>
          <td style="max-width: 260px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;" title="${a.excerpt}">${a.excerpt}</td>
          <td>
            <div class="actions-cell" style="justify-content: center;">
              <button class="btn-icon btn-icon--edit" data-edit-article-id="${a.id}" title="Edit Artikel">
                <svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 1 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>
              </button>
              <button class="btn-icon btn-icon--delete" data-delete-article-id="${a.id}" title="Hapus Artikel">
                <svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>
              </button>
            </div>
          </td>
        </tr>
      `).join('');
    }

    searchInput.addEventListener('input', populateTable);
    populateTable();

    // Trigger Form add
    $('#addNewArticleBtn').addEventListener('click', () => {
      showArticleFormModal();
    });

    // Edit/Delete handlers
    articlesTableBody.addEventListener('click', (e) => {
      const editBtn = e.target.closest('[data-edit-article-id]');
      const deleteBtn = e.target.closest('[data-delete-article-id]');

      if (editBtn) {
        const id = editBtn.dataset.editArticleId;
        const articles = getArticles();
        const article = articles.find(a => a.id === id);
        if (article) showArticleFormModal(article);
      }

      if (deleteBtn) {
        const id = deleteBtn.dataset.deleteArticleId;
        if (confirm(`Apakah Anda yakin ingin menghapus artikel dengan ID: ${id}?`)) {
          let articles = getArticles();
          articles = articles.filter(a => a.id !== id);
          setArticles(articles);
          populateTable();
        }
      }
    });
  }

  function showArticleFormModal(article = null) {
    const isEdit = !!article;
    const modalTitle = isEdit ? 'Edit Rilis Artikel' : 'Tulis Artikel Baru';

    // Helper to format default date for input
    const getFormattedDate = () => {
      return new Date().toLocaleDateString('id-ID', { day: '2-digit', month: 'long', year: 'numeric' });
    };

    const contentHtml = `
      <div class="modal-header">
        <h3>${modalTitle}</h3>
        <button class="modal-close" id="modalCloseBtn">
          <svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
        </button>
      </div>

      <form id="articleForm">
        <input type="hidden" id="formArticleId" value="${isEdit ? article.id : ''}">
        
        <div class="form-group">
          <label for="formArticleTitle">Judul Artikel</label>
          <input type="text" id="formArticleTitle" class="input" placeholder="contoh: Tips Styling Blazer" required value="${isEdit ? article.title : ''}">
        </div>

        <div class="form-grid-2">
          <div class="form-group">
            <label for="formArticleCategory">Kategori Artikel</label>
            <select id="formArticleCategory" required>
              <option value="Tips Styling" ${isEdit && article.category === 'Tips Styling' ? 'selected' : ''}>Tips Styling</option>
              <option value="Panduan Thrift" ${isEdit && article.category === 'Panduan Thrift' ? 'selected' : ''}>Panduan Thrift</option>
              <option value="Perawatan Fashion" ${isEdit && article.category === 'Perawatan Fashion' ? 'selected' : ''}>Perawatan Fashion</option>
            </select>
          </div>
          <div class="form-group">
            <label for="formArticleDate">Tanggal Rilis</label>
            <input type="text" id="formArticleDate" class="input" required value="${isEdit ? article.date : getFormattedDate()}">
          </div>
        </div>

        <div class="form-group">
          <label for="formArticleImage">URL Gambar Sampul</label>
          <input type="url" id="formArticleImage" class="input" placeholder="https://images.unsplash.com/..." required value="${isEdit ? article.image : 'https://images.unsplash.com/photo-1483985988355-763728e1935b?auto=format&fit=crop&w=1400&q=80'}">
        </div>

        <div class="form-group">
          <label for="formArticleExcerpt">Kutipan Singkat (Excerpt)</label>
          <input type="text" id="formArticleExcerpt" class="input" placeholder="Ringkasan 1 kalimat yang memikat pembaca..." required value="${isEdit ? article.excerpt : ''}">
        </div>

        <div class="form-group">
          <label for="formArticleContent">Konten Artikel (Gunakan enter untuk paragraf baru)</label>
          <textarea id="formArticleContent" class="input" rows="8" placeholder="Tulis isi konten lengkap di sini..." required>${isEdit ? article.content.join('\n\n') : ''}</textarea>
        </div>

        <div class="modal-footer">
          <button type="button" class="btn btn--secondary" id="formCancelBtn">Batalkan</button>
          <button type="submit" class="btn btn--primary">Rilis Artikel</button>
        </div>
      </form>
    `;

    showModal(contentHtml);

    $('#articleForm').addEventListener('submit', (e) => {
      e.preventDefault();

      const id = $('#formArticleId').value;
      const title = $('#formArticleTitle').value.trim();
      const category = $('#formArticleCategory').value;
      const date = $('#formArticleDate').value.trim();
      const image = $('#formArticleImage').value.trim();
      const excerpt = $('#formArticleExcerpt').value.trim();
      // Split by double newline to create array of paragraphs
      const content = $('#formArticleContent').value.split('\n\n').map(p => p.trim()).filter(p => p);

      const articles = getArticles();

      if (id) {
        // Edit Mode
        const index = articles.findIndex(a => a.id === id);
        if (index !== -1) {
          articles[index] = { ...articles[index], title, category, date, image, excerpt, content };
        }
      } else {
        // Create Mode
        const newArticle = {
          id: 'a-' + Date.now(),
          title,
          category,
          date,
          image,
          excerpt,
          content
        };
        articles.unshift(newArticle);
      }

      setArticles(articles);
      hideModal();
      renderTab('articles');
    });
  }

  // ==========================================
  // 9. Subview: Kelola Pengguna (Users)
  // ==========================================
  function renderUsers(container) {
    container.innerHTML = `
      <div class="view-header">
        <div class="view-header__title">
          <h2>Daftar Pengguna Aplikasi</h2>
          <p class="text-muted">Kelola akun administrator toko atau pantau basis data pelanggan terdaftar.</p>
        </div>
        <button class="btn btn--primary" id="addNewUserBtn">
          <svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
          Tambah Pengguna Baru
        </button>
      </div>

      <!-- Controls Block -->
      <div class="controls-bar surface" style="padding: 16px 20px; border-radius: var(--radius-sm);">
        <div class="search-wrapper">
          <svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
          <input type="text" class="input" id="searchUserInput" placeholder="Cari nama, email, username..." />
        </div>
        <div class="filters-wrapper">
          <label class="small text-muted" for="filterUserRoleSelect">Peran (Role):</label>
          <select id="filterUserRoleSelect">
            <option value="Semua">Semua Peran</option>
            <option value="Super Admin">Super Admin</option>
            <option value="Admin">Admin</option>
            <option value="Pelanggan">Pelanggan</option>
          </select>
        </div>
      </div>

      <!-- Users Table -->
      <div class="table-responsive">
        <table class="admin-table">
          <thead>
            <tr>
              <th>Nama Pengguna</th>
              <th>Email</th>
              <th>Username</th>
              <th>Tanggal Gabung</th>
              <th>Peran (Role)</th>
              <th style="width: 100px; text-align: center;">Aksi</th>
            </tr>
          </thead>
          <tbody id="usersTableBody">
            <!-- Loaded via JS -->
          </tbody>
        </table>
      </div>
    `;

    const usersTableBody = $('#usersTableBody');
    const searchInput = $('#searchUserInput');
    const roleSelect = $('#filterUserRoleSelect');

    function populateTable() {
      const users = getUsers();
      const query = searchInput.value.toLowerCase().trim();
      const selectedRole = roleSelect.value;

      const filtered = users.filter(u => {
        const matchesSearch = !query || [u.name, u.email, u.username].join(' ').toLowerCase().includes(query);
        const matchesRole = selectedRole === 'Semua' || u.role === selectedRole;
        return matchesSearch && matchesRole;
      });

      if (filtered.length === 0) {
        usersTableBody.innerHTML = `
          <tr>
            <td colspan="6" class="empty-state-cell">Pengguna tidak ditemukan.</td>
          </tr>
        `;
        return;
      }

      usersTableBody.innerHTML = filtered.map(u => `
        <tr>
          <td>
            <div class="table-item-cell">
              <div class="avatar" style="width: 32px; height: 32px; background: #e7e0d6; color: var(--accent-dark); display: flex; align-items: center; justify-content: center; border-radius: 50%; font-weight:600; font-size:0.85rem;">
                ${(u.name || 'U').charAt(0).toUpperCase()}
              </div>
              <strong>${u.name}</strong>
            </div>
          </td>
          <td>${u.email}</td>
          <td><code>${u.username}</code></td>
          <td>${u.joined || '-'}</td>
          <td>
            <span class="status-badge ${u.role.includes('Admin') ? 'status-badge--success' : 'status-badge--warning'}">
              ${u.role}
            </span>
          </td>
          <td>
            <div class="actions-cell" style="justify-content: center;">
              <button class="btn-icon btn-icon--edit" data-edit-user-id="${u.id}" title="Edit Pengguna">
                <svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 1 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>
              </button>
              <button class="btn-icon btn-icon--delete" data-delete-user-id="${u.id}" title="Hapus Pengguna">
                <svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>
              </button>
            </div>
          </td>
        </tr>
      `).join('');
    }

    searchInput.addEventListener('input', populateTable);
    roleSelect.addEventListener('change', populateTable);
    populateTable();

    // Trigger Form add user
    $('#addNewUserBtn').addEventListener('click', () => {
      showUserFormModal();
    });

    // Action listeners inside table
    usersTableBody.addEventListener('click', (e) => {
      const editBtn = e.target.closest('[data-edit-user-id]');
      const deleteBtn = e.target.closest('[data-delete-user-id]');

      if (editBtn) {
        const id = editBtn.dataset.editUserId;
        const users = getUsers();
        const user = users.find(u => u.id === id);
        if (user) showUserFormModal(user);
      }

      if (deleteBtn) {
        const id = deleteBtn.dataset.deleteUserId;
        
        // Prevent deleting active session user
        const loggedUser = JSON.parse(sessionStorage.getItem('thrift_admin_user') || '{}');
        if (loggedUser.id === id) {
          alert('Anda tidak bisa menghapus akun Anda sendiri yang sedang aktif log-in!');
          return;
        }

        if (confirm(`Apakah Anda yakin ingin menghapus akun pengguna: ${id}?`)) {
          let users = getUsers();
          users = users.filter(u => u.id !== id);
          setUsers(users);
          populateTable();
        }
      }
    });
  }

  function showUserFormModal(user = null) {
    const isEdit = !!user;
    const modalTitle = isEdit ? 'Edit Pengguna' : 'Tambah Pengguna Baru';

    const contentHtml = `
      <div class="modal-header">
        <h3>${modalTitle}</h3>
        <button class="modal-close" id="modalCloseBtn">
          <svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
        </button>
      </div>

      <form id="userForm">
        <input type="hidden" id="formUserId" value="${isEdit ? user.id : ''}">
        
        <div class="form-group">
          <label for="formUserName">Nama Lengkap</label>
          <input type="text" id="formUserName" class="input" placeholder="contoh: Faisal Ahmad" required value="${isEdit ? user.name : ''}">
        </div>

        <div class="form-group">
          <label for="formUserEmail">Email</label>
          <input type="email" id="formUserEmail" class="input" placeholder="faisal@gmail.com" required value="${isEdit ? user.email : ''}">
        </div>

        <div class="form-grid-2">
          <div class="form-group">
            <label for="formUserUsername">Username</label>
            <input type="text" id="formUserUsername" class="input" placeholder="faisal12" required value="${isEdit ? user.username : ''}">
          </div>
          <div class="form-group">
            <label for="formUserRole">Peran (Role)</label>
            <select id="formUserRole" required>
              <option value="Pelanggan" ${isEdit && user.role === 'Pelanggan' ? 'selected' : ''}>Pelanggan</option>
              <option value="Admin" ${isEdit && user.role === 'Admin' ? 'selected' : ''}>Admin</option>
              <option value="Super Admin" ${isEdit && user.role === 'Super Admin' ? 'selected' : ''}>Super Admin</option>
            </select>
          </div>
        </div>

        <div class="form-group">
          <label for="formUserPassword">Kata Sandi (Untuk Dummy, sandi default: admin)</label>
          <input type="password" id="formUserPassword" class="input" placeholder="Isi password..." ${isEdit ? '' : 'required'} value="${isEdit ? 'admin' : 'admin'}">
        </div>

        <div class="modal-footer">
          <button type="button" class="btn btn--secondary" id="formCancelBtn">Batalkan</button>
          <button type="submit" class="btn btn--primary">Simpan Akun</button>
        </div>
      </form>
    `;

    showModal(contentHtml);

    $('#userForm').addEventListener('submit', (e) => {
      e.preventDefault();

      const id = $('#formUserId').value;
      const name = $('#formUserName').value.trim();
      const email = $('#formUserEmail').value.trim().toLowerCase();
      const username = $('#formUserUsername').value.trim().toLowerCase();
      const role = $('#formUserRole').value;

      const users = getUsers();

      if (id) {
        // Edit Mode
        const index = users.findIndex(u => u.id === id);
        if (index !== -1) {
          users[index] = { ...users[index], name, email, username, role };
        }
      } else {
        // Create Mode
        const newUser = {
          id: 'usr-' + Date.now(),
          name,
          email,
          username,
          role,
          joined: new Date().toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric' })
        };
        users.push(newUser);
      }

      setUsers(users);
      hideModal();
      renderTab('users');
    });
  }

  // ==========================================
  // 10. Subview: Kelola Transaksi (Orders)
  // ==========================================
  function renderTransactions(container) {
    container.innerHTML = `
      <div class="view-header">
        <div class="view-header__title">
          <h2>Daftar Transaksi Penjualan</h2>
          <p class="text-muted">Pantau status transaksi belanja, konfirmasi pembayaran, dan perbarui proses pengiriman barang.</p>
        </div>
      </div>

      <!-- Controls Block -->
      <div class="controls-bar surface" style="padding: 16px 20px; border-radius: var(--radius-sm);">
        <div class="search-wrapper">
          <svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
          <input type="text" class="input" id="searchTrxInput" placeholder="Cari ID transaksi..." />
        </div>
        <div class="filters-wrapper">
          <label class="small text-muted" for="filterTrxStatusSelect">Status Pesanan:</label>
          <select id="filterTrxStatusSelect">
            <option value="Semua">Semua Status</option>
            <option value="Menunggu Pembayaran">Menunggu Pembayaran</option>
            <option value="Menunggu Verifikasi">Menunggu Verifikasi</option>
            <option value="Diproses">Diproses</option>
            <option value="Selesai">Selesai / Berhasil</option>
            <option value="Dibatalkan">Dibatalkan</option>
          </select>
        </div>
      </div>

      <!-- Transactions Table -->
      <div class="table-responsive">
        <table class="admin-table">
          <thead>
            <tr>
              <th>ID Transaksi</th>
              <th>Tanggal</th>
              <th>Item Pembelian</th>
              <th>Metode Bayar</th>
              <th>Total Belanja</th>
              <th>Status</th>
              <th style="width: 100px; text-align: center;">Kelola</th>
            </tr>
          </thead>
          <tbody id="trxsTableBody">
            <!-- Loaded via JS -->
          </tbody>
        </table>
      </div>
    `;

    const trxsTableBody = $('#trxsTableBody');
    const searchInput = $('#searchTrxInput');
    const statusSelect = $('#filterTrxStatusSelect');

    function populateTable() {
      const transactions = getTransactions();
      const query = searchInput.value.toUpperCase().trim();
      const selectedStatus = statusSelect.value;

      const filtered = transactions.filter(t => {
        const matchesSearch = !query || t.id.includes(query);
        
        let matchesStatus = false;
        if (selectedStatus === 'Semua') {
          matchesStatus = true;
        } else if (selectedStatus === 'Selesai') {
          matchesStatus = (t.status === 'Selesai' || t.status === 'Berhasil');
        } else {
          matchesStatus = (t.status === selectedStatus);
        }

        return matchesSearch && matchesStatus;
      });

      if (filtered.length === 0) {
        trxsTableBody.innerHTML = `
          <tr>
            <td colspan="7" class="empty-state-cell">Tidak ada transaksi ditemukan.</td>
          </tr>
        `;
        return;
      }

      trxsTableBody.innerHTML = filtered.map(t => {
        let badgeClass = 'status-badge--info';
        if (t.status === 'Selesai' || t.status === 'Berhasil') badgeClass = 'status-badge--success';
        if (t.status === 'Menunggu Pembayaran' || t.status === 'Menunggu Verifikasi') badgeClass = 'status-badge--warning';
        if (t.status === 'Dibatalkan') badgeClass = 'status-badge--danger';

        const itemsSummary = t.items.map(it => `${it.name} (${it.qty}x)`).join(', ');

        return `
          <tr>
            <td><strong>${t.id}</strong></td>
            <td>${t.date}</td>
            <td style="max-width: 220px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;" title="${itemsSummary}">
              ${itemsSummary}
            </td>
            <td>${t.payment}</td>
            <td><strong>${formatRupiah(t.total)}</strong></td>
            <td>
              <span class="status-badge ${badgeClass}">${t.status}</span>
            </td>
            <td>
              <div class="actions-cell" style="justify-content: center;">
                <button class="btn btn--secondary btn-sm" data-manage-trx-id="${t.id}">
                  Kelola Status
                </button>
              </div>
            </td>
          </tr>
        `;
      }).join('');
    }

    searchInput.addEventListener('input', populateTable);
    statusSelect.addEventListener('change', populateTable);
    populateTable();

    // Event listener inside table to trigger status editor modal
    trxsTableBody.addEventListener('click', (e) => {
      const manageBtn = e.target.closest('[data-manage-trx-id]');
      if (manageBtn) {
        const id = manageBtn.dataset.manageTrxId;
        const transactions = getTransactions();
        const trx = transactions.find(t => t.id === id);
        if (trx) showTransactionManagerModal(trx);
      }
    });
  }

  function showTransactionManagerModal(trx) {
    let badgeClass = 'status-badge--info';
    if (trx.status === 'Selesai' || trx.status === 'Berhasil') badgeClass = 'status-badge--success';
    if (trx.status === 'Menunggu Pembayaran' || trx.status === 'Menunggu Verifikasi') badgeClass = 'status-badge--warning';
    if (trx.status === 'Dibatalkan') badgeClass = 'status-badge--danger';

    const contentHtml = `
      <div class="modal-header">
        <h3>Kelola Status Transaksi</h3>
        <button class="modal-close" id="modalCloseBtn">
          <svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
        </button>
      </div>

      <div class="trx-detail-header">
        <div>
          <strong>ID Transaksi:</strong> <code style="font-size: 1.1rem; color:var(--text);">${trx.id}</code>
        </div>
        <div>
          <strong>Tanggal:</strong> ${trx.date}
        </div>
      </div>

      <div class="trx-detail-group">
        <h4>Status Saat Ini:</h4>
        <span class="status-badge ${badgeClass}" style="font-size:0.9rem;">${trx.status}</span>
      </div>

      <div class="trx-detail-group">
        <h4>Metode Pembayaran:</h4>
        <p class="small" style="font-weight: 600; color:var(--text);">${trx.payment}</p>
      </div>

      <div class="trx-detail-group">
        <h4>Daftar Item Belanja:</h4>
        <div class="trx-items-list">
          ${trx.items.map(it => `
            <div class="trx-item-row">
              <span>${it.name} (Ukuran: ${it.size || '-'})</span>
              <strong>${it.qty}x</strong>
            </div>
          `).join('')}
          <div class="trx-total-row">
            <span>Total Pembayaran (Termasuk Ongkir):</span>
            <span>${formatRupiah(trx.total)}</span>
          </div>
        </div>
      </div>

      <form id="trxStatusForm">
        <input type="hidden" id="formTrxId" value="${trx.id}">
        <div class="form-group">
          <label for="formTrxStatus">Ubah Status Transaksi Menjadi:</label>
          <select id="formTrxStatus" required>
            <option value="Menunggu Pembayaran" ${trx.status === 'Menunggu Pembayaran' ? 'selected' : ''}>Menunggu Pembayaran</option>
            <option value="Menunggu Verifikasi" ${trx.status === 'Menunggu Verifikasi' ? 'selected' : ''}>Menunggu Verifikasi</option>
            <option value="Diproses" ${trx.status === 'Diproses' ? 'selected' : ''}>Diproses</option>
            <option value="Selesai" ${trx.status === 'Selesai' || trx.status === 'Berhasil' ? 'selected' : ''}>Selesai / Berhasil</option>
            <option value="Dibatalkan" ${trx.status === 'Dibatalkan' ? 'selected' : ''}>Dibatalkan</option>
          </select>
        </div>

        <div class="modal-footer">
          <button type="button" class="btn btn--secondary" id="formCancelBtn">Batalkan</button>
          <button type="submit" class="btn btn--primary">Simpan Status Baru</button>
        </div>
      </form>
    `;

    showModal(contentHtml);

    $('#trxStatusForm').addEventListener('submit', (e) => {
      e.preventDefault();
      const id = $('#formTrxId').value;
      const nextStatus = $('#formTrxStatus').value;

      const transactions = getTransactions();
      const index = transactions.findIndex(t => t.id === id);
      if (index !== -1) {
        transactions[index].status = nextStatus;
        setTransactions(transactions);
      }

      hideModal();
      renderTab('transactions');
    });
  }

  // ==========================================
  // 11. Modal Utilities
  // ==========================================
  function showModal(content) {
    const overlay = $('#modalOverlay');
    const box = $('#modalBox');
    box.innerHTML = content;
    overlay.style.display = 'flex';
    document.body.style.overflow = 'hidden'; // Lock body scroll

    // Cancel buttons inside modal
    const closeBtn = $('#modalCloseBtn');
    const cancelBtn = $('#formCancelBtn');

    if (closeBtn) closeBtn.addEventListener('click', hideModal);
    if (cancelBtn) cancelBtn.addEventListener('click', hideModal);
  }

  function hideModal() {
    const overlay = $('#modalOverlay');
    overlay.style.display = 'none';
    $('#modalBox').innerHTML = '';
    document.body.style.overflow = ''; // Restore scroll
  }

  // Close modal when clicking backdrop
  $('#modalOverlay').addEventListener('click', (e) => {
    if (e.target === $('#modalOverlay')) {
      hideModal();
    }
  });

  // ==========================================
  // 12. Init Execution
  // ==========================================
  document.addEventListener('DOMContentLoaded', () => {
    // 12a. Seed Local Storage
    initLocalStorageData();

    // 12b. Route Check Logged In Status
    checkAuth();

    // 12c. Form Submit Login Handler
    $('#loginForm').addEventListener('submit', handleLogin);

    // 12d. Logout Button click
    $('#logoutBtn').addEventListener('click', handleLogout);

    // 12e. Tab Switching Side Bar Navigation
    $$('.sidebar-nav .nav-item').forEach(btn => {
      btn.addEventListener('click', () => {
        // Toggle Active styles on Sidebar navigation
        $$('.sidebar-nav .nav-item').forEach(b => b.classList.remove('is-active'));
        btn.classList.add('is-active');

        // Render target page
        const tab = btn.dataset.tab;
        renderTab(tab);

        // Responsive Close sidebar menu for Mobile views on transition
        $('#adminSidebar').classList.remove('is-open');
      });
    });

    // 12f. Mobile Drawer Toggler
    $('#menuToggle').addEventListener('click', () => {
      $('#adminSidebar').classList.toggle('is-open');
    });

    // Close mobile drawer when clicking content backdrop
    document.addEventListener('click', (e) => {
      const sidebar = $('#adminSidebar');
      const toggleBtn = $('#menuToggle');
      if (sidebar && sidebar.classList.contains('is-open')) {
        // Close if click outside sidebar and toggle button
        if (!sidebar.contains(e.target) && !toggleBtn.contains(e.target)) {
          sidebar.classList.remove('is-open');
        }
      }
    });
  });
})();
