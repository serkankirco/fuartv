// ============================================
// FUAR TAKVİMİ - takvim.js
// ============================================
document.addEventListener('DOMContentLoaded', () => {

  // ---- COUNTER ANİMASYONU ----
  document.querySelectorAll('.ths-n[data-target]').forEach(el => {
    const target = parseInt(el.dataset.target);
    const duration = 2000;
    const step = target / (duration / 16);
    let current = 0;
    const timer = setInterval(() => {
      current += step;
      if (current >= target) { current = target; clearInterval(timer); }
      if (target >= 1000000) {
        el.textContent = (current / 1000000).toFixed(1) + 'M';
      } else if (target >= 1000) {
        el.textContent = Math.floor(current).toLocaleString('tr');
      } else {
        el.textContent = Math.floor(current);
      }
    }, 16);
  });

  // ---- CART ANİMASYONU ----
  const obs = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        e.target.style.animation = 'fadeInUp 0.4s ease forwards';
        obs.unobserve(e.target);
      }
    });
  }, { threshold: 0.06 });

  document.querySelectorAll('.tk-card').forEach(card => {
    card.style.opacity = '0';
    obs.observe(card);
  });

  // ---- FİLTRELEME ----
  window.filterFuarlar = function() {
    const query = (document.getElementById('fuarSearchInput')?.value || '').toLowerCase();
    const month = document.getElementById('monthFilter')?.value;
    const sector = document.getElementById('sectorFilter')?.value;
    const loc = document.getElementById('locationFilter')?.value;

    const cards = document.querySelectorAll('.tk-card');
    let visible = 0;

    cards.forEach(card => {
      const name = (card.dataset.name || '').toLowerCase();
      const cardMonth = card.dataset.month;
      const cardSector = card.dataset.sector;
      const cardLoc = card.dataset.loc;

      const qOk = !query || name.includes(query) || card.textContent.toLowerCase().includes(query);
      const mOk = month === 'all' || cardMonth === month;
      const sOk = sector === 'all' || cardSector === sector;
      const lOk = loc === 'all' || cardLoc === loc;

      if (qOk && mOk && sOk && lOk) {
        card.style.display = '';
        card.style.animation = 'fadeInUp 0.3s ease';
        visible++;
      } else {
        card.style.display = 'none';
      }
    });

    // Ay başlıklarını gizle boş ise
    document.querySelectorAll('.tk-month-section').forEach(sec => {
      const visibleCards = [...sec.querySelectorAll('.tk-card')].filter(c => c.style.display !== 'none');
      sec.style.display = visibleCards.length === 0 ? 'none' : '';
      const cnt = sec.querySelector('.tml-count');
      if (cnt) cnt.textContent = visibleCards.length + ' Fuar';
    });

    // Sonuç sayısı
    const countEl = document.getElementById('resultCount');
    if (countEl) countEl.textContent = visible;

    // No results
    const noR = document.getElementById('tkNoResults');
    if (noR) noR.style.display = visible === 0 ? 'flex' : 'none';
  };

  window.applyFilters = filterFuarlar;

  window.resetFilters = function() {
    document.getElementById('fuarSearchInput').value = '';
    document.getElementById('monthFilter').value = 'all';
    document.getElementById('sectorFilter').value = 'all';
    document.getElementById('locationFilter').value = 'all';
    filterFuarlar();
    showToast('Filtreler temizlendi', 'info');
  };

  window.filterBySector = function(sector) {
    document.getElementById('sectorFilter').value = sector;
    filterFuarlar();
  };

  // ---- GÖRÜNÜM DEĞİŞTİR ----
  window.setTkView = function(view) {
    const main = document.getElementById('tkMain');
    const btnList = document.getElementById('btnList');
    const btnGrid = document.getElementById('btnGrid');
    const btnCal = document.getElementById('btnCal');
    [btnList, btnGrid, btnCal].forEach(b => b?.classList.remove('active'));

    if (view === 'list') {
      btnList?.classList.add('active');
      main?.classList.remove('grid-view');
    } else if (view === 'grid') {
      btnGrid?.classList.add('active');
      main?.classList.add('grid-view');
    } else {
      btnCal?.classList.add('active');
      main?.classList.remove('grid-view');
      showToast('Takvim görünümü yakında gelecek!', 'info');
    }
  };

  // ---- SIRALAMAA ----
  window.sortFuarlar = function(val) {
    showToast(`Fuarlar "${val === 'date' ? 'Tarihe' : val === 'name' ? 'İsme' : 'Popülerliğe'} Göre" sıralandı`, 'info');
  };

  // ---- HATIRLATMA ----
  window.setReminder = function(btn, name) {
    btn.classList.toggle('reminded');
    if (btn.classList.contains('reminded')) {
      btn.innerHTML = '<i class="fas fa-bell-slash"></i> Kuruldu';
      showToast(`"${name}" için hatırlatma kuruldu!`, 'success');
    } else {
      btn.innerHTML = '<i class="fas fa-bell"></i> Hatırlat';
      showToast('Hatırlatma iptal edildi.', 'info');
    }
  };

  window.subscribeReminder = function() {
    const email = document.getElementById('remindEmail')?.value;
    if (!email || !email.includes('@')) {
      showToast('Lütfen geçerli bir e-posta giriniz.', 'error');
      return;
    }
    showToast(`${email} adresine bildirim kuruldu!`, 'success');
    document.getElementById('remindEmail').value = '';
  };

  // ---- KAYDET ----
  const savedFuarlar = [];
  window.saveFuar = function(btn) {
    btn.classList.toggle('saved');
    const card = btn.closest('.tk-card');
    const name = card?.querySelector('h3')?.textContent || 'Fuar';
    if (btn.classList.contains('saved')) {
      btn.innerHTML = '<i class="fas fa-bookmark"></i>';
      btn.title = 'Kaydedildi';
      savedFuarlar.push(name);
      showToast(`"${name.substring(0,30)}..." kaydedildi!`, 'success');
    } else {
      btn.innerHTML = '<i class="fas fa-bookmark"></i>';
      const idx = savedFuarlar.indexOf(name);
      if (idx > -1) savedFuarlar.splice(idx, 1);
    }
    updateSavedList();
  };

  function updateSavedList() {
    const list = document.getElementById('savedList');
    if (!list) return;
    if (savedFuarlar.length === 0) {
      list.innerHTML = `<p style="font-size:13px;color:var(--text-light);text-align:center;padding:12px 0;"><i class="fas fa-bookmark" style="font-size:24px;color:var(--border);display:block;margin-bottom:8px;"></i>Henüz fuar kaydetmediniz.</p>`;
      return;
    }
    list.innerHTML = savedFuarlar.map(n =>
      `<div style="display:flex;gap:8px;align-items:center;padding:8px 0;border-bottom:1px solid var(--border);font-size:12px;">
        <i class="fas fa-calendar" style="color:var(--accent);"></i>
        <span style="flex:1;font-weight:600;color:var(--text-dark);">${n.substring(0,36)}...</span>
       </div>`
    ).join('');
  }

  // ---- DAHA FAZLA YÜKLe ----
  window.loadMoreFuarlar = function() {
    const btn = document.getElementById('loadMoreBtn');
    if (!btn) return;
    const orig = btn.innerHTML;
    btn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Yükleniyor...';
    btn.disabled = true;
    setTimeout(() => {
      btn.innerHTML = '<i class="fas fa-check"></i> Tüm fuarlar yüklendi';
      btn.style.opacity = '0.6';
      showToast('Tüm 2025 fuarları yüklendi.', 'info');
    }, 1400);
  };

  // ---- MİNİ TAKVİM TOOLTIP ----
  document.querySelectorAll('.mcg-event[title]').forEach(day => {
    day.style.cursor = 'pointer';
    day.addEventListener('click', () => showToast(day.title, 'info'));
  });

  // ---- TOAST ----
  function showToast(msg, type = 'success') {
    document.querySelector('.tk-toast')?.remove();
    const colors = { success: '#27ae60', error: '#e63946', info: '#0a2463' };
    const icons = { success: 'fa-check-circle', error: 'fa-exclamation-circle', info: 'fa-info-circle' };
    const el = document.createElement('div');
    el.className = 'tk-toast';
    el.style.cssText = `position:fixed;bottom:28px;right:28px;background:${colors[type]};color:#fff;padding:12px 20px;border-radius:10px;font-size:14px;font-weight:600;z-index:9999;box-shadow:0 8px 24px rgba(0,0,0,0.2);display:flex;align-items:center;gap:10px;max-width:340px;animation:fadeInRight 0.35s ease;`;
    el.innerHTML = `<i class="fas ${icons[type]}" style="font-size:16px;"></i> ${msg}`;
    document.head.insertAdjacentHTML('beforeend', `<style>@keyframes fadeInRight{from{opacity:0;transform:translateX(30px)}to{opacity:1;transform:translateX(0)}}</style>`);
    document.body.appendChild(el);
    setTimeout(() => { el.style.transition = 'all .3s'; el.style.opacity = '0'; el.style.transform = 'translateX(30px)'; setTimeout(() => el.remove(), 300); }, 3200);
  }

  // ---- DİNAMİK FUARLARI GETİR (API) ----
  async function loadDynamicFairs() {
    const tkMain = document.getElementById('tkMain');
    if (!tkMain) return; // Sadece fuar takvimi sayfasında
    
    try {
        const res = await fetch('http://localhost:8090/api/fairs');
        const fairsList = await res.json();
        
        if (fairsList && fairsList.length > 0) {
            // Statik ay başlıklarını ve fuarları temizleyelim ancak load-more vs tutalım
            const oldSections = tkMain.querySelectorAll('.tk-month-section');
            oldSections.forEach(s => s.remove());
            
            // Aylara göre gruplandırma
            const groupedFairs = {};
            
            fairsList.forEach(fuar => {
                if(!fuar.start_date) return;
                const d = new Date(fuar.start_date);
                const month = d.getMonth() + 1; // 1-12
                if(!groupedFairs[month]) groupedFairs[month] = [];
                groupedFairs[month].push(fuar);
            });
            
            const monthNames = ["", "Ocak", "Şubat", "Mart", "Nisan", "Mayıs", "Haziran", "Temmuz", "Ağustos", "Eylül", "Ekim", "Kasım", "Aralık"];
            const monthColors = ["", "#1abc9c", "#3498db", "#9b59b6", "#e67e22", "#27ae60", "#f1c40f", "#e74c3c", "#34495e", "#16a085", "#8e44ad", "#d35400", "#c0392b"];
            const sectorIcons = {
                'sanayi': { icon: 'fa-industry', color: 'pi-blue' },
                'teknoloji': { icon: 'fa-laptop-code', color: 'pi-orange' },
                'tarim': { icon: 'fa-seedling', color: 'pi-green' },
                'insaat': { icon: 'fa-hard-hat', color: 'pi-red' },
                'mucevher': { icon: 'fa-gem', color: 'pi-gold' },
                'saglik': { icon: 'fa-heartbeat', color: 'pi-teal' },
                'otomotiv': { icon: 'fa-car', color: 'pi-dark' },
                'tekstil': { icon: 'fa-tshirt', color: 'pi-purple' }
            };
            
            // HTML oluşturma
            const loadMoreEl = document.querySelector('.load-more-wrap');
            
            Object.keys(groupedFairs).sort((a,b)=>a-b).forEach(monthNum => {
                const fairsInMonth = groupedFairs[monthNum];
                const section = document.createElement('div');
                section.className = 'tk-month-section';
                section.dataset.monthId = monthNum;
                
                section.innerHTML = `
                  <div class="tk-month-label">
                    <span class="tml-dot" style="background:${monthColors[monthNum]};"></span>
                    <h2>${monthNames[monthNum]} 2025</h2>
                    <span class="tml-count">${fairsInMonth.length} Fuar</span>
                  </div>
                `;
                
                fairsInMonth.forEach(fuar => {
                   const sd = new Date(fuar.start_date);
                   const ed = new Date(fuar.end_date);
                   const diffTime = Math.abs(ed - sd);
                   const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1;
                   
                   const sInfo = sectorIcons[fuar.sector] || {icon: 'fa-calendar', color: 'pi-blue'};
                   
                   const card = document.createElement('div');
                   card.className = 'tk-card';
                   if(fuar.is_featured) card.classList.add('tk-card-featured');
                   
                   card.dataset.month = monthNum;
                   card.dataset.sector = fuar.sector || 'genel';
                   card.dataset.loc = fuar.city_country ? fuar.city_country.toLowerCase() : 'dunya';
                   card.dataset.name = (fuar.name || '').toLowerCase();
                   
                   card.innerHTML = `
                     ${fuar.is_featured ? '<div class="tkc-featured-badge"><i class="fas fa-star"></i> ÖZEL KATILIM</div>' : ''}
                     <div class="tkc-date-strip tkc-strip-blue">
                       <span class="tkc-day">${sd.getDate()}</span>
                       <span class="tkc-sep">–</span>
                       <span class="tkc-day">${ed.getDate()}</span>
                       <span class="tkc-mon">${monthNames[monthNum].toUpperCase()}</span>
                       <span class="tkc-dur">${diffDays} Gün</span>
                     </div>
                     <div class="tkc-body">
                       <div class="tkc-top">
                         <div class="tkc-icon ${sInfo.color}"><i class="fas ${sInfo.icon}"></i></div>
                         <div class="tkc-head">
                           <div class="tkc-badges">
                             <span class="tkc-badge badge-sector">${fuar.sector || 'Genel'}</span>
                           </div>
                           <h3>${fuar.name}</h3>
                         </div>
                       </div>
                       <div class="tkc-details">
                         <span><i class="fas fa-map-marker-alt"></i> ${fuar.venue || ''}, ${fuar.city_country || ''}</span>
                         <span><i class="fas fa-users"></i> ${fuar.visitors_count || 0} Ziyaretçi</span>
                         <span><i class="fas fa-store"></i> ${fuar.exhibitors_count || 0} Katılımcı</span>
                       </div>
                       <p class="tkc-desc">${fuar.description ? fuar.description.replace(/<[^>]*>?/gm, '').substring(0, 150) + '...' : ''}</p>
                       <div class="tkc-footer">
                         <div class="tkc-org"><i class="fas fa-building"></i> Organize: ${fuar.organizer || 'Bilinmiyor'}</div>
                         <div class="tkc-actions">
                           <a href="haber-detay.html?slug=${fuar.slug}" class="tka-btn tka-detail">Detaylar <i class="fas fa-arrow-right"></i></a>
                           <button class="tka-btn tka-remind" onclick="setReminder(this,'${fuar.name.replace(/'/g, "\\'")}')"><i class="fas fa-bell"></i> Hatırlat</button>
                           <button class="tka-btn tka-save" onclick="saveFuar(this)"><i class="fas fa-bookmark"></i></button>
                         </div>
                       </div>
                     </div>
                   `;
                   section.appendChild(card);
                });
                
                if (loadMoreEl) tkMain.insertBefore(section, loadMoreEl);
                else tkMain.appendChild(section);
            });
            
            // Toplam sayıyı güncelle
            const countEl = document.getElementById('resultCount');
            if (countEl) countEl.textContent = fairsList.length;
            
            // Animasyon observerini yeni kartlara ekle
            document.querySelectorAll('.tk-card').forEach(card => {
                card.style.opacity = '0';
                obs.observe(card);
            });
        }
    } catch (e) {
        console.error('Fuarlar API den çekilemedi:', e);
    }
  }

  loadDynamicFairs();

  console.log('%cFUAR TAKVİMİ yüklendi', 'color:#f36c21;font-weight:800;');
});
