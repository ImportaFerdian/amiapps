document.addEventListener('DOMContentLoaded', () => {

  const list = document.getElementById('cartItemsList');
  const emptyMsg = document.getElementById('cartEmpty');
  const selectAll = document.getElementById('selectAllCheckbox');
  const removeSelectedLink = document.getElementById('removeSelectedLink');
  if (!list || !window.importaCart) return;

  const formatRupiah = n => 'Rp' + Number(n || 0).toLocaleString('id-ID');
  const selected = new Set();

  function itemChecks() {
    return Array.from(list.querySelectorAll('.cart-item-check'));
  }

  function syncSelectAll() {
    const checks = itemChecks();
    if (selectAll) selectAll.checked = checks.length > 0 && checks.every(c => c.checked);
  }

  function render() {
    const items = window.importaCart.getCartItems();
    list.innerHTML = '';
    if (emptyMsg) emptyMsg.classList.toggle('d-none', items.length > 0);
    document.querySelector('.cart-bottom-bar')?.classList.toggle('d-none', items.length === 0);

    items.forEach(item => {
      const wasSelected = selected.has(String(item.id));
      const group = document.createElement('div');
      group.className = 'cart-item-group';
      group.dataset.itemId = item.id;
      group.innerHTML = `
        <div class="cart-item">
          <input type="checkbox" class="cart-check cart-item-check" ${wasSelected || !selected.size ? 'checked' : ''}>
          <img src="${item.image || 'images/importa-group.png'}" class="cart-item-img" alt="${item.name}" onerror="this.onerror=null;this.src='images/importa-group.png';">
          <div class="cart-item-body">
            <div class="cart-item-name">${item.name}</div>
            <div class="tiny text-muted mt-1">${formatRupiah(item.price)}</div>
          </div>
        </div>
        <div class="cart-item-actions">
          <button type="button" class="cart-trash-btn" aria-label="Hapus item"><i class="bi bi-trash"></i></button>
          <div class="qty-stepper">
            <button type="button" class="qty-btn qty-minus" aria-label="Kurangi">&minus;</button>
            <span class="qty-value">${item.qty}</span>
            <button type="button" class="qty-btn qty-plus" aria-label="Tambah">+</button>
          </div>
        </div>
        <hr class="cart-item-divider">`;

      const check = group.querySelector('.cart-item-check');
      check.addEventListener('change', () => {
        if (check.checked) selected.add(String(item.id));
        else selected.delete(String(item.id));
        syncSelectAll();
      });
      if (check.checked) selected.add(String(item.id));

      group.querySelector('.qty-minus').addEventListener('click', () => {
        window.importaCart.updateQty(item.id, item.qty - 1 < 1 ? 1 : item.qty - 1);
        render();
      });
      group.querySelector('.qty-plus').addEventListener('click', () => {
        window.importaCart.updateQty(item.id, item.qty + 1);
        render();
      });
      group.querySelector('.cart-trash-btn').addEventListener('click', () => {
        window.importaCart.removeFromCart(item.id);
        selected.delete(String(item.id));
        render();
      });

      list.appendChild(group);
    });

    syncSelectAll();
  }

  if (selectAll) {
    selectAll.addEventListener('change', () => {
      itemChecks().forEach(c => { c.checked = selectAll.checked; });
      const items = window.importaCart.getCartItems();
      selected.clear();
      if (selectAll.checked) items.forEach(item => selected.add(String(item.id)));
    });
  }

  if (removeSelectedLink) {
    removeSelectedLink.addEventListener('click', e => {
      e.preventDefault();
      selected.forEach(id => window.importaCart.removeFromCart(id));
      selected.clear();
      render();
    });
  }

  // ===== "Konfirmasi Pesanan" sends the checked items to sigateway, then clears just those =====
  const confirmOrderBtn = document.getElementById('confirmOrderBtn');
  const orderConfirmOverlay = document.getElementById('orderConfirmOverlay');
  const orderConfirmSheet = document.getElementById('orderConfirmSheet');
  const orderConfirmHandle = document.getElementById('orderConfirmHandle');
  const orderConfirmViewBtn = document.getElementById('orderConfirmViewBtn');
  const orderConfirmProductText = document.getElementById('orderConfirmProductText');

  if (confirmOrderBtn && orderConfirmOverlay && orderConfirmSheet) {
    const openOrderConfirm = (count) => {
      if (orderConfirmProductText) orderConfirmProductText.textContent = `${count} produk siap diproses ke tahap pengiriman`;
      orderConfirmOverlay.classList.add('show');
      orderConfirmSheet.classList.add('show');
    };
    const closeOrderConfirm = () => {
      orderConfirmOverlay.classList.remove('show');
      orderConfirmSheet.classList.remove('show');
    };

    confirmOrderBtn.addEventListener('click', async () => {
      const allItems = window.importaCart.getCartItems();
      const chosen = allItems.filter(item => selected.has(String(item.id)));
      if (!chosen.length) {
        alert('Pilih minimal 1 produk untuk dikonfirmasi.');
        return;
      }
      const payload = {
        items: chosen.map(item => ({ id: item.id, sku: item.sku, name: item.name, qty: item.qty, price: item.price, image: item.image })),
        statusOrder: 'Diajukan',
        source: 'mitra-app'
      };
      if (window.importaApi) {
        try {
          await window.importaApi.createOrder(payload);
        } catch (err) {
          alert(err.message || 'Order gagal dikirim ke gateway');
          return;
        }
      }
      chosen.forEach(item => window.importaCart.removeFromCart(item.id));
      selected.clear();
      render();
      openOrderConfirm(chosen.length);
    });
    orderConfirmOverlay.addEventListener('click', closeOrderConfirm);
    if (orderConfirmHandle) orderConfirmHandle.addEventListener('click', closeOrderConfirm);
    if (orderConfirmViewBtn) orderConfirmViewBtn.addEventListener('click', () => {
      window.location.href = 'order-list.html';
    });
  }

  render();
});
