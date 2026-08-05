// Maps sigateway's internal order status vocabulary (shared with the Sales web/WhatsApp flow)
// to the simpler stage labels shown in the AMI app, and buckets them into "aktif" vs "riwayat".
(function () {
  const STAGES = {
    'diajukan': { label: 'Menunggu Konfirmasi', bucket: 'aktif', desc: 'Pesanan sedang menunggu konfirmasi sales' },
    'menunggu approval': { label: 'Menunggu Konfirmasi', bucket: 'aktif', desc: 'Pesanan sedang menunggu approval' },
    'dikonfirmasi': { label: 'Menunggu Konfirmasi', bucket: 'aktif', desc: 'Pesanan sudah dikonfirmasi sales' },
    'disetujui': { label: 'Sedang Diproses', bucket: 'aktif', desc: 'Pesanan sedang diproses oleh Admin' },
    'so released': { label: 'Sedang Diproses', bucket: 'aktif', desc: 'Sales order sedang diproses oleh Admin' },
    'diproses': { label: 'Sedang Diproses', bucket: 'aktif', desc: 'Pesanan sedang diproses oleh Admin' },
    'dikirim': { label: 'Menunggu Pengiriman', bucket: 'aktif', desc: 'Pesanan sedang disiapkan untuk pengiriman' },
    'invoice': { label: 'Menunggu Pengiriman', bucket: 'aktif', desc: 'Invoice sedang diproses, pesanan segera dikirim' },
    'selesai': { label: 'Selesai', bucket: 'riwayat', desc: 'Pesanan telah selesai' },
    'ditolak': { label: 'Dibatalkan', bucket: 'riwayat', desc: 'Pesanan dibatalkan' }
  };

  function orderStageFor(statusOrder) {
    const key = String(statusOrder || '').trim().toLowerCase();
    return STAGES[key] || { label: statusOrder || 'Diajukan', bucket: 'aktif', desc: '' };
  }

  window.orderStageFor = orderStageFor;
})();
