// ============================================
// HABER EKLE - haber-ekle.js
// ============================================
document.addEventListener('DOMContentLoaded', () => {

  // ---- Sidebar toggle ----
  document.getElementById('sidebarToggle')?.addEventListener('click', () => {
    document.getElementById('sidebar').classList.toggle('collapsed');
    document.getElementById('adminMain').classList.toggle('expanded');
  });
  document.getElementById('menuBtn')?.addEventListener('click', () => {
    document.getElementById('sidebar').classList.toggle('collapsed');
    document.getElementById('adminMain').classList.toggle('expanded');
  });

  // ---- Schedule row ----
  document.getElementById('haberDurum')?.addEventListener('change', function() {
    document.getElementById('scheduleRow').style.display = this.value === 'scheduled' ? '' : 'none';
  });

  // ---- Autosave ----
  let autosaveTimer;
  function triggerAutosave() {
    clearTimeout(autosaveTimer);
    const el = document.querySelector('.save-bar .autosave-status');
    if (el) { el.className = 'autosave-status as-saving'; }
    autosaveTimer = setTimeout(() => {
      if (el) { el.className = 'autosave-status as-saved'; }
      const t = document.getElementById('autosaveTime');
      if (t) t.textContent = 'az önce';
    }, 1200);
  }

  // ---- Title → Slug + SEO ----
  window.onTitleChange = function() {
    const title = document.getElementById('haberBaslik').value;
    regenerateSlug();
    // Auto-fill meta title if empty
    const metaTitle = document.getElementById('metaTitle');
    if (!metaTitle.dataset.manual) {
      metaTitle.value = title.substring(0, 60);
      checkMetaTitle();
    }
    updateSerp();
    updateSeoScore();
    triggerAutosave();
  };

  window.regenerateSlug = function() {
    const title = document.getElementById('haberBaslik').value;
    const slug = slugify(title);
    document.getElementById('haberSlug').value = slug;
    document.getElementById('serpSlug').textContent = slug || 'url-slug-buraya';
    const canon = document.getElementById('canonicalUrl');
    if (canon && !canon.dataset.manual) canon.value = slug ? `https://fuartv.com.tr/haber/${slug}` : '';
    updateSeoScore();
  };

  window.editSlug = function() {
    const slugInput = document.getElementById('haberSlug');
    slugInput.focus();
    slugInput.select();
    slugInput.addEventListener('input', () => {
      document.getElementById('serpSlug').textContent = slugInput.value || 'url-slug-buraya';
      updateSeoScore();
    }, { once: false });
  };

  function slugify(text) {
    const map = {'ş':'s','ı':'i','ğ':'g','ü':'u','ö':'o','ç':'c','Ş':'s','İ':'i','Ğ':'g','Ü':'u','Ö':'o','Ç':'c'};
    return text.toLowerCase().replace(/[şığüöçŞİĞÜÖÇ]/g, m => map[m] || m)
      .replace(/[^a-z0-9\s-]/g, '').trim().replace(/\s+/g, '-').replace(/-+/g, '-').substring(0, 70);
  }

  // ---- Editor commands ----
  window.execCmd = function(cmd, val) {
    document.getElementById('contentEditor').focus();
    document.execCommand(cmd, false, val || null);
    onContentChange();
  };

  window.formatBlock = function(tag) {
    document.getElementById('contentEditor').focus();
    document.execCommand('formatBlock', false, tag);
  };

  window.insertBlockquote = function() {
    const editor = document.getElementById('contentEditor');
    editor.focus();
    const sel = window.getSelection();
    const selectedText = sel.toString() || 'Buraya alıntı girin...';
    document.execCommand('insertHTML', false, `<blockquote>${selectedText}</blockquote><p><br></p>`);
    onContentChange();
  };

  window.insertLink = function() {
    const url = prompt('URL girin:', 'https://');
    if (url) { document.execCommand('createLink', false, url); }
  };

  window.insertInlineImage = function() {
    const url = prompt('Görsel URL girin:', 'https://');
    if (url) {
      document.execCommand('insertHTML', false,
        `<figure style="margin:16px 0;"><img src="${url}" alt="" style="max-width:100%;border-radius:8px;"/><figcaption style="font-size:12px;color:#888;text-align:center;margin-top:6px;">Görsel açıklaması</figcaption></figure>`
      );
    }
  };

  window.clearFormat = function() {
    document.execCommand('removeFormat');
    document.execCommand('formatBlock', false, 'p');
  };

  // ---- Word / char count ----
  window.onContentChange = function() {
    const editor = document.getElementById('contentEditor');
    const text = editor.innerText || '';
    const words = text.trim() ? text.trim().split(/\s+/).length : 0;
    const chars = text.length;
    const readTime = Math.max(1, Math.ceil(words / 200));
    document.getElementById('wordCount').textContent = words;
    document.getElementById('charCount').textContent = chars;
    document.getElementById('readTime').textContent = readTime;

    const needed = Math.max(0, 300 - words);
    const seoWordEl = document.getElementById('seoWordStatus');
    if (seoWordEl) {
      if (words >= 300) {
        seoWordEl.innerHTML = `<span style="color:#27ae60"><i class="fas fa-check"></i> Kelime sayısı yeterli (${words} kelime)</span>`;
      } else {
        seoWordEl.innerHTML = `300+ kelime için <span style="color:var(--accent)">${needed}</span> kelime daha gerekli`;
      }
    }
    updateSeoScore();
    triggerAutosave();
  };

  // ---- Özet count ----
  document.getElementById('haberOzet')?.addEventListener('input', function() {
    const len = this.value.length;
    const el = document.getElementById('ozetCount');
    el.textContent = `${len} / 160 karakter`;
    el.className = `field-count ${len < 50 ? 'bad' : len <= 160 ? 'good' : 'warn'}`;
  });

  // ---- Meta checks ----
  window.checkMetaTitle = function() {
    const val = document.getElementById('metaTitle').value;
    const len = val.length;
    const el = document.getElementById('metaTitleCount');
    el.textContent = `${len} / 60 karakter`;
    el.className = `field-count ${len === 0 ? '' : len < 30 ? 'warn' : len <= 60 ? 'good' : 'bad'}`;
    updateSeoScore();
  };

  window.checkMetaDesc = function() {
    const val = document.getElementById('metaDesc').value;
    const len = val.length;
    const el = document.getElementById('metaDescCount');
    el.textContent = `${len} / 160 karakter`;
    el.className = `field-count ${len === 0 ? '' : len < 80 ? 'warn' : len <= 160 ? 'good' : 'bad'}`;
    updateSeoScore();
  };

  window.checkImgAlt = function() {
    const hasAlt = document.getElementById('imgAltText').value.trim().length > 0;
    const chk = document.getElementById('chk-alt');
    if (chk) {
      if (hasAlt) { chk.className = 'seo-check pass'; chk.innerHTML = '<i class="fas fa-check-circle"></i> Görsel alt metni girildi'; }
      else { chk.className = 'seo-check fail'; chk.innerHTML = '<i class="fas fa-times-circle"></i> Görsel alt metni girilmedi'; }
    }
    updateSeoScore();
  };

  // ---- SERP Update ----
  window.updateSerp = function() {
    const title = document.getElementById('metaTitle').value || document.getElementById('haberBaslik').value || 'Sayfa başlığı burada görünür...';
    const desc = document.getElementById('metaDesc').value || 'Meta açıklama burada görünür. Kullanıcılar arama sonuçlarında bu metni okuyarak sayfayı tıklamaya karar verir.';
    document.getElementById('serpTitle').textContent = title;
    document.getElementById('serpDesc').textContent = desc;
  };

  window.updateSerpDesc = function() { updateSerp(); };

  // ---- Focus keyword ----
  window.onFocusKwChange = function() {
    const kw = document.getElementById('focusKeyword').value.toLowerCase();
    const title = document.getElementById('haberBaslik').value.toLowerCase();
    const chkBaslik = document.getElementById('chk-baslik');
    if (chkBaslik) {
      if (kw && title.includes(kw)) {
        chkBaslik.className = 'seo-check pass';
        chkBaslik.innerHTML = '<i class="fas fa-check-circle"></i> Anahtar kelime başlıkta bulunuyor';
      } else if (kw) {
        chkBaslik.className = 'seo-check warn';
        chkBaslik.innerHTML = '<i class="fas fa-exclamation-circle"></i> Anahtar kelime başlıkta bulunamadı';
      } else {
        chkBaslik.className = 'seo-check fail';
        chkBaslik.innerHTML = '<i class="fas fa-times-circle"></i> Odak anahtar kelime girilmedi';
      }
    }
    // Keyword suggestions
    if (kw.length > 2) {
      const suggestions = ['fuar 2025', 'fuar takvimi', 'sanayi fuarı', 'türk firmaları', 'hannover messe', 'istanbul fuar']
        .filter(s => s.includes(kw));
      const sugEl = document.getElementById('kwSuggestions');
      if (suggestions.length) {
        sugEl.innerHTML = suggestions.map(s => `<div class="kw-sug-item" onclick="selectKw('${s}')">${s}</div>`).join('');
        sugEl.classList.add('open');
      } else { sugEl.classList.remove('open'); }
    } else {
      document.getElementById('kwSuggestions').classList.remove('open');
    }
    updateSeoScore();
  };

  window.selectKw = function(kw) {
    document.getElementById('focusKeyword').value = kw;
    document.getElementById('kwSuggestions').classList.remove('open');
    onFocusKwChange();
  };

  window.updateCanonical = function() {};

  // ---- SEO Score ----
  window.updateSeoScore = function() {
    let score = 0;
    const checks = [];

    const title = document.getElementById('haberBaslik').value;
    const slug = document.getElementById('haberSlug').value;
    const metaTitle = document.getElementById('metaTitle').value;
    const metaDesc = document.getElementById('metaDesc').value;
    const kw = document.getElementById('focusKeyword').value.toLowerCase();
    const wordCount = parseInt(document.getElementById('wordCount').textContent) || 0;
    const hasImage = document.getElementById('imgPreviewWrap').classList.contains('show');
    const hasAlt = document.getElementById('imgAltText').value.trim().length > 0;

    // Başlık
    if (kw && title.toLowerCase().includes(kw)) {
      score += 15; setCheck('chk-baslik', 'pass', 'Anahtar kelime başlıkta bulunuyor');
    } else if (title.length > 10) {
      score += 5; setCheck('chk-baslik', 'warn', 'Anahtar kelime başlıkta bulunamadı');
    } else {
      setCheck('chk-baslik', 'fail', 'Başlık veya anahtar kelime eksik');
    }

    // Slug
    if (slug) { score += 10; setCheck('chk-slug', 'pass', 'SEO dostu URL oluşturuldu'); }
    else { setCheck('chk-slug', 'fail', 'Slug oluşturulmadı'); }

    // İçerik
    if (wordCount >= 600) { score += 25; setCheck('chk-content', 'pass', `İçerik zengin (${wordCount} kelime)`); }
    else if (wordCount >= 300) { score += 15; setCheck('chk-content', 'warn', `${wordCount} kelime — 600+ önerilir`); }
    else { score += Math.round(wordCount / 30); setCheck('chk-content', 'fail', `İçerik çok kısa (${wordCount} kelime)`); }

    // Meta açıklama
    if (metaDesc.length >= 130 && metaDesc.length <= 160) { score += 20; setCheck('chk-meta', 'pass', 'Meta açıklama ideal uzunlukta'); }
    else if (metaDesc.length > 50) { score += 10; setCheck('chk-meta', 'warn', `Meta açıklama — ideal: 130-160 karakter (${metaDesc.length})`); }
    else { setCheck('chk-meta', 'fail', 'Meta açıklama girilmedi'); }

    // Meta title
    if (metaTitle.length >= 30 && metaTitle.length <= 60) score += 10;

    // Görsel
    if (hasImage) { score += 10; setCheck('chk-image', 'pass', 'Öne çıkan görsel yüklendi'); }
    else { setCheck('chk-image', 'fail', 'Öne çıkan görsel yüklenmedi'); }

    // Alt text
    if (hasAlt) { score += 10; setCheck('chk-alt', 'pass', 'Görsel alt metni girildi'); }
    else if (hasImage) { setCheck('chk-alt', 'warn', 'Görsel alt metni eksik'); }
    else { setCheck('chk-alt', 'fail', 'Görsel alt metni girilmedi'); }

    score = Math.min(100, score);
    const fill = document.getElementById('seoMeterFill');
    const badge = document.getElementById('seoBadge');
    const scoreText = document.getElementById('seoScoreText');
    if (!fill) return;
    fill.style.width = score + '%';
    if (score >= 70) { fill.className = 'seo-meter-fill good'; badge.className = 'seo-badge seo-good'; badge.textContent = 'İyi'; }
    else if (score >= 40) { fill.className = 'seo-meter-fill ok'; badge.className = 'seo-badge seo-ok'; badge.textContent = 'Orta'; }
    else { fill.className = 'seo-meter-fill bad'; badge.className = 'seo-badge seo-bad'; badge.textContent = 'Zayıf'; }
    if (scoreText) scoreText.textContent = `${score}/100`;
  };

  function setCheck(id, type, msg) {
    const el = document.getElementById(id);
    if (!el) return;
    const icons = { pass: 'fa-check-circle', warn: 'fa-exclamation-circle', fail: 'fa-times-circle' };
    el.className = `seo-check ${type}`;
    el.innerHTML = `<i class="fas ${icons[type]}"></i> ${msg}`;
  }

  // ---- GÖRSEL YÜKLEME ----
  window.onDragOver = function(e) {
    e.preventDefault();
    document.getElementById('dropZone').classList.add('dragover');
  };
  window.onDragLeave = function() {
    document.getElementById('dropZone').classList.remove('dragover');
  };
  window.onDrop = function(e) {
    e.preventDefault();
    document.getElementById('dropZone').classList.remove('dragover');
    const file = e.dataTransfer.files[0];
    if (file && file.type.startsWith('image/')) loadImagePreview(file);
    else showToast('Sadece görsel dosyaları kabul edilir.', 'error');
  };
  window.onFileSelect = function(e) {
    const file = e.target.files[0];
    if (file) loadImagePreview(file);
  };

  function loadImagePreview(file) {
    if (file.size > 5 * 1024 * 1024) { showToast("Görsel 5MB'dan büyük olamaz!", 'error'); return; }
    const reader = new FileReader();
    reader.onload = function(ev) {
      const img = document.getElementById('imgPreview');
      img.src = ev.target.result;
      img.onload = function() {
        document.getElementById('imgInfo').textContent = `${img.naturalWidth}×${img.naturalHeight}px · ${(file.size/1024).toFixed(0)}KB · ${file.name}`;
      };
      document.getElementById('dropZone').style.display = 'none';
      document.getElementById('imgPreviewWrap').classList.add('show');
      document.getElementById('imgMeta').style.display = 'flex';
      showToast('Görsel başarıyla yüklendi!', 'success');
      updateSeoScore();
    };
    reader.readAsDataURL(file);
  }

  window.removeImage = function() {
    document.getElementById('imgPreview').src = '';
    document.getElementById('imgPreviewWrap').classList.remove('show');
    document.getElementById('dropZone').style.display = '';
    document.getElementById('imgMeta').style.display = 'none';
    document.getElementById('imgAltText').value = '';
    document.getElementById('fileInput').value = '';
    updateSeoScore();
  };

  window.replaceImage = function() {
    document.getElementById('fileInput').click();
  };

  window.useFeatureImage = function() {
    const src = document.getElementById('imgPreview').src;
    if (src && src !== window.location.href) {
      document.getElementById('ogImage').value = 'https://fuartv.com.tr/uploads/featured-image.jpg';
      showToast('OG görseli öne çıkan görselden alındı', 'info');
    } else {
      showToast('Önce öne çıkan görsel yükleyin', 'warn');
    }
  };

  // ---- GALERİ ----
  let galleryImages = [];
  window.addGalleryImages = function(e) {
    const files = [...e.target.files];
    const grid = document.getElementById('galleryGrid');
    files.forEach(file => {
      if (galleryImages.length >= 8) { showToast('En fazla 8 görsel eklenebilir', 'warn'); return; }
      const reader = new FileReader();
      reader.onload = ev => {
        galleryImages.push(ev.target.result);
        const item = document.createElement('div');
        item.className = 'gallery-item';
        item.innerHTML = `<img src="${ev.target.result}" alt=""/><div class="gi-remove" onclick="removeGalleryItem(this)"><i class="fas fa-times"></i></div>`;
        grid.insertBefore(item, grid.querySelector('.gallery-add'));
      };
      reader.readAsDataURL(file);
    });
    e.target.value = '';
  };
  window.removeGalleryItem = function(btn) {
    btn.closest('.gallery-item').remove();
  };

  // ---- TAGS ----
  const tags = [];
  window.onTagKeydown = function(e) {
    if (e.key === 'Enter' || e.key === ',') {
      e.preventDefault();
      const val = e.target.value.trim();
      if (val) { addTag(val); e.target.value = ''; }
    } else if (e.key === 'Backspace' && !e.target.value && tags.length) {
      removeTag(tags[tags.length - 1]);
    }
  };
  window.addTag = function(val) {
    if (tags.includes(val) || tags.length >= 10) return;
    tags.push(val);
    renderTags();
  };
  function removeTag(t) { tags.splice(tags.indexOf(t), 1); renderTags(); }
  function renderTags() {
    const wrap = document.getElementById('tagWrap');
    [...wrap.querySelectorAll('.tag-pill')].forEach(p => p.remove());
    const inp = document.getElementById('tagInput');
    tags.forEach(t => {
      const pill = document.createElement('span');
      pill.className = 'tag-pill';
      pill.innerHTML = `${t}<button onclick="removeTag('${t}')" title="Kaldır">×</button>`;
      wrap.insertBefore(pill, inp);
    });
  }

  // ---- SAVE / PUBLISH ----
  window.saveDraft = function() {
    showToast('Taslak kaydedildi ✓', 'info');
  };
  window.previewArticle = function() {
    showToast('Önizleme yeni sekmede açılıyor...', 'info');
    setTimeout(() => window.open('haber-detay.html', '_blank'), 500);
  };
  window.publishArticle = async function() {
    const title = document.getElementById('haberBaslik').value;
    if (!title) { showToast('Lütfen haber başlığı girin!', 'error'); document.getElementById('haberBaslik').focus(); return; }
    const score = parseInt(document.getElementById('seoScoreText')?.textContent) || 0;
    if (score < 40) {
      const ok = confirm(`SEO skoru düşük (${score}/100). Yine de yayınlamak istiyor musunuz?`);
      if (!ok) return;
    }

    const payload = {
        title: title,
        slug: document.getElementById('haberSlug').value,
        meta_title: document.getElementById('metaTitle').value,
        meta_desc: document.getElementById('metaDesc').value,
        focus_keyword: document.getElementById('focusKeyword').value,
        score: score,
        category: document.getElementById('haberKategori').value,
        tags: tags.join(','),
        status: document.getElementById('haberDurum').value,
        content: document.getElementById('contentEditor').innerHTML,
        featured_image: document.getElementById('imgPreview').src || ''
    };

    try {
        const res = await fetch('http://localhost:8090/api/news', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload)
        });
        const data = await res.json();
        if(res.ok) {
            showToast(`"${title.substring(0,40)}..." başarıyla yayınlandı! 🚀`, 'success');
            setTimeout(() => { window.location.href = 'admin.html'; }, 2000);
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

  // ---- ESC close suggestions ----
  document.addEventListener('click', e => {
    if (!e.target.closest('.focus-kw-wrap')) {
      document.getElementById('kwSuggestions').classList.remove('open');
    }
  });

  // ---- Keyboard shortcuts ----
  document.addEventListener('keydown', e => {
    if ((e.ctrlKey || e.metaKey) && e.key === 's') { e.preventDefault(); saveDraft(); }
  });

  // Init
  updateSeoScore();
  console.log('%cHABER EKLE FORMU yüklendi', 'color:#f36c21;font-weight:800;');
});
