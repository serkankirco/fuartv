// ============================================
// FUAR TV ADMIN PANEL - admin.js
// ============================================

document.addEventListener('DOMContentLoaded', () => {

  // ---- SIDEBAR TOGGLE ----
  const sidebar = document.getElementById('sidebar');
  const adminMain = document.getElementById('adminMain');
  const sidebarToggle = document.getElementById('sidebarToggle');
  const menuBtn = document.getElementById('menuBtn');

  sidebarToggle?.addEventListener('click', () => {
    sidebar.classList.toggle('collapsed');
    adminMain.classList.toggle('expanded');
  });

  menuBtn?.addEventListener('click', () => {
    if (window.innerWidth <= 768) {
      sidebar.classList.toggle('mobile-open');
    } else {
      sidebar.classList.toggle('collapsed');
      adminMain.classList.toggle('expanded');
    }
  });

  // ---- NAV LINKS / PAGE SWITCH ----
  document.querySelectorAll('.sb-link[data-page]').forEach(link => {
    link.addEventListener('click', (e) => {
      e.preventDefault();
      switchPage(link.dataset.page);
    });
  });

  window.switchPage = function(pageId) {
    document.querySelectorAll('.sb-link').forEach(l => l.classList.remove('active'));
    const activeLink = document.querySelector(`.sb-link[data-page="${pageId}"]`);
    if (activeLink) activeLink.classList.add('active');

    document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
    const page = document.getElementById(`page-${pageId}`);
    if (page) page.classList.add('active');

    const titles = { dashboard:'Dashboard', haberler:'Haberler', videolar:'Videolar', fuarlar:'Fuar Takvimi', firmalar:'Firmalar', kullanicilar:'Kullanıcılar', yorumlar:'Yorum Yönetimi', medya:'Medya Kütüphanesi', reklamlar:'Reklam Yönetimi', ayarlar:'Ayarlar', analitik:'Analitik' };
    const titleEl = document.getElementById('pageTitle');
    if (titleEl) titleEl.textContent = titles[pageId] || pageId;
  };

  // ---- COUNTER ANIMATION ----
  const counters = document.querySelectorAll('.stc-num[data-target]');
  const countObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        animateCounter(entry.target);
        countObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.3 });

  counters.forEach(c => countObserver.observe(c));

  function animateCounter(el) {
    const target = parseInt(el.dataset.target);
    const dur = 1500;
    const step = target / (dur / 16);
    let cur = 0;
    const timer = setInterval(() => {
      cur += step;
      if (cur >= target) { cur = target; clearInterval(timer); }
      el.textContent = Math.floor(cur).toLocaleString('tr');
    }, 16);
  }

  // ---- SPARKLINE CHARTS ----
  document.querySelectorAll('.stc-sparkline[data-vals]').forEach(container => {
    const vals = container.dataset.vals.split(',').map(Number);
    const max = Math.max(...vals);
    const min = Math.min(...vals);
    const range = max - min || 1;
    const w = 80, h = 28;

    const points = vals.map((v, i) => {
      const x = (i / (vals.length - 1)) * w;
      const y = h - ((v - min) / range) * (h - 4) - 2;
      return `${x},${y}`;
    }).join(' ');

    const color = container.closest('.stat-card')?.style.cssText?.includes('blue') ? '#0a2463' : 'currentColor';
    const fillPoints = `0,${h} ${points} ${w},${h}`;

    container.innerHTML = `<svg width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">
      <defs><linearGradient id="sg${Math.random().toString(36).slice(2)}" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="currentColor" stop-opacity="0.2"/>
        <stop offset="100%" stop-color="currentColor" stop-opacity="0"/>
      </linearGradient></defs>
      <polyline points="${points}" fill="none" stroke="currentColor" stroke-width="1.5" opacity="0.7"/>
    </svg>`;
  });

  // ---- TRAFFIC CHART ----
  drawTrafficChart('7');

  window.setChartPeriod = function(btn, period) {
    document.querySelectorAll('.dct').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    drawTrafficChart(period);
  };

  function drawTrafficChart(period) {
    const canvas = document.getElementById('trafficChart');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const W = canvas.parentElement.offsetWidth || 600;
    const H = 220;
    canvas.width = W; canvas.height = H;

    const isDark = document.body.classList.contains('dark-mode');
    const textCol = isDark ? 'rgba(255,255,255,0.5)' : '#94a3b8';
    const gridCol = isDark ? 'rgba(255,255,255,0.06)' : '#f1f5f9';

    let labels, visitors, views;
    if (period === '7') {
      labels = ['Pzt','Sal','Çar','Per','Cum','Cmt','Paz'];
      visitors = [3200, 4100, 3800, 4900, 5200, 6800, 4200];
      views = [8500, 10200, 9100, 12400, 13800, 17200, 10800];
    } else if (period === '30') {
      labels = ['1.Hf','2.Hf','3.Hf','4.Hf'];
      visitors = [18000, 22000, 28000, 31000];
      views = [52000, 68000, 80000, 95000];
    } else {
      labels = ['Oca','Şub','Mar'];
      visitors = [75000, 88000, 128000];
      views = [210000, 265000, 384000];
    }

    const maxVal = Math.max(...views);
    const pad = { top: 20, right: 20, bottom: 40, left: 60 };
    const chartW = W - pad.left - pad.right;
    const chartH = H - pad.top - pad.bottom;

    ctx.clearRect(0, 0, W, H);

    // Grid lines
    ctx.strokeStyle = gridCol; ctx.lineWidth = 1;
    for (let i = 0; i <= 4; i++) {
      const y = pad.top + (chartH / 4) * i;
      ctx.beginPath(); ctx.moveTo(pad.left, y); ctx.lineTo(W - pad.right, y); ctx.stroke();
      ctx.fillStyle = textCol; ctx.font = '11px Inter'; ctx.textAlign = 'right';
      ctx.fillText(Math.round(maxVal - (maxVal / 4) * i).toLocaleString('tr'), pad.left - 8, y + 4);
    }

    function drawLine(data, color, fill) {
      const pts = data.map((v, i) => ({
        x: pad.left + (i / (data.length - 1)) * chartW,
        y: pad.top + (1 - v / maxVal) * chartH
      }));

      if (fill) {
        const grad = ctx.createLinearGradient(0, pad.top, 0, pad.top + chartH);
        grad.addColorStop(0, color + '30');
        grad.addColorStop(1, color + '00');
        ctx.beginPath();
        ctx.moveTo(pts[0].x, pad.top + chartH);
        pts.forEach(p => ctx.lineTo(p.x, p.y));
        ctx.lineTo(pts[pts.length-1].x, pad.top + chartH);
        ctx.fillStyle = grad; ctx.fill();
      }

      ctx.beginPath();
      pts.forEach((p, i) => i === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y));
      ctx.strokeStyle = color; ctx.lineWidth = 2.5;
      ctx.lineJoin = 'round'; ctx.stroke();

      pts.forEach(p => {
        ctx.beginPath(); ctx.arc(p.x, p.y, 4, 0, Math.PI * 2);
        ctx.fillStyle = color; ctx.fill();
        ctx.beginPath(); ctx.arc(p.x, p.y, 2.5, 0, Math.PI * 2);
        ctx.fillStyle = '#fff'; ctx.fill();
      });
    }

    drawLine(views, '#0a2463', true);
    drawLine(visitors, '#f36c21', true);

    // X labels
    ctx.textAlign = 'center'; ctx.fillStyle = textCol; ctx.font = '11px Inter';
    labels.forEach((l, i) => {
      const x = pad.left + (i / (labels.length - 1)) * chartW;
      ctx.fillText(l, x, H - 8);
    });

    // Legend
    const leg = document.getElementById('sourceLegend');
    if (leg) {
      leg.innerHTML = `
        <div style="display:flex;gap:20px;flex-wrap:wrap;padding:0 20px 14px;font-size:12px;color:var(--text-medium)">
          <span style="display:flex;align-items:center;gap:6px;"><span style="width:14px;height:3px;background:#0a2463;border-radius:2px;display:inline-block;"></span>Görüntülenme</span>
          <span style="display:flex;align-items:center;gap:6px;"><span style="width:14px;height:3px;background:#f36c21;border-radius:2px;display:inline-block;"></span>Ziyaretçi</span>
        </div>`;
    }
  }

  // ---- SOURCE CHART (Donut) ----
  drawSourceChart();

  function drawSourceChart() {
    const canvas = document.getElementById('sourceChart');
    if (!canvas) return;
    const ctx2 = canvas.getContext('2d');
    const size = Math.min(canvas.parentElement.offsetWidth || 280, 240);
    canvas.width = size; canvas.height = size;

    const cx = size / 2, cy = size / 2, r = size * 0.35, ri = r * 0.55;
    const data = [
      { label: 'Organik', pct: 45, color: '#0a2463' },
      { label: 'Sosyal Medya', pct: 28, color: '#f36c21' },
      { label: 'Direkt', pct: 15, color: '#27ae60' },
      { label: 'Referans', pct: 12, color: '#6c3483' },
    ];

    let startAngle = -Math.PI / 2;
    data.forEach(d => {
      const angle = (d.pct / 100) * Math.PI * 2;
      ctx2.beginPath();
      ctx2.moveTo(cx, cy);
      ctx2.arc(cx, cy, r, startAngle, startAngle + angle);
      ctx2.closePath();
      ctx2.fillStyle = d.color; ctx2.fill();
      startAngle += angle;
    });

    // Center hole
    ctx2.beginPath();
    ctx2.arc(cx, cy, ri, 0, Math.PI * 2);
    ctx2.fillStyle = document.body.classList.contains('dark-mode') ? '#1e293b' : '#fff';
    ctx2.fill();

    // Center text
    ctx2.fillStyle = '#0a2463'; ctx2.font = 'bold 18px Inter'; ctx2.textAlign = 'center';
    ctx2.fillText('128K', cx, cy - 4);
    ctx2.fillStyle = '#94a3b8'; ctx2.font = '10px Inter';
    ctx2.fillText('Ziyaretçi', cx, cy + 14);

    // Legend
    const legendEl = document.getElementById('sourceLegend');
    if (!legendEl) return;
    legendEl.innerHTML = data.map(d =>
      `<div style="display:flex;align-items:center;gap:6px;"><span style="width:10px;height:10px;border-radius:2px;background:${d.color};display:inline-block;flex-shrink:0;"></span><span style="font-size:11px;color:var(--text-medium);">${d.label} <strong style="color:var(--text-dark)">${d.pct}%</strong></span></div>`
    ).join('');
  }

  // ---- THEME TOGGLE ----
  window.toggleTheme = function() {
    document.body.classList.toggle('dark-mode');
    const btn = document.getElementById('themeToggle');
    if (!btn) return;
    const isDark = document.body.classList.contains('dark-mode');
    btn.innerHTML = `<i class="fas fa-${isDark ? 'sun' : 'moon'}"></i>`;
    showToast(isDark ? '🌙 Karanlık mod aktif' : '☀️ Açık mod aktif', 'info');
    // Redraw charts
    setTimeout(() => { drawTrafficChart('7'); drawSourceChart(); }, 100);
  };

  // ---- DROPDOWN TOGGLES ----
  window.toggleNotif = function() {
    document.getElementById('notifDropdown')?.classList.toggle('open');
    document.getElementById('userMenu')?.classList.remove('open');
  };
  window.toggleUserMenu = function() {
    document.getElementById('userMenu')?.classList.toggle('open');
    document.getElementById('notifDropdown')?.classList.remove('open');
  };
  window.clearNotif = function() {
    document.getElementById('notifDropdown').innerHTML = '<div class="nd-header"><strong>Bildirimler</strong></div><div style="padding:20px;text-align:center;color:var(--text-light);font-size:13px;"><i class="fas fa-bell-slash" style="font-size:24px;display:block;margin-bottom:8px;opacity:0.3;"></i>Bildirim yok</div>';
    document.querySelector('.notif-dot')?.remove();
  };

  document.addEventListener('click', e => {
    if (!e.target.closest('.notif-btn') && !e.target.closest('.notif-dropdown')) {
      document.getElementById('notifDropdown')?.classList.remove('open');
    }
    if (!e.target.closest('.atb-avatar') && !e.target.closest('.user-menu')) {
      document.getElementById('userMenu')?.classList.remove('open');
    }
  });

  // ---- MODALS ----
  window.openModal = function(id) {
    document.getElementById(id)?.classList.add('open');
  };
  window.closeModal = function(id) {
    document.getElementById(id)?.classList.remove('open');
  };
  document.querySelectorAll('.modal-overlay').forEach(m => {
    m.addEventListener('click', e => { if (e.target === m) m.classList.remove('open'); });
  });

  // ---- TABLE ACTIONS ----
  window.filterTable = function(tableId, inputId) {
    const val = document.getElementById(inputId)?.value.toLowerCase() || '';
    document.querySelectorAll(`#${tableId} tbody tr`).forEach(row => {
      row.style.display = row.textContent.toLowerCase().includes(val) ? '' : 'none';
    });
  };
  window.filterTableByCol = function(tableId, col, val) {
    document.querySelectorAll(`#${tableId} tbody tr`).forEach(row => {
      const cell = row.cells[col]?.textContent || '';
      row.style.display = !val || cell.includes(val) ? '' : 'none';
    });
  };
  window.sortTable = function(tableId, col) {
    const tbody = document.querySelector(`#${tableId} tbody`);
    if (!tbody) return;
    const rows = [...tbody.querySelectorAll('tr')];
    const sorted = rows.sort((a, b) => (a.cells[col]?.textContent || '').localeCompare(b.cells[col]?.textContent || '', 'tr'));
    sorted.forEach(r => tbody.appendChild(r));
  };
  window.selectAll = function(checkbox, tableId) {
    document.querySelectorAll(`#${tableId} tbody input[type="checkbox"]`).forEach(c => c.checked = checkbox.checked);
  };
  window.deleteRow = function(btn) {
    if (confirm('Bu kaydı silmek istediğinizden emin misiniz?')) {
      const row = btn.closest('tr');
      row.style.animation = 'none';
      row.style.transition = 'all 0.3s';
      row.style.opacity = '0';
      row.style.transform = 'translateX(20px)';
      setTimeout(() => { row.remove(); showToast('Kayıt silindi.', 'error'); }, 300);
    }
  };
  window.editItem = function(btn) { showToast('Düzenleme modu açıldı.', 'info'); };
  window.viewItem = function() { window.open('haber-detay.html', '_blank'); };

  // ---- COMMENT ACTIONS ----
  window.approveComment = function(btn) {
    const item = btn.closest('.cml-item');
    item.style.transition = 'all 0.3s'; item.style.opacity = '0';
    setTimeout(() => { item.remove(); showToast('Yorum onaylandı ✓', 'success'); }, 300);
  };
  window.rejectComment = function(btn) {
    const item = btn.closest('.cml-item');
    item.style.transition = 'all 0.3s'; item.style.opacity = '0';
    setTimeout(() => { item.remove(); showToast('Yorum reddedildi.', 'error'); }, 300);
  };

  // ---- SAVE ACTIONS ----
  window.saveItem = function(modalId, type) {
    closeModal(modalId);
    showToast(`${type} başarıyla kaydedildi!`, 'success');
  };
  window.publishItem = function(modalId) {
    closeModal(modalId);
    showToast('Haber yayınlandı! 🚀', 'success');
  };
  window.saveSettings = function() { showToast('Ayarlar kaydedildi ✓', 'success'); };

  // ---- TOAST ----
  window.showToast = function(msg, type = 'success') {
    const container = document.getElementById('adminToast');
    const el = document.createElement('div');
    const icons = { success: 'fa-check-circle', error: 'fa-exclamation-circle', info: 'fa-info-circle' };
    el.className = `toast-item toast-${type}`;
    el.innerHTML = `<i class="fas ${icons[type]}"></i> ${msg}`;
    container.appendChild(el);
    setTimeout(() => {
      el.style.transition = 'all 0.3s';
      el.style.opacity = '0';
      el.style.transform = 'translateX(30px)';
      setTimeout(() => el.remove(), 300);
    }, 3000);
  };

  // ---- KEYBOARD SHORTCUTS ----
  document.addEventListener('keydown', e => {
    if (e.altKey && e.key === 'd') switchPage('dashboard');
    if (e.altKey && e.key === 'h') switchPage('haberler');
    if (e.altKey && e.key === 'n') openModal('haberModal');
    if (e.key === 'Escape') document.querySelectorAll('.modal-overlay.open').forEach(m => m.classList.remove('open'));
  });

  // ---- DASHBOARD STATS (API) ----
  async function loadDashboardStats() {
    try {
        const [news, videos, companies, fairs] = await Promise.all([
            fetch('http://localhost:8090/api/news').then(r => r.json()),
            fetch('http://localhost:8090/api/videos').then(r => r.json()),
            fetch('http://localhost:8090/api/companies').then(r => r.json()),
            fetch('http://localhost:8090/api/fairs').then(r => r.json())
        ]);

        const newsCounter = document.querySelector('.stat-blue .stc-num');
        const videoCounter = document.querySelector('.stat-orange .stc-num');
        const companyCounter = document.querySelector('.stat-purple .stc-num');
        const fairBadge = document.querySelector('.sb-badge'); // Sidebar badge for news

        if(newsCounter) { newsCounter.dataset.target = news.length; animateCounter(newsCounter); }
        if(videoCounter) { videoCounter.dataset.target = videos.length; animateCounter(videoCounter); }
        if(companyCounter) { companyCounter.dataset.target = companies.length; animateCounter(companyCounter); }
        
        // Update sidebar badges
        const newsLink = document.querySelector('.sb-link[data-page="haberler"] .sb-badge');
        if(newsLink) newsLink.textContent = news.length;

    } catch(e) {
        console.error('Dashboard istatistikleri çekilemedi:', e);
    }
  }

  loadDashboardStats();

  console.log('%cFUAR TV ADMIN PANELİ', 'background:#0a2463;color:#f36c21;font-size:16px;font-weight:900;padding:8px 16px;border-radius:6px;');
  console.log('%cKısayollar: Alt+D=Dashboard, Alt+H=Haberler, Alt+N=Yeni Haber', 'color:#94a3b8;font-size:12px;');
});

window.addEventListener('resize', () => {
  const canvas = document.getElementById('trafficChart');
  if (canvas) {
    const W = canvas.parentElement.offsetWidth || 600;
    canvas.width = W;
  }
});
