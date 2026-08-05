(function () {
  const ITEMS_KEY = 'importa_cart_items';

  function getCartItems() {
    try {
      const items = JSON.parse(localStorage.getItem(ITEMS_KEY) || '[]');
      return Array.isArray(items) ? items : [];
    } catch {
      return [];
    }
  }

  function setCartItems(items) {
    localStorage.setItem(ITEMS_KEY, JSON.stringify(items));
    renderCartBadges();
  }

  function getCartCount() {
    return getCartItems().reduce((sum, item) => sum + (Number(item.qty) || 0), 0);
  }

  function addToCart(product, qty = 1) {
    const items = getCartItems();
    const existing = items.find(item => String(item.id) === String(product.id));
    if (existing) {
      existing.qty = (Number(existing.qty) || 0) + qty;
    } else {
      items.unshift({
        id: product.id,
        sku: product.sku || '',
        name: product.name || product.namaProduk || 'Produk',
        image: product.image || 'images/importa-group.png',
        price: Number(product.price || product.harga || 0),
        qty
      });
    }
    setCartItems(items);
  }

  function removeFromCart(id) {
    setCartItems(getCartItems().filter(item => String(item.id) !== String(id)));
  }

  function updateQty(id, qty) {
    const items = getCartItems();
    const item = items.find(item => String(item.id) === String(id));
    if (item) {
      item.qty = Math.max(1, Number(qty) || 1);
      setCartItems(items);
    }
  }

  function clearCart() {
    setCartItems([]);
  }

  function renderCartBadges() {
    const count = getCartCount();
    document.querySelectorAll('.badge-dot:not(.badge-dot-static)').forEach(el => {
      el.textContent = count;
      el.classList.toggle('d-none', count < 1);
    });
  }

  window.importaCart = {
    getCartItems,
    setCartItems,
    getCartCount,
    addToCart,
    removeFromCart,
    updateQty,
    clearCart,
    renderCartBadges,
    // Kept for any older callers - adds a placeholder line item instead of just bumping a counter.
    incrementCartCount(by = 1) {
      addToCart({ id: 'legacy-' + Date.now(), name: 'Produk' }, by);
    }
  };

  document.addEventListener('DOMContentLoaded', renderCartBadges);
})();
