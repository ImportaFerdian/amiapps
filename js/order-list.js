document.addEventListener('DOMContentLoaded', () => {

  const listEl = document.getElementById('orderList');
  const emptyEl = document.getElementById('orderEmpty');
  const tabs = document.querySelectorAll('[data-order-tab]');
  const filterRow = document.getElementById('orderFilterRow');
  const filterStatus = document.getElementById('orderFilterStatus');
  const filterProduk = document.getElementById('orderFilterProduk');
  const filterTanggal = document.getElementById('orderFilterTanggal');
  const searchInput = document.getElementById('orderSearchInput');
  if (!listEl) return;

  const formatRupiah = n => 'Rp' + Number(n || 0).toLocaleString('id-ID');
  const formatDate = iso => {
    if (!iso) return '-';
    const date = new Date(iso);
    if (Number.isNaN(date.getTime())) return '-';
    return new Intl.DateTimeFormat('id-ID', { day: '2-digit', month: 'long', year: 'numeric' }).format(date).toUpperCase();
  };

  function normalizeOrder(raw) {
    const items = Array.isArray(raw.items) && raw.items.length
      ? raw.items
      : [{ id: raw.id, sku: raw.sku, name: raw.namaProduk, qty: raw.qty, price: raw.harga, image: raw.image }];
    const stage = window.orderStageFor(raw.statusOrder);
    return {
      id: raw.id,
      kodeOrder: raw.kodeOrder || String(raw.id),
      items,
      total: Number(raw.total || raw.nominal || items.reduce((sum, it) => sum + Number(it.price || 0) * Number(it.qty || 1), 0)),
      statusOrder: raw.statusOrder,
      stageLabel: stage.label,
      bucket: stage.bucket,
      rating: raw.rating || 0,
      tanggalOrder: raw.tanggalOrder
    };
  }

  const state = { tab: 'aktif', status: '', produk: '', tanggal: '', search: '' };
  let orders = [];

  function populateFilters() {
    const aktifOrders = orders.filter(o => o.bucket === 'aktif');
    const statuses = [...new Set(aktifOrders.map(o => o.stageLabel))];
    filterStatus.innerHTML = '<option value="">Semua Status</option>' + statuses.map(s => `<option value="${s}">${s}</option>`).join('');
    const products = [...new Set(aktifOrders.flatMap(o => o.items.map(it => it.name)))].filter(Boolean);
    filterProduk.innerHTML = '<option value="">Semua Produk</option>' + products.map(p => `<option value="${p}">${p}</option>`).join('');
  }

  function matchesFilters(order) {
    if (state.status && order.stageLabel !== state.status) return false;
    if (state.produk && !order.items.some(it => it.name === state.produk)) return false;
    if (state.tanggal) {
      const days = Number(state.tanggal);
      const cutoff = Date.now() - days * 24 * 60 * 60 * 1000;
      if (new Date(order.tanggalOrder).getTime() < cutoff) return false;
    }
    if (state.search) {
      const q = state.search.toLowerCase();
      const hay = (order.kodeOrder + ' ' + order.items.map(it => it.name).join(' ')).toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  }

  function itemsHtml(order) {
    return order.items.map(item => `
      <div class="order-item">
        <img class="order-item-img" src="${item.image || 'images/importa-group.png'}" alt="${item.name || 'Produk'}" onerror="this.onerror=null;this.src='images/importa-group.png';">
        <div class="order-item-body">
          <div class="order-item-name">${item.name || 'Produk'}</div>
          <div class="order-item-qty">x ${item.qty || 1}</div>
        </div>
        <div class="order-item-price">${formatRupiah((item.price || 0) * (item.qty || 1))}</div>
      </div>`).join('');
  }

  function starsHtml(order, interactive) {
    const value = order._draftRating || order.rating || 0;
    let stars = '';
    for (let i = 1; i <= 5; i++) {
      const filled = i <= value;
      stars += interactive
        ? `<button type="button" class="order-star" data-star="${i}"><i class="bi ${filled ? 'bi-star-fill' : 'bi-star'}"></i></button>`
        : `<i class="bi ${filled ? 'bi-star-fill' : 'bi-star'}"></i>`;
    }
    return stars;
  }

  function orderCardHtml(order) {
    const badgeClass = order.bucket === 'riwayat'
      ? (order.statusOrder === 'Ditolak' ? 'status-pending' : 'status-done')
      : 'status-pending';
    const actions = order.bucket === 'aktif'
      ? `<div class="order-footer"><span></span><button type="button" class="btn-order-solid" data-action="detail">Lihat Detail</button></div>`
      : `
        <div class="order-actions-row">
          <button type="button" class="btn-order-outline" data-action="review">Tulis Ulasan</button>
          <button type="button" class="btn-order-solid" data-action="buy-again">Beli Lagi</button>
        </div>
        <div class="order-quick-rating">
          ${order.rating
            ? `<span class="order-quick-rating-label">Ulasan cepat</span><span class="order-quick-rating-stars">${starsHtml(order, false)}</span><span class="order-quick-rating-done">Terkirim</span>`
            : `<div><div class="order-quick-rating-label">Ulasan cepat</div><div class="order-quick-rating-hint">Kirim rating</div></div><span class="order-quick-rating-stars" data-rating-stars>${starsHtml(order, true)}</span><button type="button" class="order-quick-rating-send" data-action="send-rating">Kirim</button>`}
        </div>`;

    return `
      <div class="order-card" data-order-id="${order.id}">
        <div class="order-card-header">
          <div class="d-flex align-items-center gap-2">
            <i class="bi bi-bag order-shop-icon"></i>
            <div>
              <div class="order-code">${order.kodeOrder}</div>
              <div class="tiny text-muted">${formatDate(order.tanggalOrder)}</div>
            </div>
          </div>
          <span class="order-status ${badgeClass}">${order.bucket === 'riwayat' && order.statusOrder !== 'Ditolak' ? 'SELESAI' : order.stageLabel.toUpperCase()}</span>
        </div>
        <hr class="order-divider">
        ${itemsHtml(order)}
        ${actions}
      </div>`;
  }

  function render() {
    const visible = orders.filter(o => o.bucket === state.tab && matchesFilters(o));
    listEl.innerHTML = visible.map(orderCardHtml).join('');
    emptyEl.classList.toggle('d-none', visible.length > 0);

    listEl.querySelectorAll('.order-card').forEach(card => {
      const order = orders.find(o => String(o.id) === card.dataset.orderId);
      card.querySelector('[data-action="detail"]')?.addEventListener('click', () => {
        window.location.href = 'order-detail.html?id=' + encodeURIComponent(order.id);
      });
      card.addEventListener('click', (event) => {
        if (event.target.closest('[data-action]') || event.target.closest('[data-rating-stars]')) return;
        window.location.href = 'order-detail.html?id=' + encodeURIComponent(order.id);
      });
      card.querySelector('[data-action="buy-again"]')?.addEventListener('click', () => {
        if (window.importaCart) order.items.forEach(item => window.importaCart.addToCart(item, item.qty || 1));
        window.location.href = 'cart.html';
      });
      card.querySelector('[data-action="review"]')?.addEventListener('click', () => {
        card.querySelector('[data-rating-stars]')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      });
      card.querySelectorAll('[data-star]').forEach(btn => {
        btn.addEventListener('click', (event) => {
          event.stopPropagation();
          order._draftRating = Number(btn.dataset.star);
          card.querySelectorAll('[data-rating-stars] .bi').forEach((icon, index) => {
            icon.className = 'bi ' + (index < order._draftRating ? 'bi-star-fill' : 'bi-star');
          });
        });
      });
      card.querySelector('[data-action="send-rating"]')?.addEventListener('click', async (event) => {
        event.stopPropagation();
        const rating = order._draftRating || 0;
        if (!rating) { alert('Pilih bintang rating dulu ya.'); return; }
        try {
          await window.importaApi.rateOrder(order.id, rating);
          order.rating = rating;
          render();
        } catch (err) {
          alert(err.message || 'Gagal mengirim rating');
        }
      });
    });
  }

  tabs.forEach(tab => {
    tab.addEventListener('click', () => {
      tabs.forEach(t => t.classList.remove('active'));
      tab.classList.add('active');
      state.tab = tab.dataset.orderTab;
      filterRow.classList.toggle('d-none', state.tab !== 'aktif');
      render();
    });
  });
  filterRow.classList.toggle('d-none', state.tab !== 'aktif');

  filterStatus.addEventListener('change', () => { state.status = filterStatus.value; render(); });
  filterProduk.addEventListener('change', () => { state.produk = filterProduk.value; render(); });
  filterTanggal.addEventListener('change', () => { state.tanggal = filterTanggal.value; render(); });
  if (searchInput) searchInput.addEventListener('input', () => { state.search = searchInput.value.trim(); render(); });

  async function load() {
    const cached = window.importaApi ? window.importaApi.getCachedBootstrap() : null;
    if (cached && Array.isArray(cached.orders)) {
      orders = cached.orders.map(normalizeOrder).sort((a, b) => new Date(b.tanggalOrder) - new Date(a.tanggalOrder));
      populateFilters();
      render();
    }
    if (!window.importaApi) return;
    try {
      const fresh = await window.importaApi.bootstrap();
      orders = (fresh.orders || []).map(normalizeOrder).sort((a, b) => new Date(b.tanggalOrder) - new Date(a.tanggalOrder));
      populateFilters();
      render();
    } catch {}
  }

  load();
});
