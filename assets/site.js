(function () {
  const DISMISS_KEY = 'smansa_notice_dismissed_v2026_12';
  const CHECKLIST_KEY = 'smansa_ppdb_checklist_v1';
  const THEME_KEY = 'smansa_theme';

  function applyThemeState(theme) {
    const mode = theme === 'dark' ? 'dark' : 'light';
    const isDark = mode === 'dark';
    document.documentElement.setAttribute('data-theme', mode);

    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) {
      metaTheme.setAttribute('content', isDark ? '#060D1F' : '#0B1F4B');
    }

    document.querySelectorAll('[data-theme-toggle]').forEach(function (btn) {
      btn.setAttribute('aria-pressed', isDark ? 'true' : 'false');
      btn.setAttribute('aria-label', isDark ? 'Aktifkan Mode Terang' : 'Aktifkan Mode Gelap');
      btn.setAttribute('title', isDark ? 'Ganti ke Mode Terang' : 'Ganti ke Mode Gelap');
    });

    document.querySelectorAll('[data-theme-label]').forEach(function (el) {
      el.textContent = isDark ? 'Mode Terang' : 'Mode Gelap';
    });

    document.querySelectorAll('[data-theme-badge]').forEach(function (el) {
      el.textContent = isDark ? 'Mode Gelap' : 'Mode Terang';
    });
  }

  function initThemeToggle() {
    let current = document.documentElement.getAttribute('data-theme');
    if (current !== 'dark' && current !== 'light') {
      try {
        const saved = localStorage.getItem(THEME_KEY);
        current = (saved === 'dark' || saved === 'light') ? saved : 'light';
      } catch (e) {
        current = 'light';
      }
    }
    applyThemeState(current);

    document.querySelectorAll('[data-theme-toggle]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        const now = document.documentElement.getAttribute('data-theme') === 'dark' ? 'dark' : 'light';
        const next = now === 'dark' ? 'light' : 'dark';
        try {
          localStorage.setItem(THEME_KEY, next);
        } catch (e) {}
        applyThemeState(next);
      });
    });

    window.addEventListener('storage', function (e) {
      if (e.key === THEME_KEY && (e.newValue === 'dark' || e.newValue === 'light')) {
        applyThemeState(e.newValue);
      }
    });
  }

  function initIcons() {
    if (typeof lucide !== 'undefined' && lucide.createIcons) {
      lucide.createIcons();
    }
  }

  function escapeHtml(str) {
    const div = document.createElement('div');
    div.textContent = str;
    return div.innerHTML;
  }

  function initMobileMenu() {
    const toggleBtn = document.getElementById('mobileMenuBtn');
    const closeBtn = document.getElementById('closeFullscreenNav');
    const overlay = document.getElementById('fullscreenNav');
    if (!toggleBtn || !overlay) return;

    function openMenu() {
      overlay.classList.remove('hidden');
      document.body.classList.add('overflow-hidden');
      toggleBtn.setAttribute('aria-expanded', 'true');
    }

    function closeMenu() {
      overlay.classList.add('hidden');
      document.body.classList.remove('overflow-hidden');
      toggleBtn.setAttribute('aria-expanded', 'false');
    }

    toggleBtn.addEventListener('click', function () {
      if (overlay.classList.contains('hidden')) {
        openMenu();
      } else {
        closeMenu();
      }
    });

    if (closeBtn) {
      closeBtn.addEventListener('click', closeMenu);
    }

    overlay.querySelectorAll('a').forEach(function (link) {
      link.addEventListener('click', closeMenu);
    });

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && !overlay.classList.contains('hidden')) {
        closeMenu();
      }
    });

    const desktopQuery = window.matchMedia('(min-width: 768px)');
    function handleViewportChange(e) {
      if (e.matches && !overlay.classList.contains('hidden')) {
        closeMenu();
      }
    }
    if (desktopQuery.addEventListener) {
      desktopQuery.addEventListener('change', handleViewportChange);
    } else if (desktopQuery.addListener) {
      desktopQuery.addListener(handleViewportChange);
    }
  }

  function initNoticeModal() {
    const dialog = document.getElementById('noticeDialog');
    const bellBtn = document.getElementById('openNoticeBtn');
    const closeBtn = document.getElementById('closeNoticeBtn');
    const closeFooterBtn = document.getElementById('closeNoticeFooterBtn');
    const dontShowBtn = document.getElementById('dontShowNoticeBtn');
    if (!dialog) return;

    function openNotice() {
      if (!dialog.open) dialog.showModal();
    }

    function closeNotice() {
      if (dialog.open) dialog.close();
    }

    if (bellBtn) bellBtn.addEventListener('click', openNotice);
    if (closeBtn) closeBtn.addEventListener('click', closeNotice);
    if (closeFooterBtn) closeFooterBtn.addEventListener('click', closeNotice);

    if (dontShowBtn) {
      dontShowBtn.addEventListener('click', function () {
        try {
          localStorage.setItem(DISMISS_KEY, '1');
        } catch (e) {}
        closeNotice();
      });
    }

    dialog.querySelectorAll('a[href]').forEach(function (a) {
      a.addEventListener('click', closeNotice);
    });

    dialog.addEventListener('click', function (e) {
      if (e.target === dialog) closeNotice();
    });

    let dismissed = false;
    let seen = false;
    try {
      dismissed = localStorage.getItem(DISMISS_KEY) === '1';
      seen = sessionStorage.getItem('smansa_session_notice_seen') === '1';
    } catch (e) {}

    if (!dismissed && !seen) {
      try {
        sessionStorage.setItem('smansa_session_notice_seen', '1');
      } catch (e) {}
      openNotice();
    }
  }

  function initNewsFilters() {
    const buttons = document.querySelectorAll('[data-news-filter]');
    const items = document.querySelectorAll('[data-news-category]');
    const emptyState = document.getElementById('newsEmptyState');
    if (!buttons.length || !items.length) return;

    buttons.forEach(function (btn) {
      btn.addEventListener('click', function () {
        const filter = btn.getAttribute('data-news-filter');

        buttons.forEach(function (b) {
          b.classList.remove('bg-[#0B1F4B]', 'text-white', 'border-[#0B1F4B]', 'font-semibold');
          b.classList.add('bg-white', 'text-[#0B1F4B]', 'border-[#0B1F4B]/15', 'font-medium');
          b.setAttribute('aria-pressed', 'false');
        });
        btn.classList.remove('bg-white', 'text-[#0B1F4B]', 'border-[#0B1F4B]/15', 'font-medium');
        btn.classList.add('bg-[#0B1F4B]', 'text-white', 'border-[#0B1F4B]', 'font-semibold');
        btn.setAttribute('aria-pressed', 'true');

        let visible = 0;
        items.forEach(function (el) {
          const rawCat = el.getAttribute('data-news-category') || '';
          const cats = rawCat.split(',').map(function (c) {
            return c.trim();
          });
          const show = filter === 'all' || cats.indexOf(filter) !== -1;
          el.classList.toggle('hidden', !show);
          if (show) visible++;
        });

        if (emptyState) {
          emptyState.classList.toggle('hidden', visible > 0);
        }
      });
    });
  }

  const NEWS_ARTICLES = [
    {
      slug: 'osis-bantuan-pengungsi',
      title: 'OSIS SMA Negeri 1 Nabire Salurkan Bantuan bagi Pengungsi di Nabire',
      category: 'Kabar Sekolah',
      date: '11 Des 2026',
      author: 'Admin',
      views: '163 dilihat',
      image: 'https://images.unsplash.com/photo-1523240795612-9a054b0db644?auto=format&fit=crop&w=1400&q=80',
      imageAlt: 'Kegiatan sosial OSIS SMA Negeri 1 Nabire',
      paragraphs: [
        'Pengurus OSIS menyalurkan bantuan hasil penggalangan dana kepada masyarakat terdampak di lokasi pengungsian, sebagai wujud kepedulian sosial dan solidaritas (banner tertanggal 11 Des 2026).',
        'Kegiatan ini mencerminkan semangat gotong royong dan kepedulian siswa SMA Negeri 1 Nabire terhadap sesama warga di Kabupaten Nabire, Papua Tengah.'
      ],
      highlights: [
        'Penyelenggara: Pengurus OSIS SMA Negeri 1 Nabire',
        'Tanggal dokumentasi: 11 Desember 2026',
        'Kegiatan: Penyaluran bantuan hasil penggalangan dana bagi masyarakat di lokasi pengungsian'
      ]
    },
    {
      slug: 'libur-semester',
      title: 'Pemberitahuan Libur Semester Ganjil',
      category: 'Kabar Sekolah',
      date: 'TP 2026/2027',
      author: 'Admin',
      views: '1.081 dilihat',
      image: 'https://images.unsplash.com/photo-1580582932707-520aed937b7b?auto=format&fit=crop&w=1400&q=80',
      imageAlt: 'Ruang kelas SMA Negeri 1 Nabire',
      paragraphs: [
        'Libur Semester Ganjil Tahun Pelajaran 2026/2027 dimulai pada hari Senin, 7 Desember 2026.',
        'Seluruh siswa SMA Negeri 1 Nabire dijadwalkan masuk sekolah kembali pada hari Rabu, 6 Januari 2027. Orang tua dan siswa diharapkan memantau pembaruan pengumuman resmi melalui portal ini.'
      ],
      highlights: [
        'Mulai libur: Senin, 7 Desember 2026',
        'Masuk kembali: Rabu, 6 Januari 2027',
        'Berlaku untuk Tahun Pelajaran 2026/2027'
      ]
    },
    {
      slug: 'keamanan',
      title: 'Informasi Lingkungan Sekolah Terkait Situasi Keamanan',
      category: 'Penting · Kabar Sekolah',
      date: '06 Des 2026',
      author: 'Admin',
      views: '316 dilihat',
      urgent: 'Pihak sekolah mengimbau seluruh siswa, guru, tenaga kependidikan, serta orang tua/wali untuk membatasi aktivitas dan meningkatkan kewaspadaan.',
      image: 'https://images.unsplash.com/photo-1562774053-701939374585?auto=format&fit=crop&w=1400&q=80',
      imageAlt: 'Lingkungan kampus SMA Negeri 1 Nabire',
      paragraphs: [
        'Warga sekolah diimbau tetap waspada terhadap situasi keamanan di Nabire dan membatasi aktivitas yang tidak mendesak.',
        'Sehubungan dengan kondisi tersebut, pembagian rapor Semester Ganjil ditunda hingga Januari 2027. Informasi lanjutan mengenai kegiatan sekolah akan diumumkan secara resmi melalui portal sman1nabire.sch.id.'
      ],
      highlights: [
        'Tanggal edaran: 06 Desember 2026',
        'Pembagian rapor Semester Ganjil ditunda hingga Januari 2027',
        'Seluruh siswa, guru, tenaga kependidikan, dan orang tua/wali diimbau meningkatkan kewaspadaan'
      ]
    },
    {
      slug: 'portal-baru',
      title: 'Selamat Datang di Portal Baru SMA Negeri 1 Nabire',
      category: 'Pengumuman',
      date: '05 Des 2026',
      author: 'Admin',
      views: '102 dilihat',
      image: 'https://images.unsplash.com/photo-1481627834876-b7833e8f5570?auto=format&fit=crop&w=1400&q=80',
      imageAlt: 'Perpustakaan dan portal informasi SMA Negeri 1 Nabire',
      paragraphs: [
        'Website resmi sman1nabire.sch.id kini hadir lebih ramah, cepat, dan mudah dipahami oleh orang tua, adik SMP, maupun siswa SMA Negeri 1 Nabire.',
        'Orang tua dan siswa juga dapat memantau pengumuman terbaru kapan saja melalui tombol lonceng di pojok kanan atas halaman.'
      ],
      highlights: [
        'Alamat resmi: sman1nabire.sch.id',
        'Tanggal pengumuman: 05 Desember 2026',
        'Fitur layanan: Profil sekolah, panduan SPMB/PPDB, kabar resmi, dan Tanya Sekolah'
      ]
    },
    {
      slug: 'tips-kelas-9',
      title: 'Tips Persiapan Masuk SMA untuk Adik-Adik Kelas 9 SMP',
      category: 'Kabar Sekolah',
      date: 'Panduan SMP',
      author: 'Admin',
      views: '62 dilihat',
      image: 'https://images.unsplash.com/photo-1758685848587-7bc7487b6e85?auto=format&fit=crop&w=1400&q=80',
      imageAlt: 'Persiapan belajar calon siswa SMA',
      paragraphs: [
        'Panduan ringan bagi siswa kelas 9 SMP/MTs di Kabupaten Nabire yang bersiap melanjutkan pendidikan ke jenjang SMA.',
        'Calon murid baru disarankan menyiapkan dokumen persyaratan sejak dini (Kartu Keluarga, Akta Kelahiran, Rapor SMP Semester 1–5, dan SKL) serta mengenali pilihan jalur masuk pada halaman SPMB/PPDB.'
      ],
      highlights: [
        'Sasaran: Adik-adik kelas 9 SMP/MTs dan orang tua di Kabupaten Nabire',
        'Siapkan 4 berkas utama dan pahami jalur Zonasi, Prestasi, Afirmasi, serta Perpindahan Tugas',
        'Informasi pendaftaran lengkap tersedia di menu PPDB'
      ]
    },
    {
      slug: 'prestasi-papua-tengah',
      title: 'Semangat Belajar dan Prestasi Siswa Papua Tengah',
      category: 'Prestasi Siswa',
      date: 'Prestasi',
      author: 'Admin',
      views: '55 dilihat',
      image: 'https://images.unsplash.com/photo-1787806344377-7d2e29f94ef1?auto=format&fit=crop&w=1400&q=80',
      imageAlt: 'Prestasi olahraga, akademik, dan seni siswa',
      paragraphs: [
        'Siswa SMA Negeri 1 Nabire terus aktif mengukir prestasi di bidang akademik, olahraga, dan seni di Provinsi Papua Tengah.',
        'Melalui kegiatan ekstrakurikuler (PMR, Basket & Bola Voli, Pramuka & Pecinta Alam) serta Klub Olimpiade Sains & Komputer, sekolah mendukung minat dan bakat setiap siswa agar tumbuh percaya diri.'
      ],
      highlights: [
        'Bidang unggulan: Akademik, olahraga, dan seni',
        'Didukung Klub Olimpiade Sains & Komputer serta ragam ekstrakurikuler aktif',
        'Bagian dari visi SMA Negeri 1 Nabire sebagai sekolah ramah belajar dan berprestasi'
      ]
    }
  ];

  function initNewsShare() {
    document.querySelectorAll('[data-share-news]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        const title = btn.getAttribute('data-title') || document.title;
        const slug = btn.getAttribute('data-slug');
        let shareUrl = window.location.href;
        if (slug) {
          try {
            shareUrl = new URL('berita-detail.html?slug=' + encodeURIComponent(slug), window.location.href).href;
          } catch (err) {}
        }

        if (navigator.share) {
          navigator.share({ title: title, url: shareUrl }).catch(function () {});
        } else if (navigator.clipboard) {
          navigator.clipboard.writeText(title + ' - ' + shareUrl).then(function () {
            const label = btn.querySelector('span') || btn;
            const oldText = label.textContent;
            label.textContent = 'Tautan Tersalin';
            setTimeout(function () {
              label.textContent = oldText;
            }, 1600);
          }).catch(function () {});
        }
      });
    });
  }

  function initNewsDetail() {
    const container = document.querySelector('[data-news-detail]');
    if (!container) return;

    const params = new URLSearchParams(window.location.search);
    const slug = params.get('slug') || NEWS_ARTICLES[0].slug;
    let index = NEWS_ARTICLES.findIndex(function (item) {
      return item.slug === slug;
    });
    if (index === -1) index = 0;

    const article = NEWS_ARTICLES[index];
    document.title = article.title + ' — SMA Negeri 1 Nabire (SMANSA NABIRE)';

    const breadcrumbEl = document.getElementById('articleBreadcrumb');
    const categoryEl = document.getElementById('articleCategory');
    const dateEl = document.getElementById('articleDate');
    const authorEl = document.getElementById('articleAuthor');
    const viewsEl = document.getElementById('articleViews');
    const titleEl = document.getElementById('articleTitle');
    const imgEl = document.getElementById('articleImage');
    const bodyEl = document.getElementById('articleBody');
    const urgentBox = document.getElementById('articleUrgentBox');
    const urgentText = document.getElementById('articleUrgentText');
    const highlightsEl = document.getElementById('articleHighlights');
    const shareBtn = document.getElementById('articleShareBtn');
    const relatedEl = document.getElementById('relatedNewsList');
    const prevNextEl = document.getElementById('articlePrevNext');

    if (breadcrumbEl) breadcrumbEl.textContent = article.category;
    if (categoryEl) {
      categoryEl.textContent = article.category;
      if (article.urgent) {
        categoryEl.classList.remove('text-[#1D4ED8]');
        categoryEl.classList.add('text-[#C81E2B]');
      }
    }
    if (dateEl) dateEl.textContent = article.date;
    if (authorEl) authorEl.textContent = 'Oleh ' + article.author;
    if (viewsEl) viewsEl.textContent = article.views;
    if (titleEl) titleEl.textContent = article.title;
    if (imgEl) {
      imgEl.src = article.image;
      imgEl.alt = article.imageAlt;
    }

    if (urgentBox && urgentText) {
      if (article.urgent) {
        urgentText.textContent = article.urgent;
        urgentBox.classList.remove('hidden');
      } else {
        urgentBox.classList.add('hidden');
      }
    }

    if (bodyEl) {
      bodyEl.innerHTML = article.paragraphs
        .map(function (p) {
          return '<p>' + escapeHtml(p) + '</p>';
        })
        .join('');
    }

    if (highlightsEl) {
      highlightsEl.innerHTML = article.highlights
        .map(function (h) {
          return (
            '<li class="flex items-start gap-2.5">' +
            '<span class="w-1.5 h-1.5 rounded-full bg-[#C81E2B] mt-2 shrink-0"></span>' +
            '<span>' + escapeHtml(h) + '</span>' +
            '</li>'
          );
        })
        .join('');
    }

    if (shareBtn) {
      shareBtn.setAttribute('data-title', article.title);
      shareBtn.setAttribute('data-slug', article.slug);
    }

    if (relatedEl) {
      const others = NEWS_ARTICLES.filter(function (item) {
        return item.slug !== article.slug;
      });
      relatedEl.innerHTML = others
        .map(function (item) {
          return (
            '<a href="berita-detail.html?slug=' + encodeURIComponent(item.slug) + '" class="group block py-3.5 first:pt-1 last:pb-1">' +
            '<div class="text-[11px] font-bold uppercase tracking-wider text-[#1D4ED8]">' + escapeHtml(item.category) + ' &bull; ' + escapeHtml(item.views) + '</div>' +
            '<div class="font-readable text-sm font-bold text-[#0B1F4B] group-hover:text-[#C81E2B] leading-snug mt-1">' + escapeHtml(item.title) + '</div>' +
            '</a>'
          );
        })
        .join('');
    }

    if (prevNextEl) {
      const prevArticle = index > 0 ? NEWS_ARTICLES[index - 1] : null;
      const nextArticle = index < NEWS_ARTICLES.length - 1 ? NEWS_ARTICLES[index + 1] : null;
      let html = '';

      if (prevArticle) {
        html +=
          '<a href="berita-detail.html?slug=' + encodeURIComponent(prevArticle.slug) + '" class="bento-card rounded-2xl bg-white p-5 block">' +
          '<div class="text-[11px] font-bold uppercase tracking-wider text-[#64748B]">&larr; Sebelumnya</div>' +
          '<div class="font-readable text-sm font-bold text-[#0B1F4B] leading-snug mt-1">' + escapeHtml(prevArticle.title) + '</div>' +
          '</a>';
      } else {
        html += '<div></div>';
      }

      if (nextArticle) {
        html +=
          '<a href="berita-detail.html?slug=' + encodeURIComponent(nextArticle.slug) + '" class="bento-card rounded-2xl bg-white p-5 block sm:text-right">' +
          '<div class="text-[11px] font-bold uppercase tracking-wider text-[#64748B]">Berikutnya &rarr;</div>' +
          '<div class="font-readable text-sm font-bold text-[#0B1F4B] leading-snug mt-1">' + escapeHtml(nextArticle.title) + '</div>' +
          '</a>';
      }

      prevNextEl.innerHTML = html;
    }
  }

  function initPpdbChecklist() {
    const checkboxes = Array.from(document.querySelectorAll('[data-ppdb-check]'));
    const statusEl = document.getElementById('ppdbCheckStatus');
    if (!checkboxes.length) return;

    let saved = [];
    try {
      saved = JSON.parse(localStorage.getItem(CHECKLIST_KEY) || '[]');
      if (!Array.isArray(saved)) saved = [];
    } catch (e) {
      saved = [];
    }

    function updateStatus() {
      let count = 0;
      const state = [];
      checkboxes.forEach(function (cb, idx) {
        const label = cb.closest('label');
        if (cb.checked) {
          count++;
          state.push(idx);
          if (label) {
            label.classList.add('bg-[#EFF5FF]', 'border-[#1D4ED8]');
            label.classList.remove('bg-white', 'border-[#0B1F4B]/10');
          }
        } else if (label) {
          label.classList.remove('bg-[#EFF5FF]', 'border-[#1D4ED8]');
          label.classList.add('bg-white', 'border-[#0B1F4B]/10');
        }
      });

      if (statusEl) {
        statusEl.textContent = count === checkboxes.length
          ? '4 / 4 Lengkap'
          : count + ' / ' + checkboxes.length + ' Siap';
      }

      try {
        localStorage.setItem(CHECKLIST_KEY, JSON.stringify(state));
      } catch (e) {}
    }

    checkboxes.forEach(function (cb, idx) {
      if (saved.indexOf(idx) !== -1) {
        cb.checked = true;
      }
      cb.addEventListener('change', updateStatus);
    });

    updateStatus();
  }

  function initContactForm() {
    const form = document.getElementById('tanyaSekolahForm');
    const feedback = document.getElementById('formFeedback');
    if (!form || !feedback) return;

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (!form.checkValidity()) {
        form.reportValidity();
        return;
      }

      const nama = document.getElementById('inputNama').value.trim();
      const peran = document.getElementById('inputPeran').value;
      const topik = document.getElementById('inputTopik').value.trim();

      feedback.className = 'mb-5 p-4 rounded-xl bg-[#EFF5FF] border border-[#1D4ED8]/35 text-[#0B1F4B]';
      feedback.innerHTML =
        '<p class="font-semibold text-[#0B1F4B]">Pesan Anda telah dicatat.</p>' +
        '<p class="text-sm text-[#0B1F4B]/85 mt-1">Terima kasih, ' +
        escapeHtml(nama) +
        ' (' +
        escapeHtml(peran) +
        '). Pertanyaan mengenai <em>' +
        escapeHtml(topik) +
        '</em> dapat juga ditindaklanjuti melalui telepon/WhatsApp <strong>+62 813-4312-3065</strong> atau email <strong>smasatunabire@gmail.com</strong>.</p>';
      form.reset();
    });
  }

  function initHeroShowcase() {
    const prefersReduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    document.querySelectorAll('[data-hero-showcase]').forEach(function (showcase) {
      const slides = Array.from(showcase.querySelectorAll('[data-hero-layer]'));
      const captionWrap = showcase.querySelector('[data-hero-caption-wrap]');
      const caption = showcase.querySelector('[data-hero-caption]');
      const prevBtn = showcase.querySelector('[data-hero-prev]');
      const nextBtn = showcase.querySelector('[data-hero-next]');
      if (!slides.length) return;

      let currentIndex = 0;
      let timerId = null;
      const DURATION = 5000;

      function activate(index) {
        const nextIdx = (index + slides.length) % slides.length;
        const prevIdx = currentIndex;
        currentIndex = nextIdx;

        slides.forEach(function (slide, idx) {
          slide.classList.remove('is-active', 'is-prev');
          if (idx === prevIdx && prevIdx !== nextIdx) {
            slide.classList.add('is-prev');
          }
        });
        void slides[nextIdx].offsetWidth;
        slides[nextIdx].classList.add('is-active');

        const activeSlide = slides[nextIdx];
        const nextCaption = (activeSlide && activeSlide.getAttribute('data-caption')) || '';
        if (caption && nextCaption) caption.textContent = nextCaption;
        if (captionWrap) {
          captionWrap.classList.remove('hero-caption-swap');
          void captionWrap.offsetWidth;
          captionWrap.classList.add('hero-caption-swap');
        }
      }

      function stopAuto() {
        if (timerId) {
          clearInterval(timerId);
          timerId = null;
        }
      }

      function startAuto() {
        if (prefersReduced) return;
        stopAuto();
        timerId = setInterval(function () {
          if (!showcase.classList.contains('is-paused')) {
            activate(currentIndex + 1);
          }
        }, DURATION);
      }

      if (prevBtn) {
        prevBtn.addEventListener('click', function () {
          activate(currentIndex - 1);
          startAuto();
        });
      }

      if (nextBtn) {
        nextBtn.addEventListener('click', function () {
          activate(currentIndex + 1);
          startAuto();
        });
      }

      showcase.addEventListener('mouseenter', function () {
        showcase.classList.add('is-paused');
      });

      showcase.addEventListener('mouseleave', function () {
        showcase.classList.remove('is-paused');
      });

      activate(0);
      startAuto();
    });
  }

  function initPageTransitions() {
    const prefersReduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let bar = document.getElementById('pageTransitionBar');
    if (!bar) {
      bar = document.createElement('div');
      bar.id = 'pageTransitionBar';
      document.body.appendChild(bar);
    }

    window.addEventListener('pageshow', function () {
      document.body.classList.remove('is-page-leaving');
      bar.style.opacity = '0';
      bar.style.width = '0%';
    });

    if (prefersReduced) return;

    document.addEventListener('click', function (e) {
      const link = e.target.closest('a[href]');
      if (!link) return;
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
      if (link.target && link.target !== '_self') return;
      if (link.hasAttribute('download')) return;

      const rawHref = link.getAttribute('href');
      if (!rawHref || rawHref.startsWith('#') || rawHref.startsWith('mailto:') || rawHref.startsWith('tel:') || rawHref.startsWith('javascript:')) {
        return;
      }

      let targetUrl;
      try {
        targetUrl = new URL(rawHref, window.location.href);
      } catch (err) {
        return;
      }

      if (targetUrl.origin !== window.location.origin && window.location.protocol !== 'file:') {
        return;
      }
      if (window.location.protocol === 'file:' && /^https?:\/\//i.test(rawHref)) {
        return;
      }

      /* Skip transition if navigating to an in-page hash or the exact same URL */
      if (targetUrl.pathname === window.location.pathname && targetUrl.search === window.location.search) {
        return;
      }

      e.preventDefault();
      document.body.classList.add('is-page-leaving');
      bar.style.opacity = '1';
      bar.style.width = '82%';

      setTimeout(function () {
        bar.style.width = '100%';
        window.location.href = link.href;
      }, 180);
    });
  }

  function initSectionReveal() {
    const sections = document.querySelectorAll('main > section');
    if (!sections.length) return;
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    if (typeof IntersectionObserver === 'undefined') return;

    const observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.04, rootMargin: '0px 0px -24px 0px' });

    sections.forEach(function (sec, idx) {
      if (idx === 0) return;
      sec.classList.add('reveal-ready');
      observer.observe(sec);
    });
  }

  document.addEventListener('DOMContentLoaded', function () {
    initThemeToggle();
    initMobileMenu();
    initNoticeModal();
    initNewsFilters();
    initNewsDetail();
    initNewsShare();
    initPpdbChecklist();
    initContactForm();
    initHeroShowcase();
    initPageTransitions();
    initSectionReveal();
    initIcons();
  });
})();
