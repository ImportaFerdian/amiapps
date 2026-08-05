document.addEventListener('DOMContentLoaded', () => {

  document.querySelectorAll('.va-copy-btn').forEach(btn => {
    const originalHtml = btn.innerHTML;
    btn.addEventListener('click', () => {
      const value = btn.dataset.copy;
      if (navigator.clipboard) {
        navigator.clipboard.writeText(value).catch(() => {});
      }
      btn.innerHTML = '<i class="bi bi-check-lg"></i> Tersalin';
      setTimeout(() => { btn.innerHTML = originalHtml; }, 1500);
    });
  });

});
