document.addEventListener('DOMContentLoaded', () => {

  const name = localStorage.getItem('importa_user_name');
  const email = localStorage.getItem('importa_user_email');

  const nameEl = document.getElementById('profileName');
  const emailEl = document.getElementById('profileEmail');
  const avatarEl = document.getElementById('avatarInitial');

  if (nameEl && name) nameEl.textContent = name;
  if (emailEl && email) emailEl.textContent = email;

  const initialSource = name || email || 'U';
  if (avatarEl) avatarEl.textContent = initialSource.trim().charAt(0).toUpperCase();

  const logoutBtn = document.getElementById('logoutBtn');
  if (logoutBtn) {
    logoutBtn.addEventListener('click', async () => {
      if (confirm('Apakah Anda yakin ingin keluar?')) {
        if (window.importaApi) await window.importaApi.logout();
        localStorage.removeItem('importa_logged_in');
        localStorage.removeItem('importa_user_email');
        localStorage.removeItem('importa_user_name');
        window.location.href = 'index.html';
      }
    });
  }

});
