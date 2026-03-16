// ============================================
// FUAR TV - Ana JavaScript Dosyası
// ============================================

document.addEventListener('DOMContentLoaded', () => {

  // ---- DATETIME ----
  function updateDateTime() {
    const el = document.getElementById('datetime');
    if (!el) return;
    const now = new Date();
    const days = ['Pazar','Pazartesi','Salı','Çarşamba','Perşembe','Cuma','Cumartesi'];
    const months = ['Ocak','Şubat','Mart','Nisan','Mayıs','Haziran','Temmuz','Ağustos','Eylül','Ekim','Kasım','Aralık'];
    const dayName = days[now.getDay()];
    const day = now.getDate();
    const month = months[now.getMonth()];
    const year = now.getFullYear();
    const hours = String(now.getHours()).padStart(2,'0');
    const mins = String(now.getMinutes()).padStart(2,'0');
    el.innerHTML = `<i class="fas fa-clock"></i> ${dayName}, ${day} ${month} ${year} &nbsp;|&nbsp; ${hours}:${mins}`;
  }
  updateDateTime();
  setInterval(updateDateTime, 60000);

  // ---- HEADER SCROLL ----
  const mainHeader = document.getElementById('mainHeader');
  const backToTop = document.getElementById('backToTop');
  window.addEventListener('scroll', () => {
    if (window.scrollY > 80) {
      mainHeader?.classList.add('scrolled');
      backToTop?.classList.add('visible');
    } else {
      mainHeader?.classList.remove('scrolled');
      backToTop?.classList.remove('visible');
    }
  });
  backToTop?.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });

  // ---- BURGER MENU ----
  const burgerBtn = document.getElementById('burgerBtn');
  const mobileMenu = document.getElementById('mobileMenu');
  const overlay = document.getElementById('overlay');
  const mobileClose = document.getElementById('mobileClose');

  function openMenu() {
    mobileMenu?.classList.add('open');
    overlay?.classList.add('active');
    burgerBtn?.classList.add('open');
    document.body.style.overflow = 'hidden';
  }
  function closeMenu() {
    mobileMenu?.classList.remove('open');
    overlay?.classList.remove('active');
    burgerBtn?.classList.remove('open');
    document.body.style.overflow = '';
  }
  burgerBtn?.addEventListener('click', () => {
    if (mobileMenu?.classList.contains('open')) closeMenu();
    else openMenu();
  });
  mobileClose?.addEventListener('click', closeMenu);
  overlay?.addEventListener('click', closeMenu);

  // ---- SEARCH TOGGLE ----
  const searchToggle = document.getElementById('searchToggle');
  const searchOverlay = document.getElementById('searchOverlay');
  const searchClose = document.getElementById('searchClose');
  const searchInput = document.getElementById('searchInput');

  searchToggle?.addEventListener('click', () => {
    searchOverlay?.classList.add('open');
    searchInput?.focus();
  });
  searchClose?.addEventListener('click', () => {
    searchOverlay?.classList.remove('open');
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      searchOverlay?.classList.remove('open');
      closeMenu();
    }
  });

  // ---- HERO SLIDER ----
  const slides = document.querySelectorAll('.slide');
  const dots = document.querySelectorAll('.dot');
  let currentSlide = 0;
  let autoSlideInterval;

  function goToSlide(index) {
    slides[currentSlide]?.classList.remove('active');
    dots[currentSlide]?.classList.remove('active');
    currentSlide = (index + slides.length) % slides.length;
    slides[currentSlide]?.classList.add('active');
    dots[currentSlide]?.classList.add('active');
  }
  function startAutoSlide() {
    autoSlideInterval = setInterval(() => goToSlide(currentSlide + 1), 5000);
  }
  function stopAutoSlide() {
    clearInterval(autoSlideInterval);
  }

  document.getElementById('sliderNext')?.addEventListener('click', () => {
    stopAutoSlide();
    goToSlide(currentSlide + 1);
    startAutoSlide();
  });
  document.getElementById('sliderPrev')?.addEventListener('click', () => {
    stopAutoSlide();
    goToSlide(currentSlide - 1);
    startAutoSlide();
  });
  dots.forEach((dot, i) => {
    dot.addEventListener('click', () => {
      stopAutoSlide();
      goToSlide(i);
      startAutoSlide();
    });
  });
  startAutoSlide();

  // ---- TICKER - Duplicate content for seamless loop ----
  const tickerTrack = document.getElementById('tickerTrack');
  if (tickerTrack) {
    tickerTrack.innerHTML += tickerTrack.innerHTML;
  }

  // ---- CATEGORY NAV active ----
  document.querySelectorAll('.cat-link').forEach(link => {
    link.addEventListener('click', function(e) {
      e.preventDefault();
      document.querySelectorAll('.cat-link').forEach(l => l.classList.remove('active'));
      this.classList.add('active');
    });
  });

  // ---- COOKIE BANNER ----
  const cookieBanner = document.getElementById('cookieBanner');
  const cookieAccept = document.getElementById('cookieAccept');
  const cookieDecline = document.getElementById('cookieDecline');

  if (!localStorage.getItem('fuartv_cookie')) {
    setTimeout(() => cookieBanner?.classList.add('show'), 1500);
  }
  cookieAccept?.addEventListener('click', () => {
    localStorage.setItem('fuartv_cookie', 'accepted');
    cookieBanner?.classList.remove('show');
  });
  cookieDecline?.addEventListener('click', () => {
    localStorage.setItem('fuartv_cookie', 'declined');
    cookieBanner?.classList.remove('show');
  });

  // ---- NEWSLETTER ----
  window.handleNewsletter = function(e) {
    e.preventDefault();
    const btn = e.target.querySelector('button');
    const originalText = btn.innerHTML;
    btn.innerHTML = '<i class="fas fa-check"></i> Abone Oldunuz!';
    btn.style.background = '#27ae60';
    btn.disabled = true;
    setTimeout(() => {
      btn.innerHTML = originalText;
      btn.style.background = '';
      btn.disabled = false;
      e.target.reset();
    }, 3000);
  };

  // ---- ANIMATE ON SCROLL ----
  const observerOptions = { threshold: 0.1, rootMargin: '0px 0px -40px 0px' };
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.style.animation = 'fadeInUp 0.5s ease forwards';
        observer.unobserve(entry.target);
      }
    });
  }, observerOptions);

  document.querySelectorAll('.news-card, .video-card, .video-list-item, .fuar-item, .firm-card, .news-list-item').forEach(el => {
    el.style.opacity = '0';
    observer.observe(el);
  });

  // ---- STAT COUNTER ANIMATION ----
  function animateCounter(el) {
    const target = el.textContent;
    const isDecimal = target.includes('.');
    const isMillions = target.includes('M');
    const hasDollar = target.includes('$');
    const hasBillion = target.includes('B');

    let numStr = target.replace(/[$M,B]/g, '');
    let num = parseFloat(numStr);
    let current = 0;
    const steps = 60;
    const increment = num / steps;
    const timer = setInterval(() => {
      current += increment;
      if (current >= num) {
        current = num;
        clearInterval(timer);
      }
      let display = '';
      if (hasDollar) display += '$';
      if (isMillions) display = current.toFixed(1) + 'M';
      else if (hasBillion) display = '$' + current.toFixed(0) + 'B';
      else display = (hasDollar ? '$' : '') + Math.round(current);
      el.textContent = display;
    }, 30);
  }

  // ---- DİNAMİK HABERLERİ GETİR (API) ----
  async function loadDynamicNews() {
    const newsGrid = document.querySelector('.news-grid');
    if (!newsGrid) return; // Sadece ana sayfada veya .news-grid olan sayfada çalışır
    
    try {
        const res = await fetch('http://localhost:8090/api/news');
        const newsList = await res.json();
        
        if (newsList && newsList.length > 0) {
            newsGrid.innerHTML = ''; // Eski statik verileri temizle
            
            newsList.forEach((news, index) => {
                // Dinamik zaman hesaplama basitleştirildi
                const dateRaw = new Date(news.created_at);
                const title = news.title || 'Başlık Yok';
                const cat = news.category || 'Genel';
                const desc = news.meta_desc || news.content.replace(/<[^>]*>?/gm, '').substring(0, 100) + '...';
                
                let imgHtml = '';
                if (news.featured_image) {
                   imgHtml = `<img src="${news.featured_image}" alt="" style="width:100%;height:100%;object-fit:cover;" />`;
                } else {
                   // Placeholder varsayılan
                   imgHtml = `<div class="card-img placeholder-img pi-orange"><i class="fas fa-newspaper"></i></div>`;
                }
                
                const isFeatured = index === 0 ? 'featured' : '';
                
                const articleHtml = `
                <article class="news-card ${isFeatured}" style="animation: fadeInUp 0.5s ease forwards;">
                  <div class="card-img-wrap">
                    ${imgHtml}
                    ${news.status === 'published' ? '<span class="card-badge badge-red">YENİ</span>' : ''}
                  </div>
                  <div class="card-body">
                    <span class="card-cat">${cat}</span>
                    <h3 class="card-title"><a href="haber-detay.html?slug=${news.slug}">${title}</a></h3>
                    ${isFeatured ? `<p class="card-desc">${desc}</p>` : ''}
                    <div class="card-meta">
                      <span><i class="fas fa-clock"></i> Yeni Eklendi</span>
                      <span><i class="fas fa-eye"></i> ${Math.floor(Math.random() * 500) + 100}</span>
                    </div>
                  </div>
                </article>`;
                
                newsGrid.insertAdjacentHTML('beforeend', articleHtml);
            });
        }
    } catch (e) {
        console.error('Haberler API den çekilemedi:', e);
    }
  }

  // Sayfa yüklendiğinde haberleri çek
  loadDynamicNews();

  const statsObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.querySelectorAll('.stat-num').forEach(animateCounter);
        statsObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.5 });

  document.querySelectorAll('.stats-grid').forEach(el => statsObserver.observe(el));

  // ---- SEARCH FUNCTIONALITY ----
  const searchBtn = document.getElementById('searchBtn');
  searchBtn?.addEventListener('click', () => {
    const query = searchInput?.value?.trim();
    if (query) {
      searchOverlay?.classList.remove('open');
      showNotification(`"${query}" için arama yapılıyor...`, 'info');
    }
  });
  searchInput?.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') searchBtn?.click();
  });

  // ---- TOAST NOTIFICATIONS ----
  function showNotification(message, type = 'success') {
    const toast = document.createElement('div');
    toast.style.cssText = `
      position: fixed; bottom: 90px; right: 24px;
      background: ${type === 'success' ? '#27ae60' : type === 'info' ? '#0a2463' : '#e63946'};
      color: white; padding: 12px 20px; border-radius: 10px;
      font-size: 14px; font-weight: 600; z-index: 9999;
      box-shadow: 0 8px 24px rgba(0,0,0,0.2);
      animation: toastIn 0.4s ease;
      display: flex; align-items: center; gap: 8px;
      max-width: 320px;
    `;
    const icons = { success: 'fa-check-circle', info: 'fa-info-circle', error: 'fa-exclamation-circle' };
    toast.innerHTML = `<i class="fas ${icons[type] || icons.info}"></i> ${message}`;
    document.body.appendChild(toast);
    setTimeout(() => {
      toast.style.opacity = '0';
      toast.style.transform = 'translateX(30px)';
      toast.style.transition = 'all 0.3s ease';
      setTimeout(() => toast.remove(), 300);
    }, 3000);
  }

  // Add toast keyframe
  const style = document.createElement('style');
  style.textContent = `
    @keyframes toastIn {
      from { opacity: 0; transform: translateX(30px); }
      to { opacity: 1; transform: translateX(0); }
    }
  `;
  document.head.appendChild(style);

  // ---- VIDEO HOVER EFFECTS ----
  document.querySelectorAll('.video-list-item').forEach(item => {
    item.addEventListener('click', function() {
      showNotification('Video oynatılıyor...', 'info');
    });
  });

  // ---- NAV ITEMS ----
  document.querySelectorAll('.nav-item').forEach(item => {
    item.addEventListener('click', function(e) {
      e.preventDefault();
      document.querySelectorAll('.nav-item').forEach(n => n.classList.remove('active'));
      this.classList.add('active');
    });
  });

  // ---- NEWS CARD HOVER RIPPLE ----
  document.querySelectorAll('.news-card, .firm-card').forEach(card => {
    card.addEventListener('mouseenter', function() {
      this.style.transition = 'all 0.3s cubic-bezier(0.34, 1.56, 0.64, 1)';
    });
  });

  console.log('%cFUAR TV', 'color:#f36c21;font-size:32px;font-weight:900;');
  console.log('%cFuar Dünyasının Nabzını Tutuyoruz', 'color:#0a2463;font-size:14px;');
});
