document.addEventListener('DOMContentLoaded', () => {
  const tabs = document.querySelectorAll('[data-trx-filter]');
  const emptyMsg = document.getElementById('trxEmpty');
  const list = emptyMsg ? emptyMsg.parentElement : null;
  if (!list) return;

  const formatRupiah = n => 'Rp' + Number(n || 0).toLocaleString('id-ID');
  const formatDateTime = iso => {
    const date = new Date(iso);
    if (Number.isNaN(date.getTime())) return '-';
    return date.toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric' }) +
      ' · ' + date.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' });
  };

  let gatewayRows = [];

  function rowsFromPayload(payload) {
    return (payload && Array.isArray(payload.transactions) ? payload.transactions : []).map(item => ({
      id: item.id,
      type: item.type || (/bayar|payment|lunas/i.test(item.title || item.status || '') ? 'credit' : 'debit'),
      title: item.title || `${item.type === 'credit' ? 'Pembayaran' : 'Pembelian'} - ${item.namaProduk || item.kodeInvoice || item.sku || 'Transaksi'}`,
      date: item.tanggalPembelian || item.tanggalTransaksi || item.date || item.createdAt || new Date().toISOString(),
      amount: Number(item.nominal || item.nominalTransaksi || item.amount || 0)
    }));
  }

  const state = { type: 'all' };

  function render() {
    if (!gatewayRows.length) return;
    list.querySelectorAll('.trx-item').forEach(item => item.remove());
    let rows = gatewayRows.slice().sort((a, b) => new Date(b.date) - new Date(a.date));
    if (state.type !== 'all') rows = rows.filter(item => item.type === state.type);
    if (emptyMsg) emptyMsg.classList.toggle('d-none', rows.length > 0);

    rows.forEach(row => {
      const isCredit = row.type === 'credit';
      const item = document.createElement('div');
      item.className = 'trx-item';
      item.dataset.trxType = row.type;
      item.innerHTML = `
        <div class="trx-icon${isCredit ? ' trx-icon-credit' : ''}"><i class="bi ${isCredit ? 'bi-arrow-down-circle' : 'bi-cart-check'}"></i></div>
        <div class="trx-body">
          <div class="trx-title">${row.title}</div>
          <div class="tiny text-muted">${formatDateTime(row.date)}</div>
        </div>
        <div class="trx-amount trx-amount-${row.type}">${isCredit ? '+' : '-'}${formatRupiah(row.amount)}</div>
      `;
      list.insertBefore(item, emptyMsg);
    });
  }

  tabs.forEach(tab => {
    tab.addEventListener('click', () => {
      tabs.forEach(t => t.classList.remove('active'));
      tab.classList.add('active');
      state.type = tab.dataset.trxFilter;
      render();
    });
  });

  const cached = window.importaApi ? window.importaApi.getCachedBootstrap() : null;
  gatewayRows = rowsFromPayload(cached);
  render();
  if (window.importaApi) {
    window.importaApi.bootstrap().then(payload => {
      gatewayRows = rowsFromPayload(payload);
      render();
    }).catch(() => {});
  }
});
