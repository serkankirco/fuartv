// ============================================
// VİDEO EKLE - video-ekle.js
// ============================================
document.addEventListener('DOMContentLoaded', () => {

  // ---- Sidebar toggle ----
  document.getElementById('sidebarToggle')?.addEventListener('click', () => {
    document.getElementById('sidebar').classList.toggle('collapsed');
    document.getElementById('adminMain').classList.toggle('expanded');
  });

  // ---- Fetch YouTube/Vimeo Data ----
  window.fetchVideoData = function() {
    const url = document.getElementById('videoUrl').value.trim();
    if (!url) { showToast('Lütfen bir video linki girin', 'error'); return; }
    
    // Basit bir simülasyon (gerçekte API ile başlık vs çekilir)
    let videoId = '';
    let isYoutube = false;
    let isVimeo = false;

    // YouTube ID çıkarımı
    const ytMatch = url.match(/(?:youtu\.be\/|youtube\.com\/(?:embed\/|v\/|watch\?v=|watch\?.+&v=))([^&]{11})/);
    // Vimeo ID çıkarımı
    const vimeoMatch = url.match(/vimeo\.com\/(?:.*#|.*\/videos\/)?([0-9]+)/);

    if (ytMatch && ytMatch[1]) {
      videoId = ytMatch[1];
      isYoutube = true;
    } else if (vimeoMatch && vimeoMatch[1]) {
      videoId = vimeoMatch[1];
      isVimeo = true;
    } else {
      showToast('Desteklenmeyen video formatı', 'error');
      return;
    }

    const btn = document.querySelector('.url-btn');
    btn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Çekiliyor...';
    btn.style.pointerEvents = 'none';

    setTimeout(() => {
      // Başarı simulasyonu
      showToast('Video bilgileri başarıyla çekildi!', 'success');
      btn.innerHTML = '<i class="fas fa-check"></i> Veriler Güncel';
      btn.style.background = '#27ae60';

      // Frame önizlemesi
      const frame = document.getElementById('vidFrame');
      const boxItem = document.getElementById('vpBox');
      
      if (isYoutube) {
        frame.src = `https://www.youtube.com/embed/${videoId}`;
        // Thumbnail
        const thumbUrl = `https://img.youtube.com/vi/${videoId}/maxresdefault.jpg`;
        document.getElementById('thumbImg').src = thumbUrl;
        document.getElementById('thumbPreview').classList.add('has-thumb');
        
        let titleInp = document.getElementById('vidTitle');
        if(!titleInp.value) titleInp.value = "Hannover Messe 2025'te Neler Oldu? Fuar TV Özel Röportaj";
      } else if (isVimeo) {
        frame.src = `https://player.vimeo.com/video/${videoId}`;
        // Vimeo API'den thumbnail çekmek gerekir (şu anlık placeholder koyalım)
        document.getElementById('thumbImg').src = "https://via.placeholder.com/1280x720?text=Vimeo+Kapak";
        document.getElementById('thumbPreview').classList.add('has-thumb');
      }

      frame.style.display = 'block';
    }, 1200);
  };

  // ---- Thumbnail Upload ----
  window.handleThumbUpload = function(e) {
    const file = e.target.files[0];
    if (!file) return;

    if (file.size > 5 * 1024 * 1024) { showToast('Kapak resmi çok büyük (Maks 5MB)', 'error'); return; }

    const reader = new FileReader();
    reader.onload = ev => {
      document.getElementById('thumbImg').src = ev.target.result;
      document.getElementById('thumbPreview').classList.add('has-thumb');
      showToast('Özel kapak resmi yüklendi', 'success');
    };
    reader.readAsDataURL(file);
  };

  window.removeThumb = function(e) {
    e.stopPropagation(); // Dosya seçmeyi engelle
    document.getElementById('thumbImg').src = '';
    document.getElementById('thumbPreview').classList.remove('has-thumb');
    document.getElementById('thumbUpload').value = '';
    showToast('Kapak resmi kaldırıldı', 'info');
  };

  // ---- Publish ----
  window.publishVideo = function() {
    const url = document.getElementById('videoUrl').value.trim();
    const title = document.getElementById('vidTitle').value.trim();

    if (!url || !title) { 
        showToast('Video linki ve başlığı zorunludur!', 'error'); 
        if(!title) document.getElementById('vidTitle').focus();
        else document.getElementById('videoUrl').focus();
        return; 
    }

    showToast(`"${title.substring(0,25)}..." yayına hazırlanıyor...`, 'info');
    setTimeout(() => {
        showToast('Video başarıyla yayınlandı! 🚀', 'success');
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

  console.log('%cVİDEO EKLE YÜKLENDİ', 'color:#f36c21;font-weight:800;');
});
