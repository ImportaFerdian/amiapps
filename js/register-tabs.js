document.addEventListener('DOMContentLoaded', () => {

  const tabs = document.querySelectorAll('[data-register-tab]');
  const panelPersonal = document.getElementById('panelPersonal');
  const panelOutlet = document.getElementById('panelOutlet');

  tabs.forEach(tab => {
    tab.addEventListener('click', () => {
      tabs.forEach(t => t.classList.remove('active'));
      tab.classList.add('active');

      const showOutlet = tab.dataset.registerTab === 'outlet';
      panelPersonal.classList.toggle('d-none', showOutlet);
      panelOutlet.classList.toggle('d-none', !showOutlet);
    });
  });

});
