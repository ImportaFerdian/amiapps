document.addEventListener('DOMContentLoaded', () => {
  const tabs = document.querySelectorAll('[data-notif-filter]');
  const emptyMsg = document.getElementById('notifEmpty');
  const list = emptyMsg ? emptyMsg.parentElement : null;
  if (!list) return;

  const cached = window.importaApi ? window.importaApi.getCachedBootstrap() : null;
  const rows = (cached && Array.isArray(cached.notifications) ? cached.notifications : []).map(item => ({
    id: item.id,
    type: /promo/i.test(item.entityType || item.title) ? 'promo' : 'transaksi',
    title: item.title || 'Notifikasi',
    message: item.message || '',
    read: Boolean(item.read),
    createdAt: item.createdAt || new Date().toISOString()
  }));
  const state = { filter: 'all' };

  function iconFor(type) {
    if (type === 'promo') return 'bi-lightning-charge-fill';
    return 'bi-check-circle-fill';
  }

  async function markRead(item) {
    if (item.read || !window.importaApi) return;
    item.read = true;
    try { await window.importaApi.markNotificationRead(item.id); } catch {}
  }

  function render() {
    if (!rows.length) return;
    list.querySelectorAll('.notif-item').forEach(item => item.remove());
    const visible = rows.filter(item => state.filter === 'all' || item.type === state.filter);
    if (emptyMsg) emptyMsg.classList.toggle('d-none', visible.length > 0);
    visible.forEach(item => {
      const row = document.createElement('div');
      row.className = 'notif-item' + (item.read ? '' : ' unread');
      row.dataset.notifType = item.type;
      row.innerHTML = `
        <div class="notif-icon notif-icon-${item.type}"><i class="bi ${iconFor(item.type)}"></i></div>
        <div class="notif-body">
          <div class="notif-title">${item.title}</div>
          <div class="notif-desc">${item.message}</div>
          <div class="tiny text-muted mt-1">${new Date(item.createdAt).toLocaleString('id-ID')}</div>
        </div>`;
      row.addEventListener('click', async () => {
        await markRead(item);
        row.classList.remove('unread');
      });
      list.insertBefore(row, emptyMsg);
    });
  }

  tabs.forEach(tab => {
    tab.addEventListener('click', () => {
      tabs.forEach(t => t.classList.remove('active'));
      tab.classList.add('active');
      state.filter = tab.dataset.notifFilter;
      render();
    });
  });

  render();
});
