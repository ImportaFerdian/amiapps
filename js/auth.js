document.addEventListener('DOMContentLoaded', () => {

  // Show/hide password toggle (works on any .toggle-eye button pointing at an input id)
  document.querySelectorAll('.toggle-eye').forEach(btn => {
    btn.addEventListener('click', () => {
      const input = document.getElementById(btn.dataset.target);
      const icon = btn.querySelector('i');
      const showing = input.type === 'text';
      input.type = showing ? 'password' : 'text';
      icon.classList.toggle('bi-eye', showing);
      icon.classList.toggle('bi-eye-slash', !showing);
      btn.setAttribute('aria-label', showing ? 'Tampilkan password' : 'Sembunyikan password');
    });
  });

  const showError = (id, show) => {
    const el = document.getElementById(id);
    if (el) el.style.display = show ? 'block' : 'none';
  };
  const markInvalid = (input, invalid) => {
    input.classList.toggle('is-invalid', invalid);
  };

  const areaSelect = document.getElementById('outletArea');
  if (areaSelect && window.importaApi) {
    window.importaApi.areas().then(payload => {
      const rows = Array.isArray(payload.rows) ? payload.rows : [];
      areaSelect.innerHTML = '<option value="">Pilih area / cabang</option>' + rows.map(row => {
        const value = row.branch || row.area || row.name || '';
        const label = row.label || row.branch || row.area || value;
        return `<option value="${value}" data-area="${row.area || value}" data-spv-nik="${row.spvNik || ''}" data-spv-name="${row.spvName || ''}">${label}</option>`;
      }).join('');
    }).catch(() => {});
  }

  // ===== Login form =====
  const loginForm = document.getElementById('loginForm');
  if (loginForm) {
    loginForm.addEventListener('submit', e => {
      e.preventDefault();
      const email = document.getElementById('loginEmail');
      const password = document.getElementById('loginPassword');
      let valid = true;

      const emailEmpty = !email.value.trim();
      showError('loginEmailError', emailEmpty);
      markInvalid(email, emailEmpty);
      if (emailEmpty) valid = false;

      const passEmpty = !password.value.trim();
      showError('loginPasswordError', passEmpty);
      markInvalid(password, passEmpty);
      if (passEmpty) valid = false;

      if (!valid) return;

      const submitBtn = loginForm.querySelector('[type="submit"]');
      if (submitBtn) submitBtn.disabled = true;
      window.importaApi.login(email.value.trim(), password.value.trim())
        .then(() => { window.location.href = 'home.html'; })
        .catch(err => alert(err.message || 'Login gagal'))
        .finally(() => { if (submitBtn) submitBtn.disabled = false; });
    });
  }

  // ===== Register form (Buat Akun Baru) =====
  const registerForm = document.getElementById('registerForm');
  if (registerForm) {
    const mitraIdInput = document.getElementById('regMitraId');
    const lookupMsg = document.getElementById('regMitraIdLookupMsg');
    const lockableFields = ['regOwner', 'regName', 'regEmail', 'regPhone'].map(id => document.getElementById(id));
    let lookupTimer = null;
    let locked = false;

    const unlockFields = () => {
      locked = false;
      lockableFields.forEach(input => {
        input.readOnly = false;
        input.classList.remove('locked-field');
      });
    };

    const lockFields = (values) => {
      locked = true;
      document.getElementById('regOwner').value = values.namaOwner || '';
      document.getElementById('regName').value = values.namaToko || '';
      document.getElementById('regEmail').value = values.email || '';
      document.getElementById('regPhone').value = values.nomorHp || '';
      lockableFields.forEach(input => {
        input.readOnly = true;
        input.classList.add('locked-field');
      });
    };

    const runLookup = () => {
      const idMitra = mitraIdInput.value.trim();
      unlockFields();
      if (lookupMsg) { lookupMsg.textContent = ''; lookupMsg.className = 'tiny mt-1'; }
      if (!idMitra || !window.importaApi) return;
      window.importaApi.lookupMitra(idMitra).then(result => {
        if (!lookupMsg) return;
        if (result.activatable) {
          lockFields(result);
          lookupMsg.textContent = 'ID Mitra ditemukan. Data toko terisi otomatis, silahkan buat password untuk mengaktifkan akun.';
          lookupMsg.className = 'tiny mt-1 text-success';
        } else {
          lookupMsg.textContent = result.message || 'ID Mitra tidak ditemukan.';
          lookupMsg.className = 'tiny mt-1 text-danger';
        }
      }).catch(err => {
        if (!lookupMsg) return;
        lookupMsg.textContent = err.message || 'Untuk Buat Akun Baru, silahkan Daftarkan Outlet Anda dengan mengklik Tab Daftar Outlet Baru';
        lookupMsg.className = 'tiny mt-1 text-danger';
      });
    };

    if (mitraIdInput) {
      mitraIdInput.addEventListener('input', () => {
        clearTimeout(lookupTimer);
        lookupTimer = setTimeout(runLookup, 500);
      });
      mitraIdInput.addEventListener('blur', runLookup);
    }

    registerForm.addEventListener('submit', e => {
      e.preventDefault();
      let valid = true;

      ['regMitraId', 'regOwner', 'regName', 'regEmail', 'regPhone'].forEach(id => {
        const input = document.getElementById(id);
        const empty = !input.value.trim();
        showError(id + 'Error', empty);
        markInvalid(input, empty);
        if (empty) valid = false;
      });

      const password = document.getElementById('regPassword');
      const confirm = document.getElementById('regPasswordConfirm');
      const passInvalid = password.value.trim().length < 6;
      showError('regPasswordError', passInvalid);
      markInvalid(password, passInvalid);
      if (passInvalid) valid = false;

      const mismatch = !passInvalid && confirm.value !== password.value;
      showError('regPasswordConfirmError', mismatch);
      markInvalid(confirm, mismatch);
      if (mismatch) valid = false;
      else if (!confirm.value.trim()) {
        showError('regPasswordConfirmError', true);
        markInvalid(confirm, true);
        valid = false;
      }

      const terms = document.getElementById('regTerms');
      const termsUnchecked = !terms.checked;
      showError('regTermsError', termsUnchecked);
      if (termsUnchecked) valid = false;

      if (!valid) return;
      if (!locked) {
        if (lookupMsg) {
          lookupMsg.textContent = 'Untuk Buat Akun Baru, silahkan Daftarkan Outlet Anda dengan mengklik Tab Daftar Outlet Baru';
          lookupMsg.className = 'tiny mt-1 text-danger';
        }
        return;
      }

      const submitBtn = registerForm.querySelector('[type="submit"]');
      if (submitBtn) submitBtn.disabled = true;
      window.importaApi.registerMitra({
        mode: 'account',
        idMitra: document.getElementById('regMitraId').value.trim(),
        namaToko: document.getElementById('regName').value.trim(),
        namaOwner: document.getElementById('regOwner').value.trim(),
        email: document.getElementById('regEmail').value.trim(),
        nomorHp: document.getElementById('regPhone').value.trim(),
        password: document.getElementById('regPassword').value.trim()
      }).then(() => {
        alert('Akun berhasil diaktifkan. Silahkan login memakai email/No. HP dan password yang baru dibuat.');
        window.location.href = 'index.html';
      }).catch(err => alert(err.message || 'Pendaftaran gagal'))
        .finally(() => { if (submitBtn) submitBtn.disabled = false; });
    });
  }

  // ===== Outlet registration form =====
  const outletForm = document.getElementById('outletRegisterForm');
  if (outletForm) {
    const photoData = {};

    // Read each photo upload into a data URL as soon as it's picked, and show a thumbnail preview.
    outletForm.querySelectorAll('input[type="file"][data-photo-field]').forEach(input => {
      const field = input.dataset.photoField;
      let preview = input.parentElement.querySelector('.photo-preview');
      if (!preview) {
        preview = document.createElement('img');
        preview.className = 'photo-preview';
        input.insertAdjacentElement('afterend', preview);
      }
      input.addEventListener('change', () => {
        const file = input.files && input.files[0];
        if (!file) {
          delete photoData[field];
          preview.classList.remove('show');
          return;
        }
        const reader = new FileReader();
        reader.onload = () => {
          photoData[field] = reader.result;
          preview.src = reader.result;
          preview.classList.add('show');
          showError(input.id + 'Error', false);
          markInvalid(input, false);
        };
        reader.readAsDataURL(file);
      });
    });

    outletForm.addEventListener('submit', e => {
      e.preventDefault();
      let valid = true;

      ['outletName', 'outletOwner', 'outletPhone', 'outletEmail', 'outletArea', 'outletAddress', 'outletMapLink', 'outletJenisNoo'].forEach(id => {
        const input = document.getElementById(id);
        const empty = !input.value.trim();
        showError(id + 'Error', empty);
        markInvalid(input, empty);
        if (empty) valid = false;
      });

      const photoFields = ['outletFotoDepan', 'outletFotoSampingKanan', 'outletFotoSampingKiri', 'outletFotoDalam1', 'outletFotoDalam2', 'outletFotoDalam3'];
      photoFields.forEach(id => {
        const input = document.getElementById(id);
        const missing = !photoData[input.dataset.photoField];
        showError(id + 'Error', missing);
        markInvalid(input, missing);
        if (missing) valid = false;
      });

      const terms = document.getElementById('outletTerms');
      const termsUnchecked = !terms.checked;
      showError('outletTermsError', termsUnchecked);
      if (termsUnchecked) valid = false;

      if (!valid) return;

      const submitBtn = outletForm.querySelector('[type="submit"]');
      const selectedArea = document.getElementById('outletArea');
      const selectedOption = selectedArea.options[selectedArea.selectedIndex];
      if (submitBtn) submitBtn.disabled = true;
      window.importaApi.registerMitra({
        mode: 'outlet',
        namaToko: document.getElementById('outletName').value.trim(),
        namaOwner: document.getElementById('outletOwner').value.trim(),
        email: document.getElementById('outletEmail').value.trim(),
        nomorHp: document.getElementById('outletPhone').value.trim(),
        branch: selectedArea.value,
        area: selectedOption?.dataset.area || selectedArea.value,
        spvNik: selectedOption?.dataset.spvNik || '',
        spvName: selectedOption?.dataset.spvName || '',
        alamat: document.getElementById('outletAddress').value.trim(),
        linkMap: document.getElementById('outletMapLink').value.trim(),
        jenisNoo: document.getElementById('outletJenisNoo').value,
        alamatPengiriman1: document.getElementById('outletShipping1').value.trim(),
        alamatPengiriman2: document.getElementById('outletShipping2').value.trim(),
        ...photoData
      }).then(() => {
        alert('Pengajuan outlet berhasil dikirim. SPV cabang terkait akan menindaklanjuti dan assign ke sales area.');
        window.location.href = 'index.html';
      }).catch(err => alert(err.message || 'Pendaftaran outlet gagal'))
        .finally(() => { if (submitBtn) submitBtn.disabled = false; });
    });
  }

});
