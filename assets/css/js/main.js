document.addEventListener('DOMContentLoaded', () => {
  // 1. Inisialisasi Ikon Lucide
  if (typeof lucide !== 'undefined') {
    lucide.createIcons();
  }

  // 2. Pengaturan Tanggal Minimal Input (Hari Ini untuk Form Reservasi & Maksimal Hari Ini untuk HPHT)
  const today = new Date();
  const todayISO = [
    today.getFullYear(),
    String(today.getMonth() + 1).padStart(2, '0'),
    String(today.getDate()).padStart(2, '0'),
  ].join('-');
  const resTanggalInput = document.getElementById('res-tanggal');
  const hphtInput = document.getElementById('hpht-input');

  if (resTanggalInput) {
    resTanggalInput.min = todayISO;
  }
  if (hphtInput) {
    hphtInput.max = todayISO;
  }

  // 3. Navigasi Mobile Toggle
  const mobileMenuBtn = document.getElementById('mobile-menu-btn');
  const mobileMenu = document.getElementById('mobile-menu');
  const iconOpen = document.getElementById('menu-icon-open');
  const iconClose = document.getElementById('menu-icon-close');
  const mobileLinks = document.querySelectorAll('.mobile-nav-link');

  if (mobileMenuBtn && mobileMenu) {
    mobileMenuBtn.addEventListener('click', () => {
      const isHidden = mobileMenu.classList.contains('hidden');
      mobileMenu.classList.toggle('hidden');
      if (iconOpen) iconOpen.classList.toggle('hidden', isHidden);
      if (iconClose) iconClose.classList.toggle('hidden', !isHidden);
      mobileMenuBtn.setAttribute('aria-expanded', String(isHidden));
    });

    mobileLinks.forEach((link) => {
      link.addEventListener('click', () => {
        mobileMenu.classList.add('hidden');
        if (iconOpen) iconOpen.classList.remove('hidden');
        if (iconClose) iconClose.classList.add('hidden');
        mobileMenuBtn.setAttribute('aria-expanded', 'false');
      });
    });
  }

  // 4. Bayangan Sticky Navbar saat di-scroll
  const navbar = document.getElementById('navbar');
  window.addEventListener('scroll', () => {
    if (!navbar) return;
    if (window.scrollY > 20) {
      navbar.classList.add('shadow-md');
    } else {
      navbar.classList.remove('shadow-md');
    }
  });

  // 5. Logika Kalkulator HPL (Rumus Naegele)
  const hplForm = document.getElementById('hpl-form');
  const hplError = document.getElementById('hpl-error');
  const hplPlaceholder = document.getElementById('hpl-placeholder');
  const hplOutput = document.getElementById('hpl-output');

  if (hplForm) {
    hplForm.addEventListener('submit', (e) => {
      e.preventDefault();
      hplError.classList.add('hidden');

      const hphtVal = hphtInput.value;
      if (!hphtVal) {
        showHplError('Silakan pilih tanggal Hari Pertama Haid Terakhir (HPHT) terlebih dahulu.');
        return;
      }

      const [year, month, day] = hphtVal.split('-').map(Number);
      const now = new Date();
      const todayUtc = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate());
      const hphtUtc = Date.UTC(year, month - 1, day);

      if (hphtUtc > todayUtc) {
        showHplError('Tanggal HPHT tidak boleh melebihi tanggal hari ini.');
        return;
      }

      // Hitung usia kehamilan dalam hari
      const totalDays = Math.floor((todayUtc - hphtUtc) / 86400000);

      if (totalDays > 305) {
        showHplError('Tanggal HPHT yang dimasukkan sudah lebih dari 43 minggu lalu. Silakan periksa kembali tahun/bulan HPHT Bunda.');
        return;
      }

      const weeks = Math.floor(totalDays / 7);
      const days = totalDays % 7;

      // Rumus Naegele: (+ 7 hari, - 3 bulan, + 1 tahun)
      const hplDate = new Date(year + 1, (month - 1) - 3, day + 7);

      const formattedHPL = hplDate.toLocaleDateString('id-ID', {
        weekday: 'long',
        day: 'numeric',
        month: 'long',
        year: 'numeric',
      });

      // Tentukan Trimester & Saran Pemeriksaan
      let trimesterLabel = '';
      let adviceText = '';

      if (weeks < 13) {
        trimesterLabel = 'Trimester 1 (0–12 Minggu)';
        adviceText =
          'Fokus pada konsumsi asam folat rutin, istirahat cukup untuk mengatasi mual (morning sickness), serta lakukan pemeriksaan ANC pertama untuk memastikan kondisi janin dan mendapatkan Buku KIA.';
      } else if (weeks <= 27) {
        trimesterLabel = 'Trimester 2 (13–27 Minggu)';
        adviceText =
          'Masa paling nyaman bagi Bunda! Pastikan rutin mengonsumsi Tablet Tambah Darah (TTD), pantau mulai terasa gerakan janin, serta lakukan skrining tekanan darah dan kadar Hb.';
      } else {
        trimesterLabel = 'Trimester 3 (28–40+ Minggu)';
        adviceText =
          'Jadwalkan kunjungan ANC lebih rutin (setiap 2 minggu, lalu setiap 1 minggu setelah 36 minggu). Mulai ikuti senam hamil, siapkan tas bersalin, dan kenali tanda-tanda awal persalinan.';
      }

      // Tampilkan hasil ke DOM
      document.getElementById('res-hpl-date').textContent = formattedHPL;
      document.getElementById('res-gestational-age').textContent = `${weeks} Minggu ${days} Hari`;
      document.getElementById('res-trimester').textContent = trimesterLabel;
      document.getElementById('res-advice').textContent = adviceText;

      hplPlaceholder.classList.add('hidden');
      hplOutput.classList.remove('hidden');
    });
  }

  function showHplError(msg) {
    hplError.textContent = msg;
    hplError.classList.remove('hidden');
  }

  // 6. Logika FAQ Accordion
  const faqButtons = document.querySelectorAll('.faq-btn');
  faqButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const item = btn.closest('.faq-item');
      const answer = item.querySelector('.faq-answer');
      const icon = item.querySelector('.faq-icon');
      const isOpen = !answer.classList.contains('hidden');

      // Tutup item lainnya agar rapi
      document.querySelectorAll('.faq-answer').forEach((el) => el.classList.add('hidden'));
      document.querySelectorAll('.faq-icon').forEach((ic) => ic.classList.remove('rotate-180'));

      if (!isOpen) {
        answer.classList.remove('hidden');
        icon.classList.add('rotate-180');
      }
    });
  });

  // 7. Form Reservasi Terintegrasi WhatsApp
  const reservationForm = document.getElementById('reservation-form');
  const reservationFeedback = document.getElementById('reservation-feedback');

  if (reservationForm) {
    reservationForm.addEventListener('submit', (e) => {
      e.preventDefault();

      const nama = document.getElementById('res-nama').value.trim();
      const wa = document.getElementById('res-wa').value.trim();
      const layanan = document.getElementById('res-layanan').value;
      const tanggalRaw = document.getElementById('res-tanggal').value;
      const catatan = document.getElementById('res-catatan').value.trim() || '-';

      if (!nama || !wa || !layanan || !tanggalRaw) {
        alert('Mohon lengkapi seluruh kolom wajib pada formulir reservasi.');
        return;
      }

      const [tYear, tMonth, tDay] = tanggalRaw.split('-').map(Number);
      const formattedDate = new Date(tYear, tMonth - 1, tDay).toLocaleDateString('id-ID', {
        weekday: 'long',
        day: 'numeric',
        month: 'long',
        year: 'numeric',
      });

      const clinicPhoneNumber = '6285777767001';

      const message =
        `Halo *Praktik Mandiri Bidan Aiyani*,\n` +
        `Saya ingin membuat reservasi janji temu dengan rincian berikut:\n\n` +
        `• *Nama Bunda:* ${nama}\n` +
        `• *No. WhatsApp:* ${wa}\n` +
        `• *Layanan:* ${layanan}\n` +
        `• *Tanggal:* ${formattedDate}\n` +
        `• *Keluhan/Catatan:* ${catatan}\n\n` +
        `Mohon konfirmasi jadwal dan ketersediaan layanan. Terima kasih.`;

      const whatsappURL = `https://wa.me/${clinicPhoneNumber}?text=${encodeURIComponent(message)}`;

      const whatsappLink = document.getElementById('reservation-whatsapp-link');
      if (whatsappLink) {
        whatsappLink.href = whatsappURL;
      }
      reservationFeedback.classList.remove('hidden');
      window.open(whatsappURL, '_blank', 'noopener,noreferrer');
    });
  }

  // Tutup modal jika menekan tombol Escape atau klik area luar modal
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closeServiceModal();
      closeArticleModal();
    }
  });

  const serviceModal = document.getElementById('service-modal');
  const articleModal = document.getElementById('article-modal');

  if (serviceModal) {
    serviceModal.addEventListener('click', (e) => {
      if (e.target === serviceModal) closeServiceModal();
    });
  }

  if (articleModal) {
    articleModal.addEventListener('click', (e) => {
      if (e.target === articleModal) closeArticleModal();
    });
  }
});

// ==========================================
// DATA & FUNGSI MODAL DETAIL LAYANAN
// ==========================================
const servicesData = {
  anc: {
    badge: 'Kesehatan Ibu Hamil',
    title: 'Pemeriksaan Kehamilan (ANC)',
    duration: 'Konfirmasi jadwal dan ketersediaan',
    selectValue: 'Pemeriksaan Kehamilan (ANC)',
    description:
      'Pemeriksaan dan pendampingan kehamilan tercantum pada profil publik Bidan Aiyani. Rincian tindakan dan ketersediaan perlu dikonfirmasi langsung.',
    preparation: [
      'Hubungi praktik untuk membuat janji.',
      'Tanyakan dokumen atau persiapan yang diperlukan untuk kebutuhan Anda.',
    ],
  },
  persalinan: {
    badge: 'Layanan Persalinan',
    title: 'Persalinan',
    duration: 'Konfirmasi ketersediaan terlebih dahulu',
    selectValue: 'Persalinan',
    description:
      'Layanan persalinan tercantum pada informasi publik Bidan Aiyani. Hubungi praktik untuk memastikan ketersediaan, cakupan layanan, dan prosedur rujukan.',
    preparation: [
      'Hubungi praktik untuk memperoleh arahan dan memastikan layanan tersedia.',
      'Untuk kondisi gawat darurat, segera menuju fasilitas kesehatan atau IGD terdekat.',
    ],
  },
  nifas: {
    badge: 'Layanan Ibu',
    title: 'Pemeriksaan Nifas & Laktasi (PNC)',
    duration: 'Konfirmasi jadwal dan ketersediaan',
    selectValue: 'Pemeriksaan Nifas & Laktasi',
    description:
      'Layanan nifas dan laktasi tercantum pada profil publik. Tanyakan detail pendampingan dan jadwal langsung kepada Bidan Aiyani.',
    preparation: [
      'Hubungi praktik untuk membuat janji dan menanyakan persiapan yang dibutuhkan.',
      'Jika tersedia, siapkan catatan pemeriksaan sebelumnya.',
    ],
  },
  bayi: {
    badge: 'Layanan Bayi',
    title: 'Perawatan Bayi Baru Lahir',
    duration: 'Konfirmasi jadwal dan ketersediaan',
    selectValue: 'Perawatan Bayi Baru Lahir',
    description:
      'Perawatan bayi baru lahir tercantum pada profil publik Bidan Aiyani. Hubungi praktik untuk menanyakan jenis layanan dan ketersediaannya.',
    preparation: [
      'Ceritakan usia bayi dan kebutuhan perawatan saat menghubungi praktik.',
      'Konfirmasikan perlengkapan yang perlu disiapkan.',
    ],
  },
  kb: {
    badge: 'Layanan Keluarga Berencana',
    title: 'Pelayanan Keluarga Berencana (KB)',
    duration: 'Konfirmasi jenis layanan terlebih dahulu',
    selectValue: 'Pelayanan Keluarga Berencana (KB)',
    description:
      'Layanan keluarga berencana (KB) tercantum pada profil publik. Tanyakan metode yang tersedia dan jadwalnya kepada Bidan Aiyani.',
    preparation: [
      'Hubungi praktik untuk menanyakan metode dan persyaratan layanan yang tersedia.',
      'Sampaikan riwayat atau pertanyaan yang relevan kepada tenaga kesehatan.',
    ],
  },
  spa: {
    badge: 'Mom & Baby Care',
    title: 'Mom & Baby Care',
    duration: 'Konfirmasi jenis layanan dan jadwal',
    selectValue: 'Mom & Baby Care',
    description:
      'Mom & Baby Care tercantum pada profil publik Bidan Aiyani. Detail jenis perawatan, jadwal, dan ketersediaannya dapat dikonfirmasi melalui WhatsApp.',
    preparation: [
      'Hubungi praktik untuk menjelaskan kebutuhan ibu atau bayi.',
      'Tanyakan persiapan yang diperlukan sebelum membuat janji.',
    ],
  },
  homecare: {
    badge: 'Layanan di Rumah',
    title: 'Home Care',
    duration: 'Konfirmasi area layanan dan ketersediaan',
    selectValue: 'Home Care',
    description:
      'Home Care tercantum pada profil publik Bidan Aiyani. Hubungi praktik untuk menanyakan cakupan area, rincian layanan, serta ketersediaan.',
    preparation: [
      'Sampaikan lokasi dan layanan yang ingin ditanyakan.',
      'Konfirmasikan jadwal dan persiapan melalui WhatsApp.',
    ],
  },
  photoshoot: {
    badge: 'Layanan Bayi',
    title: 'Newborn Photoshoot',
    duration: 'Konfirmasi jadwal dan ketersediaan',
    selectValue: 'Newborn Photoshoot',
    description:
      'Newborn Photoshoot tercantum pada profil publik Bidan Aiyani. Hubungi praktik untuk menanyakan rincian sesi, area layanan, dan ketersediaan.',
    preparation: [
      'Tanyakan usia bayi yang sesuai dan rincian sesi foto.',
      'Konfirmasikan lokasi, jadwal, dan persiapan melalui WhatsApp.',
    ],
  },
};

function openServiceModal(serviceKey) {
  const data = servicesData[serviceKey];
  if (!data) return;

  document.getElementById('modal-service-badge').textContent = data.badge;
  document.getElementById('modal-service-title').textContent = data.title;
  document.getElementById('modal-service-duration').textContent = data.duration;
  document.getElementById('modal-service-desc').textContent = data.description;

  const prepList = document.getElementById('modal-service-prep');
  prepList.innerHTML = '';
  data.preparation.forEach((item) => {
    const li = document.createElement('li');
    li.textContent = item;
    prepList.appendChild(li);
  });

  const bookBtn = document.getElementById('modal-book-btn');
  bookBtn.onclick = () => {
    closeServiceModal();
    preselectService(data.selectValue);
  };

  const modal = document.getElementById('service-modal');
  modal.classList.remove('hidden');
  modal.classList.add('flex');
}

function closeServiceModal() {
  const modal = document.getElementById('service-modal');
  if (modal) {
    modal.classList.add('hidden');
    modal.classList.remove('flex');
  }
}

function preselectService(serviceName) {
  const selectEl = document.getElementById('res-layanan');
  const reservasiSection = document.getElementById('reservasi');
  if (selectEl) {
    selectEl.value = serviceName;
  }
  if (reservasiSection) {
    reservasiSection.scrollIntoView({ behavior: 'smooth' });
  }
}

// ==========================================
// DATA & FUNGSI MODAL ARTIKEL EDUKASI
// ==========================================
const articlesData = {
  'tanda-bahaya': {
    category: 'Kesehatan Kehamilan',
    title: '7 Tanda Bahaya Kehamilan yang Wajib Segera Diperiksakan',
    content: `
      <p>Sebagian besar kehamilan berjalan normal dan lancar. Namun, Bunda perlu mengenali sinyal tubuh yang menandakan perlunya pemeriksaan medis segera di Praktik Mandiri Bidan atau fasilitas kesehatan terdekat:</p>
      <h4>1. Perdarahan dari Jalan Lahir</h4>
      <p>Bercak darah ringan di awal kehamilan perlu dievaluasi, sedangkan perdarahan merah segar yang banyak pada trimester berapa pun merupakan tanda bahaya yang harus segera ditangani.</p>
      <h4>2. Sakit Kepala Hebat & Pandangan Kabur</h4>
      <p>Sakit kepala yang tidak membaik setelah beristirahat, terutama bila disertai bengkak mendadak pada wajah dan tangan, dapat menjadi gejala awal preeklampsia.</p>
      <h4>3. Gerakan Janin Berkurang</h4>
      <p>Setelah usia kehamilan 28 minggu, Bunda sebaiknya merasakan minimal 10 kali gerakan janin dalam 12 jam. Jika bayi terasa jauh lebih pasif dari biasanya, segera periksa detak jantung janin.</p>
      <h4>4. Keluar Cairan Ketuban Sebelum Waktunya</h4>
      <p>Cairan yang merembes atau mengalir tanpa bisa ditahan dan berbau khas (bukan urine) menandakan ketuban pecah dini dan berisiko menimbulkan infeksi.</p>
      <h4>5. Demam Tinggi & Muntah Terus-Menerus</h4>
      <p>Mual muntah berlebihan hingga Bunda tidak bisa makan atau minum sama sekali berisiko menyebabkan dehidrasi berat.</p>
    `,
  },
  'tas-bersalin': {
    category: 'Persiapan Persalinan',
    title: 'Checklist Tas Bersalin (Hospital Bag) di Usia 36 Minggu',
    content: `
      <p>Memasuki usia kehamilan 36 minggu, persalinan dapat terjadi kapan saja. Menyiapkan satu tas khusus sejak dini membantu suami dan keluarga tidak panik saat kontraksi mulai datang.</p>
      <h4>Perlengkapan untuk Bunda:</h4>
      <ul>
        <li>3–4 set pakaian berkancing depan (busui-friendly) dan kain sarung/jarik.</li>
        <li>Pembalut khusus nifas ukuran panjang serta celana dalam katun yang nyaman.</li>
        <li>Peralatan mandi, handuk, kaus kaki hangat, dan minyak kayu putih/aromaterapi.</li>
      </ul>
      <h4>Perlengkapan untuk Buah Hati:</h4>
      <ul>
        <li>4–5 stel baju bayi lengan panjang & pendek, popok kain/sekali pakai newborn.</li>
        <li>Kain bedong lembut, topi bayi, sarung tangan, dan kaus kaki.</li>
        <li>Handuk bayi lembut dan tisu basah non-alkohol.</li>
      </ul>
      <h4>Dokumen Administrasi Wajib:</h4>
      <ul>
        <li><strong>Buku KIA (Buku Pink)</strong> dan hasil pemeriksaan laboratorium/USG terakhir.</li>
        <li>Fotokopi dan asli KTP Suami-Istri serta Kartu Keluarga (KK) untuk pembuatan Surat Keterangan Lahir.</li>
      </ul>
    `,
  },
  'asi-eksklusif': {
    category: 'Laktasi & Menyusui',
    title: 'Kunci Sukses ASI Eksklusif 6 Bulan Pertama Tanpa Stres',
    content: `
      <p>ASI adalah nutrisi terbaik yang dirancang khusus sesuai kebutuhan tumbuh kembang bayi. Kunci kelancaran ASI tidak hanya bergantung pada makanan, tetapi juga pada manajemen menyusui yang tepat sejak hari pertama.</p>
      <h4>1. Lakukan Inisiasi Menyusu Dini (IMD)</h4>
      <p>Kontak kulit ke kulit (skin-to-skin) segera setelah lahir merangsang refleks alami bayi mencari puting dan memicu hormon oksitosin ibu bekerja lebih cepat.</p>
      <h4>2. Pastikan Pelekatan (Latch-On) Sudah Tepat</h4>
      <p>Mulut bayi harus terbuka lebar mencakup sebagian besar areola (area gelap di sekitar puting), dagu bayi menempel ke payudara, dan bibir bawah terlipat keluar. Menyusui dengan pelekatan yang benar tidak menimbulkan rasa nyeri.</p>
      <h4>3. Susui Sesuai Keinginan Bayi (On Demand)</h4>
      <p>Prinsip produksi ASI adalah <em>supply by demand</em>. Semakin sering payudara dikosongkan (setiap 2–3 jam sekali), semakin banyak sinyal otak untuk memproduksi ASI baru.</p>
      <h4>4. Dukungan Suami & Pijat Oksitosin</h4>
      <p>Rasa lelah dan cemas dapat menghambat keluarnya ASI. Pijatan lembut di sepanjang tulang belakang ibu (pijat oksitosin) oleh suami atau bidan sangat efektif melancarkan aliran ASI.</p>
    `,
  },
};

function openArticleModal(articleKey) {
  const data = articlesData[articleKey];
  if (!data) return;

  document.getElementById('modal-article-category').textContent = data.category;
  document.getElementById('modal-article-title').textContent = data.title;
  document.getElementById('modal-article-content').innerHTML = data.content;

  const modal = document.getElementById('article-modal');
  modal.classList.remove('hidden');
  modal.classList.add('flex');
}

function closeArticleModal() {
  const modal = document.getElementById('article-modal');
  if (modal) {
    modal.classList.add('hidden');
    modal.classList.remove('flex');
  }
}
