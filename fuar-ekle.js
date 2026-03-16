// ============================================
// FUAR EKLE - fuar-ekle.js
// ============================================
document.addEventListener('DOMContentLoaded', () => {

  // ---- Sidebar toggle ----
  document.getElementById('sidebarToggle')?.addEventListener('click', () => {
    document.getElementById('sidebar').classList.toggle('collapsed');
    document.getElementById('adminMain').classList.toggle('expanded');
  });

  // ---- Slug Generation ----
  window.generateSlug = function() {
    const title = document.getElementById('fuarAdi').value;
    const map = {'ş':'s','ı':'i','ğ':'g','ü':'u','ö':'o','ç':'c','Ş':'s','İ':'i','Ğ':'g','Ü':'u','Ö':'o','Ç':'c'};
    const slug = title.toLowerCase().replace(/[şığüöçŞİĞÜÖÇ]/g, m => map[m] || m)
      .replace(/[^a-z0-9\s-]/g, '').trim().replace(/\s+/g, '-').replace(/-+/g, '-').substring(0, 50);
    
    document.getElementById('fuarSlug').value = slug;
  };

  // ---- Thumbnail/Logo Upload ----
  window.handleLogoChange = function(e) {
    const file = e.target.files[0];
    if (!file) return;

    if (file.size > 2 * 1024 * 1024) { 
        showToast('Görsel 2MB\'dan büyük olamaz!', 'error'); 
        return; 
    }

    const reader = new FileReader();
    reader.onload = ev => {
      document.getElementById('logoImg').src = ev.target.result;
      document.getElementById('logoPreview').classList.add('has-logo');
      showToast('Fuar görseli yüklendi', 'success');
    };
    reader.readAsDataURL(file);
  };

  window.removeLogo = function(e) {
    e.stopPropagation();
    document.getElementById('logoImg').src = '';
    document.getElementById('logoPreview').classList.remove('has-logo');
    document.getElementById('logoInput').value = '';
    showToast('Fuar görseli kaldırıldı', 'info');
  };

  // ---- Editor ----
  document.getElementById('fuarAciklama')?.addEventListener('paste', (e) => {
    e.preventDefault();
    const text = (e.originalEvent || e).clipboardData.getData('text/plain');
    document.execCommand('insertText', false, text);
  });

  // ---- Publish ----
  window.publishFuar = async function() {
    const name = document.getElementById('fuarAdi').value.trim();
    const startDate = document.getElementById('fuarBaslangic').value;
    const endDate = document.getElementById('fuarBitis').value;

    if (!name) { 
        showToast('Fuar adı zorunludur!', 'error'); 
        document.getElementById('fuarAdi').focus();
        return; 
    }
    
    if (!startDate || !endDate) {
        showToast('Lütfen başlangıç ve bitiş tarihlerini girin!', 'warn');
        if(!startDate) document.getElementById('fuarBaslangic').focus();
        else document.getElementById('fuarBitis').focus();
        return;
    }

    if(new Date(startDate) > new Date(endDate)) {
        showToast('Bitiş tarihi, başlangıç tarihinden önce olamaz!', 'error');
        return;
    }

    const payload = {
        name: name,
        slug: document.getElementById('fuarSlug').value,
        start_date: startDate,
        end_date: endDate,
        description: document.getElementById('fuarAciklama').innerHTML,
        exhibitors_count: parseInt(document.getElementById('katilimciSayi').value) || 0,
        visitors_count: parseInt(document.getElementById('ziyaretciSayi').value) || 0,
        area_sqm: parseInt(document.getElementById('fuarAlani').value) || 0,
        organizer: document.getElementById('organizator').value,
        website: document.getElementById('fuarWeb').value,
        city_country: document.getElementById('fuarLokasyon').value,
        venue: document.getElementById('fuarMerkezi').value,
        sector: document.getElementById('fuarSektor').value,
        is_featured: document.getElementById('isVitrin').checked ? 1 : 0,
        has_tv: document.getElementById('hasCanli').checked ? 1 : 0,
        has_ticket: document.getElementById('hasBilet').checked ? 1 : 0,
        status: document.getElementById('yayinDurumu').value,
        logo: document.getElementById('logoImg').src || ''
    };

    showToast(`"${name}" takvime ekleniyor...`, 'info');
    
    try {
        const res = await fetch('http://localhost:8090/api/fairs', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload)
        });
        const data = await res.json();
        if(res.ok) {
            showToast('Fuar başarıyla takvime eklendi! 📅', 'success');
            setTimeout(() => { window.location.href = 'admin.html'; }, 1500);
        } else {
            showToast('API Hatası: ' + data.error, 'error');
        }
    } catch(e) {
        showToast('Sunucu bağlantı hatası!', 'error');
    }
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

  console.log('%cFUAR EKLE YÜKLENDİ', 'color:#f36c21;font-weight:800;');
});
