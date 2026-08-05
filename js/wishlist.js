document.addEventListener('DOMContentLoaded', () => {

  const grid = document.getElementById('wishlistGrid');
  const emptyState = document.getElementById('wishlistEmpty');
  if (!grid || typeof PRODUCTS === 'undefined') return;

  // Demo wishlist: a curated set of product ids spanning a few categories
  let wishlistIds = [1, 9, 22, 29, 36, 43, 15];

  const formatRupiah = n => 'Rp' + n.toLocaleString('id-ID');

  function render() {
    const items = PRODUCTS.filter(p => wishlistIds.includes(p.id));
    grid.innerHTML = '';
    emptyState.classList.toggle('d-none', items.length > 0);

    items.forEach(p => {
      const col = document.createElement('div');
      col.className = 'col-6';

      const priceHtml = p.discountPercent
        ? `<div class="price-old">${formatRupiah(p.originalPrice)}</div>
           <div class="d-flex align-items-center gap-2">
             <div class="price-new">${formatRupiah(p.price)}</div>
             <span class="discount-badge katalog-badge-inline">-${p.discountPercent}%</span>
           </div>`
        : `<div class="price-new">${formatRupiah(p.price)}</div>`;

      col.innerHTML = `
        <div class="katalog-grid-card wishlist-card">
          <div class="position-relative">
            <img src="${p.image}" alt="${p.name}">
            <button type="button" class="wishlist-remove-btn" aria-label="Hapus dari wishlist" data-id="${p.id}">
              <i class="bi bi-heart-fill"></i>
            </button>
          </div>
          <div class="katalog-variant-tag">${p.variant || '&nbsp;'}</div>
          <div class="katalog-grid-name">${p.name}</div>
          ${priceHtml}
        </div>`;

      col.querySelector('.katalog-grid-card').addEventListener('click', e => {
        if (e.target.closest('.wishlist-remove-btn')) return;
        window.location.href = 'product-detail.html';
      });

      col.querySelector('.wishlist-remove-btn').addEventListener('click', e => {
        e.stopPropagation();
        wishlistIds = wishlistIds.filter(id => id !== p.id);
        render();
      });

      grid.appendChild(col);
    });
  }

  render();
});
