document.addEventListener('DOMContentLoaded', () => {

  const tabs = document.querySelectorAll('[data-voucher-filter]');
  const cards = document.querySelectorAll('.voucher-card');
  const emptyMsg = document.getElementById('voucherEmpty');

  tabs.forEach(tab => {
    tab.addEventListener('click', () => {
      tabs.forEach(t => t.classList.remove('active'));
      tab.classList.add('active');

      const filter = tab.dataset.voucherFilter;
      let visibleCount = 0;
      cards.forEach(card => {
        const show = card.dataset.voucherStatus === filter;
        card.classList.toggle('d-none', !show);
        if (show) visibleCount++;
      });
      if (emptyMsg) emptyMsg.classList.toggle('d-none', visibleCount > 0);
    });
  });

});
