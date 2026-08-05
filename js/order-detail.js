document.addEventListener('DOMContentLoaded', async () => {

  const titleEl = document.getElementById('orderDetailTitle');
  const codeEl = document.getElementById('orderDetailCode');
  const dateEl = document.getElementById('orderDetailDate');
  const itemsEl = document.getElementById('orderDetailItems');
  const totalEl = document.getElementById('orderDetailTotal');
  const timelineEl = document.getElementById('orderDetailTimeline');
  const moreBtn = document.getElementById('orderDetailMoreBtn');
  if (!itemsEl || !window.importaApi) return;

  const formatRupiah = n => 'Rp' + Number(n || 0).toLocaleString('id-ID');
  const formatDateShort = iso => {
    const date = new Date(iso);
    if (Number.isNaN(date.getTime())) return '-';
    return new Intl.DateTimeFormat('id-ID', { day: '2-digit', month: 'long', year: 'numeric' }).format(date).toUpperCase();
  };
  const formatDateTime = iso => {
    const date = new Date(iso);
    if (Number.isNaN(date.getTime())) return '-';
    const datePart = new Intl.DateTimeFormat('id-ID', { day: '2-digit', month: 'short', year: 'numeric' }).format(date);
    const timePart = new Intl.DateTimeFormat('id-ID', { hour: '2-digit', minute: '2-digit', hour12: true }).format(date);
    return `${datePart} · ${timePart}`;
  };

  function findOrder(orders, id) {
    return (orders || []).find(item => String(item.id) === String(id));
  }

  function render(order) {
    const items = Array.isArray(order.items) && order.items.length
      ? order.items
      : [{ name: order.namaProduk, qty: order.qty, price: order.harga, image: order.image }];
    const total = Number(order.total || order.nominal || items.reduce((sum, it) => sum + Number(it.price || 0) * Number(it.qty || 1), 0));

    titleEl.textContent = items[0]?.name || 'Pesanan';
    codeEl.textContent = order.kodeOrder || String(order.id);
    dateEl.textContent = formatDateShort(order.tanggalOrder);

    itemsEl.innerHTML = items.map(item => `
      <div class="order-item">
        <img class="order-item-img" src="${item.image || 'images/importa-group.png'}" alt="${item.name || 'Produk'}" onerror="this.onerror=null;this.src='images/importa-group.png';">
        <div class="order-item-body">
          <div class="order-item-name">${item.name || 'Produk'}</div>
          <div class="order-item-qty">x ${item.qty || 1}</div>
        </div>
        <div class="order-item-price">${formatRupiah((item.price || 0) * (item.qty || 1))}</div>
      </div>`).join('');
    totalEl.textContent = formatRupiah(total);

    const history = (Array.isArray(order.statusHistory) && order.statusHistory.length
      ? order.statusHistory.slice()
      : [{ status: order.statusOrder, at: order.tanggalOrder }]
    ).reverse();

    function renderTimeline(limit) {
      const visible = limit ? history.slice(0, limit) : history;
      timelineEl.innerHTML = visible.map(entry => {
        const stage = window.orderStageFor(entry.status);
        return `
          <div class="order-timeline-item">
            <span class="order-timeline-dot"><i class="bi bi-check-lg"></i></span>
            <div class="order-timeline-time">${formatDateTime(entry.at)}</div>
            <div class="order-timeline-status">${stage.label}</div>
            <div class="order-timeline-desc">${stage.desc || ''}</div>
          </div>`;
      }).join('');
    }

    renderTimeline(2);
    if (history.length > 2 && moreBtn) {
      moreBtn.classList.remove('d-none');
      moreBtn.addEventListener('click', () => {
        renderTimeline();
        moreBtn.classList.add('d-none');
      });
    }
  }

  const params = new URLSearchParams(window.location.search);
  const id = params.get('id');

  const cached = window.importaApi.getCachedBootstrap();
  let order = cached && findOrder(cached.orders, id);
  if (order) render(order);

  try {
    const fresh = await window.importaApi.bootstrap();
    order = findOrder(fresh.orders, id);
    if (order) render(order);
    else if (!cached) itemsEl.innerHTML = '<div class="text-center text-muted small py-4">Pesanan tidak ditemukan.</div>';
  } catch {
    if (!order) itemsEl.innerHTML = '<div class="text-center text-muted small py-4">Gagal memuat detail pesanan.</div>';
  }
});
