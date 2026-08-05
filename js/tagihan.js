document.addEventListener('DOMContentLoaded', () => {
  const tabs = document.querySelectorAll('.tagihan-tab');
  const panelBelum = document.getElementById('panelBelum');
  const panelLunas = document.getElementById('panelLunas');
  const listBelum = panelBelum ? panelBelum.querySelector('.px-3.pb-4') : null;
  const listLunas = panelLunas ? panelLunas.querySelector('.px-3.pb-4') : null;
  const heroAmount = document.querySelector('.tagihan-hero-amount');

  const formatRupiah = n => 'Rp' + Number(n || 0).toLocaleString('id-ID');
  const formatDate = iso => {
    const date = new Date(iso);
    if (Number.isNaN(date.getTime())) return '-';
    return date.toLocaleDateString('id-ID', { day: '2-digit', month: '2-digit', year: 'numeric' }).replace(/\//g, '-');
  };

  let gatewayPayload = window.importaApi ? window.importaApi.getCachedBootstrap() : null;

  function invoicesFromGateway() {
    return (gatewayPayload && Array.isArray(gatewayPayload.receivables) ? gatewayPayload.receivables : []).map(item => ({
      id: item.kodeInvoice || item.id,
      invoiceDate: item.tanggalTransaksi || item.invoiceDate || item.createdAt || new Date().toISOString(),
      dueDate: item.tanggalJatuhTempo || item.dueDate || item.tanggalTransaksi || new Date().toISOString(),
      paidDate: item.tanggalLunas || item.paidDate || '',
      amount: Number(item.nominalTransaksi || item.amount || item.totalTagihan || 0),
      status: /lunas|paid/i.test(item.status || '') ? 'lunas' : 'belum_lunas'
    }));
  }

  function invoiceCard(invoice, paid = false) {
    return `
      <div class="tagihan-card">
        <div class="tagihan-card-header">${invoice.id}</div>
        <div class="tagihan-card-body">
          <div class="row g-2">
            <div class="col-6">
              <div class="tagihan-label">Tanggal Invoice</div>
              <div class="tagihan-value">${formatDate(invoice.invoiceDate)}</div>
            </div>
            <div class="col-6">
              <div class="tagihan-label">${paid ? 'Terbayar Pada' : 'Tanggal Jatuh Tempo'}</div>
              <div class="tagihan-value">${formatDate(paid ? invoice.paidDate : invoice.dueDate)}</div>
            </div>
          </div>
          <div class="d-flex align-items-end justify-content-between mt-3">
            <div>
              <div class="tagihan-label">Nominal Tagihan</div>
              <div class="tagihan-nominal">${formatRupiah(invoice.amount)} <span class="${paid ? 'status-paid' : 'status-unpaid'}">(${paid ? 'Lunas' : 'Belum Lunas'})</span></div>
            </div>
            <button type="button" class="btn-tagihan-detail" data-id="${invoice.id}">Detail</button>
          </div>
        </div>
      </div>`;
  }

  function render() {
    const invoices = invoicesFromGateway();
    if (!invoices.length || !listBelum || !listLunas) return;

    const belum = invoices.filter(i => i.status === 'belum_lunas').sort((a, b) => new Date(a.dueDate) - new Date(b.dueDate));
    const lunas = invoices.filter(i => i.status === 'lunas').sort((a, b) => new Date(b.paidDate) - new Date(a.paidDate));
    if (heroAmount) heroAmount.textContent = formatRupiah(belum.reduce((sum, item) => sum + item.amount, 0));
    listBelum.innerHTML = belum.length ? belum.map(i => invoiceCard(i)).join('') : '<div class="text-center text-muted small py-4">Tidak ada tagihan belum lunas.</div>';
    listLunas.innerHTML = lunas.length ? lunas.map(i => invoiceCard(i, true)).join('') : '<div class="text-center text-muted small py-4">Tidak ada invoice lunas.</div>';

    document.querySelectorAll('.btn-tagihan-detail').forEach(btn => {
      btn.addEventListener('click', () => {
        window.location.href = 'invoice-detail.html?id=' + encodeURIComponent(btn.dataset.id);
      });
    });
  }

  tabs.forEach(tab => {
    tab.addEventListener('click', () => {
      tabs.forEach(t => t.classList.remove('active'));
      tab.classList.add('active');
      const showLunas = tab.dataset.tab === 'lunas';
      if (panelBelum) panelBelum.classList.toggle('d-none', showLunas);
      if (panelLunas) panelLunas.classList.toggle('d-none', !showLunas);
    });
  });

  render();
  if (window.importaApi) {
    window.importaApi.bootstrap().then(payload => {
      gatewayPayload = payload;
      render();
    }).catch(() => {});
  }
});
