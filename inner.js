// ============================================
// FUAR TV - İç Sayfa JavaScript (inner.js)
// ============================================

document.addEventListener('DOMContentLoaded', () => {

  // ---- SHARE FUNCTIONS ----
  window.shareArticle = function(platform) {
    const url = encodeURIComponent(window.location.href);
    const title = encodeURIComponent(document.title);
    const urls = {
      facebook: `https://www.facebook.com/sharer/sharer.php?u=${url}`,
      twitter: `https://twitter.com/intent/tweet?text=${title}&url=${url}`,
      whatsapp: `https://wa.me/?text=${title}%20${url}`,
      linkedin: `https://www.linkedin.com/shareArticle?mini=true&url=${url}&title=${title}`
    };
    if (urls[platform]) {
      window.open(urls[platform], '_blank', 'width=600,height=400');
    }
  };

  window.copyLink = function() {
    navigator.clipboard.writeText(window.location.href).then(() => {
      showInnerToast('Link kopyalandı!', 'success');
    });
  };

  // ---- COMMENT SUBMIT ----
  window.submitComment = function() {
    const ta = document.querySelector('.comment-form textarea');
    if (!ta || !ta.value.trim()) {
      showInnerToast('Lütfen bir yorum yazın.', 'error');
      return;
    }
    const val = ta.value.trim();
    // Add comment to list
    const list = document.querySelector('.comments-list');
    if (list) {
      const colors = ['pi-blue', 'pi-green', 'pi-orange', 'pi-purple'];
      const color = colors[Math.floor(Math.random() * colors.length)];
      const div = document.createElement('div');
      div.className = 'comment-item';
      div.style.animation = 'fadeInUp 0.4s ease';
      div.innerHTML = `
        <div class="comment-avatar ${color}"><i class="fas fa-user"></i></div>
        <div class="comment-body">
          <div class="comment-header"><strong>Misafir Kullanıcı</strong><span>Şimdi</span></div>
          <p>${val}</p>
          <button class="comment-like"><i class="fas fa-thumbs-up"></i> 0</button>
        </div>
      `;
      list.insertBefore(div, list.firstChild);
      ta.value = '';
      // Update comment count
      const title = document.querySelector('.comments-title span');
      if (title) {
        const cur = parseInt(title.textContent.replace(/\D/g, '')) || 0;
        title.textContent = `(${cur + 1})`;
      }
      showInnerToast('Yorumunuz eklendi!', 'success');
    }
  };

  // Comment like buttons
  document.addEventListener('click', (e) => {
    if (e.target.closest('.comment-like')) {
      const btn = e.target.closest('.comment-like');
      if (btn.dataset.liked) return;
      btn.dataset.liked = true;
      const num = parseInt(btn.textContent.replace(/\D/g, '')) + 1;
      btn.innerHTML = `<i class="fas fa-thumbs-up"></i> ${num}`;
      btn.style.color = 'var(--accent)';
    }
  });

  // ---- VIDEO PAGE ----
  // Filter tabs
  const filterTabs = document.querySelectorAll('.filter-tab');
  filterTabs.forEach(tab => {
    tab.addEventListener('click', function () {
      filterTabs.forEach(t => t.classList.remove('active'));
      this.classList.add('active');
      const filter = this.dataset.filter;
      const cards = document.querySelectorAll('.vpg-card');
      cards.forEach(card => {
        if (filter === 'all' || card.dataset.type === filter) {
          card.style.display = '';
          card.style.animation = 'fadeInUp 0.4s ease';
        } else {
          card.style.display = 'none';
        }
      });
    });
  });

  // Play video modal
  const videoModal = document.getElementById('videoModal');
  window.playVideo = function(el) {
    if (!videoModal) return;
    videoModal.classList.add('open');
    document.body.style.overflow = 'hidden';
    // Get title from nearby element
    const card = el.closest('.vpg-card, .featured-video-block, .video-card');
    const titleEl = card ? card.querySelector('h2, h3, h4') : null;
    const modalTitle = document.getElementById('modalTitle');
    if (modalTitle && titleEl) {
      modalTitle.textContent = titleEl.textContent;
    }
  };

  window.closeModal = function(e) {
    if (e.target === videoModal) closeVideoModal();
  };

  window.closeVideoModal = function() {
    videoModal?.classList.remove('open');
    document.body.style.overflow = '';
  };

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeVideoModal?.();
  });

  // Sort videos
  window.sortVideos = function(val) {
    showInnerToast(`Videolar "${val === 'new' ? 'En Yeni' : val === 'popular' ? 'En Popüler' : 'En Uzun'}" sırasına göre listelendi.`, 'info');
  };

  // ---- FUAR TAKVİMİ ----
  window.filterFuarlar = function() {
    const month = document.getElementById('monthFilter')?.value;
    const sector = document.getElementById('sectorFilter')?.value;
    const location = document.getElementById('locationFilter')?.value;
    const items = document.querySelectorAll('.fuar-schedule-item');
    let count = 0;
    items.forEach(item => {
      const mOk = month === 'all' || item.dataset.month === month;
      const sOk = sector === 'all' || item.dataset.sector === sector;
      const lOk = location === 'all' || item.dataset.loc === location;
      if (mOk && sOk && lOk) {
        item.style.display = '';
        item.style.animation = 'fadeInUp 0.3s ease';
        count++;
      } else {
        item.style.display = 'none';
      }
    });
    const totalEl = document.getElementById('totalFairs');
    if (totalEl) totalEl.textContent = count;
    showInnerToast(`${count} fuar bulundu.`, 'info');
  };

  window.subscribeAlert = function() {
    showInnerToast('Hatırlatma kuruldu! Fuar başlamadan önce bildirim alacaksınız.', 'success');
  };

  // ---- FİRMALAR PAGE ----
  // Search firms
  window.searchFirms = function() {
    const query = document.getElementById('firmaSearchInput')?.value?.toLowerCase().trim();
    const cards = document.querySelectorAll('.firm-full-card');
    let found = 0;
    cards.forEach(card => {
      const name = card.dataset.name || '';
      const sector = card.dataset.sector || '';
      const text = card.textContent.toLowerCase();
      if (!query || text.includes(query) || name.includes(query) || sector.includes(query)) {
        card.style.display = '';
        found++;
      } else {
        card.style.display = 'none';
      }
    });
    const noR = document.getElementById('noResults');
    if (noR) noR.style.display = found === 0 ? 'block' : 'none';
  };

  window.filterFirms = function(sector) {
    document.querySelectorAll('.sf-btn').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.sector === sector);
    });
    const cards = document.querySelectorAll('.firm-full-card');
    let found = 0;
    cards.forEach(card => {
      if (sector === 'all' || card.dataset.sector === sector) {
        card.style.display = '';
        card.style.animation = 'fadeInUp 0.3s ease';
        found++;
      } else {
        card.style.display = 'none';
      }
    });
    const noR = document.getElementById('noResults');
    if (noR) noR.style.display = found === 0 ? 'block' : 'none';
  };

  window.resetFirms = function() {
    filterFirms('all');
    const input = document.getElementById('firmaSearchInput');
    if (input) input.value = '';
    document.getElementById('noResults').style.display = 'none';
  };

  // ---- DİNAMİK FİRMALARI GETİR (API) ----
  async function loadDynamicCompanies() {
    const container = document.getElementById('firmsContainer');
    if (!container) return; // Sadece firmalar sayfasında
    
    try {
        const res = await fetch('http://localhost:8090/api/companies');
        const companies = await res.json();
        
        if (companies && companies.length > 0) {
            container.innerHTML = ''; // Statik verileri temizle
            
            companies.forEach(company => {
                const sectorInfo = {
                    'sanayi': { icon: 'fa-industry', color: 'pi-blue' },
                    'teknoloji': { icon: 'fa-laptop-code', color: 'pi-orange' },
                    'tarim': { icon: 'fa-seedling', color: 'pi-green' },
                    'insaat': { icon: 'fa-hard-hat', color: 'pi-red' },
                    'gida': { icon: 'fa-utensils', color: 'pi-teal' },
                    'mucevher': { icon: 'fa-gem', color: 'pi-gold' },
                    'otomotiv': { icon: 'fa-car', color: 'pi-dark' }
                };
                
                const sInfo = sectorInfo[company.sector] || { icon: 'fa-building', color: 'pi-blue' };
                const badgeClass = company.employee_count > 500 ? 'ffc-platin' : company.employee_count > 200 ? 'ffc-altin' : 'ffc-gumus';
                const badgeText = company.employee_count > 500 ? 'PLATİN' : company.employee_count > 200 ? 'ALTIN' : 'GÜMÜŞ';

                const cardHtml = `
                <div class="firm-full-card" data-sector="${company.sector || 'genel'}" data-name="${(company.name || '').toLowerCase()}" style="animation: fadeInUp 0.5s ease forwards;">
                  <div class="ffc-header ${sInfo.color}">
                    <div class="ffc-logo"><i class="fas ${sInfo.icon}"></i></div>
                    <span class="ffc-badge ${badgeClass}">${badgeText}</span>
                  </div>
                  <div class="ffc-body">
                    <h3>${company.name}</h3>
                    <p class="ffc-sector"><i class="fas ${sInfo.icon}"></i> ${company.sector || 'Genel'}</p>
                    <p class="ffc-desc">${company.description || ''}</p>
                    <div class="ffc-stats">
                      <span><i class="fas fa-calendar"></i> Kuruluş: ${company.founded_year || '-'}</span>
                      <span><i class="fas fa-users"></i> ${company.employee_count || 0}+ Çalışan</span>
                    </div>
                    <div class="ffc-footer">
                      <a href="firma-detay.html?slug=${company.slug}" class="ffc-btn"><i class="fas fa-user"></i> Profil</a>
                      <a href="#" class="ffc-btn ffc-btn-outline"><i class="fas fa-phone"></i> İletişim</a>
                    </div>
                  </div>
                </div>`;
                
                container.insertAdjacentHTML('beforeend', cardHtml);
            });
        }
    } catch (e) {
        console.error('Firmalar API den çekilemedi:', e);
    }
  }

  // Sayfa yüklendiğinde firmaları çek
  loadDynamicCompanies();

  // View toggle (grid/list)
  window.setView = function(mode) {
    const btn = document.getElementById(mode === 'grid' ? 'gridViewBtn' : 'listViewBtn');
    const other = document.getElementById(mode === 'grid' ? 'listViewBtn' : 'gridViewBtn');
    btn?.classList.add('active');
    other?.classList.remove('active');
    const container = document.getElementById('firmsContainer');
    if (!container) return;
    if (mode === 'list') {
      container.style.gridTemplateColumns = '1fr';
      container.querySelectorAll('.firm-full-card').forEach(card => {
        card.style.display = 'flex';
        card.style.flexDirection = 'row';
      });
    } else {
      container.style.gridTemplateColumns = '';
      container.querySelectorAll('.firm-full-card').forEach(card => {
        card.style.display = '';
        card.style.flexDirection = '';
      });
    }
  };

  window.setNewsView = function(mode) {
    const grid = document.querySelector('.news-grid');
    if (!grid) return;
    if (mode === 'list') {
      grid.style.gridTemplateColumns = '1fr';
    } else {
      grid.style.gridTemplateColumns = 'repeat(3, 1fr)';
    }
  };

  // ---- SORT ----
  window.sortNews = function(val) {
    showInnerToast(`Haberler "${val}" sırasına göre listelendi.`, 'info');
  };

  // ---- LOAD MORE ----
  window.loadMore = function() {
    const btn = event?.target?.closest('.btn-load-more');
    if (btn) {
      const originalText = btn.innerHTML;
      btn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Yükleniyor...';
      btn.disabled = true;
      setTimeout(() => {
        btn.innerHTML = '<i class="fas fa-check"></i> Tüm içerikler yüklendi';
        btn.style.opacity = '0.6';
        showInnerToast('Tüm içerikler yüklendi.', 'info');
      }, 1500);
    }
  };

  // ---- NEWSLETTER (shared) ----
  window.handleNewsletter = function(e) {
    e.preventDefault();
    const btn = e.target.querySelector('button');
    const originalHTML = btn.innerHTML;
    btn.innerHTML = '<i class="fas fa-check"></i> Abone Oldunuz!';
    btn.style.background = '#27ae60';
    btn.disabled = true;
    showInnerToast('Bülten aboneliğiniz başarıyla tamamlandı!', 'success');
    setTimeout(() => {
      btn.innerHTML = originalHTML;
      btn.style.background = '';
      btn.disabled = false;
      e.target.reset();
    }, 3000);
  };

  // ---- DİNAMİK VİDEOLARI GETİR (API) ----
  async function loadDynamicVideos() {
    const grid = document.getElementById('videoGrid');
    if (!grid) return; // Sadece video sayfasında
    
    try {
        const res = await fetch('http://localhost:8090/api/videos');
        const videos = await res.json();
        
        if (videos && videos.length > 0) {
            grid.innerHTML = ''; // Statik videoları temizle
            
            videos.forEach(video => {
                const colors = ['pi-blue', 'pi-orange', 'pi-green', 'pi-purple', 'pi-red', 'pi-teal'];
                const randomColor = colors[Math.floor(Math.random() * colors.length)];
                
                const cardHtml = `
                <div class="vpg-card" data-type="${(video.category || 'genel').toLowerCase()}" style="animation: fadeInUp 0.5s ease forwards;">
                  <div class="vpg-thumb ${randomColor}" onclick="playVideo(this)">
                    <div class="vpg-play"><i class="fas fa-play"></i></div>
                    <span class="vpg-dur">00:00</span>
                    <span class="vpg-type">${(video.category || 'VİDEO').toUpperCase()}</span>
                  </div>
                  <div class="vpg-info">
                    <h3><a href="video-detay.html?slug=${video.slug}">${video.title}</a></h3>
                    <div class="vpg-meta">
                      <span><i class="fas fa-eye"></i> ${Math.floor(Math.random() * 1000)}</span>
                      <span><i class="fas fa-calendar"></i> Yeni</span>
                    </div>
                  </div>
                </div>`;
                
                grid.insertAdjacentHTML('beforeend', cardHtml);
            });
        }
    } catch (e) {
        console.error('Videolar API den çekilemedi:', e);
    }
  }

  // Sayfa yüklendiğinde videoları çek
  loadDynamicVideos();

  // ---- HABER DETAYI GETİR ----
  async function loadNewsDetail() {
    const article = document.querySelector('.article-main');
    if (!article || !window.location.href.includes('haber-detay.html')) return;
    
    const params = new URLSearchParams(window.location.search);
    const slug = params.get('slug');
    if (!slug) return;
    
    try {
        const res = await fetch(`http://localhost:8090/api/news`);
        const newsList = await res.json();
        const news = newsList.find(n => n.slug === slug);
        
        if (news) {
            // Başlık ve Meta
            document.title = `${news.title} - Fuar TV`;
            const h1 = article.querySelector('.article-title');
            if(h1) h1.textContent = news.title;
            
            const excerpt = article.querySelector('.article-excerpt');
            if(excerpt) excerpt.textContent = news.meta_desc || '';
            
            const catBadge = article.querySelector('.article-cat-badge');
            if(catBadge) {
                catBadge.textContent = (news.category || 'Genel').toUpperCase();
            }
            
            const dateSpan = article.querySelector('.article-meta-info span:first-child');
            if(dateSpan) {
                const d = new Date(news.created_at);
                dateSpan.innerHTML = `<i class="fas fa-calendar"></i> ${d.toLocaleDateString('tr-TR')} ${d.toLocaleTimeString('tr-TR', {hour:'2-digit', minute:'2-digit'})}`;
            }
            
            // İçerik
            const body = article.querySelector('.article-body');
            if(body) {
                body.innerHTML = news.content;
            }
            
            // Görsel
            const heroImg = article.querySelector('.article-hero-img');
            if(heroImg && news.featured_image) {
                heroImg.style.background = `url(${news.featured_image}) center/cover no-repeat`;
                heroImg.innerHTML = ''; // İçindeki placeholder ikonunu temizle
            }
            // SEO ve Meta Güncellemeleri
            const metaDesc = document.querySelector('meta[name="description"]');
            if(metaDesc) metaDesc.content = news.meta_desc || news.title;
            
            const ogTitle = document.querySelector('meta[property="og:title"]');
            if(ogTitle) ogTitle.content = news.title;
            
            const ogDesc = document.querySelector('meta[property="og:description"]');
            if(ogDesc) ogDesc.content = news.meta_desc || news.title;

            // Yapısal Veri (JSON-LD) Güncelleme
            const schemaEl = document.getElementById('articleSchema');
            if(schemaEl) {
                const schema = JSON.parse(schemaEl.text);
                schema.headline = news.title;
                schema.image = [news.featured_image || ""];
                schema.datePublished = news.created_at;
                schemaEl.text = JSON.stringify(schema);
            }
        }
    } catch (e) {
        console.error('Haber detayı çekilemedi:', e);
    }
  }
  
  loadNewsDetail();

  // ---- PAGINATION ----
  document.querySelectorAll('.pg-btn:not(.pg-prev):not(.pg-next)').forEach(btn => {
    btn.addEventListener('click', function() {
      document.querySelectorAll('.pg-btn').forEach(b => b.classList.remove('active'));
      this.classList.add('active');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  });

  // ---- TOAST NOTIFICATIONS ----
  function showInnerToast(message, type = 'success') {
    const existing = document.querySelector('.inner-toast');
    existing?.remove();
    const colors = {
      success: '#27ae60',
      error: '#e63946',
      info: '#0a2463'
    };
    const icons = {
      success: 'fa-check-circle',
      error: 'fa-exclamation-circle',
      info: 'fa-info-circle'
    };
    const toast = document.createElement('div');
    toast.className = 'inner-toast';
    toast.style.cssText = `
      position: fixed; bottom: 28px; right: 28px;
      background: ${colors[type] || colors.info};
      color: #fff; padding: 13px 20px;
      border-radius: 10px; font-size: 14px; font-weight: 600;
      z-index: 9999; box-shadow: 0 8px 24px rgba(0,0,0,0.2);
      display: flex; align-items: center; gap: 10px;
      max-width: 340px; animation: toastSlideIn 0.35s ease;
    `;
    toast.innerHTML = `<i class="fas ${icons[type] || icons.info}" style="font-size:16px;"></i> ${message}`;

    const style = document.createElement('style');
    style.textContent = `@keyframes toastSlideIn { from { opacity: 0; transform: translateX(30px); } to { opacity: 1; transform: translateX(0); } }`;
    document.head.appendChild(style);

    document.body.appendChild(toast);
    setTimeout(() => {
      toast.style.transition = 'all 0.3s ease';
      toast.style.opacity = '0';
      toast.style.transform = 'translateX(30px)';
      setTimeout(() => toast.remove(), 300);
    }, 3200);
  }

  // ---- ANIMATE ELEMENTS ON SCROLL ----
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.style.animation = 'fadeInUp 0.5s ease forwards';
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.08, rootMargin: '0px 0px -30px 0px' });

  document.querySelectorAll(
    '.fuar-schedule-item, .firm-full-card, .vpg-card, .related-card, .comment-item, .sh-firm-card, .cs-item'
  ).forEach(el => {
    el.style.opacity = '0';
    observer.observe(el);
  });

  // ---- ARTICLE READING PROGRESS ----
  const articleBody = document.querySelector('.article-body');
  if (articleBody) {
    const progressBar = document.createElement('div');
    progressBar.style.cssText = `
      position: fixed; top: 0; left: 0; height: 3px;
      background: var(--accent); z-index: 9999;
      width: 0%; transition: width 0.15s ease;
    `;
    document.body.appendChild(progressBar);

    window.addEventListener('scroll', () => {
      const rect = articleBody.getBoundingClientRect();
      const total = rect.height;
      const read = Math.max(0, -rect.top);
      const pct = Math.min(100, (read / total) * 100);
      progressBar.style.width = pct + '%';
    });
  }

  // Sticky share bar disabled (was overlapping content)

  // ---- QUICK NAV FOR ARTICLE ----
  const headings = document.querySelectorAll('.article-body h2');
  if (headings.length > 1) {
    const toc = document.createElement('div');
    toc.style.cssText = `
      background: var(--bg-light);
      border: 1px solid var(--border);
      border-radius: var(--radius);
      padding: 16px 18px;
      margin-bottom: 24px;
      border-left: 4px solid var(--primary);
    `;
    let html = `<p style="font-size:13px;font-weight:800;color:var(--primary);margin-bottom:10px;text-transform:uppercase;letter-spacing:0.5px;"><i class="fas fa-list-ul" style="color:var(--accent);margin-right:6px;"></i>İçindekiler</p><ol style="padding-left:18px;">`;
    headings.forEach((h, i) => {
      const id = `section-${i}`;
      h.id = id;
      html += `<li style="margin-bottom:6px;"><a href="#${id}" style="font-size:13px;color:var(--primary-light);font-weight:600;">${h.textContent}</a></li>`;
    });
    html += '</ol>';
    toc.innerHTML = html;
    const articleBody = document.querySelector('.article-body');
    if (articleBody) articleBody.insertBefore(toc, articleBody.firstChild);
  }

  console.log('%cFUAR TV İç Sayfalar Yüklendi', 'color:#f36c21;font-weight:800;');
});
