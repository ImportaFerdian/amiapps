document.addEventListener('DOMContentLoaded', async () => {

  const limitEl = document.getElementById('creditLimitValue');
  const usedEl = document.getElementById('creditUsedValue');
  const fillEl = document.getElementById('creditProgressFill');
  const labelEl = document.getElementById('creditProgressLabel');
  const remainingEl = document.getElementById('creditRemainingValue');
  if (!limitEl || !window.importaApi) return;

  const formatRupiah = n => 'Rp' + Number(n || 0).toLocaleString('id-ID');

  function render(payload) {
    const partner = payload.partner || payload.user || {};
    const limit = Number(partner.kreditLimit || 0);
    const remaining = Number(partner.sisaKreditLimit || 0);
    const used = Math.max(0, limit - remaining);
    const percent = limit > 0 ? Math.min(100, Math.round((used / limit) * 100)) : 0;

    limitEl.textContent = formatRupiah(limit);
    usedEl.textContent = formatRupiah(used);
    remainingEl.textContent = formatRupiah(remaining);
    if (fillEl) fillEl.style.width = percent + '%';
    if (labelEl) labelEl.textContent = `${percent}% dari limit kredit terpakai`;
  }

  const cached = window.importaApi.getCachedBootstrap();
  if (cached) render(cached);
  try {
    const fresh = await window.importaApi.bootstrap();
    render(fresh);
  } catch (error) {
    if (!cached) console.warn(error.message || 'Bootstrap Gateway gagal');
  }
});
