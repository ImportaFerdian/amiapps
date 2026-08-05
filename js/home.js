(function () {
  const PLACEHOLDER = 'images/importa-group.png';

  const formatRupiah = (value) => 'Rp' + Number(value || 0).toLocaleString('id-ID');
  const asArray = (value) => Array.isArray(value) ? value : [];

  function normalizeProduct(product) {
    const galleryImage = asArray(product.gambar).find(Boolean);
    const image = galleryImage || product.imageUrl || product.image || PLACEHOLDER;
    const price = Number(product.harga || product.price || 0);
    const originalPrice = Number(product.hargaCoret || product.originalPrice || 0) || null;
    const discountPercent = Number(product.diskonPersen || product.discountPercent || 0) || null;
    const stock = Number(product.stok || product.stock || product.jumlah || 0);
    return {
      id: product.id,
      sku: product.sku || '',
      name: product.namaProduk || product.name || 'Produk',
      category: product.kategori || product.category || 'Katalog',
      price,
      originalPrice,
      discountPercent,
      stock,
      image,
      raw: product
    };
  }

  function productUrl(product) {
    return 'product-detail.html?id=' + encodeURIComponent(product.id || '');
  }

  function openProduct(product) {
    localStorage.setItem('importa_active_product', JSON.stringify({
      id: product.id,
      sku: product.sku,
      name: product.name,
      category: product.category,
      price: product.price,
      originalPrice: product.originalPrice,
      discountPercent: product.discountPercent,
      stock: product.stock,
      quantity: product.stock,
      image: product.image
    }));
    window.location.href = productUrl(product);
  }

  function productCard(product, withRating) {
    const oldPrice = product.originalPrice ? `<div class="price-old">${formatRupiah(product.originalPrice)}</div>` : '';
    const badge = product.discountPercent ? `<span class="discount-badge">-${product.discountPercent}%</span>` : '';
    const rating = withRating ? `<div class="tiny"><i class="bi bi-star-fill text-warning"></i> 4.${(Number(product.id) || 8) % 10} <span class="text-muted">| Stok ${product.stock}</span></div>` : `<div class="tiny text-muted">Stok: ${product.stock}</div>`;
    return `
      <div class="col-6">
        <div class="product-card" role="button" data-product-id="${product.id || ''}">
          <div class="position-relative">
            <img src="${product.image}" class="product-img" alt="${product.name}">
            ${badge}
          </div>
          <div class="p-2">
            <div class="tiny text-truncate">${product.name}</div>
            ${oldPrice}
            <div class="price-new">${formatRupiah(product.price)}</div>
            ${rating}
          </div>
        </div>
      </div>`;
  }

  function bindProductCards(root, products) {
    if (!root) return;
    root.querySelectorAll('[data-product-id]').forEach(card => {
      const product = products.find(item => String(item.id) === String(card.dataset.productId));
      if (!product) return;
      card.addEventListener('click', () => openProduct(product));
    });
  }

  function normalizeSlider(slider, products) {
    const linkedProduct = products.find(item => String(item.id) === String(slider.productId));
    const image = slider.imageUrl || linkedProduct?.image || PLACEHOLDER;
    return {
      id: slider.id,
      title: slider.title || 'AMI Mobile',
      subtitle: slider.subtitle || linkedProduct?.name || 'Produk siap order dari Gateway',
      tag: slider.tag || linkedProduct?.category || '#AMIMobile',
      label: slider.label || (linkedProduct ? formatRupiah(linkedProduct.price) : ''),
      cta: slider.cta || 'Lihat Selengkapnya',
      linkUrl: slider.linkUrl || (linkedProduct ? productUrl(linkedProduct) : 'katalog.html'),
      theme: slider.theme || '',
      image,
      product: linkedProduct
    };
  }

  function renderHero(products, payload) {
    const slidesEl = document.getElementById('homeHeroSlides');
    const dotsEl = document.getElementById('homeHeroDots');
    if (!slidesEl || !dotsEl || !products.length) return;

    const gatewaySlides = asArray(payload.amiMobile?.sliders).map(slider => normalizeSlider(slider, products));
    const picks = gatewaySlides.length ? gatewaySlides : [
      { title: 'Katalog Mitra', subtitle: 'Produk siap order dari Gateway', tag: '#sinkronGateway', theme: '', cta: 'Belanja Sekarang' },
      { title: 'WOW Diskon Kilat', subtitle: 'Harga promo dan stok realtime', tag: 'Hemat untuk outlet', theme: 'bg-wow', cta: 'Lihat Promo' },
      { title: 'Rekomendasi Outlet', subtitle: 'Produk favorit untuk toko mitra', tag: 'Siap jual hari ini', theme: 'bg-cream', cta: 'Cek Produk' }
    ].map((item, index) => ({ ...item, image: products[index % products.length].image, label: formatRupiah(products[index % products.length].price), linkUrl: productUrl(products[index % products.length]), product: products[index % products.length] }));

    slidesEl.innerHTML = picks.map((slide, index) => `
      <div class="carousel-item ${index === 0 ? 'active' : ''}">
        <div class="hero-banner d-flex align-items-center ${slide.theme}">
          <div class="hero-text">
            <div class="fw-bold ${slide.theme === 'bg-wow' ? 'text-white' : ''}">${slide.title}</div>
            <div class="fw-bold ${slide.theme === 'bg-wow' ? 'text-white' : ''}">${slide.subtitle}</div>
            <div class="hero-tag ${slide.theme === 'bg-wow' ? 'text-white' : ''}">${slide.tag}</div>
            <div class="hero-discount ${slide.theme === 'bg-wow' ? 'text-white' : ''}">Promo<br><span>${slide.label || 'AMI'}</span></div>
            <div class="hero-small ${slide.theme === 'bg-wow' ? 'text-white' : ''}">${slide.product?.name || slide.linkUrl || 'AMI Mobile'}</div>
            <button class="btn ${slide.theme === 'bg-wow' ? 'btn-light' : 'btn-navy'} btn-sm mt-2" data-slide-link="${slide.linkUrl}" data-product-id="${slide.product?.id || ''}">${slide.cta}</button>
          </div>
          <img src="${slide.image}" class="hero-img" alt="${slide.title}">
        </div>
      </div>`).join('');

    dotsEl.innerHTML = picks.map((_, index) => `
      <button data-bs-target="#heroCarousel" data-bs-slide-to="${index}" class="${index === 0 ? 'active' : ''}"></button>`).join('');

    slidesEl.querySelectorAll('[data-slide-link]').forEach(button => {
      button.addEventListener('click', (event) => {
        event.stopPropagation();
        const product = products.find(item => String(item.id) === String(button.dataset.productId));
        if (product) openProduct(product);
        else window.location.href = button.dataset.slideLink || 'katalog.html';
      });
    });
  }

  function renderWallet(payload) {
    const creditEl = document.getElementById('homeCreditBalance');
    const tagihanEl = document.getElementById('homeTotalTagihan');
    if (!creditEl && !tagihanEl) return;
    const partner = payload.partner || payload.user || {};
    if (creditEl) creditEl.textContent = formatRupiah(partner.sisaKreditLimit);
    if (tagihanEl) tagihanEl.textContent = formatRupiah(partner.totalTagihan);
  }

  function renderMitraInfo(payload) {
    const partner = payload.partner || payload.user || {};
    const setText = (id, value) => {
      const el = document.getElementById(id);
      if (el) el.textContent = value || '-';
    };
    setText('homeMitraOwner', partner.namaToko || partner.namaMitra || partner.namaOwner || '-');
    setText('homeMitraId', partner.idMitra || partner.id || '-');
    setText('homeMitraBranch', partner.branch || partner.cabang || partner.area || '-');
  }

  function renderTopBar(payload) {
    const badge = document.getElementById('homeNotificationBadge');
    if (!badge) return;
    const unreadCount = asArray(payload.notifications).filter(item => item.read !== true && item.status !== 'read').length;
    badge.textContent = unreadCount;
    badge.classList.toggle('d-none', unreadCount < 1);
  }

  function renderShorts(products) {
    const row = document.getElementById('homeShortsRow');
    if (!row || !products.length) return;
    row.innerHTML = products.slice(0, 6).map((product, index) => `
      <div class="video-card position-relative" role="button" data-product-id="${product.id || ''}">
        <img src="${product.image}" alt="${product.name}">
        <span class="play-badge"><i class="bi bi-play-fill"></i> ${(index + 1) * 480}</span>
      </div>`).join('');
    bindProductCards(row, products);
  }

  function renderOfferTabs(products) {
    const tabs = document.querySelectorAll('#offerTabs .nav-link');
    const target = document.getElementById('homeSpecialOffers');
    if (!tabs.length || !target) return;

    const lists = [
      products.filter(item => item.discountPercent).sort((a, b) => (b.discountPercent || 0) - (a.discountPercent || 0)),
      products.slice().sort((a, b) => Number(b.id || 0) - Number(a.id || 0)),
      products.filter(item => item.stock > 0).sort((a, b) => a.price - b.price)
    ];

    function show(index) {
      tabs.forEach((tab, tabIndex) => tab.classList.toggle('active', tabIndex === index));
      const list = (lists[index].length ? lists[index] : products).slice(0, 2);
      target.innerHTML = list.map(product => productCard(product, true)).join('');
      bindProductCards(target, list);
    }

    tabs.forEach((tab, index) => tab.addEventListener('click', () => show(index)));
    show(0);
  }

  function renderRecent(products) {
    const target = document.getElementById('homeRecentProducts');
    if (!target || !products.length) return;
    const list = products.slice(2, 4).length ? products.slice(2, 4) : products.slice(0, 2);
    target.innerHTML = list.map(product => productCard(product, false)).join('');
    bindProductCards(target, list);
  }

  function renderCategories(products) {
    const row = document.getElementById('homeCategoryRow');
    if (!row || !products.length) return;
    const categoryMap = new Map();
    products.forEach(product => {
      if (!categoryMap.has(product.category)) categoryMap.set(product.category, product);
    });
    row.innerHTML = Array.from(categoryMap.entries()).map(([category, product]) => `
      <a href="katalog.html?category=${encodeURIComponent(category)}" class="fav-cat-card">
        <img src="${product.image}" alt="${category}">
        <div class="fav-cat-label">${category}</div>
      </a>`).join('');
  }

  function renderDeals(products, payload) {
    const target = document.getElementById('homeDealsGrid');
    if (!target || !products.length) return;
    const discounted = products.filter(item => item.discountPercent);
    const main = discounted[0] || products[0];
    const notifications = asArray(payload.notifications);
    const labels = [
      notifications[0]?.title || 'Buy 1 Get 1',
      notifications[1]?.title || 'Lagi Viral',
      'New Arrivals',
      'Clearance Sale'
    ];

    target.innerHTML = `
      <div class="col-12">
        <a href="${productUrl(main)}" class="deal-banner deal-blue d-flex align-items-center justify-content-between px-3 text-decoration-none" data-product-id="${main.id || ''}">
          <div class="text-white">
            <div class="fw-bold">${main.category}</div>
            <div class="small">${main.discountPercent ? `Hemat ${main.discountPercent}%` : 'Produk tersedia dari Gateway'}</div>
          </div>
          <img src="${main.image}" alt="${main.name}">
        </a>
      </div>
      ${labels.map((label, index) => `
        <div class="col-6">
          <a href="katalog.html" class="deal-banner-sm ${['bg-warning-subtle', 'bg-info-subtle', 'bg-success-subtle', 'bg-danger-subtle'][index]} d-flex flex-column justify-content-center px-2 text-decoration-none text-reset">
            <div class="fw-semibold tiny">${label}</div>
            <div class="tiny text-muted">${index === 0 ? 'Deals' : 'Gateway'}</div>
          </a>
        </div>`).join('')}`;
    bindProductCards(target, [main]);
  }

  function bindSearch() {
    const input = document.getElementById('homeSearchInput');
    if (!input) return;
    input.addEventListener('keydown', (event) => {
      if (event.key !== 'Enter') return;
      const query = input.value.trim();
      if (!query) return;
      // Search always goes to the katalog card-list view, filtered by name/SKU/category -
      // never auto-opens a single product.
      window.location.href = 'katalog.html?search=' + encodeURIComponent(query);
    });
  }

  function render(payload) {
    renderTopBar(payload);
    renderMitraInfo(payload);
    renderWallet(payload);
    bindSearch();

    const products = asArray(payload.catalog).map(normalizeProduct).filter(item => item.id && item.price);
    if (!products.length) return;
    renderHero(products, payload);
    renderShorts(products);
    renderOfferTabs(products);
    renderRecent(products);
    renderCategories(products);
    renderDeals(products, payload);
  }

  document.addEventListener('DOMContentLoaded', async () => {
    const cached = window.importaApi ? window.importaApi.getCachedBootstrap() : null;
    if (cached) render(cached);
    if (!window.importaApi) return;
    try {
      const fresh = await window.importaApi.bootstrap();
      render(fresh);
    } catch (error) {
      if (!cached) console.warn(error.message || 'Bootstrap Gateway gagal');
    }
  });
})();
