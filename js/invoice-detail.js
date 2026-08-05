document.addEventListener('DOMContentLoaded', () => {
  const params = new URLSearchParams(window.location.search);
  const id = params.get('id');
  if (!id) return;

  const formatRupiah = n => 'Rp' + Number(n || 0).toLocaleString('id-ID');
  const formatDate = iso => {
    const date = new Date(iso);
    if (Number.isNaN(date.getTime())) return '-';
    return date.toLocaleDateString('id-ID', { day: '2-digit', month: '2-digit', year: 'numeric' }).replace(/\//g, '-');
  };

  const cached = window.importaApi ? window.importaApi.getCachedBootstrap() : null;
  const invoice = (cached && Array.isArray(cached.receivables) ? cached.receivables : [])
    .map(item => ({
      id: item.kodeInvoice || item.id,
      invoiceDate: item.tanggalTransaksi || item.invoiceDate || item.createdAt || new Date().toISOString(),
      dueDate: item.tanggalJatuhTempo || item.dueDate || item.tanggalTransaksi || new Date().toISOString(),
      paidDate: item.tanggalLunas || item.paidDate || '',
      amount: Number(item.nominalTransaksi || item.amount || item.totalTagihan || 0),
      status: /lunas|paid/i.test(item.status || '') ? 'lunas' : 'belum_lunas',
      items: Array.isArray(item.items) ? item.items : [],
      sku: item.sku,
      namaProduk: item.namaProduk,
      qty: item.qty
    }))
    .find(item => String(item.id) === String(id));
  if (!invoice) return;

  const numberEl = document.getElementById('invoiceNumber');
  const dateEl = document.getElementById('invoiceDate');
  const nominalEl = document.getElementById('invoiceNominal');
  const dueEl = document.getElementById('invoiceDue');
  const totalEl = document.getElementById('invoiceTotal');
  const detailRow = document.querySelector('.invoice-rincian-row');
  const item = invoice.items[0] || invoice;
  const qty = item.qty || invoice.qty || 1;
  const price = Number(item.price || item.harga || invoice.amount || 0);

  if (numberEl) numberEl.textContent = invoice.id;
  if (dateEl) dateEl.textContent = formatDate(invoice.invoiceDate);
  if (nominalEl) nominalEl.textContent = formatRupiah(invoice.amount);
  if (totalEl) totalEl.textContent = formatRupiah(invoice.amount);
  if (dueEl) {
    dueEl.innerHTML = invoice.status === 'lunas'
      ? 'Terbayar Pada&nbsp;&nbsp;:&nbsp;&nbsp;' + formatDate(invoice.paidDate)
      : 'Jatuh Tempo&nbsp;&nbsp;:&nbsp;&nbsp;' + formatDate(invoice.dueDate);
  }
  if (detailRow) {
    detailRow.innerHTML = `
      <div class="invoice-rincian-left">
        <div>${item.sku || invoice.sku || invoice.id}</div>
        <div class="text-muted">${item.name || item.namaProduk || invoice.namaProduk || 'Produk'}</div>
        <div class="text-muted">${qty} barang</div>
      </div>
      <div class="invoice-rincian-right">
        <div>
          <span class="invoice-price">${formatRupiah(price)}</span>
          <span class="invoice-price">${formatRupiah(invoice.amount)}</span>
        </div>
        <div class="text-muted">${invoice.status === 'lunas' ? 'Lunas' : 'Belum Lunas'}</div>
      </div>
    `;
  }
});
