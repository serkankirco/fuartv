// ============================================
// FİRMA EKLE - firma-ekle.js
// ============================================
document.addEventListener('DOMContentLoaded', () => {

  // ---- Sidebar toggle ----
  document.getElementById('sidebarToggle')?.addEventListener('click', () => {
    document.getElementById('sidebar').classList.toggle('collapsed');
    document.getElementById('adminMain').classList.toggle('expanded');
  });

  // ---- Slug Generation ----
  window.generateSlug = function() {
    const title = document.getElementById('firmaAdi').value;
    const map = {'ş':'s','ı':'i','ğ':'g','ü':'u','ö':'o','ç':'c','Ş':'s','İ':'i','Ğ':'g','Ü':'u','Ö':'o','Ç':'c'};
    const slug = title.toLowerCase().replace(/[şığüöçŞİĞÜÖÇ]/g, m => map[m] || m)
      .replace(/[^a-z0-9\s-]/g, '').trim().replace(/\s+/g, '-').replace(/-+/g, '-').substring(0, 50);
    
    document.getElementById('firmaSlug').value = slug;
  };

  // ---- Logo Upload ----
  window.handleLogoChange = function(e) {
    const file = e.target.files[0];
    if (!file) return;

    if (file.size > 2 * 1024 * 1024) { 
        showToast('Logo dosyası 2MB\'dan büyük olamaz!', 'error'); 
        return; 
    }

    const reader = new FileReader();
    reader.onload = ev => {
      document.getElementById('logoImg').src = ev.target.result;
      document.getElementById('logoPreview').classList.add('has-logo');
      showToast('Firma logosu yüklendi', 'success');
    };
    reader.readAsDataURL(file);
  };

  window.removeLogo = function(e) {
    e.stopPropagation(); // Dosya seçmesini engeller
    document.getElementById('logoImg').src = '';
    document.getElementById('logoPreview').classList.remove('has-logo');
    document.getElementById('logoInput').value = '';
    showToast('Firma logosu kaldırıldı', 'info');
  };

  // ---- Editor (Basic) ----
  document.getElementById('firmaHakkinda')?.addEventListener('paste', (e) => {
    e.preventDefault();
    const text = (e.originalEvent || e).clipboardData.getData('text/plain');
    document.execCommand('insertText', false, text);
  });

  // ---- Publish ----
  window.publishFirma = function() {
    const name = document.getElementById('firmaAdi').value.trim();
    if (!name) { 
        showToast('Lütfen firma adını zorunlu olarak girin!', 'error'); 
        document.getElementById('firmaAdi').focus();
        return; 
    }

    const slug = document.getElementById('firmaSlug').value;
    showToast(`"${name}" firma rehberine ekleniyor...`, 'info');
    
    setTimeout(() => {
        showToast('Firma başarıyla oluşturuldu! ✅', 'success');
        setTimeout(() => { window.location.href = 'admin.html'; }, 1500);
    }, 1000);
  };

  // ---- THEME ----
  window.toggleTheme = function() {
    document.body.classList.toggle('dark-mode');
    const btn = document.querySelector('[onclick="toggleTheme()"]');
    if (btn) btn.innerHTML = `<i class="fas fa-${document.body.classList.contains('dark-mode') ? 'sun' : 'moon'}"></i>`;
  };

  // ---- TOAST ----
  window.showToast = function(msg, type = 'success') {
    const container = document.getElementById('adminToast');
    const el = document.createElement('div');
    const icons = { success:'fa-check-circle', error:'fa-exclamation-circle', info:'fa-info-circle', warn:'fa-exclamation-triangle' };
    el.className = `toast-item toast-${type === 'warn' ? 'error' : type}`;
    el.innerHTML = `<i class="fas ${icons[type] || icons.info}"></i> ${msg}`;
    container.appendChild(el);
    setTimeout(() => { el.style.transition = 'all .3s'; el.style.opacity = '0'; el.style.transform = 'translateX(30px)'; setTimeout(() => el.remove(), 300); }, 3500);
  };

  console.log('%cFİRMA EKLE YÜKLENDİ', 'color:#f36c21;font-weight:800;');
});
